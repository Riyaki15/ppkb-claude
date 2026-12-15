#!/usr/bin/env node

/**
 * hook-guard.js — pengganti parser `python3` di hook .claude/settings.json.
 *
 * Hook Claude Code mengirim JSON lewat stdin ({ tool_name, tool_input, ... }).
 * `$CLAUDE_TOOL_INPUT` dipakai hanya sebagai fallback untuk kompatibilitas.
 *
 * Pemakaian (dari settings.json):
 *   node .claude/scripts/hook-guard.js pre-bash   # PreToolUse  Bash
 *   node .claude/scripts/hook-guard.js post-edit  # PostToolUse Write|Edit
 *   node .claude/scripts/hook-guard.js post-bash  # PostToolUse Bash
 *
 * Exit 2 + pesan di stderr = blokir tool (PreToolUse). Exit 0 = lanjut.
 */

const fs = require("fs");
const path = require("path");
const { spawnSync } = require("child_process");

const mode = process.argv[2];

function readInput() {
  let raw = "";
  try {
    raw = fs.readFileSync(0, "utf8");
  } catch {
    raw = "";
  }
  if (!raw.trim()) raw = process.env.CLAUDE_TOOL_INPUT || "";
  if (!raw.trim()) return {};
  try {
    const data = JSON.parse(raw);
    // stdin hook: { tool_input: {...} }; $CLAUDE_TOOL_INPUT lama: langsung {...}
    return data.tool_input || data;
  } catch {
    return {};
  }
}

function block(message) {
  process.stderr.write(JSON.stringify({ block: true, message }) + "\n");
  process.exit(2);
}

function projectRoot() {
  if (process.env.CLAUDE_PROJECT_DIR) return process.env.CLAUDE_PROJECT_DIR;
  const git = spawnSync("git", ["rev-parse", "--show-toplevel"], {
    encoding: "utf8",
  });
  if (git.status === 0 && git.stdout.trim()) return git.stdout.trim();
  return process.cwd();
}

/** Jalankan bin lokal (node_modules) bila terpasang; diam bila tidak ada. */
function runLocal(root, binPath, args) {
  const bin = path.join(root, "node_modules", ...binPath);
  if (!fs.existsSync(bin)) return;
  spawnSync(process.execPath, [bin, ...args], { cwd: root, stdio: "ignore" });
}

const DANGEROUS = [
  /rm -rf \/($| )/,
  /DROP TABLE/,
  /DROP DATABASE/,
  /DELETE FROM \S+ WHERE 1/,
  /DELETE FROM \S+;$/m,
  /TRUNCATE TABLE/,
  /truncate.*production/,
];
const FORK_BOMB = ":(){ :|:& };:";

const input = readInput();

switch (mode) {
  case "pre-bash": {
    const cmd = String(input.command || "");
    if (DANGEROUS.some((re) => re.test(cmd)) || cmd.includes(FORK_BOMB)) {
      block("Command berbahaya diblokir. Review manual diperlukan.");
    }
    if (/git commit/i.test(cmd) && /Co-Authored-By/i.test(cmd)) {
      block(
        "DILARANG menambahkan Co-Authored-By di commit message. Ulangi commit tanpa Co-Authored-By.",
      );
    }
    break;
  }
  case "post-edit": {
    const file = String(input.file_path || "");
    if (!file) break;
    const root = projectRoot();
    if (/\.(ts|tsx|js|jsx|mjs|cjs)$/.test(file)) {
      runLocal(root, ["prettier", "bin", "prettier.cjs"], ["--write", file]);
      runLocal(root, ["eslint", "bin", "eslint.js"], ["--fix", file]);
    } else if (/\.(json|md|ya?ml|css|html)$/.test(file)) {
      runLocal(root, ["prettier", "bin", "prettier.cjs"], ["--write", file]);
    }
    break;
  }
  case "post-bash": {
    const cmd = String(input.command || "");
    if (/(pnpm add |npm install |npm i )/.test(cmd)) {
      process.stderr.write(
        "[hook] Dependency berubah — pertimbangkan jalankan ulang test untuk verifikasi\n",
      );
    }
    break;
  }
  default:
    process.stderr.write(`[hook-guard] mode tidak dikenal: ${mode}\n`);
}

process.exit(0);
