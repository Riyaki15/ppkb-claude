// File ini di-generate oleh /imp.setup. Update lewat /imp.setup, jangan edit manual.
// Helper untuk upload screenshot ke MinIO S3-compatible storage.
//
// Usage:
//   pnpm exec tsx tests/support/helpers/s3-upload.ts <test-name> [category]
//   - category: tests (default) | securities | a11ys | perfs | regressions | suites
//   - menentukan path lokal: results/<category>/<test-name>/screenshots/
//   - S3 key TIDAK pakai category (tetap flat per <test-name>) supaya path public stabil.
//
//   Contoh:
//     tsx tests/support/helpers/s3-upload.ts 0001-login-test            # default tests
//     tsx tests/support/helpers/s3-upload.ts 0003-login-security securities
//
//   Atau di-import:
//     import { uploadScreenshots } from './tests/support/helpers/s3-upload';
//     const mapping = await uploadScreenshots('0001-login-test');                        // default
//     const mapping = await uploadScreenshots('0003-login-security', 'securities');      // explicit

import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { readFileSync, readdirSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join, dirname } from "path";
import { execSync } from "child_process";
import * as dotenv from "dotenv";

dotenv.config();

interface S3Config {
  accessKey: string;
  secretKey: string;
  region: string;
  bucket: string;
  endpointUrl: string;
}

interface RepoInfo {
  group: string;
  name: string;
}

function loadConfig(): S3Config {
  const required = [
    "S3_TESTING_ACCESS_KEY",
    "S3_TESTING_SECRET_KEY",
    "S3_TESTING_BUCKET",
    "S3_TESTING_ENDPOINT_URL",
  ];
  const missing = required.filter((k) => !process.env[k]);
  if (missing.length > 0) {
    throw new Error(`Missing env vars: ${missing.join(", ")}. Run /imp.setup.`);
  }
  return {
    accessKey: process.env.S3_TESTING_ACCESS_KEY!,
    secretKey: process.env.S3_TESTING_SECRET_KEY!,
    region: process.env.S3_TESTING_REGION || "us-east-1",
    bucket: process.env.S3_TESTING_BUCKET!,
    endpointUrl: process.env.S3_TESTING_ENDPOINT_URL!,
  };
}

function getRepoInfo(): RepoInfo {
  try {
    const remote = execSync("git remote get-url origin", { encoding: "utf8" }).trim();
    // Match: git@host:group/name.git ATAU https://host/group/name.git
    const match = remote.match(/[:/]([^/]+)\/([^/]+?)(?:\.git)?$/);
    if (!match) throw new Error(`Cannot parse remote: ${remote}`);
    return { group: match[1], name: match[2] };
  } catch (err) {
    throw new Error(
      `Cannot get repo info from git remote. Make sure 'git remote get-url origin' works. ${err}`,
    );
  }
}

function buildS3Key(repo: RepoInfo, testName: string, filename: string): string {
  return `qa-testing/${repo.group}/${repo.name}/${testName}/screenshots/${filename}`;
}

function buildPublicUrl(config: S3Config, key: string): string {
  const base = config.endpointUrl.replace(/\/$/, "");
  return `${base}/${config.bucket}/${key}`;
}

export type Category =
  | "tests"
  | "securities"
  | "a11ys"
  | "perfs"
  | "regressions"
  | "suites";

export async function uploadScreenshots(
  testName: string,
  category: Category = "tests",
): Promise<Record<string, string>> {
  const config = loadConfig();
  const repo = getRepoInfo();
  const localDir = join("results", category, testName, "screenshots");

  if (!existsSync(localDir)) {
    console.log(`[s3-upload] No screenshots folder at ${localDir} — skip.`);
    return {};
  }

  const files = readdirSync(localDir).filter((f) => f.endsWith(".png"));
  if (files.length === 0) {
    console.log(`[s3-upload] No PNG files in ${localDir} — skip.`);
    return {};
  }

  const client = new S3Client({
    region: config.region,
    endpoint: config.endpointUrl,
    credentials: {
      accessKeyId: config.accessKey,
      secretAccessKey: config.secretKey,
    },
    forcePathStyle: true, // MinIO requires path-style URL
  });

  const mapping: Record<string, string> = {};
  console.log(
    `[s3-upload] Uploading ${files.length} screenshot(s) to ${config.bucket}...`,
  );

  // Upload sequential supaya error message clear; bisa jadi parallel kalau perlu speed
  for (const filename of files) {
    const localPath = join(localDir, filename);
    const key = buildS3Key(repo, testName, filename);
    const body = readFileSync(localPath);

    await client.send(
      new PutObjectCommand({
        Bucket: config.bucket,
        Key: key,
        Body: body,
        ContentType: "image/png",
      }),
    );

    const url = buildPublicUrl(config, key);
    mapping[filename] = url;
    console.log(`  ✓ ${filename} → ${url}`);
  }

  // Tulis screenshots.json — format: array of single-key objects
  const mappingFile = join("results", category, testName, "screenshots.json");
  const mappingArray = Object.entries(mapping).map(([k, v]) => ({ [k]: v }));
  if (!existsSync(dirname(mappingFile))) {
    mkdirSync(dirname(mappingFile), { recursive: true });
  }
  writeFileSync(mappingFile, JSON.stringify(mappingArray, null, 2) + "\n");
  console.log(`[s3-upload] Mapping saved to ${mappingFile}`);

  return mapping;
}

// CLI entry: pnpm exec tsx tests/support/helpers/s3-upload.ts <test-name> [category]
if (require.main === module) {
  const testName = process.argv[2];
  const categoryArg = (process.argv[3] || "tests") as Category;
  const validCategories: Category[] = [
    "tests",
    "securities",
    "a11ys",
    "perfs",
    "regressions",
    "suites",
  ];
  if (!testName) {
    console.error(
      "Usage: tsx tests/support/helpers/s3-upload.ts <test-name> [category]",
    );
    console.error(`  category: ${validCategories.join(" | ")} (default: tests)`);
    process.exit(1);
  }
  if (!validCategories.includes(categoryArg)) {
    console.error(
      `Invalid category '${categoryArg}'. Valid: ${validCategories.join(", ")}.`,
    );
    process.exit(1);
  }
  uploadScreenshots(testName, categoryArg).catch((err) => {
    console.error(`[s3-upload] FAILED: ${err.message}`);
    process.exit(1);
  });
}
