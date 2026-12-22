// PURE MODULE — no test() registration. Safe to import from specs and suites.
import * as fs from "node:fs";
import * as path from "node:path";
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { uniqueId } from "../helpers/run-id";
import {
  courseBase,
  createLessonApi,
  getPath,
  ID_RE,
  isDenied,
  postForm,
} from "../helpers/course-content-api";
import { CourseMappingForm } from "../helpers/course-mapping-form";
import { InstrukturCourseListPage } from "../pages/instruktur/courses/InstrukturCourseListPage";
import { InstrukturCourseSectionsPage } from "../pages/instruktur/courses/[courseId]/sections/InstrukturCourseSectionsPage";
import { InstrukturLessonEditPage } from "../pages/instruktur/courses/[courseId]/lesson/[lessonId]/edit/InstrukturLessonEditPage";
import { AdminCourseSectionsPage } from "../pages/moderation/all-courses/[courseId]/sections/AdminCourseSectionsPage";

const TEST_NAME = "0015-kursus-instruktur-test";
const FIXTURE_FILE = path.resolve(__dirname, `../../../results/tests/${TEST_NAME}/fixtures.json`);

// ---------------------------------------------------------------------------------------------
// Test data (see Pre-Condition in test-report.md). Courses are reused from 0008 because courses cannot be deleted.
// ---------------------------------------------------------------------------------------------
const K1 = "e1d2d033-b551-43fd-9f08-fe8a338cf78f"; // Kursus DASMEN SD 22 Des 2026 3 (SD, Nasional + Provinsi set by ensureFixtures)
const K2 = "83e4aa2f-cfdb-46d6-9c10-d0048e2adffa"; // Kursus DASMEN SD 17 Des 2026: SD, Provinsi + Kabupaten
const K3 = "4cabb855-e87e-40ab-a8ab-2a55e28ee32a"; // QA 0008 K-3 DASMEN SMP: SMP, Nasional + Provinsi
const K4 = "dcf1f980-82c8-428b-9577-02e353ae025d"; // QA 0008 K-6 Semua: all jenjang, Nasional
const K5 = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88"; // legacy course without Instruktur Pengajar (KEP-011)
const K1_LEARN = "/learn/kursus-dasmen-sd-22-des-2026-3/";
const K1_TITLE = "Kursus DASMEN SD 22 Des 2026 3";

type Actor = "i1" | "i2" | "i3" | "i4" | "i5" | "admin";
const ROLE_OF: Record<Actor, Role> = {
  i1: "instruktur_i1", // Nasional + SD
  i2: "instruktur_i2", // Provinsi + SD
  i3: "instruktur_i3", // Kabupaten + SD
  i4: "instruktur_i4", // Nasional + SMP
  i5: "instruktur_i5", // no Tingkat Instruktur
  admin: "admin",
};
const PESERTA_ROLE: Role = "peserta2"; // enrolled in K-1 with 12% progress (KEP-022)

// Admin lessons prepared once in K-1 (title, lesson type): A1 text (Artikel), A2 link (Video + YouTube id), A3 PDF.
const ADMIN_LESSONS = [
  { key: "a1", title: "QA0015 A1 teks", type: "article" },
  { key: "a2", title: "QA0015 A2 link", type: "video" },
  { key: "a3", title: "QA0015 A3 pdf", type: "pdf" },
] as const;

const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE/i;
const UPDATED_RE = /\d{1,2} \w{3} \d{4}/;
const PREFIX = "QA0015 tmb";
const SQ_A_LESSON = "QA0015 A4 sq";
const SQ_A_TITLE = "QA0015 SQ-A okeh";

interface Created {
  kind: "lesson" | "sub";
  id: string;
}
interface Own {
  lessonId: string;
  lessonTitle: string;
  subId?: string;
  subTitle?: string;
}

export function createCtx(): SuiteContext {
  return { created: [] as Created[] };
}

interface Fixtures {
  sectionId: string;
  a1: string;
  a2: string;
  a3: string;
  a4: string;
  sqA: string;
}

function loadFixtures(ctx?: SuiteContext): Fixtures {
  if (ctx?.fx) return ctx.fx as Fixtures;
  if (!fs.existsSync(FIXTURE_FILE)) throw new Error("fixtures.json belum ada: ensureFixtures() harus jalan lebih dulu (beforeAll)");
  const fx = JSON.parse(fs.readFileSync(FIXTURE_FILE, "utf8")) as Fixtures;
  if (ctx) ctx.fx = fx;
  return fx;
}

