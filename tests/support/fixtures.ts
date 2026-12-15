import { test as base, expect } from "@playwright/test";

// Auth is applied per describe block via `test.use({ storageState: authStatePath(role) })`
// so the built-in `page` fixture keeps video/trace recording per test case.
export const test = base;
export { expect };
