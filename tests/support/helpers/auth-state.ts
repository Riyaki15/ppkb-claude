import path from "node:path";
import type { credentials } from "../../fixtures/credentials";

// "peserta2" has a saved session only (no entry in credentials.ts; created via save-auth-state-adhoc.ts).
export type Role = keyof typeof credentials | "peserta2";

// Roles instruktur_i1..i5 (test 0008) live in credentials.ts as well; I-6 reuses the "instruktur" role.
// Session files are created manually by save-auth-state.ts (login form is behind Cloudflare Turnstile).
export function authStatePath(role: Role): string {
  return path.resolve(__dirname, `../../fixtures/.auth/${role}.json`);
}

export const EMPTY_STATE = { cookies: [], origins: [] };
