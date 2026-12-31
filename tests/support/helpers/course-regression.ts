import { readFileSync } from "node:fs";
import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import { authStatePath } from "./auth-state";
import { RUN_ID } from "./run-id";

// Building blocks for test 0026 (course list, form and management regression).
// Admin-owned courses are disposable (swept after the run). Published Fasilitator courses cannot be
// deleted from the UI, so the "QA26 F-*" courses are permanent fixtures that are reused across runs.
export const PREFIX = "QA26";
export const BASE = "https://ppkb-pai.internal.impstudio.id";
export const SERVER_ERROR = /Server Error \(500\)/;
export type Who = "admin" | "fasilitator";
export type Actor = Who | "peserta" | "anon";

export const LIST: Record<Who, string> = {
  admin: "/moderation/all-courses/",
  fasilitator: "/fasilitator/courses/",
};

let seq = 0;
export const title = (label: string) => `${PREFIX} ${label} ${RUN_ID.slice(-6)}-${++seq}`;
export const slugOf = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const day = (offset: number) =>
  new Date(Date.now() + offset * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
export const flat = (s: string) => s.replace(/\s+/g, " ").trim();

export async function open(browser: Browser, actor: Actor, accept = true): Promise<Page> {
  const context = await browser.newContext({
    baseURL: BASE,
    viewport: { width: 1440, height: 900 },
    storageState: actor === "anon" ? { cookies: [], origins: [] } : authStatePath(actor),
  });
  const page = await context.newPage();
  page.on("dialog", (d) => (accept ? d.accept() : d.dismiss()));
  return page;
}

export const field = (page: Page, who: Who, name: string): Locator => page.getByTestId(`${who}-course-form-${name}`);

export async function goCreate(page: Page, who: Who) {
  await page.goto(`${LIST[who]}create/`);
  await expect(field(page, who, "input-title")).toBeVisible();
}

export async function goEdit(page: Page, who: Who, id: string) {
  await page.goto(`${LIST[who]}${id}/edit/`);
  await expect(field(page, who, "input-title")).toBeVisible();
}

export async function fillRequired(page: Page, who: Who, name: string) {
  await field(page, who, "input-title").fill(name);
  await field(page, who, "select-moda").selectOption({ label: "Daring" });
  await field(page, who, "select-kelompok-jenjang").selectOption({ label: "Semua" });
  await field(page, who, "checkbox-instruktur-pengajar-nasional").check();
}

// Clicks submit; returns the HTTP status of the POST, or null when the browser blocks it.
export async function submit(page: Page, button: Locator): Promise<number | null> {
  const posted = page
    .waitForResponse((r) => r.request().method() === "POST", { timeout: 25_000 })
    .catch(() => null);
  if (await button.isDisabled()) return null;
  await button.click();
  const response = await Promise.race([
    posted,
    page.waitForTimeout(300).then(async () => {
      const invalid = await page.evaluate(() => !!document.querySelector("form :invalid:not(fieldset)"));
      return invalid ? null : posted;
    }),
  ]);
  if (response) await page.waitForLoadState("load");
  return response ? response.status() : null;
}

export const save = (page: Page, who: Who) => submit(page, field(page, who, "btn-submit"));

// Admin search is the only list with a query box, and it lists Fasilitator courses too.
export async function adminRow(admin: Page, name: string): Promise<Locator> {
  await admin.goto(`${LIST.admin}?q=${encodeURIComponent(name)}`);
  return admin
    .locator('tbody tr[data-testid^="course-row-"]')
    .filter({ has: admin.getByText(name, { exact: true }) });
}

export async function findId(admin: Page, name: string): Promise<string | null> {
  const row = await adminRow(admin, name);
  if (!(await row.count())) return null;
  return ((await row.first().getAttribute("data-testid")) ?? "").replace("course-row-", "");
}

export interface Made {
  id: string;
  title: string;
  slug: string;
  status: number | null;
}

// Creates a course through the form; `fill` adds optional fields on top of the required ones.
export async function createCourse(
  page: Page,
  admin: Page,
  who: Who,
  name: string,
  fill?: (page: Page) => Promise<void>,
): Promise<Made> {
  await goCreate(page, who);
  await fillRequired(page, who, name);
  await fill?.(page);
  const status = await save(page, who);
  expect(status, `create "${name}"`).toBe(302);
  const id = await findId(admin, name);
  expect(id, `course "${name}" listed`).toBeTruthy();
  return { id: id!, title: name, slug: slugOf(name), status };
}

export async function setActive(admin: Page, name: string, on: boolean) {
  const row = await adminRow(admin, name);
  const toggle = row.getByRole("switch");
  if ((await toggle.getAttribute("aria-checked")) !== String(on)) {
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-checked", String(on));
  }
}

export const PDF_HEAD = "%PDF-1.4\n%QA26\n";
export const pdfFile = (bytes = 2_000, name = "panduan-qa26.pdf") => ({
  name,
  mimeType: "application/pdf",
  buffer: Buffer.concat([Buffer.from(PDF_HEAD), Buffer.alloc(Math.max(0, bytes - PDF_HEAD.length), 0x20)]),
});

export const guideRows = (page: Page, who: Who) => page.locator(`[data-testid="${who}-course-form-guide-row"]:visible`);

export async function addPdf(page: Page, who: Who, file = pdfFile()) {
  await field(page, who, "guide-btn-tambah").click();
  await guideRows(page, who).last().getByTestId(`${who}-course-form-guide-input-file`).setInputFiles(file);
}

export async function addVideo(page: Page, who: Who, url: string) {
  await field(page, who, "guide-btn-tambah").click();
  const row = guideRows(page, who).last();
  await row.getByTestId(`${who}-course-form-guide-radio-video`).check();
  await row.getByTestId(`${who}-course-form-guide-input-youtube-url`).fill(url);
}

export const YOUTUBE = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";

// Permanent Fasilitator fixtures, reused across runs.
export const FIXTURE = {
  A: "QA26 F-A",
  B: "QA26 F-B",
  C: "QA26 F-C",
  B2: "QA26 F-D cabang",
  T: "QA26 F-E toggle",
} as const;

export async function ensureFixture(fas: Page, admin: Page, name: string): Promise<string> {
  return (await findId(admin, name)) ?? (await createCourse(fas, admin, "fasilitator", name)).id;
}

// Sets "Kelanjutan Program Dari" through the hidden select behind the searchable picker.
export async function setParent(page: Page, who: Who, parentId: string) {
  await field(page, who, "select-continues-from").evaluate((el, value) => {
    const select = el as HTMLSelectElement;
    if (!Array.from(select.options).some((o) => o.value === value)) select.add(new Option("tampered", value));
    select.value = value;
    select.dispatchEvent(new Event("change", { bubbles: true }));
  }, parentId);
}

export const parentValue = (page: Page, who: Who) => field(page, who, "select-continues-from").inputValue();

export async function parentOptions(page: Page, who: Who): Promise<string[]> {
  return field(page, who, "select-continues-from")
    .locator("option")
    .evaluateAll((os) => os.map((o) => (o.textContent ?? "").trim()).slice(1));
}

export async function csrfPost(page: Page, path: string): Promise<number> {
  const token = (await page.context().cookies()).find((c) => c.name === "csrftoken")?.value ?? "";
  const response = await page.request.post(path, {
    form: { csrfmiddlewaretoken: token },
    headers: { "X-CSRFToken": token, Referer: `${BASE}${path}` },
    maxRedirects: 0,
    failOnStatusCode: false,
  });
  return response.status();
}

export const get = async (page: Page, path: string) =>
  page.request.get(path, { maxRedirects: 0, failOnStatusCode: false });

// Removes disposable (Admin-owned or draft) QA26 courses; fixtures and the auto-off probe are kept.
export async function sweep(browser: Browser) {
  const admin = await open(browser, "admin");
  const skip = new Set<string>();
  for (let i = 0; i < 80; i++) {
    let target: { id: string; row: Locator } | null = null;
    for (let p = 1; p <= 5 && !target; p++) {
      await admin.goto(`${LIST.admin}?q=${PREFIX}&page=${p}`);
      const rows = admin.locator('tbody tr[data-testid^="course-row-"]');
      for (const row of await rows.all()) {
        const id = ((await row.getAttribute("data-testid")) ?? "").replace("course-row-", "");
        const name = flat(await row.locator("p").first().innerText());
        const removable = await row.getByRole("button", { name: /^(Hapus|Batalkan Publikasi)$/ }).count();
        const keep = (Object.values(FIXTURE) as string[]).includes(name) || name.startsWith("QA26 AUTOOFF") || !/QA26/.test(name);
        const kind = (await row.getByRole("button", { name: "Batalkan Publikasi" }).count()) ? "unpublish" : "delete";
        if (removable && !keep && !skip.has(`${id}:${kind}`)) {
          target = { id, row };
          break;
        }
      }
      if (!(await admin.getByTestId("pagination-link-selanjutnya").count())) break;
    }
    if (!target) break;
    const unpublish = target.row.getByRole("button", { name: "Batalkan Publikasi" });
    const remove = target.row.getByRole("button", { name: "Hapus" });
    const action = (await unpublish.count()) ? unpublish : remove;
    // One attempt per course and action, so a refused one cannot block the rest.
    skip.add(`${target.id}:${action === remove ? "delete" : "unpublish"}`);
    await action.click();
    await admin.waitForLoadState("load");
  }
  // Courses with participants cannot be removed; hide the remaining disposable ones from the catalog.
  for (let p = 1; p <= 5; p++) {
    await admin.goto(`${LIST.admin}?q=${PREFIX}&page=${p}`);
    for (const row of await admin.locator('tbody tr[data-testid^="course-row-"]').all()) {
      const name = flat(await row.locator("p").first().innerText());
      const toggle = row.getByRole("switch");
      if (!/^QA26 (?!F-|AUTOOFF)/.test(name) || !(await toggle.count())) continue;
      if ((await toggle.getAttribute("aria-checked")) === "true") {
        await toggle.click();
        await expect(toggle).toHaveAttribute("aria-checked", "false");
      }
    }
    if (!(await admin.getByTestId("pagination-link-selanjutnya").count())) break;
  }
  await admin.context().close();
}

// Signs the test's own page (the one that records video) in as the given actor.
export async function actAs(page: Page, actor: Actor, accept = true) {
  await page.context().clearCookies();
  if (actor !== "anon") {
    const state = JSON.parse(readFileSync(authStatePath(actor), "utf8"));
    await page.context().addCookies(state.cookies);
  }
  page.removeAllListeners("dialog");
  page.on("dialog", (d) => (accept ? d.accept() : d.dismiss()));
}
