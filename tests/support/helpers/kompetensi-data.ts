import type { Browser, BrowserContext, Page } from "@playwright/test";
import { expect } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, EMPTY_STATE, type Role } from "./auth-state";
import { postForm } from "./course-content-api";

// Test data for spec 0021. Everything written by the spec carries the "QA21" prefix (or hangs under a QA21 row),
// so cleanup can never touch the six real kompetensi or the three real Nama Kompetensi.
export const BASE = "https://ppkb-pai.internal.impstudio.id";
export const PREFIX = "QA21";
export const LIST = "/moderation/kompetensi/";
export const STAMP = Date.now().toString(36).slice(-5).toUpperCase();

export interface Kompetensi {
  id: string;
  name: string;
  kelompok: string;
}

export interface KompetensiCtx extends SuiteContext {
  cache: Record<string, Kompetensi>;
  kategori: Record<string, string>;
}

export function createKompetensiCtx(): KompetensiCtx {
  return { cache: {}, kategori: {} };
}

export async function asRole<T>(
  browser: Browser,
  role: Role | null,
  run: (page: Page, context: BrowserContext) => Promise<T>,
): Promise<T> {
  const context = await browser.newContext({
    baseURL: BASE,
    ignoreHTTPSErrors: true,
    viewport: { width: 1280, height: 720 },
    storageState: role ? authStatePath(role) : EMPTY_STATE,
  });
  try {
    return await run(await context.newPage(), context);
  } finally {
    await context.close();
  }
}

// Waits for the htmx POST triggered by `action` and returns its status.
export async function submitAndWait(page: Page, action: () => Promise<unknown>): Promise<number> {
  const response = page.waitForResponse((r) => r.request().method() === "POST" && r.url().startsWith(BASE));
  await action();
  const res = await response;
  await page.waitForLoadState("networkidle");
  return res.status();
}

export async function kategoriIdByName(page: Page, name: string): Promise<string | null> {
  await page.goto(`${LIST}kategori/`, { waitUntil: "domcontentloaded" });
  const row = page.getByTestId(/^kategori-kompetensi-row-\d+$/).filter({ has: page.getByRole("cell", { name, exact: true }) });
  if (!(await row.count())) return null;
  return ((await row.first().getAttribute("data-testid")) ?? "").replace("kategori-kompetensi-row-", "");
}

