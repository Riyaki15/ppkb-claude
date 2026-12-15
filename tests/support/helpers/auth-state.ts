import path from "node:path";
import type { credentials } from "../../fixtures/credentials";

export type Role = keyof typeof credentials;

// Session files are created manually by save-auth-state.ts (login form is behind Cloudflare Turnstile).
export function authStatePath(role: Role): string {
  return path.resolve(__dirname, `../../fixtures/.auth/${role}.json`);
}

export const EMPTY_STATE = { cookies: [], origins: [] };