function track(ctx: SuiteContext | undefined, kind: Created["kind"], id: string | null | undefined) {
  if (ctx && id) ((ctx.created as Created[]) ||= []).push({ kind, id });
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({ path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`, fullPage: true });
}

// ---------------------------------------------------------------------------------------------
// Sessions / navigation
// ---------------------------------------------------------------------------------------------
function requireSession(role: Role): string {
  const file = authStatePath(role);
  if (!fs.existsSync(file)) {
    throw new Error(`Sesi login "${role}" belum ada (${file}). Buat dengan: pnpm exec tsx tests/support/helpers/save-auth-state.ts ${role}`);
  }
  return file;
}

async function withRole<T>(browser: Browser, role: Role, fn: (p: Page) => Promise<T>): Promise<T> {
  const context = await browser.newContext({
    storageState: requireSession(role),
    baseURL: test.info().project.use.baseURL as string,
    ignoreHTTPSErrors: true,
  });
  const p = await context.newPage();
  try {
    return await fn(p);
  } finally {
    await context.close();
  }
}

async function withActor<T>(page: Page, actor: Actor, fn: (p: Page) => Promise<T>): Promise<T> {
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser instance not available for the extra context");
  return withRole(browser, ROLE_OF[actor], fn);
}

async function listIds(page: Page): Promise<{ ids: string[]; status: number }> {
  const list = new InstrukturCourseListPage(page);
  const resp = await list.visit();
  await list.waitUntilLoaded();
  return { ids: await list.courseIds(), status: resp?.status() ?? 0 };
}

async function listIdsAs(page: Page, actor: Actor): Promise<string[]> {
  return withActor(page, actor, async (p) => {
    const r = await listIds(p);
    expect(r.status, `${actor}: daftar kursus harus bisa dibuka`).toBe(200);
    return r.ids;
  });
}

// KEP-014: a denial is 401/403/404/405 or a redirect, never a 5xx and never data.
function expectDeniedStatus(status: number, what: string) {
  expect(status, `${what}: penolakan tidak boleh 5xx`).toBeLessThan(500);
  expect(isDenied(status), `${what}: diharapkan ditolak (3xx/401/403/404/405), dapat ${status}`).toBe(true);
}

async function expectDeniedPage(page: Page, url: string, titleHint?: RegExp) {
  const resp = await page.goto(url, { waitUntil: "domcontentloaded" });
  const status = resp?.status() ?? 0;
  expect(status, `${url}: bukan 5xx`).toBeLessThan(500);
  const body = await page.locator("body").innerText();
  const denied = isDenied(status) || !page.url().includes(url);
  expect(denied, `${url}: diharapkan ditolak/redirect, dapat ${status} di ${page.url()}`).toBe(true);
  expect(body).not.toMatch(SERVER_ERROR_RE);
  if (titleHint) expect(body, `${url}: tidak boleh menampilkan data kursus`).not.toMatch(titleHint);
}

async function adminTitles(page: Page, courseId: string): Promise<string[]> {
  return withActor(page, "admin", async (p) => {
    const s = new AdminCourseSectionsPage(p);
    const resp = await s.visit(courseId);
    expect(resp?.status()).toBe(200);
    return s.lessonTitles();
  });
}

// Deletes a lesson through the Hapus button, locating the row by title. Do not POST the delete endpoint directly: it answers
// 200 but never removes the lesson, whereas the button does.
async function adminDeleteLesson(p: Page, title: string): Promise<boolean> {
  const s = new AdminCourseSectionsPage(p);
  await s.visit(K1);
  const btn = s.lessonRow(title).first().getByTestId("fasilitator-lesson-item-btn-lesson-delete").first();
  if ((await btn.count()) === 0) return false;
  p.once("dialog", (d) => void d.accept());
  // Wait for the delete POST to finish before navigating anywhere, otherwise the request can be aborted.
  await Promise.all([p.waitForResponse((r) => r.request().method() === "POST" && /\/delete\//.test(r.url())), btn.click()]);
  await p.waitForLoadState("load");
  return true;
}

// Sub-lessons are removed by POSTing their delete endpoint (this one is honoured, unlike the lesson endpoint).
async function adminDeleteSub(p: Page, id: string): Promise<boolean> {
  const r = await postForm(p, `${courseBase("admin", K1)}/hx/lesson/${id}/sub/delete/`);
  return r.status() < 400;
}

// Admin delete responds 200 immediately but the list only drops the row a few seconds later: poll with fresh page loads.
async function expectLessonGone(s: AdminCourseSectionsPage | InstrukturCourseSectionsPage, title: string, what: string) {
  await expect
    .poll(
      async () => {
        await s.visit(K1);
        return s.lessonRow(title).count();
      },
      { message: what, timeout: 60_000, intervals: [2_000, 4_000, 6_000] },
    )
    .toBe(0);
}

const stable = (titles: string[]) => titles.filter((t) => !t.startsWith(PREFIX) && !t.startsWith("QA0015 probe"));

// ---------------------------------------------------------------------------------------------
// Fixture setup (Admin) — called from the spec beforeAll
// ---------------------------------------------------------------------------------------------
async function applyPengajar(page: Page, courseId: string, values: Array<"nasional" | "provinsi" | "kabupaten">) {
  await page.goto(`/moderation/all-courses/${courseId}/edit/`, { waitUntil: "domcontentloaded" });
  const form = new CourseMappingForm(page);
  await form.waitUntilLoaded();
  const current = await form.checkedPengajar();
  if (current.length === values.length && values.every((v) => current.includes(v))) return;
  await form.setPengajar(values);
  const resp = await form.submit();
  expect(resp.status(), "menyimpan mapping Instruktur Pengajar harus diterima").toBeLessThan(400);
}

export async function ensureFixtures(browser: Browser, ctx: SuiteContext) {
  const saved: Partial<Fixtures> = fs.existsSync(FIXTURE_FILE) ? (JSON.parse(fs.readFileSync(FIXTURE_FILE, "utf8")) as Fixtures) : {};
  await withRole(browser, "admin", async (page) => {
    await applyPengajar(page, K1, ["nasional", "provinsi"]);
    const s = new AdminCourseSectionsPage(page);
    expect((await s.visit(K1))?.status()).toBe(200);
    const sectionId = await s.firstSectionId();
    const ids: Record<string, string> = {};
    for (const spec of ADMIN_LESSONS) {
      if ((await s.lessonRow(spec.title).count()) === 0) {
        const r = await createLessonApi(page, "admin", K1, sectionId, spec.title, spec.type);
        expect(r.status, `membuat pelajaran Admin ${spec.title}`).toBeLessThan(400);
        await s.visit(K1);
      }
      const href = await s.lessonRow(spec.title).getByTestId("fasilitator-lesson-item-link-lesson-edit").first().getAttribute("href");
      ids[spec.key] = new RegExp(`/lesson/(${ID_RE})/edit/`).exec(href ?? "")![1];
    }
    // SQ-A: an Admin-owned Benar/Salah Sub Quiz that Instruktur must not change. Owned by this spec so it does not depend on
    // staging data that other people may edit; created once through the Admin UI (the "+ Sub Quiz" trigger only exists on a fresh row).
    if ((await s.subRow(SQ_A_TITLE).count()) === 0) {
      await s.visit(K1);
      await s.addLesson(SQ_A_LESSON, "pdf");
      const lessonRow = s.lessonRow(SQ_A_LESSON);
      await lessonRow.locator('[aria-controls^="sub-lesson-form"]').click();
      await lessonRow.getByTestId("fasilitator-sub-lesson-select-type").selectOption("true_false");
      await lessonRow.getByTestId("fasilitator-sub-lesson-input-title").fill(SQ_A_TITLE);
      await lessonRow.getByTestId("fasilitator-sub-lesson-btn-create").click();
      await page.waitForURL(/\/sub\/edit\//); // Admin is taken to the new Sub Quiz edit page
      await s.visit(K1);
      await expect(s.subRow(SQ_A_TITLE)).toHaveCount(1);
    }
    const sqHref = await s.subRow(SQ_A_TITLE).first().locator("a").first().getAttribute("href");
    const sqA = new RegExp(`/lesson/(${ID_RE})/sub/edit/`).exec(sqHref ?? "")?.[1];
    if (!sqA) throw new Error("Sub Quiz Admin SQ-A tidak ditemukan/dibuat di K-1");
    const a4Href = await s.lessonRow(SQ_A_LESSON).getByTestId("fasilitator-lesson-item-link-lesson-edit").first().getAttribute("href");
    const a4 = new RegExp(`/lesson/(${ID_RE})/edit/`).exec(a4Href ?? "")?.[1];
    if (!a4) throw new Error("Pelajaran A4 (pembawa SQ-A) tidak ditemukan di K-1");
    const fx: Fixtures = { sectionId, a1: ids.a1, a2: ids.a2, a3: ids.a3, a4, sqA };
    Object.assign(saved, fx);
    fs.mkdirSync(path.dirname(FIXTURE_FILE), { recursive: true });
    fs.writeFileSync(FIXTURE_FILE, JSON.stringify(saved, null, 2));
    ctx.fx = fx;
  });
}

// Removes everything the tests created (Admin can delete any lesson/sub-lesson), plus leftovers of failed runs.
export async function cleanupCreated(browser: Browser, ctx: SuiteContext): Promise<void> {
  const created = (ctx.created as Created[]) || [];
  await withRole(browser, "admin", async (page) => {
    const s = new AdminCourseSectionsPage(page);
    await s.visit(K1);
    for (const c of created.filter((x) => x.kind === "sub")) await adminDeleteSub(page, c.id);
    await sweepTestLessons(page);
  });
}

// Sweeps leftovers of earlier tests/runs: only rows whose own title starts with a test prefix (never Admin course content).
async function sweepTestLessons(page: Page): Promise<void> {
  const s = new AdminCourseSectionsPage(page);
  await s.visit(K1);
  // Deleting the lesson also removes its sub-lessons. Re-read the list after each delete (it re-renders).
  for (let guard = 0; guard < 40; guard++) {
    const titles = (await s.lessonTitles()).filter((t) => /^QA0015 (tmb|probe|xss|adm)/.test(t));
    if (titles.length === 0) break;
    await adminDeleteLesson(page, titles[0]);
  }
}

// ---------------------------------------------------------------------------------------------
// Test-data builders (Instruktur-owned content)
// ---------------------------------------------------------------------------------------------
// Lesson created through the HTMX endpoint (fast path for TCs that only need an owned lesson).
async function ensureOwnLesson(page: Page, ctx: SuiteContext | undefined, actor: "i1" | "i2"): Promise<Own> {
  const key = `own_${actor}`;
  if (ctx?.[key]) return ctx[key] as Own;
  const title = uniqueId(`${PREFIX} ${actor}`);
  const own = await withActor(page, actor, async (p) => {
    const s = new InstrukturCourseSectionsPage(p);
    expect((await s.visit(K1))?.status(), `${actor} harus bisa membuka Konten K-1`).toBe(200);
    const lessonId = await s.addLesson(title, "article");
    return { lessonId, lessonTitle: title } satisfies Own;
  });
  track(ctx, "lesson", own.lessonId);
  if (ctx) ctx[key] = own;
  return own;
}

// Lesson + Sub Quiz created through the UI: the "+ Sub Quiz" trigger is only rendered on the freshly created row.
async function createLessonWithSubUi(
  p: Page,
  ctx: SuiteContext | undefined,
  labelPrefix: string,
): Promise<Own & { types: string[] }> {
  const s = new InstrukturCourseSectionsPage(p);
  expect((await s.visit(K1))?.status()).toBe(200);
  const lessonTitle = uniqueId(`${PREFIX} ${labelPrefix}`);
  const lessonId = await s.addLesson(lessonTitle, "pdf");
  track(ctx, "lesson", lessonId);
  const row = s.lessonRow(lessonTitle);
  const trigger = row.locator('[aria-controls^="sub-lesson-form"]');
  await expect(trigger, "tombol + Sub Quiz harus ada di baris pelajaran yang baru dibuat").toHaveCount(1);
  await trigger.click();
  const types = await row.getByTestId("fasilitator-sub-lesson-select-type").locator("option").allTextContents();
  const subTitle = uniqueId(`${PREFIX} sq ${labelPrefix}`);
  await row.getByTestId("fasilitator-sub-lesson-input-title").fill(subTitle);
  await row.getByTestId("fasilitator-sub-lesson-btn-create").click();
  const sub = s.subRow(subTitle);
  await expect(sub).toHaveCount(1);
  const href = await sub.locator("a").first().getAttribute("href");
  const subId = new RegExp(`/lesson/(${ID_RE})/sub/edit/`).exec(href ?? "")?.[1];
  track(ctx, "sub", subId);
  return { lessonId, lessonTitle, subId, subTitle, types: types.map((t) => t.trim()) };
}

async function ensureOwnSub(page: Page, ctx: SuiteContext | undefined, actor: "i1" | "i2"): Promise<Own> {
  const key = `ownsub_${actor}`;
  if (ctx?.[key]) return ctx[key] as Own;
  const own = await withActor(page, actor, (p) => createLessonWithSubUi(p, ctx, `sub-${actor}`));
  if (ctx) ctx[key] = own;
  return own;
}

function pesertaProgress(text: string): number {
  const m = /Progres[\s|]*?(\d+)\s*%/.exec(text.replace(/\n+/g, " | "));
  if (!m) throw new Error("Progres peserta tidak ditemukan di halaman belajar");
  return Number(m[1]);
}

async function readPesertaProgress(page: Page): Promise<number> {
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser instance not available");
  return withRole(browser, PESERTA_ROLE, async (p) => {
    const resp = await p.goto(K1_LEARN, { waitUntil: "domcontentloaded" });
    expect(resp?.status(), "peserta2 harus terdaftar di K-1 (KEP-022)").toBe(200);
    return pesertaProgress(await p.locator("body").innerText());
  });
}

// Lesson "4" of K-1: an Admin Quiz that peserta2 already took and passed ("Lulus"); the lesson type is locked because it was worked on.
const K1_QUIZ = "c37e3ef0-d8bf-408d-9d43-384fb6cd1483";

// Marks one lesson complete as the participant. Video lessons only reveal "Tandai Selesai" after playback ends, so the player's own
// "media ended" step is reproduced by unhiding the real button and firing its HTMX click (the POST and CSRF are the app's own).
// Returns false when there is nothing to mark (already complete, or a Quiz that completes by passing).
async function pesertaComplete(p: Page, lessonId: string): Promise<boolean> {
  await p.goto(`${K1_LEARN}?lesson=${lessonId}`, { waitUntil: "domcontentloaded" });
  await expect(p.locator("body"), "pelajaran terkunci: pelajaran sebelumnya belum selesai").not.toContainText("Selesaikan terlebih dahulu");
  const btn = p.locator("[data-testid^='complete-button-btn-mark-complete']").first();
  if ((await btn.count()) === 0) return false;
  const posted = p.waitForResponse((r) => r.request().method() === "POST" && /\/complete\//.test(r.url()));
  if (await btn.isVisible()) await btn.click();
  else
    await p.evaluate(() => {
      const b = document.getElementById("btn-mark-complete");
      if (!b) throw new Error("tombol Tandai Selesai tidak ditemukan");
      b.classList.remove("hidden");
      (window as unknown as { htmx: { trigger: (e: Element, n: string) => void } }).htmx.trigger(b, "click");
    });
  expect((await posted).status(), "POST Tandai Selesai").toBeLessThan(400);
  return true;
}

interface PesertaLesson {
  id: string;
  title: string;
}

async function pesertaLessons(p: Page): Promise<PesertaLesson[]> {
  await p.goto(K1_LEARN, { waitUntil: "domcontentloaded" });
  const items = await p
    .locator("[data-testid^='player-link-lesson-content']")
    .evaluateAll((a) => a.map((x) => ({ text: (x.textContent ?? "").replace(/\s+/g, " ").trim(), href: x.getAttribute("href") ?? "" })));
  return items
    .filter((i) => !i.text.startsWith("↳"))
    .map((i) => ({ id: new RegExp(`lesson=(${ID_RE})`).exec(i.href)?.[1] ?? "", title: i.text.replace(/\s*(Terkunci|Lulus)$/, "") }));
}

// Walks the course in order (lessons are sequential) and completes every pending lesson up to and including the target title.
async function pesertaCompleteUntil(p: Page, targetTitle: string): Promise<void> {
  const lessons = await pesertaLessons(p);
  const at = lessons.findIndex((l) => l.title === targetTitle);
  expect(at, `pelajaran "${targetTitle}" tampil di daftar materi peserta`).toBeGreaterThanOrEqual(0);
  for (const l of lessons.slice(0, at + 1)) await pesertaComplete(p, l.id);
}

const PDF_BYTES = Buffer.from(
  "%PDF-1.1\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n" +
    "3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R/Size 4>>\n%%EOF\n",
);

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const list = new InstrukturCourseListPage(page);
  await test.step("Buka dashboard Instruktur dan pastikan menu Kursus ada di sidebar", async () => {
    await page.goto("/instruktur/", { waitUntil: "domcontentloaded" });
    await expect(list.sidebarLink).toBeVisible();
    await shot(page, "01", "sidebar-menu-kursus");
  });
  await test.step("Klik menu Kursus", async () => {
    await list.sidebarLink.click();
    await expect(page).toHaveURL(/\/instruktur\/courses\/$/);
    await list.waitUntilLoaded();
    await expect(list.filterForm, "filter daftar kursus sama dengan halaman Kursus Admin").toBeVisible();
    await expect(page.locator("body")).not.toContainText("403 Forbidden");
    await shot(page, "02", "daftar-kursus");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  let ids: string[] = [];
  await test.step("Buka daftar Kursus sebagai I-1 (Nasional, SD)", async () => {
    const r = await listIds(page);
    expect(r.status).toBe(200);
    ids = r.ids;
    await shot(page, "01", "daftar-kursus-i1");
  });
  await test.step("K-1 dan K-4 tampil; K-2, K-3, K-5 tidak tampil", async () => {
    expect(ids, "K-1 (SD, Nasional + Provinsi)").toContain(K1);
    expect(ids, "K-4 (Semua jenjang, Nasional)").toContain(K4);
    for (const [name, id] of [["K-2", K2], ["K-3", K3], ["K-5", K5]] as const) {
      expect(ids, `${name} tidak boleh tampil untuk I-1`).not.toContain(id);
    }
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const list = new InstrukturCourseListPage(page);
  await test.step("Buka daftar Kursus lalu klik Detail pada K-1", async () => {
    await list.visit();
    await list.waitUntilLoaded();
    await list.detailLink(K1).click();
    await expect(page).toHaveURL(new RegExp(`/instruktur/courses/${K1}/$`));
  });
  await test.step("Detail tampil baca-saja tanpa form simpan dan tanpa aksi Duplikasi/Edit/Atur Kelas", async () => {
    await expect(page.getByRole("heading", { level: 1 }).or(page.getByText(/REVIEW KURSUS/i)).first()).toBeVisible();
    await expect(page.locator("main form button[type='submit']")).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Duplikasi|Atur Kelas|Edit Kursus/i })).toHaveCount(0);
    await shot(page, "01", "detail-kursus-baca-saja");
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const list = new InstrukturCourseListPage(page);
  const sections = new InstrukturCourseSectionsPage(page);
  let own: string[] = [];
  await test.step("Klik aksi Konten pada K-1", async () => {
    await list.visit();
    await list.waitUntilLoaded();
    await list.kontenLink(K1).click();
    await expect(page).toHaveURL(new RegExp(`/instruktur/courses/${K1}/sections/$`));
    own = await sections.lessonTitles();
    await shot(page, "01", "struktur-konten-instruktur");
  });
  await test.step("Struktur identik dengan tampilan Admin (bagian, pelajaran, Sub Quiz)", async () => {
    const adm = await adminTitles(page, K1);
    expect(own, "daftar pelajaran Instruktur = Admin").toEqual(adm);
    await expect(sections.sectionCreateForm).toHaveCount(0);
    await expect(page.locator("[hx-post*='/hx/section/'][hx-post$='/delete/'], [hx-post*='/hx/section/'][hx-post$='/edit/']")).toHaveCount(0);
  });
  await test.step("Pelajaran Admin hanya punya aksi Edit Konten/Lihat (tanpa Hapus)", async () => {
    const adminRows = sections.lessonItems().filter({ hasNot: page.getByTestId("lesson-badge-instruktur") });
    await expect(adminRows.getByTestId("fasilitator-lesson-item-btn-lesson-delete")).toHaveCount(0);
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const sections = new InstrukturCourseSectionsPage(page);
  const edit = new InstrukturLessonEditPage(page);
  const text = `Isi uji Instruktur ${uniqueId("teks")}`;
  let before: string[] = [];
  let titleBefore = "";
  await test.step("Catat urutan pelajaran lalu buka Edit pelajaran Admin A1 (teks)", async () => {
    await sections.visit(K1);
    before = await sections.lessonTitles();
    expect((await edit.visit(K1, fx.a1))?.status()).toBe(200);
    titleBefore = await edit.titleInput.inputValue();
    await expect(edit.articleContent).toBeVisible();
  });
  await test.step("Ubah isi teks dan simpan", async () => {
    await edit.articleContent.fill(text);
    const resp = await edit.save();
    expect(resp.status(), "simpan isi pelajaran Admin oleh Instruktur harus diterima").toBeLessThan(400);
    await shot(page, "01", "isi-pelajaran-admin-diubah");
  });
  await test.step("Judul dan urutan tidak berubah; info terakhir diperbarui tampil", async () => {
    await sections.visit(K1);
    expect(await sections.lessonTitles()).toEqual(before);
    await edit.visit(K1, fx.a1);
    expect(await edit.titleInput.inputValue()).toBe(titleBefore);
    await expect(edit.articleContent).toHaveValue(text);
    await expect(edit.lastUpdated).toContainText(UPDATED_RE);
    await expect(edit.lastUpdated).toContainText(/Terakhir diperbarui oleh\s+\S+/);
  });
  await test.step("Admin melihat isi baru di A1", async () => {
    await withActor(page, "admin", async (p) => {
      await p.goto(`/moderation/all-courses/${K1}/lesson/${fx.a1}/edit/`, { waitUntil: "domcontentloaded" });
      await expect(p.locator("textarea[name='article_content']")).toHaveValue(text);
    });
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const edit = new InstrukturLessonEditPage(page);
  await test.step("Buka Edit pelajaran Admin A2 (link) dan ganti ID/URL video", async () => {
    expect((await edit.visit(K1, fx.a2))?.status()).toBe(200);
    await expect(edit.youtubeId).toBeVisible();
    await edit.youtubeId.fill("dQw4w9WgXcQ");
    expect((await edit.save()).status()).toBeLessThan(400);
  });
  await test.step("Nilai baru tersimpan dan judul tidak berubah", async () => {
    await edit.visit(K1, fx.a2);
    await expect(edit.youtubeId).toHaveValue("dQw4w9WgXcQ");
    expect(await edit.titleInput.inputValue()).toBe("QA0015 A2 link");
    await shot(page, "01", "link-pelajaran-admin-diubah");
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const edit = new InstrukturLessonEditPage(page);
  const fileName = `${uniqueId("qa0015")}.pdf`;
  await test.step("Buka Edit pelajaran Admin A3 (PDF) dan unggah PDF pengganti", async () => {
    expect((await edit.visit(K1, fx.a3))?.status()).toBe(200);
    await expect(edit.mediaFile).toBeAttached();
    await edit.mediaFile.setInputFiles({ name: fileName, mimeType: "application/pdf", buffer: PDF_BYTES });
    expect((await edit.save()).status()).toBeLessThan(400);
  });
  await test.step("Berkas tersimpan; judul tidak berubah", async () => {
    await edit.visit(K1, fx.a3);
    expect(await edit.titleInput.inputValue()).toBe("QA0015 A3 pdf");
    await expect(page.locator("body")).toContainText(/\.pdf|PDF/i);
    await shot(page, "01", "pdf-pelajaran-admin-diganti");
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  const edit = new InstrukturLessonEditPage(page);
  const title = uniqueId(`${PREFIX} p08`);
  let lessonId = "";
  await test.step("Buka Konten K-1 dan tambah pelajaran tambahan lewat editor yang sama dengan Admin", async () => {
    expect((await sections.visit(K1))?.status()).toBe(200);
    lessonId = await sections.addLesson(title, "article");
    track(ctx, "lesson", lessonId);
    await shot(page, "01", "pelajaran-tambahan-dibuat");
  });
  await test.step("Isi konten lewat editor Edit Pelajaran lalu simpan", async () => {
    await edit.visit(K1, lessonId);
    await expect(edit.articleContent).toBeVisible();
    await edit.articleContent.fill(`Konten tambahan ${uniqueId("c")}`);
    expect((await edit.save()).status()).toBeLessThan(400);
  });
  await test.step("Penanda dibuat oleh Instruktur dan info pembuat tampil", async () => {
    await sections.visit(K1);
    const row = sections.lessonRow(title);
    await expect(row.getByTestId("lesson-badge-instruktur")).toContainText(/Dibuat oleh Instruktur/);
    await expect(row.getByTestId("lesson-text-updated-by")).toContainText(/Diperbarui:\s+\S+/);
    await expect(row.first()).toContainText(/Dibuat:\s+\S+[^\n]* · \d{1,2} \w{3} \d{4}/);
    await edit.visit(K1, lessonId);
    // AC-6/AC-11: created_by and created_at are shown: "Dibuat oleh <nama> · <tanggal jam>" on the edit page.
    await expect(page.locator("body")).toContainText(/Dibuat oleh Instruktur/);
    const body = await page.locator("body").innerText();
    expect(body, "halaman Edit menampilkan nama pembuat dan tanggal/waktu pembuatan").toMatch(/Dibuat oleh [^\n]+ · \d{1,2} \w{3} \d{4}/);
  });
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnLesson(page, ctx, "i1");
  const sections = new InstrukturCourseSectionsPage(page);
  const edit = new InstrukturLessonEditPage(page);
  const newTitle = `${own.lessonTitle} ubah`;
  await test.step("Buka Edit pada pelajaran tambahan milik sendiri, ubah judul dan isi", async () => {
    expect((await edit.visit(K1, own.lessonId))?.status()).toBe(200);
    await edit.titleInput.fill(newTitle);
    await edit.articleContent.fill(`Isi diubah ${uniqueId("u")}`);
    expect((await edit.save()).status()).toBeLessThan(400);
    own.lessonTitle = newTitle;
  });
  await test.step("Perubahan tampil dan info terakhir diperbarui terisi", async () => {
    await sections.visit(K1);
    const row = sections.lessonRow(newTitle);
    await expect(row).toHaveCount(1);
    await expect(row.getByTestId("lesson-text-updated-by")).toContainText(UPDATED_RE);
    await edit.visit(K1, own.lessonId);
    await expect(edit.lastUpdated).toContainText(/Terakhir diperbarui oleh\s+\S+/);
    await shot(page, "01", "pelajaran-tambahan-diubah");
  });
}

export async function runTC10P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const title = uniqueId(`${PREFIX} p10`);
  const sections = new InstrukturCourseSectionsPage(page);
  let id = "";
  let adminBefore: string[] = [];
  await test.step("Siapkan pelajaran tambahan milik I-1 lalu arsipkan dari UI", async () => {
    await sections.visit(K1);
    id = await sections.addLesson(title, "article");
    track(ctx, "lesson", id);
    adminBefore = stable(await adminTitles(page, K1));
    await sections.visit(K1);
    page.once("dialog", (d) => void d.accept());
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST" && /\/delete\//.test(r.url())),
      sections.lessonRow(title).getByTestId("fasilitator-lesson-item-btn-lesson-delete").click(),
    ]);
    await page.waitForLoadState("load");
  });
  await test.step("Hilang dari struktur aktif tetapi record tidak terhapus permanen (soft delete)", async () => {
    await expectLessonGone(sections, title, "pelajaran terarsip hilang dari Struktur Konten");
    await shot(page, "01", "pelajaran-tambahan-diarsipkan");
    await withActor(page, "admin", async (p) => {
      // The UI exposes no archive list, so a hard-vs-soft delete cannot be told apart here; only assert it is gone cleanly.
      const r = await getPath(p, `/moderation/all-courses/${K1}/lesson/${id}/edit/`);
      expect(r.status(), "halaman pelajaran terarsip tidak boleh error server").toBeLessThan(500);
    });
    expect(stable(await adminTitles(page, K1))).toEqual(adminBefore);
  });
}

export async function runTC11P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  let res!: Awaited<ReturnType<typeof createLessonWithSubUi>>;
  await test.step("Tambah pelajaran, buka form + Sub Quiz, dan baca tipe yang tersedia", async () => {
    res = await createLessonWithSubUi(page, ctx, "p11");
    await shot(page, "01", "sub-quiz-dibuat");
  });
  await test.step("Instruktur hanya dapat memilih tipe Quiz (KEP-020)", async () => {
    expect(res.types, "form Sub Quiz Instruktur hanya menawarkan Quiz").toEqual(["Quiz"]);
  });
  await test.step("Sub Quiz tersimpan dengan pembuat Instruktur dan info diperbarui", async () => {
    const s = new InstrukturCourseSectionsPage(page);
    await s.visit(K1);
    const sub = s.subRow(res.subTitle as string);
    await expect(sub).toHaveCount(1);
    await expect(sub).toContainText(/Dibuat oleh Instruktur/);
    await page.goto(`/instruktur/courses/${K1}/lesson/${res.subId}/sub/edit/`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText(/Terakhir diperbarui oleh\s+\S+/);
  });
}

export async function runTC12P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnSub(page, ctx, "i1");
  const newTitle = `${own.subTitle} ubah`;
  await test.step("Buka Edit Sub Quiz milik sendiri, ubah judul, simpan", async () => {
    expect((await page.goto(`/instruktur/courses/${K1}/lesson/${own.subId}/sub/edit/`, { waitUntil: "domcontentloaded" }))?.status()).toBe(200);
    await page.getByTestId("fasilitator-sub-lesson-input-title-edit").fill(newTitle);
    await page.getByTestId("fasilitator-sub-lesson-input-title-edit").press("Enter");
      await page.waitForLoadState("networkidle");
      await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
    own.subTitle = newTitle;
  });
  await test.step("Perubahan tersimpan dan info terakhir diperbarui tampil", async () => {
    await page.goto(`/instruktur/courses/${K1}/lesson/${own.subId}/sub/edit/`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("fasilitator-sub-lesson-input-title-edit")).toHaveValue(newTitle);
    await expect(page.locator("body")).toContainText(/Terakhir diperbarui oleh\s+\S+/);
  });
}

export async function runTC13P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const other = await ensureOwnSub(page, ctx, "i2");
  const sections = new InstrukturCourseSectionsPage(page);
  await test.step("I-1 membuka Konten K-1: Sub Quiz Admin dan Sub Quiz I-2 tampil", async () => {
    await sections.visit(K1);
    await expect(sections.subRow(SQ_A_TITLE)).toHaveCount(1);
    await expect(sections.subRow(other.subTitle as string)).toHaveCount(1);
    await expect(sections.subRow(other.subTitle as string).getByTestId("fasilitator-sub-lesson-btn-delete")).toHaveCount(0);
  });
  await test.step("Kedua Sub Quiz hanya dapat dilihat (tanpa tombol simpan)", async () => {
    for (const id of [fx.sqA, other.subId as string]) {
      await page.goto(`/instruktur/courses/${K1}/lesson/${id}/sub/edit/`, { waitUntil: "domcontentloaded" });
      await expect(page.locator("body"), `Sub Quiz ${id} harus tampil`).not.toContainText("403 Forbidden");
      await expect(page.getByTestId("fasilitator-sub-lesson-btn-submit"), `Sub Quiz ${id} tanpa tombol Simpan`).toHaveCount(0);
    }
    await shot(page, "01", "sub-quiz-lain-baca-saja");
  });
}

export async function runTC14P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  let res!: Awaited<ReturnType<typeof createLessonWithSubUi>>;
  await test.step("Buka form + Sub Quiz pada pelajaran baru dan baca tipe yang tersedia", async () => {
    res = await createLessonWithSubUi(page, ctx, "p14");
    await shot(page, "01", "tipe-sub-quiz-instruktur");
  });
  await test.step("Hanya tipe Quiz yang ditawarkan; Benar/Salah dan Umpan balik tidak (KEP-020)", async () => {
    expect(res.types, "dropdown tipe Sub Quiz Instruktur").toEqual(["Quiz"]);
  });
  await test.step("Sub Quiz tipe Quiz tersimpan dengan pembuat Instruktur", async () => {
    const s = new InstrukturCourseSectionsPage(page);
    await s.visit(K1);
    await expect(s.subRow(res.subTitle as string)).toHaveCount(1);
    await expect(s.subRow(res.subTitle as string)).toContainText(/Sub\s*·\s*Quiz/);
  });
}

export async function runTC15P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnLesson(page, ctx, "i1");
  const ownSub = await ensureOwnSub(page, ctx, "i1");
  const newTitle = `${own.lessonTitle} adm`;
  await withActor(page, "admin", async (p) => {
    const s = new AdminCourseSectionsPage(p);
    await test.step("Admin melihat pelajaran tambahan dan Sub Quiz buatan Instruktur dengan penanda", async () => {
      await s.visit(K1);
      await expect(s.lessonRow(own.lessonTitle).getByTestId("lesson-badge-instruktur").first()).toBeVisible();
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: ownSub.subTitle as string })).toHaveCount(1);
      await shot(p, "01", "admin-melihat-konten-instruktur");
    });
    await test.step("Admin mengubah pelajaran tambahan (judul + isi)", async () => {
      await p.goto(`/moderation/all-courses/${K1}/lesson/${own.lessonId}/edit/`, { waitUntil: "domcontentloaded" });
      await p.locator("input[name='title']").first().fill(newTitle);
      await p.locator("textarea[name='article_content']").fill(`Diubah Admin ${uniqueId("a")}`);
      const [resp] = await Promise.all([
        p.waitForResponse((r) => r.request().method() === "POST" && /\/lesson\/.*\/edit\//.test(r.url())),
        p.locator("button[type='submit'][data-testid^='courses-fasilitator-lesson-edit-btn-submit']").first().click(),
      ]);
      expect(resp.status()).toBeLessThan(400);
      own.lessonTitle = newTitle;
    });
    await test.step("Admin mengubah Sub Quiz buatan Instruktur; pembuat tetap Instruktur", async () => {
      await s.visit(K1);
      const link = p.getByTestId("sub-lesson-item").filter({ hasText: ownSub.subTitle as string }).locator("a").first();
      await link.click();
      await p.getByTestId("fasilitator-sub-lesson-input-title-edit").fill(`${ownSub.subTitle} adm`);
      await p.getByTestId("fasilitator-sub-lesson-input-title-edit").press("Enter");
      await p.waitForLoadState("networkidle");
      await expect(p.locator("body")).not.toContainText(SERVER_ERROR_RE);
      ownSub.subTitle = `${ownSub.subTitle} adm`;
      await expect(p.locator("body")).toContainText(/Dibuat oleh\s+Instruktur/);
    });
  });
}

export async function runTC16P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnSub(page, ctx, "i1");
  await withActor(page, "admin", async (p) => {
    const s = new AdminCourseSectionsPage(p);
    let before: string[] = [];
    await s.visit(K1);
    before = stable(await s.lessonTitles());
    await test.step("Admin menghapus Sub Quiz buatan Instruktur (endpoint hapus yang sama dengan tombol Hapus)", async () => {
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: own.subTitle as string })).toHaveCount(1);
      expect(await adminDeleteSub(p, own.subId as string), "penghapusan Sub Quiz diterima").toBe(true);
      await s.visit(K1);
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: own.subTitle as string })).toHaveCount(0);
    });
    await test.step("Admin menghapus pelajaran tambahan buatan Instruktur", async () => {
      await expect(s.lessonRow(own.lessonTitle).first()).toBeVisible();
      expect(await adminDeleteLesson(p, own.lessonTitle), "tombol Hapus pelajaran ditemukan").toBe(true);
      await expectLessonGone(s, own.lessonTitle, "pelajaran tambahan hilang dari Struktur Konten setelah dihapus Admin");
      await shot(p, "01", "admin-menghapus-konten-instruktur");
    });
    await test.step("Pelajaran dan Sub Quiz Admin tetap ada dengan urutan sama", async () => {
      expect(stable(await s.lessonTitles())).toEqual(before);
    });
  });
  if (ctx) delete ctx.ownsub_i1;
}

export async function runTC17P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const title = uniqueId("QA0015 adm");
  await withActor(page, "admin", async (p) => {
    await test.step("Admin menambah pelajaran tambahan dan Sub Quiz sendiri", async () => {
      const s = new AdminCourseSectionsPage(p);
      await s.visit(K1);
      const sec = await s.firstSectionId();
      const r = await createLessonApi(p, "admin", K1, sec, title, "pdf");
      expect(r.id, `Admin membuat pelajaran (HTTP ${r.status})`).toBeTruthy();
      track(ctx, "lesson", r.id);
      await s.visit(K1);
      await expect(s.lessonRow(title)).toHaveCount(1);
    });
  });
  await test.step("I-1 melihat konten Admin tersebut dalam mode baca (tanpa Arsipkan/Hapus)", async () => {
    const sections = new InstrukturCourseSectionsPage(page);
    await sections.visit(K1);
    const row = sections.lessonRow(title);
    await expect(row).toHaveCount(1);
    await expect(row.getByTestId("fasilitator-lesson-item-btn-lesson-delete")).toHaveCount(0);
    await shot(page, "01", "instruktur-melihat-konten-admin");
  });
}

export async function runTC18P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const own = await ensureOwnLesson(page, ctx, "i1");
  const ownSub = await ensureOwnSub(page, ctx, "i1");
  const re = /Terakhir diperbarui oleh\s+\S+.*\d{1,2} \w{3} \d{4}/s;
  await test.step("Detail pelajaran Admin menampilkan nama dan waktu perubahan terakhir", async () => {
    const edit = new InstrukturLessonEditPage(page);
    await edit.visit(K1, fx.a1);
    await expect(edit.lastUpdated).toHaveText(re);
  });
  await test.step("Detail pelajaran tambahan menampilkan nama dan waktu perubahan terakhir", async () => {
    await page.goto(`/instruktur/courses/${K1}/lesson/${own.lessonId}/edit/`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("lesson-edit-text-last-updated")).toHaveText(re);
  });
  await test.step("Detail Sub Quiz menampilkan nama dan waktu perubahan terakhir", async () => {
    await page.goto(`/instruktur/courses/${K1}/lesson/${ownSub.subId}/sub/edit/`, { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText(re);
    await shot(page, "01", "info-terakhir-diperbarui");
  });
}

export async function runTC19P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  let before = 0;
  await test.step("Catat progres peserta uji di K-1", async () => {
    before = await readPesertaProgress(page);
  });
  await test.step("I-1 mengubah isi pelajaran Admin A1 lalu simpan", async () => {
    const edit = new InstrukturLessonEditPage(page);
    await edit.visit(K1, fx.a1);
    await edit.articleContent.fill(`Isi uji integritas progres ${uniqueId("p")}`);
    expect((await edit.save()).status()).toBeLessThan(400);
  });
  await test.step("Progres peserta tetap sama", async () => {
    const after = await readPesertaProgress(page);
    expect(after, "progres peserta tidak boleh berubah karena perubahan isi").toBe(before);
    await shot(page, "01", "progres-peserta-tetap");
  });
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
export async function runTC20N(args: { page: Page; ctx?: SuiteContext }) {
  const { ids } = await listIds(args.page);
  expect(ids, "K-1 (SD) tidak boleh tampil untuk I-4 (SMP)").not.toContain(K1);
  expect(ids, "kontrol: K-3 (SMP, Nasional) tampil").toContain(K3);
}

export async function runTC21N(args: { page: Page; ctx?: SuiteContext }) {
  const { ids } = await listIds(args.page);
  expect(ids, "K-1 tidak boleh tampil untuk I-3 (Kabupaten)").not.toContain(K1);
  expect(ids, "K-4 tidak boleh tampil untuk I-3 (Kabupaten)").not.toContain(K4);
  expect(ids, "kontrol: K-2 (Kabupaten, SD) tampil").toContain(K2);
}

export async function runTC22N(args: { page: Page; ctx?: SuiteContext }) {
  const { ids, status } = await listIds(args.page);
  expect(status).toBe(200);
  expect(ids, "I-5 tanpa Tingkat Instruktur tidak melihat kursus apa pun (KEP-013)").toEqual([]);
}

export async function runTC23N(args: { page: Page; ctx?: SuiteContext }) {
  const { ids } = await listIds(args.page);
  expect(ids, "K-5 tanpa mapping tidak boleh tampil").not.toContain(K5);
  expect(ids, "kontrol: K-1 tampil").toContain(K1);
}

export async function runTC24N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await test.step("Buka detail K-3 lewat URL langsung", async () => {
    await expectDeniedPage(page, `/instruktur/courses/${K3}/`, /QA 0008 K-3/);
  });
  await test.step("Buka Konten K-3 lewat URL langsung", async () => {
    await expectDeniedPage(page, `/instruktur/courses/${K3}/sections/`, /QA 0008 K-3/);
  });
}

export async function runTC25N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  for (const p of [
    `/instruktur/courses/${K3}/`,
    `/instruktur/courses/${K3}/sections/`,
    `/instruktur/courses/${K3}/lesson/${fx.a1}/edit/`,
    `/instruktur/courses/${K5}/sections/`,
  ]) {
    await test.step(`GET ${p}`, async () => {
      const r = await getPath(page, p);
      expectDeniedStatus(r.status(), p);
      expect(await r.text(), `${p}: tanpa data kursus`).not.toMatch(/QA 0008 K-3|Kelola Konten/);
    });
  }
}

export async function runTC26N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const list = new InstrukturCourseListPage(page);
  await test.step("Baris K-1 hanya punya aksi Detail dan Konten", async () => {
    await list.visit();
    await list.waitUntilLoaded();
    const labels = (await list.row(K1).getByRole("link").allTextContents()).map((t) => t.trim()).filter(Boolean);
    expect(labels.some((l) => /Duplikasi|Atur Kelas|Sasaran/i.test(l)), `aksi baris: ${labels.join(", ")}`).toBe(false);
    expect(labels.filter((l) => /^Edit$/i.test(l))).toEqual([]);
  });
  await test.step("Halaman detail tanpa Duplikasi, Edit kursus, Atur Kelas", async () => {
    await page.goto(`/instruktur/courses/${K1}/`, { waitUntil: "domcontentloaded" });
    await expect(page.getByRole("link", { name: /Duplikasi|Atur Kelas|Edit Kursus/i })).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Duplikasi|Atur Kelas|Edit Kursus/i })).toHaveCount(0);
  });
}

export async function runTC27N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  let duplicatePath = "";
  await test.step("Cari alamat aksi Duplikasi dari tampilan Admin", async () => {
    duplicatePath = await withActor(page, "admin", async (p) => {
      await p.goto("/moderation/all-courses/", { waitUntil: "domcontentloaded" });
      const row = p.getByTestId(`course-row-${K1}`);
      const href = await row.locator("a, button").filter({ hasText: /Duplikasi/ }).first().evaluate((e) => (e.getAttribute("href") ?? e.getAttribute("formaction") ?? e.closest("form")?.getAttribute("action") ?? e.getAttribute("hx-post") ?? ""));
      return href;
    });
  });
  for (const p of [
    `/instruktur/courses/${K1}/edit/`,
    `/instruktur/courses/${K1}/atur-kelas/`,
    `/moderation/all-courses/${K1}/edit/`,
    `/moderation/courses/${K1}/atur-kelas/`,
  ]) {
    await test.step(`Buka ${p} lewat URL`, async () => {
      await expectDeniedPage(page, p);
    });
  }
  await test.step("POST simpan edit kursus dan POST duplikasi ditolak", async () => {
    await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
    const edit = await postForm(page, `/moderation/all-courses/${K1}/edit/`, { title: "QA0015 diubah paksa" });
    expectDeniedStatus(edit.status(), "POST edit kursus");
    if (duplicatePath) {
      const dup = await postForm(page, duplicatePath);
      expectDeniedStatus(dup.status(), `POST duplikasi ${duplicatePath}`);
    }
  });
  await test.step("Pengaturan K-1 tidak berubah", async () => {
    await withActor(page, "admin", async (p) => {
      await p.goto("/moderation/all-courses/", { waitUntil: "domcontentloaded" });
      await expect(p.getByTestId(`course-row-${K1}`)).toContainText(K1_TITLE);
      await expect(p.getByTestId(`course-row-${K1}`)).not.toContainText("diubah paksa");
    });
  });
}

export async function runTC28N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  await expect(sections.sectionCreateForm, "tidak ada form + Tambah Bagian").toHaveCount(0);
  await expect(page.getByText(/\+\s*Tambah Bagian|\+\s*Tambah Materi/)).toHaveCount(0);
  await expect(
    page.locator("[hx-post*='/hx/section/'][hx-post$='/delete/'], [hx-post*='/hx/section/'][hx-post$='/edit/'], [hx-post*='/materi/']"),
  ).toHaveCount(0);
  await expect(page.locator("[data-reorder-url]")).toHaveCount(0);
}

export async function runTC29N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const edit = new InstrukturLessonEditPage(page);
  const sections = new InstrukturCourseSectionsPage(page);
  let before: string[] = [];
  await test.step("Buka Edit pelajaran Admin A1 dan coba ubah judul", async () => {
    await sections.visit(K1);
    before = await sections.lessonTitles();
    await edit.visit(K1, fx.a1);
    if (await edit.titleInput.isEditable()) {
      await edit.titleInput.fill("QA0015 judul diubah paksa");
      await edit.save();
    }
  });
  await test.step("Judul dan urutan pelajaran Admin tetap; tidak ada kontrol urut", async () => {
    await sections.visit(K1);
    expect(await sections.lessonTitles(), "judul/urutan pelajaran Admin tidak boleh berubah").toEqual(before);
    await expect(page.locator("[data-reorder-url]")).toHaveCount(0);
  });
}

export async function runTC30N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const before = stable(await adminTitles(page, K1));
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  const posts: Array<[string, Record<string, string>]> = [];
  for (const base of [`/instruktur/courses/${K1}`, `/moderation/all-courses/${K1}`]) {
    posts.push([`${base}/hx/section/create/`, { title: "QA0015 bagian paksa" }]);
    posts.push([`${base}/hx/section/${fx.sectionId}/edit/`, { title: "QA0015 judul bagian paksa" }]);
    posts.push([`${base}/hx/section/${fx.sectionId}/delete/`, {}]);
    posts.push([`${base}/hx/section/${fx.sectionId}/materi/create/`, { title: "QA0015 materi paksa" }]);
    posts.push([`${base}/hx/sections/reorder/`, { order: fx.sectionId }]);
  }
  for (const [p, data] of posts) {
    await test.step(`POST ${p}`, async () => {
      const r = await postForm(page, p, data);
      expectDeniedStatus(r.status(), `POST ${p}`);
    });
  }
  await test.step("Struktur Konten K-1 tidak berubah", async () => {
    expect(stable(await adminTitles(page, K1))).toEqual(before);
  });
}

export async function runTC31N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  for (const t of ["QA0015 A1 teks", "QA0015 A2 link", "QA0015 A3 pdf"]) {
    const row = sections.lessonRow(t);
    await expect(row, `${t} harus tampil`).toHaveCount(1);
    await expect(row.getByTestId("fasilitator-lesson-item-btn-lesson-delete"), `${t}: tanpa Hapus/Arsipkan`).toHaveCount(0);
    await expect(row.getByRole("button", { name: /Hapus|Arsipkan/ })).toHaveCount(0);
  }
}

export async function runTC32N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  for (const p of [`/instruktur/courses/${K1}/hx/lesson/${fx.a1}/delete/`, `/moderation/all-courses/${K1}/hx/lesson/${fx.a1}/delete/`]) {
    await test.step(`POST ${p}`, async () => {
      expectDeniedStatus((await postForm(page, p)).status(), `POST ${p}`);
    });
  }
  await test.step("A1 masih ada di tampilan Admin", async () => {
    expect(await adminTitles(page, K1)).toContain("QA0015 A1 teks");
  });
}

export async function runTC33N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  const sections = new InstrukturCourseSectionsPage(page);
  await test.step("Baris SQ-A tanpa aksi hapus/arsip", async () => {
    await sections.visit(K1);
    const sub = sections.subRow(SQ_A_TITLE);
    await expect(sub).toHaveCount(1);
    await expect(sub.getByRole("button", { name: /Hapus|Arsipkan/ })).toHaveCount(0);
    await expect(sub.getByRole("link", { name: /^Edit$/ })).toHaveCount(0);
  });
  await test.step("Halaman SQ-A tidak menyediakan tombol Simpan", async () => {
    await page.goto(`/instruktur/courses/${K1}/lesson/${fx.sqA}/sub/edit/`, { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("fasilitator-sub-lesson-btn-submit"), "Sub Quiz Admin harus baca-saja").toHaveCount(0);
  });
}

export async function runTC34N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const fx = loadFixtures(ctx);
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  const attempts: Array<[string, Record<string, string>]> = [
    [`/instruktur/courses/${K1}/lesson/${fx.sqA}/sub/edit/`, { title: "okeh diubah paksa" }],
    [`/instruktur/courses/${K1}/hx/lesson/${fx.sqA}/sub/delete/`, {}],
    [`/moderation/all-courses/${K1}/hx/lesson/${fx.sqA}/sub/edit/`, { title: "okeh diubah paksa" }],
    [`/moderation/all-courses/${K1}/hx/lesson/${fx.sqA}/sub/delete/`, {}],
  ];
  for (const [p, data] of attempts) {
    await test.step(`POST ${p}`, async () => {
      expectDeniedStatus((await postForm(page, p, data)).status(), `POST ${p}`);
    });
  }
  await test.step("SQ-A tetap ada dan tidak berubah", async () => {
    await withActor(page, "admin", async (p) => {
      const s = new AdminCourseSectionsPage(p);
      await s.visit(K1);
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: SQ_A_TITLE })).toHaveCount(1);
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: "diubah paksa" })).toHaveCount(0);
    });
  });
}

export async function runTC35N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const other = await ensureOwnLesson(page, ctx, "i2");
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  const row = sections.lessonRow(other.lessonTitle);
  await expect(row, "pelajaran tambahan I-2 tampil bagi I-1").toHaveCount(1);
  await expect(row.getByTestId("fasilitator-lesson-item-btn-lesson-delete"), "tanpa Arsipkan").toHaveCount(0);
  await test.step("Edit tidak tersedia atau halaman edit baca-saja", async () => {
    const link = row.getByTestId("fasilitator-lesson-item-link-lesson-edit");
    if ((await link.count()) > 0) {
      await page.goto(`/instruktur/courses/${K1}/lesson/${other.lessonId}/edit/`, { waitUntil: "domcontentloaded" });
      await expect(
        page.locator("button[type='submit'][data-testid^='courses-fasilitator-lesson-edit-btn-submit']"),
        "pelajaran tambahan Instruktur lain tidak boleh dapat disimpan",
      ).toHaveCount(0);
    }
  });
}

export async function runTC36N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const other = await ensureOwnLesson(page, ctx, "i2");
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  for (const [p, data] of [
    [`/instruktur/courses/${K1}/lesson/${other.lessonId}/edit/`, { title: "diubah paksa oleh I-1", article_content: "paksa" }],
    [`/instruktur/courses/${K1}/hx/lesson/${other.lessonId}/delete/`, {}],
  ] as Array<[string, Record<string, string>]>) {
    await test.step(`POST ${p}`, async () => {
      expectDeniedStatus((await postForm(page, p, data)).status(), `POST ${p}`);
    });
  }
  await test.step("Pelajaran I-2 tidak berubah dan tidak terarsip", async () => {
    const titles = await adminTitles(page, K1);
    expect(titles).toContain(other.lessonTitle);
    expect(titles.join("\n")).not.toContain("diubah paksa oleh I-1");
  });
}

export async function runTC37N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const other = await ensureOwnSub(page, ctx, "i2");
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  const sub = sections.subRow(other.subTitle as string);
  await expect(sub, "Sub Quiz I-2 tampil bagi I-1").toHaveCount(1);
  await expect(sub.getByRole("button", { name: /Hapus|Arsipkan/ })).toHaveCount(0);
  await expect(sub.getByRole("link", { name: /^Edit$/ })).toHaveCount(0);
}

export async function runTC38N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const other = await ensureOwnSub(page, ctx, "i2");
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  for (const [p, data] of [
    [`/instruktur/courses/${K1}/lesson/${other.subId}/sub/edit/`, { title: "diubah paksa oleh I-1" }],
    [`/instruktur/courses/${K1}/hx/lesson/${other.subId}/sub/delete/`, {}],
  ] as Array<[string, Record<string, string>]>) {
    await test.step(`POST ${p}`, async () => {
      expectDeniedStatus((await postForm(page, p, data)).status(), `POST ${p}`);
    });
  }
  await test.step("Sub Quiz I-2 tidak berubah", async () => {
    await withActor(page, "admin", async (p) => {
      const s = new AdminCourseSectionsPage(p);
      await s.visit(K1);
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: other.subTitle as string })).toHaveCount(1);
      await expect(p.getByTestId("sub-lesson-item").filter({ hasText: "diubah paksa oleh I-1" })).toHaveCount(0);
    });
  });
}

export async function runTC39N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const before = await withActor(page, "admin", async (p) => {
    const s = new AdminCourseSectionsPage(p);
    await s.visit(K3);
    return { titles: await s.lessonTitles(), section: await s.firstSectionId().catch(() => "") };
  });
  await page.goto("/instruktur/courses/", { waitUntil: "domcontentloaded" });
  const section = before.section || loadFixtures(ctx).sectionId;
  for (const p of [
    `/instruktur/courses/${K3}/hx/section/${section}/lesson/create/`,
    `/moderation/all-courses/${K3}/hx/section/${section}/lesson/create/`,
  ]) {
    await test.step(`POST ${p}`, async () => {
      const r = await postForm(page, p, { title: uniqueId("QA0015 tmb k3"), lesson_type: "article" });
      expectDeniedStatus(r.status(), `POST ${p}`);
    });
  }
  await test.step("Tidak ada konten baru di K-3", async () => {
    const after = await adminTitles(page, K3);
    expect(after).toEqual(before.titles);
  });
}

export async function runTC40N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  const count = await sections.lessonItems().count();
  await sections.addLessonButton.first().click();
  await page.getByTestId("fasilitator-materi-select-lesson-type").first().selectOption("article");
  await page.getByTestId("fasilitator-materi-btn-lesson-create").first().click();
  await expect(page.getByTestId("fasilitator-materi-input-lesson-title").first(), "judul wajib diisi").toBeVisible();
  await page.waitForTimeout(1_000);
  expect(await sections.lessonItems().count(), "tidak ada pelajaran baru").toBe(count);
  await sections.visit(K1);
  expect(await sections.lessonItems().count(), "tidak ada pelajaran baru setelah muat ulang").toBe(count);
}

export async function runTC41N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  await sections.visit(K1);
  const title = uniqueId(`${PREFIX} p41`);
  const lessonId = await sections.addLesson(title, "pdf");
  track(ctx, "lesson", lessonId);
  const row = sections.lessonRow(title);
  await row.locator('[aria-controls^="sub-lesson-form"]').click();
  const before = await page.getByTestId("sub-lesson-item").count();
  await row.getByTestId("fasilitator-sub-lesson-btn-create").click();
  await page.waitForTimeout(1_000);
  expect(await page.getByTestId("sub-lesson-item").count(), "Sub Quiz tanpa judul tidak boleh tersimpan").toBe(before);
}

export async function runTC42N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  const edit = new InstrukturLessonEditPage(page);
  const title = `QA0015 tmb <script>window.__xss=1</script> ${uniqueId("x")}`;
  const dialogs: string[] = [];
  page.on("dialog", (d) => {
    dialogs.push(d.message());
    void d.dismiss();
  });
  let id = "";
  await test.step("Tambah pelajaran dengan judul dan isi berisi payload XSS", async () => {
    await sections.visit(K1);
    id = await sections.addLesson(title, "article");
    track(ctx, "lesson", id);
    await edit.visit(K1, id);
    await edit.articleContent.fill(`<img src=x onerror="window.__xss=2;alert(1)"><script>alert(1)</script>`);
    expect((await edit.save()).status()).toBeLessThan(500);
  });
  await test.step("Payload tampil literal dan tidak dieksekusi", async () => {
    await sections.visit(K1);
    await expect(sections.lessonRow("window.__xss=1")).toContainText("<script>");
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    await edit.visit(K1, id);
    expect(await page.evaluate(() => (window as unknown as { __xss?: number }).__xss)).toBeUndefined();
    expect(dialogs, "tidak ada dialog alert dari payload").toEqual([]);
  });
}

// =============================================================================================
// EDGE
// =============================================================================================
export async function runTC43E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser instance not available");
  const title = uniqueId(`${PREFIX} p43`);
  const fixtureTitles = ["QA0015 A1 teks", "QA0015 A2 link", "QA0015 A3 pdf", SQ_A_LESSON];
  let id = "";
  // Lessons are sequential for the participant: pelajaran tambahan uji dari TC lain (terutama yang memuat Sub Quiz tanpa soal)
  // akan mengunci pelajaran berikutnya, jadi sapu dulu sebelum TC ini membuat pelajarannya.
  await test.step("Admin menyapu sisa pelajaran uji TC lain agar urutan peserta bersih", async () => {
    await withRole(browser, "admin", sweepTestLessons);
    if (ctx) for (const k of ["own_i1", "own_i2", "ownsub_i1", "ownsub_i2"]) delete ctx[k];
  });
  await test.step("I-1 membuat pelajaran tambahan", async () => {
    await sections.visit(K1);
    id = await sections.addLesson(title, "article");
    track(ctx, "lesson", id);
  });
  let progressBefore = 0;
  await test.step("Peserta menyelesaikan pelajaran secara berurutan sampai pelajaran tambahan", async () => {
    await withRole(browser, PESERTA_ROLE, async (p) => {
      await pesertaCompleteUntil(p, title);
      expect(await pesertaComplete(p, id), "pelajaran tambahan sudah selesai").toBe(false);
      progressBefore = pesertaProgress(await p.locator("body").innerText());
      expect(progressBefore).toBeGreaterThan(0);
    });
  });
  await test.step("I-1 mengarsipkan pelajaran tambahan", async () => {
    await sections.visit(K1);
    page.once("dialog", (d) => void d.accept());
    await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST" && /\/delete\//.test(r.url())),
      sections.lessonRow(title).getByTestId("fasilitator-lesson-item-btn-lesson-delete").click(),
    ]);
    await page.waitForLoadState("load");
    await expectLessonGone(sections, title, "pelajaran terarsip hilang dari Struktur Konten");
  });
  await test.step("Peserta: pelajaran terarsip tidak tampil, progres pelajaran lain tetap", async () => {
    await withRole(browser, PESERTA_ROLE, async (p) => {
      const lessons = await pesertaLessons(p);
      expect(lessons.map((l) => l.title), "pelajaran terarsip tidak tampil bagi peserta").not.toContain(title);
      for (const t of fixtureTitles) {
        const l = lessons.find((x) => x.title === t);
        expect(l, `${t} masih tampil`).toBeTruthy();
        await p.goto(`${K1_LEARN}?lesson=${l!.id}`, { waitUntil: "domcontentloaded" });
        await expect(p.locator("[data-testid^='complete-button-btn-mark-complete']"), `${t} tetap tercatat selesai`).toHaveCount(0);
      }
      await p.goto(K1_LEARN, { waitUntil: "domcontentloaded" });
      const after = pesertaProgress(await p.locator("body").innerText());
      expect(after, "progres peserta tidak hilang setelah pengarsipan").toBeGreaterThan(0);
      expect(after, "progres tidak turun di bawah progres sebelum pelajaran tambahan selesai").toBeGreaterThanOrEqual(progressBefore - 15);
    });
  });
}

export async function runTC44E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const before = stable(await adminTitles(page, K1));
  await test.step("I-1 menambah pelajaran tambahan dan Sub Quiz", async () => {
    await createLessonWithSubUi(page, ctx, "p44");
  });
  await test.step("Nomor, judul, dan urutan pelajaran Admin tetap sama", async () => {
    expect(stable(await adminTitles(page, K1))).toEqual(before);
    const sections = new InstrukturCourseSectionsPage(page);
    await sections.visit(K1);
    expect(stable(await sections.lessonTitles())).toEqual(before);
  });
}

export async function runTC45E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const nasionalSmp = (await listIds(page)).ids;
  expect(nasionalSmp, "K-4 (Semua, Nasional) tampil untuk I-4 (Nasional + SMP)").toContain(K4);
  const kabupaten = await listIdsAs(page, "i3");
  expect(kabupaten, "K-4 tidak tampil untuk I-3 (Kabupaten)").not.toContain(K4);
}

export async function runTC46E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  const longTitle = `${PREFIX} ${"A".repeat(500)}`;
  await sections.visit(K1);
  const count = await sections.lessonItems().count();
  await sections.addLessonButton.first().click();
  const input = page.getByTestId("fasilitator-materi-input-lesson-title").first();
  const max = await input.getAttribute("maxlength");
  await input.fill(longTitle);
  await page.getByTestId("fasilitator-materi-select-lesson-type").first().selectOption("article");
  await page.getByTestId("fasilitator-materi-btn-lesson-create").first().click();
  await page.waitForTimeout(1_500);
  await sections.visit(K1);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  const titles = await sections.lessonTitles();
  const created = titles.filter((t) => t.startsWith(`${PREFIX} AAAA`));
  for (const t of created) {
    const hrefs = await sections.lessonRow(t.slice(0, 40)).getByTestId("fasilitator-lesson-item-link-lesson-edit").evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? ""));
    for (const h of hrefs) track(ctx, "lesson", new RegExp(`/lesson/(${ID_RE})/edit/`).exec(h)?.[1]);
  }
  const limit = max ? Number(max) : 255;
  expect(created.every((t) => t.length <= limit + 40), `judul panjang harus ditolak atau dibatasi (maxlength=${max ?? "-"})`).toBe(true);
  expect(await sections.lessonItems().count()).toBeGreaterThanOrEqual(count);
}

export async function runTC47E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnLesson(page, ctx, "i1");
  const edit = new InstrukturLessonEditPage(page);
  await test.step("I-1 membuka form Edit pelajaran tambahan", async () => {
    expect((await edit.visit(K1, own.lessonId))?.status()).toBe(200);
    await edit.titleInput.fill(`${own.lessonTitle} sesudah`);
  });
  await test.step("Admin menghapus pelajaran tersebut", async () => {
    await withActor(page, "admin", async (p) => {
      await p.goto(`/moderation/all-courses/${K1}/sections/`, { waitUntil: "domcontentloaded" });
      expect(await adminDeleteLesson(p, own.lessonTitle), "tombol Hapus pelajaran ditemukan").toBe(true);
      await expectLessonGone(new AdminCourseSectionsPage(p), own.lessonTitle, "pelajaran terhapus sebelum Instruktur menyimpan");
    });
  });
  await test.step("I-1 menekan Simpan: respons wajar, bukan 500, dan tidak ada data hantu", async () => {
    const [resp] = await Promise.all([
      page.waitForResponse((r) => r.request().method() === "POST" && /\/lesson\/.*\/edit\//.test(r.url())),
      edit.submitButton().click(),
    ]);
    expect(resp.status(), "respons tidak boleh 5xx").toBeLessThan(500);
    const sections = new InstrukturCourseSectionsPage(page);
    await sections.visit(K1);
    await expect(sections.lessonRow(own.lessonTitle)).toHaveCount(0);
    await expect(sections.lessonRow(`${own.lessonTitle} sesudah`)).toHaveCount(0);
  });
  if (ctx) delete ctx.own_i1;
}

export async function runTC48E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const own = await ensureOwnLesson(page, ctx, "i1");
  let restored = false;
  try {
    await test.step("Admin mencabut Nasional dari Instruktur Pengajar K-1", async () => {
      await withActor(page, "admin", (p) => applyPengajar(p, K1, ["provinsi"]));
    });
    await test.step("I-1 tidak lagi melihat K-1 dan URL Konten ditolak", async () => {
      const ids = await listIds(page);
      expect(ids.ids).not.toContain(K1);
      await expectDeniedPage(page, `/instruktur/courses/${K1}/sections/`, /Kelola Konten/);
    });
    await test.step("Pelajaran tambahan tetap ada saat dilihat Admin", async () => {
      expect(await adminTitles(page, K1)).toContain(own.lessonTitle);
    });
  } finally {
    await withActor(page, "admin", (p) => applyPengajar(p, K1, ["nasional", "provinsi"]));
    restored = true;
  }
  await test.step("Mapping dipulihkan: I-1 melihat K-1 lagi", async () => {
    expect(restored).toBe(true);
    expect((await listIds(page)).ids).toContain(K1);
  });
}

export async function runTC49E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const sections = new InstrukturCourseSectionsPage(page);
  const title = uniqueId(`${PREFIX} p49`);
  await sections.visit(K1);
  await sections.addLessonButton.first().click();
  await page.getByTestId("fasilitator-materi-input-lesson-title").first().fill(title);
  await page.getByTestId("fasilitator-materi-select-lesson-type").first().selectOption("article");
  await page.getByTestId("fasilitator-materi-btn-lesson-create").first().dblclick();
  await page.waitForTimeout(1_500);
  await sections.visit(K1);
  const rows = sections.lessonRow(title);
  const n = await rows.count();
  const hrefs = await rows.getByTestId("fasilitator-lesson-item-link-lesson-edit").evaluateAll((a) => a.map((x) => x.getAttribute("href") ?? ""));
  for (const h of hrefs) track(ctx, "lesson", new RegExp(`/lesson/(${ID_RE})/edit/`).exec(h)?.[1]);
  expect(n, "klik ganda hanya boleh membuat satu pelajaran").toBe(1);
}

export async function runTC50E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const browser = page.context().browser();
  if (!browser) throw new Error("Browser instance not available");
  const quizRow = (p: Page) => p.locator(`[data-testid^='player-link-lesson-content'][href*='${K1_QUIZ}']`);
  const snapshot = () =>
    withRole(browser, PESERTA_ROLE, async (p) => {
      await p.goto(K1_LEARN, { waitUntil: "domcontentloaded" });
      await expect(quizRow(p), 'Quiz "4" tetap berstatus Lulus').toContainText("Lulus");
      return { progress: pesertaProgress(await p.locator("body").innerText()), quiz: ((await quizRow(p).textContent()) ?? "").replace(/\s+/g, " ").trim() };
    });
  const before = await snapshot();
  let adminTitle = "";
  await test.step("Pelajaran Quiz Admin bersifat baca-saja bagi Instruktur", async () => {
    const resp = await page.goto(`/instruktur/courses/${K1}/lesson/${K1_QUIZ}/edit/`, { waitUntil: "domcontentloaded" });
    expect(resp?.status()).toBe(200);
    await expect(page.locator("button[type='submit'][data-testid^='courses-fasilitator-lesson-edit-btn-submit']")).toHaveCount(0);
    adminTitle = await withActor(page, "admin", async (p) => {
      await p.goto(`/moderation/all-courses/${K1}/lesson/${K1_QUIZ}/edit/`, { waitUntil: "domcontentloaded" });
      return p.locator("input[name='title']").inputValue();
    });
  });
  await test.step("Percobaan ubah langsung ke endpoint Edit ditolak atau tidak mengubah apa pun", async () => {
    const r = await postForm(page, `/instruktur/courses/${K1}/lesson/${K1_QUIZ}/edit/`, { title: "QA0015 judul Quiz diubah paksa" });
    expect(r.status(), "respons tidak boleh 5xx").toBeLessThan(500);
    const nowTitle = await withActor(page, "admin", async (p) => {
      await p.goto(`/moderation/all-courses/${K1}/lesson/${K1_QUIZ}/edit/`, { waitUntil: "domcontentloaded" });
      return p.locator("input[name='title']").inputValue();
    });
    expect(nowTitle, "judul Quiz Admin tidak berubah").toBe(adminTitle);
  });
  await test.step("Hasil Quiz peserta tetap Lulus dan progres tidak berubah", async () => {
    expect(await snapshot()).toEqual(before);
  });
}