export async function createKategori(page: Page, name: string): Promise<string> {
  await page.goto(`${LIST}kategori/create/`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("kategori-kompetensi-input-name").fill(name);
  await page.getByTestId("kategori-kompetensi-btn-save").click();
  await page.waitForURL(/\/kategori\/$/);
  const id = await kategoriIdByName(page, name);
  expect(id, `Nama Kompetensi ${name} dibuat`).not.toBeNull();
  return id as string;
}

// One QA Nama Kompetensi per label and per worker.
export async function ensureKategori(page: Page, ctx: KompetensiCtx, label = "Kompetensi"): Promise<string> {
  const name = `${PREFIX} ${label} ${STAMP}`;
  if (!ctx.kategori[name]) ctx.kategori[name] = (await kategoriIdByName(page, name)) ?? (await createKategori(page, name));
  return name;
}

export async function findKompetensiId(page: Page, name: string, kelompok: string): Promise<string | null> {
  await page.goto(`${LIST}?kelompok=${kelompok}&q=${encodeURIComponent(name)}`, { waitUntil: "domcontentloaded" });
  const row = page.getByTestId(/^kompetensi-row-\d+$/).filter({ has: page.getByText(name, { exact: true }) });
  if (!(await row.count())) return null;
  return ((await row.first().getAttribute("data-testid")) ?? "").replace("kompetensi-row-", "");
}

export async function fillKompetensiForm(
  page: Page,
  input: { name?: string; kelompok?: string; description?: string; active?: boolean },
): Promise<void> {
  if (input.name !== undefined) await page.getByTestId("kompetensi-form-select-kategori").selectOption({ label: input.name });
  if (input.kelompok !== undefined) await page.getByTestId("kompetensi-form-select-kelompok").selectOption(input.kelompok);
  if (input.description !== undefined) await page.getByTestId("kompetensi-form-input-description").fill(input.description);
  if (input.active !== undefined) {
    // The checkbox is a visually hidden toggle: click its label.
    const box = page.getByTestId("kompetensi-form-input-is-active");
    if ((await box.isChecked()) !== input.active) await page.locator("label").filter({ has: box }).click();
    await expect(box).toBeChecked({ checked: input.active });
  }
}

export async function createKompetensi(
  page: Page,
  name: string,
  kelompok: string,
  description = "",
): Promise<Kompetensi> {
  await page.goto(LIST, { waitUntil: "domcontentloaded" });
  await page.getByTestId("kompetensi-btn-create").click();
  await fillKompetensiForm(page, { name, kelompok, description });
  await page.getByTestId("kompetensi-form-btn-submit").click();
  await page.waitForURL(/\/kompetensi\/\d+\/materi\//);
  const id = (page.url().match(/kompetensi\/(\d+)\/materi/) ?? [])[1] ?? "";
  return { id, name, kelompok };
}

export async function ensureKompetensi(
  page: Page,
  ctx: KompetensiCtx,
  key: string,
  name: string,
  kelompok: string,
): Promise<Kompetensi> {
  const cached = ctx.cache[key];
  if (cached && (await findKompetensiId(page, cached.name, cached.kelompok)) === cached.id) return cached;
  const id = await findKompetensiId(page, name, kelompok);
  ctx.cache[key] = id ? { id, name, kelompok } : await createKompetensi(page, name, kelompok);
  return ctx.cache[key];
}

export async function openMateri(page: Page, id: string): Promise<void> {
  await page.goto(`${LIST}${id}/materi/`, { waitUntil: "domcontentloaded" });
  await page.getByTestId("kompetensi-materi-btn-add-materi").waitFor();
}

export const materiRow = (page: Page, name: string) =>
  page.getByTestId(/^materi-row-[0-9a-f-]{36}$/).filter({ has: page.getByText(name, { exact: true }) });

export const subRow = (page: Page, name: string) =>
  page.getByTestId(/^sub-materi-row-\d+$/).filter({ has: page.getByText(name, { exact: true }) });

export async function fillMateriForm(page: Page, name: string, daring: string, luring: string): Promise<void> {
  await page.getByTestId("materi-form-input-name").fill(name);
  await page.getByTestId("materi-form-input-jp-daring").fill(daring);
  await page.getByTestId("materi-form-input-jp-luring").fill(luring);
}

// Adds a materi on the already opened Mapping Materi page.
export async function addMateri(page: Page, name: string, daring: number, luring: number): Promise<void> {
  await page.getByTestId("kompetensi-materi-btn-add-materi").click();
  await fillMateriForm(page, name, String(daring), String(luring));
  await submitAndWait(page, () => page.getByTestId("materi-form-btn-submit").click());
  await expect(materiRow(page, name)).toBeVisible();
}

// Expands the sub materi of one materi and returns its table group (the add button lives there).
export async function openGroup(page: Page, materi: string) {
  const testId = (await materiRow(page, materi).getAttribute("data-testid")) ?? "";
  const group = page.getByTestId(testId.replace("materi-row-", "materi-group-"));
  if (!(await group.getByTestId("materi-row-btn-add-sub").isVisible())) {
    await materiRow(page, materi).getByTestId("materi-row-btn-caret").click();
  }
  await expect(group.getByTestId("materi-row-btn-add-sub")).toBeVisible();
  return group;
}

export async function addSubMateri(page: Page, materi: string, name: string): Promise<void> {
  await (await openGroup(page, materi)).getByTestId("materi-row-btn-add-sub").click();
  await page.getByTestId("sub-materi-form-input-name").fill(name);
  await submitAndWait(page, () => page.getByTestId("sub-materi-form-btn-submit").click());
  await expect(subRow(page, name)).toHaveCount(1);
}

// Clicks a row action (delete/toggle) of a materi or sub materi and confirms the modal.
export async function confirmRowAction(page: Page, button: ReturnType<typeof materiRow>): Promise<number> {
  await button.click();
  const confirm = page.getByTestId("kompetensi-confirm-btn-submit");
  await confirm.waitFor();
  return submitAndWait(page, () => confirm.click());
}

export const MATERI_A = `${PREFIX} Materi A ${STAMP}`;
export const MATERI_B = `${PREFIX} Materi B ${STAMP}`;
export const SUB_A = `${PREFIX} Sub A1 ${STAMP}`;

// Adds whatever is missing of materi A (2+4 JP, one sub materi) and B (3+0 JP); leaves the Mapping Materi page open.
export async function ensureMateri(page: Page, id: string): Promise<void> {
  await openMateri(page, id);
  if (!(await materiRow(page, MATERI_A).count())) await addMateri(page, MATERI_A, 2, 4);
  if (!(await materiRow(page, MATERI_B).count())) await addMateri(page, MATERI_B, 3, 0);
  if (!(await subRow(page, SUB_A).count())) await addSubMateri(page, MATERI_A, SUB_A);
}

// The main DASMEN kompetensi with materi, used by most TCs and by the import.
export async function ensureMain(page: Page, ctx: KompetensiCtx): Promise<Kompetensi> {
  const name = await ensureKategori(page, ctx);
  const main = await ensureKompetensi(page, ctx, "main", name, "DASMEN");
  await ensureMateri(page, main.id);
  return main;
}

export async function deleteMateriRows(page: Page, id: string): Promise<void> {
  await openMateri(page, id);
  const rows = page.getByTestId(/^materi-row-[0-9a-f-]{36}$/).filter({ hasText: /QA21|<script|^.{0,5}$/ });
  for (let guard = 0; guard < 20 && (await rows.count()); guard += 1) {
    await confirmRowAction(page, rows.first().getByTestId("materi-row-btn-delete"));
    await openMateri(page, id);
  }
}

export async function removeKompetensi(page: Page, id: string): Promise<void> {
  await deleteMateriRows(page, id);
  await postForm(page, `/moderation/hx/kompetensi/${id}/delete/`);
}

// Removes every QA21 kompetensi (with its materi), then the QA21 Nama Kompetensi.
export async function cleanupKompetensi(page: Page): Promise<void> {
  await page.goto(`${LIST}?q=${PREFIX}`, { waitUntil: "domcontentloaded" });
  const rows = await page.getByTestId(/^kompetensi-row-\d+$/).evaluateAll((trs) =>
    trs.map((tr) => ({
      id: (tr.getAttribute("data-testid") ?? "").replace("kompetensi-row-", ""),
      name: (tr.querySelector("td p")?.textContent ?? "").trim(),
    })),
  );
  for (const row of rows) {
    // A real Nama Kompetensi row (the SEMUA helper) is only removed when all of its materi are QA ones.
    await openMateri(page, row.id);
    const all = await page.getByTestId(/^materi-row-[0-9a-f-]{36}$/).allInnerTexts();
    if (!row.name.startsWith(PREFIX) && all.some((t) => !t.includes(PREFIX))) continue;
    await removeKompetensi(page, row.id);
  }
  await page.goto(`${LIST}kategori/`, { waitUntil: "domcontentloaded" });
  const ids = await page
    .getByTestId(/^kategori-kompetensi-row-\d+$/)
    .filter({ hasText: /QA21|<script/ })
    .evaluateAll((trs) => trs.map((tr) => (tr.getAttribute("data-testid") ?? "").replace("kategori-kompetensi-row-", "")));
  for (const id of ids) await postForm(page, `${LIST}kategori/${id}/delete/`);
}
