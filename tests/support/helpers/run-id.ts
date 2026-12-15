// Unique RUN_ID per test process so data POSTed to the app never collides with earlier runs
// or parallel workers. Format: <timestamp>-<random hex suffix>.
const RUN_ID = `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;

export const TEST_PREFIX = "qa";

export function uniqueEmail(label?: string, domain = "yopmail.com"): string {
  return `${TEST_PREFIX}-${label || "user"}-${RUN_ID}@${domain}`;
}

export function uniqueUsername(label?: string): string {
  return `${TEST_PREFIX}_${label || "user"}_${RUN_ID}`;
}

export function uniqueName(label?: string): string {
  return `QA Test ${label || ""} ${RUN_ID}`.trim();
}

export function uniqueId(prefix: string): string {
  return `${prefix}-${RUN_ID}`;
}

export { RUN_ID };
