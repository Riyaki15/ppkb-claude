// PURE MODULE — no test() registration.
// Tickets 0013SJ, 0013SL, 0013J0, 0014C4; decisions KEP-037 and KEP-038.
import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { authStatePath, EMPTY_STATE, type Role } from "../helpers/auth-state";
import { postForm } from "../helpers/course-content-api";
import { CourseForm } from "../helpers/course-form";
import {
  WILAYAH_PATH,
  WILAYAH_SYNC_PATH,
  WilayahListPage,
  type WilayahTab,
} from "../pages/moderation/wilayah/WilayahListPage";
import { AllCoursesListPage } from "../pages/moderation/all-courses/AllCoursesListPage";
import { ADMIN_COURSE_CREATE_PATH } from "../pages/moderation/all-courses/create/AdminCourseCreateFormPage";
import type { SuiteContext } from "../suite-context";

type Args = { page: Page; ctx?: SuiteContext };
const COOLDOWN_MS = 35_000;
type Cakupan = "nasional" | "provinsi" | "kabupaten_kota";

const SHOTS = "./results/tests/0022-master-wilayah-test/screenshots";
const COURSE_TITLE = "QA0022 Cakupan Wilayah";
const PROV_A = "32"; // Jawa Barat
const PROV_B = "33"; // Jawa Tengah
const USER_WILAYAH = "/moderation/users/671d26eb-7361-41c3-8528-ee8f5eb4dfa4/edit/";
const USER_PESERTA_SIAGA = "/moderation/users/e2e66f7f-0e7b-489d-8e05-c0a56d736a59/edit/";
const USER_LOKAL = "/moderation/users/b4db31cc-4c56-420f-bb49-f345666c4137/edit/";
const SERVER_ERROR = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|syntax error at/i;

export function createCtx(): SuiteContext {
  return {};
}

const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });
const note = (description: string) => test.info().annotations.push({ type: "actual", description });

async function asRole<T>(browser: Browser, role: Role | null, fn: (page: Page) => Promise<T>): Promise<T> {
  const context = await browser.newContext({
    storageState: role ? authStatePath(role) : EMPTY_STATE,
    ignoreHTTPSErrors: true,
  });
  try {
    return await fn(await context.newPage());
  } finally {
    await context.close();
  }
}

// ───────────────────────── Data Wilayah: list ─────────────────────────

async function expectReadOnly(page: Page) {
  await expect(page.getByRole("main").getByRole("button", { name: /tambah|edit|ubah|hapus/i })).toHaveCount(0);
  await expect(page.getByRole("main").getByRole("link", { name: /tambah|edit|ubah|hapus/i })).toHaveCount(0);
}

export async function runTC01P({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  await page.getByTestId("sidebar-admin-link-wilayah").click();
  await expect(page).toHaveURL(/\/moderation\/wilayah\//);
  await expect(list.info).toContainText(/sinkronisasi SIAGA/i);
  const table = page.getByRole("table").first();
  await expect(table.getByRole("columnheader", { name: "Kode" })).toBeVisible();
  await expect(table.getByRole("columnheader", { name: "Nama" })).toBeVisible();
  await expect(list.rows.first()).toBeVisible();
  note(`total provinsi ${await list.total()}`);
  await expectReadOnly(page);
  await shot(page, "positive-01-tab-provinsi");
}

export async function runTC02P({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  await page.getByTestId("wilayah-tab-kota").click();
  await expect(page).toHaveURL(/tab=kota/);
  await expect(list.info).toContainText(/SIAGA/);
  const table = page.getByRole("table").first();
  for (const name of ["Kode", "Nama", "Provinsi Induk"]) {
    await expect(table.getByRole("columnheader", { name })).toBeVisible();
  }
  const cells = await list.cells();
  expect(cells.length).toBeGreaterThan(0);
  for (const row of cells) expect(row.slice(0, 3).every(Boolean)).toBe(true);
  note(`total kabupaten/kota ${await list.total()}`);
  await expectReadOnly(page);
  await shot(page, "positive-02-tab-kota");
}

export async function runTC03P({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  const all = await list.total();
  for (const [index, term] of [
    [0, "Jawa"],
    [1, PROV_A],
  ] as const) {
    await list.search(term);
    const cells = await list.cells();
    expect(cells.length).toBeGreaterThan(0);
    expect(cells.length).toBeLessThan(all);
    for (const row of cells) expect(`${row[0]} ${row[1]}`.toLowerCase()).toContain(term.toLowerCase());
    if (index === 0) await shot(page, "positive-03-cari-provinsi");
    await list.search("");
    expect(await list.total()).toBe(all);
  }
}

export async function runTC04P({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit("kota");
  await list.indukSelect.selectOption(PROV_A);
  await Promise.all([page.waitForURL(/provinsi/), list.searchButton.click()]);
  await page.waitForLoadState("domcontentloaded");
  const induk = await list.cells();
  const provinces = new Set(induk.map((r) => r[2]));
  expect(provinces.size).toBe(1);
  await list.search("Bandung");
  const cells = await list.cells();
  expect(cells.length).toBeGreaterThan(0);
  expect(cells.length).toBeLessThan(induk.length);
  for (const row of cells) {
    expect(row[1]).toMatch(/bandung/i);
    expect(row[2]).toBe([...provinces][0]);
  }
  await shot(page, "positive-04-filter-induk");
}

export async function runTC05P({ page }: Args) {
  const list = new WilayahListPage(page);
  for (const tab of ["provinsi", "kota"] as WilayahTab[]) {
    await list.visit(tab);
    const first = await list.cells();
    const range = await list.range.innerText();
    await page.getByTestId("pagination-link-selanjutnya").click();
    await expect(list.range).not.toHaveText(range);
    await expect(page.getByTestId(`wilayah-tab-${tab}`)).toHaveAttribute("aria-current", "page");
    const second = await list.cells();
    const codes = new Set(first.map((r) => r[0]));
    expect(second.length).toBeGreaterThan(0);
    expect(second.filter((r) => codes.has(r[0]))).toEqual([]);
    if (tab === "provinsi") await shot(page, "positive-05-halaman-2");
  }
}

// ───────────────────────── Sync and history ─────────────────────────

const COOLDOWN = /Sinkronisasi baru saja dijalankan\. Tunggu (\d+) detik lagi\./;

async function confirmSync(page: Page) {
  const list = new WilayahListPage(page);
  await list.syncButton.click();
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes(WILAYAH_SYNC_PATH) && r.request().method() === "POST"),
    list.syncConfirm.click(),
  ]);
  note(`POST sinkronisasi: ${res.status()}`);
  await page.waitForLoadState("networkidle");
}

// An earlier run may have synced moments ago; wait it out so this run starts clean.
async function waitForCooldown(page: Page) {
  await page.waitForTimeout(COOLDOWN_MS);
  await new WilayahListPage(page).visit(page.url().includes("tab=kota") ? "kota" : "provinsi");
}

// Runs one real SIAGA sync (upsert) and waits until its history row shows up.
async function syncAndWait(page: Page, tab: WilayahTab) {
  const list = new WilayahListPage(page);
  await list.visit(tab);
  await waitForCooldown(page);
  const total = await list.total();
  const before = await list.historyIds();
  await list.syncButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await shot(page, `positive-06-konfirmasi-${tab}`);
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes(WILAYAH_SYNC_PATH) && r.request().method() === "POST"),
    list.syncConfirm.click(),
  ]);
  expect(res.status()).toBeLessThan(400);
  // The job runs in the background; the card right after the POST is recorded for the report.
  await page.waitForLoadState("networkidle");
  note(`kartu setelah konfirmasi: "${(await list.syncCard.innerText()).replace(/\s+/g, " ").trim()}"`);
  await expect(async () => {
    await list.visit(tab);
    const ids = await list.historyIds();
    expect(ids.length).toBeGreaterThan(before.length);
    expect(before).not.toContain(ids[0]);
    await expect(list.historyRows.first()).toContainText(/Berhasil/i, { timeout: 1_000 });
  }).toPass({ timeout: 90_000, intervals: [3_000, 5_000] });
  await expect(list.syncSuccess).toContainText(/berhasil.*ditambah.*diperbarui.*gagal/is);
  expect(await list.total()).toBeGreaterThanOrEqual(total);
  note(`riwayat teratas: ${(await list.historyRows.first().innerText()).replace(/\s+/g, " ").trim()}`);
  await shot(page, `positive-06-hasil-${tab}`);
}

export async function runTC06P({ page }: Args) {
  await syncAndWait(page, "provinsi");
}

export async function runTC07P({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit("kota");
  const before = (await list.cells()).slice(0, 5);
  await syncAndWait(page, "kota");
  expect((await list.cells()).slice(0, 5)).toEqual(before);
}

export async function runTC08P({ page }: Args) {
  const list = new WilayahListPage(page);
  const missing: string[] = [];
  for (const tab of ["provinsi", "kota"] as WilayahTab[]) {
    await list.visit(tab);
    await expect(list.historyRows.first()).toBeVisible();
    const headers = await list.historyHeaders();
    note(`kolom riwayat ${tab}: ${headers.join(", ")}`);
    for (const col of ["No", "Waktu", "Status", "Ditambah", "Diperbarui", "Gagal", "Keterangan", "Diperbarui Oleh"]) {
      if (!headers.some((h) => h.toLowerCase() === col.toLowerCase())) missing.push(`${tab}: ${col}`);
    }
    await shot(page, `positive-08-riwayat-${tab}`);
  }
  expect(missing, "kolom riwayat yang tidak ada").toEqual([]);
}

const MONTHS = ["jan", "feb", "mar", "apr", "mei", "jun", "jul", "agu", "sep", "okt", "nov", "des"];

function parseWaktu(text: string): number {
  const m = /(\d{1,2}) (\w{3})\w* (\d{4}),? (\d{1,2})[:.](\d{2})/.exec(text);
  if (!m) throw new Error(`Format waktu tidak dikenal: ${text}`);
  return new Date(+m[3], MONTHS.indexOf(m[2].toLowerCase()), +m[1], +m[4], +m[5]).getTime();
}

export async function runTC09P({ page }: Args) {
  const list = new WilayahListPage(page);
  const ids: string[][] = [];
  for (const tab of ["provinsi", "kota"] as WilayahTab[]) {
    await list.visit(tab);
    await expect(list.historyRows.first()).toBeVisible();
    const times = (await list.historyRows.allInnerTexts()).map(parseWaktu);
    expect(times).toEqual([...times].sort((a, b) => b - a));
    await expect(list.history.getByRole("button", { name: /edit|ubah|hapus/i })).toHaveCount(0);
    await expect(list.history.getByRole("link", { name: /edit|ubah|hapus/i })).toHaveCount(0);
    ids.push(await list.historyIds());
    await shot(page, `positive-09-riwayat-${tab}`);
  }
  expect(ids[0].filter((id) => ids[1].includes(id))).toEqual([]);
}

export async function runTC18N({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  const before = await list.historyIds();
  let posts = 0;
  page.on("request", (r) => {
    if (r.method() === "POST") posts++;
  });
  await list.syncButton.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await list.syncCancel.click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await list.visit();
  expect(posts).toBe(0);
  expect(await list.historyIds()).toEqual(before);
}

export async function runTC19N({ page }: Args) {
  const browser = page.context().browser()!;
  for (const role of ["fasilitator", "instruktur"] as Role[]) {
    await asRole(browser, role, async (p) => {
      for (const tab of ["provinsi", "kota"]) {
        const res = await p.goto(`${WILAYAH_PATH}?tab=${tab}`);
        expect(res?.status(), `${role} tab ${tab}`).toBe(403);
      }
      const profile = await p.goto("/account/profile/");
      expect(profile?.status()).toBe(200);
      await expect(p.locator(`a[href^="${WILAYAH_PATH}"]`)).toHaveCount(0);
    });
  }
}

export async function runTC20N({ page }: Args) {
  await asRole(page.context().browser()!, null, async (p) => {
    await p.goto(WILAYAH_PATH);
    await expect(p).toHaveURL(/login/);
    await expect(p.locator('[data-testid^="wilayah-"]')).toHaveCount(0);
  });
}

async function historySnapshot(page: Page): Promise<string[]> {
  const list = new WilayahListPage(page);
  await list.visit();
  return list.historyIds();
}

export async function runTC21N({ page }: Args) {
  const before = await historySnapshot(page);
  for (const role of ["fasilitator", "instruktur"] as Role[]) {
    await asRole(page.context().browser()!, role, async (p) => {
      await p.goto("/account/profile/");
      const res = await postForm(p, WILAYAH_SYNC_PATH, { jenis: "provinsi" });
      expect(res.status(), role).toBe(403);
      // A CSRF rejection would be a false pass.
      expect(await res.text()).not.toMatch(/csrf/i);
    });
  }
  expect(await historySnapshot(page)).toEqual(before);
}

export async function runTC22N({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  const total = await list.total();
  const token = await page.locator('input[name="csrfmiddlewaretoken"]').first().inputValue();
  const statuses: string[] = [];
  for (const method of ["POST", "PUT", "DELETE"]) {
    const res = await page.request.fetch(WILAYAH_PATH, {
      method,
      form: { csrfmiddlewaretoken: token, kode: "99", nama: "QA0022" },
      headers: { "X-CSRFToken": token, Referer: new URL(WILAYAH_PATH, page.url()).href },
      maxRedirects: 0,
      failOnStatusCode: false,
    });
    statuses.push(`${method} ${res.status()}`);
  }
  note(`status: ${statuses.join(", ")}`);
  for (const s of statuses) expect(s).toMatch(/ (403|404|405)$/);
  await list.visit();
  expect(await list.total()).toBe(total);
}

export async function runTC28N({ page }: Args) {
  const list = new WilayahListPage(page);
  let dialogs = 0;
  page.on("dialog", (d) => {
    dialogs++;
    void d.dismiss();
  });
  await list.visit();
  for (const payload of ["' OR '1'='1", "<script>alert(1)</script>"]) {
    await list.search(payload);
    await expect(list.searchInput).toHaveValue(payload);
    await expect(list.emptyText).toBeVisible();
    await expect(list.rows).toHaveCount(0);
    await expect(page.locator("body")).not.toContainText(SERVER_ERROR);
  }
  expect(dialogs).toBe(0);
}

export async function runTC32E({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  await waitForCooldown(page);
  const before = await list.historyIds();
  await confirmSync(page);
  await expect(list.syncCard).not.toContainText(COOLDOWN);
  await list.visit();
  await confirmSync(page);
  await expect(list.syncCard).toContainText(COOLDOWN);
  note(`sinkronisasi kedua: "${COOLDOWN.exec(await list.syncCard.innerText())?.[0]}"`);
  await shot(page, "edge-32-jeda-sinkron");
  // Once the first job is done, exactly one history row has been added.
  await expect
    .poll(async () => (await historySnapshot(page)).filter((id) => !before.includes(id)).length, { timeout: 60_000 })
    .toBe(1);
  await page.waitForTimeout(8_000); // a wrongly accepted second job would add its row asynchronously
  expect((await historySnapshot(page)).filter((id) => !before.includes(id))).toHaveLength(1);
}

export async function runTC33E({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  const total = await list.total();
  await list.search("zzz-tidak-ada");
  await expect(list.emptyText).toHaveText(/Tidak ada data wilayah yang cocok/i);
  await list.resetLink.click();
  await expect(list.rows.first()).toBeVisible();
  expect(await list.total()).toBe(total);
}

export async function runTC36E({ page }: Args) {
  const list = new WilayahListPage(page);
  await list.visit();
  const firstIds = await list.historyIds();
  const firstTimes = (await list.historyRows.allInnerTexts()).map(parseWaktu);
  expect(firstIds).toHaveLength(10);
  await expect(list.history).toContainText(/Halaman 1 dari \d+/);
  await list.history.getByRole("link", { name: /Selanjutnya/i }).click();
  await expect(list.history).toContainText(/Halaman 2 dari \d+/);
  const secondIds = await list.historyIds();
  const secondTimes = (await list.historyRows.allInnerTexts()).map(parseWaktu);
  expect(secondIds.length).toBeGreaterThan(0);
  expect(secondIds.filter((id) => firstIds.includes(id))).toEqual([]);
  const all = [...firstTimes, ...secondTimes];
  expect(all).toEqual([...all].sort((a, b) => b - a));
  note(`halaman 1: ${firstIds.length} baris, halaman 2: ${secondIds.length} baris`);
  await list.history.screenshot({ path: `${SHOTS}/edge-36-riwayat-halaman-2.png` });
}

export async function runTC37E({ page }: Args) {
  const list = new WilayahListPage(page);
  const before = await historySnapshot(page);
  const total = await list.total();
  const res = await postForm(page, WILAYAH_SYNC_PATH, { jenis: "kecamatan" });
  note(`status jenis=kecamatan: ${res.status()}`);
  expect(res.status()).toBeLessThan(500);
  // The sync job is asynchronous: give a wrongly accepted job time to write its history row.
  await page.waitForTimeout(8_000);
  expect(await historySnapshot(page)).toEqual(before);
  expect(await list.total()).toBe(total);
  await list.visit("kota");
  expect((await list.historyRows.first().innerText()).toLowerCase()).not.toContain("kecamatan");
}

// ───────────────────────── Cakupan Wilayah on course form ─────────────────────────

const radio = (page: Page, c: Cakupan) => new CourseForm(page, "admin").radioCakupan(c);
const provBox = (page: Page, code: string) =>
  page.locator(`[data-testid="admin-course-form-checkbox-provinsi"][data-value="${code}"]`);
const kotaBoxes = (page: Page) => page.locator('[data-testid="admin-course-form-checkbox-kota"][data-value]');
const indukSelect = (page: Page) => page.getByTestId("admin-course-form-select-provinsi-induk");

async function checkedValues(page: Page, kind: "provinsi" | "kota"): Promise<string[]> {
  return page
    .locator(`[data-testid="admin-course-form-checkbox-${kind}"][data-value]:checked`)
    .evaluateAll((els) => els.map((e) => e.getAttribute("data-value") || "").sort());
}

async function chooseInduk(page: Page, code: string) {
  await Promise.all([
    page.waitForResponse((r) => r.url().includes(`/hx/wilayah/kota/`)),
    indukSelect(page).selectOption(code),
  ]);
  await expect(kotaBoxes(page).first()).toHaveAttribute("data-value", new RegExp(`^${code}`));
}

// Staging values are now nasional/provinsi/kabupaten; the older course-form helper still says pusat/wilayah.
async function ensurePengajar(page: Page) {
  const boxes = page.locator('[data-testid^="admin-course-form-checkbox-instruktur-pengajar-"]');
  await expect(boxes.first()).toBeVisible();
  if ((await boxes.and(page.locator(":checked")).count()) === 0) {
    await page.getByTestId("admin-course-form-checkbox-instruktur-pengajar-nasional").check();
  }
}

// Edit path of the dedicated QA course, creating it (cakupan Nasional) on first use.
async function ensureCourse(page: Page): Promise<string> {
  const courses = new AllCoursesListPage(page);
  const find = async () => {
    await page.goto(`/moderation/all-courses/?q=${encodeURIComponent(COURSE_TITLE)}`);
    const link = courses.rowFor(COURSE_TITLE).first().getByTestId("course-row-link-all-courses-edit");
    return (await link.count()) ? link.getAttribute("href") : null;
  };
  const existing = await find();
  if (existing) return existing;
  await page.goto(ADMIN_COURSE_CREATE_PATH);
  const form = new CourseForm(page, "admin");
  await expect(form.titleInput).toBeVisible();
  await form.fillRequired(COURSE_TITLE);
  await ensurePengajar(page);
  await radio(page, "nasional").check();
  expect((await form.submit()).status()).toBe(302);
  const created = await find();
  if (!created) throw new Error("Kursus uji tidak ditemukan setelah disimpan");
  return created;
}

async function openCourse(page: Page, path: string): Promise<CourseForm> {
  await page.goto(path, { waitUntil: "load" });
  const form = new CourseForm(page, "admin");
  await expect(form.titleInput).toBeVisible();
  // Required by the form; older QA data may not have it.
  await ensurePengajar(page);
  return form;
}

async function save(form: CourseForm) {
  const res = await form.submit();
  const errors = res.status() === 302 ? "" : await form.page.locator(".text-red-600, .text-red-700, [role='alert']").allInnerTexts();
  expect(res.status(), `simpan kursus gagal: ${errors}`).toBe(302);
}

export async function runTC10P({ page }: Args) {
  const path = await ensureCourse(page);
  let form = await openCourse(page, path);
  await radio(page, "nasional").check();
  await expect(page.getByTestId("admin-course-form-list-provinsi")).toBeHidden();
  await expect(indukSelect(page)).toBeHidden();
  await shot(page, "positive-10-nasional");
  await save(form);
  form = await openCourse(page, path);
  await expect(radio(page, "nasional")).toBeChecked();
}

async function saveProvinsi(page: Page, path: string, codes: string[]) {
  const form = await openCourse(page, path);
  await radio(page, "provinsi").check();
  await expect(page.getByTestId("admin-course-form-list-provinsi")).toBeVisible();
  for (const code of await checkedValues(page, "provinsi")) await provBox(page, code).uncheck();
  for (const code of codes) await provBox(page, code).check();
  await save(form);
  await openCourse(page, path);
  await expect(radio(page, "provinsi")).toBeChecked();
  expect(await checkedValues(page, "provinsi")).toEqual([...codes].sort());
}

export async function runTC11P({ page }: Args) {
  await saveProvinsi(page, await ensureCourse(page), [PROV_A, PROV_B]);
  await shot(page, "positive-11-provinsi-tersimpan");
}

async function saveKota(page: Page, path: string): Promise<string[]> {
  const form = await openCourse(page, path);
  await radio(page, "kabupaten_kota").check();
  await chooseInduk(page, PROV_A);
  expect(await indukSelect(page).getAttribute("multiple")).toBeNull();
  const values = await kotaBoxes(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-value") || ""));
  expect(values.every((v) => v.startsWith(PROV_A))).toBe(true);
  for (const code of await checkedValues(page, "kota")) await kotaBoxes(page).and(page.locator(`[data-value="${code}"]`)).uncheck();
  await kotaBoxes(page).nth(0).check();
  await kotaBoxes(page).nth(1).check();
  const chosen = await checkedValues(page, "kota");
  await save(form);
  await openCourse(page, path);
  await expect(radio(page, "kabupaten_kota")).toBeChecked();
  await expect(indukSelect(page)).toHaveValue(PROV_A);
  await expect.poll(() => checkedValues(page, "kota")).toEqual(chosen);
  return chosen;
}

export async function runTC12P({ page }: Args) {
  await saveKota(page, await ensureCourse(page));
  await shot(page, "positive-12-kabupaten-tersimpan");
}

export async function runTC13P({ page }: Args) {
  const path = await ensureCourse(page);
  await saveKota(page, path);
  await saveProvinsi(page, path, [PROV_B]);
  await radio(page, "kabupaten_kota").check();
  await expect(indukSelect(page)).toHaveValue("");
  expect(await checkedValues(page, "kota")).toEqual([]);
  const form = await openCourse(page, path);
  await radio(page, "nasional").check();
  await save(form);
  await openCourse(page, path);
  await expect(radio(page, "nasional")).toBeChecked();
  await radio(page, "provinsi").check();
  expect(await checkedValues(page, "provinsi")).toEqual([]);
  await radio(page, "kabupaten_kota").check();
  await expect(indukSelect(page)).toHaveValue("");
  expect(await checkedValues(page, "kota")).toEqual([]);
  await shot(page, "positive-13-wilayah-lama-terhapus");
}

export async function runTC14P({ page }: Args) {
  const path = await ensureCourse(page);
  await page.goto("/moderation/all-courses/");
  const hrefs = await page
    .getByTestId("course-row-link-all-courses-edit")
    .evaluateAll((els) => els.map((e) => e.getAttribute("href") || ""));
  // The oldest rows of the first page, excluding the QA course (opened only, never saved).
  const old = hrefs.filter((h) => h !== path).slice(-3);
  expect(old.length).toBeGreaterThan(0);
  for (const href of old) {
    const res = await page.goto(href);
    expect(res?.status(), href).toBe(200);
    await expect(page.locator('[data-testid^="admin-course-form-radio-cakupan-"]:checked')).toHaveCount(1);
  }
  const form = await openCourse(page, path);
  await form.titleInput.fill(`${COURSE_TITLE} (diedit)`);
  await save(form);
  await openCourse(page, path);
  await expect(form.titleInput).toHaveValue(`${COURSE_TITLE} (diedit)`);
  await shot(page, "positive-14-kursus-lama");
}

// Submits an invalid selection and checks the server/browser refused it and stored data is unchanged.
async function expectCakupanRejected(page: Page, path: string, arrange: () => Promise<void>) {
  await openCourse(page, path);
  const stored = await page.locator('[data-testid^="admin-course-form-radio-cakupan-"]:checked').getAttribute("data-testid");
  const storedProv = await checkedValues(page, "provinsi");
  const storedKota = await checkedValues(page, "kota");
  await radio(page, "nasional").check();
  await arrange();
  const form = new CourseForm(page, "admin");
  const res = await form.trySubmit();
  if (res) {
    note(`status simpan: ${res.status()}`);
    expect(res.status(), "data tidak valid tersimpan atau server error").toBeLessThan(500);
    expect(res.status()).not.toBe(302);
    const message = page.getByText(/wajib|pilih (minimal|setidaknya|provinsi|kabupaten)|minimal (1|satu)|tidak (valid|sesuai)|bukan (bagian|milik)/i);
    await expect(message.filter({ visible: true }).first()).toBeVisible();
    note(`pesan: ${(await message.filter({ visible: true }).allInnerTexts()).join(" | ")}`);
  } else {
    note("form diblokir browser, tidak ada request POST");
  }
  await openCourse(page, path);
  await expect(page.getByTestId(stored!)).toBeChecked();
  expect(await checkedValues(page, "provinsi")).toEqual(storedProv);
  await expect.poll(() => checkedValues(page, "kota")).toEqual(storedKota);
}

export async function runTC24N({ page }: Args) {
  const path = await ensureCourse(page);
  await expectCakupanRejected(page, path, async () => {
    await radio(page, "provinsi").check();
    for (const code of await checkedValues(page, "provinsi")) await provBox(page, code).uncheck();
  });
}

export async function runTC25N({ page }: Args) {
  const path = await ensureCourse(page);
  await expectCakupanRejected(page, path, async () => {
    await radio(page, "kabupaten_kota").check();
    await indukSelect(page).selectOption("");
  });
}

export async function runTC26N({ page }: Args) {
  const path = await ensureCourse(page);
  await expectCakupanRejected(page, path, async () => {
    await radio(page, "kabupaten_kota").check();
    await chooseInduk(page, PROV_B);
    expect(await checkedValues(page, "kota")).toEqual([]);
  });
}

export async function runTC27N({ page }: Args) {
  const path = await ensureCourse(page);
  // A kabupaten/kota code belonging to province B.
  const html = await (await page.request.get(`/hx/wilayah/kota/?provinsi_induk=${PROV_B}`)).text();
  const foreign = new RegExp(`value="(${PROV_B}\\d{2})"`).exec(html)?.[1];
  expect(foreign, "kode kota provinsi B").toBeTruthy();
  await expectCakupanRejected(page, path, async () => {
    await radio(page, "kabupaten_kota").check();
    await chooseInduk(page, PROV_A);
    await kotaBoxes(page).first().check();
    // Tamper the hidden <select> that is actually posted.
    await page.getByTestId("admin-course-form-select-kota").evaluate((el, value) => {
      const select = el as HTMLSelectElement;
      select.innerHTML = "";
      select.add(new Option(value, value, true, true));
    }, foreign!);
  });
}

export async function runTC34E({ page }: Args) {
  await openCourse(page, await ensureCourse(page));
  await radio(page, "nasional").check();
  await radio(page, "provinsi").check();
  for (const code of await checkedValues(page, "provinsi")) await provBox(page, code).uncheck();
  await provBox(page, PROV_A).check();
  await radio(page, "kabupaten_kota").check();
  await radio(page, "provinsi").check();
  expect(await checkedValues(page, "provinsi")).toEqual([]);
}

export async function runTC35E({ page }: Args) {
  await openCourse(page, await ensureCourse(page));
  await radio(page, "kabupaten_kota").check();
  await chooseInduk(page, PROV_A);
  await kotaBoxes(page).nth(0).check();
  await kotaBoxes(page).nth(1).check();
  await chooseInduk(page, PROV_B);
  const values = await kotaBoxes(page).evaluateAll((els) => els.map((e) => e.getAttribute("data-value") || ""));
  expect(values.every((v) => v.startsWith(PROV_B))).toBe(true);
  expect(await checkedValues(page, "kota")).toEqual([]);
}

// ───────────────────────── Wilayah Satminkal ─────────────────────────

const card = (page: Page) => page.getByTestId("user-profile-edit-satminkal");
const provinsiSatminkal = (page: Page) => page.getByTestId("user-profile-edit-satminkal-provinsi");

async function openUser(page: Page, path: string) {
  const res = await page.goto(path, { waitUntil: "load" });
  expect(res?.status()).toBe(200);
  await expect(page.getByTestId("user-profile-edit-form-submit")).toBeVisible();
}

export async function runTC15P({ page }: Args) {
  await openUser(page, USER_WILAYAH);
  await expect(card(page)).toBeVisible();
  await expect(provinsiSatminkal(page)).toBeVisible();
  note(`provinsi satminkal: ${(await provinsiSatminkal(page).innerText()).replace(/\s+/g, " ")}`);
  await expect(page.getByTestId("user-profile-edit-satminkal-kota")).toHaveCount(0);
  await expect(card(page).locator("input, select, textarea")).toHaveCount(0);
  await expect(card(page)).toContainText(/Mengikuti data SIAGA/i);
  const headings = (await page.getByRole("main").getByRole("heading").allInnerTexts()).map((h) => h.trim().toLowerCase());
  note(`heading: ${headings.join(", ")}`);
  const at = (re: RegExp) => headings.findIndex((h) => re.test(h));
  expect(at(/alamat/)).toBeGreaterThanOrEqual(0);
  expect(at(/data pribadi/)).toBeLessThan(at(/wilayah satminkal/));
  expect(at(/wilayah satminkal/)).toBeLessThan(at(/data (profesional|akademik)/));
  // Card only: the full page shows NIP and account number of a real account.
  await card(page).screenshot({ path: `${SHOTS}/positive-15-satminkal-wilayah.png` });
}

// Values that would be posted by the profile form (files and CSRF token excluded).
async function formValues(page: Page): Promise<string[]> {
  return page.getByTestId("user-profile-edit-form-submit").evaluate((form) =>
    Array.from((new FormData(form as HTMLFormElement) as unknown as { entries(): Iterable<[string, unknown]> }).entries())
      .filter((entry) => typeof entry[1] === "string" && entry[0] !== "csrfmiddlewaretoken")
      .map((entry) => `${entry[0]}=${String(entry[1])}`),
  );
}

async function saveProfile(page: Page) {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes("/edit/")),
    page.getByTestId("user-profile-edit-btn-submit").click(),
  ]);
  expect(res.status(), "simpan profil").toBeLessThan(400);
  await page.waitForLoadState("load");
}

export async function runTC17P({ page }: Args) {
  await openUser(page, USER_WILAYAH);
  const provinsi = await provinsiSatminkal(page).innerText();
  const values = await formValues(page);
  await saveProfile(page);
  await openUser(page, USER_WILAYAH);
  await expect(provinsiSatminkal(page)).toHaveText(provinsi, { useInnerText: true });
  // The save must not alter any other field of this real account.
  expect(await formValues(page)).toEqual(values);
  await card(page).screenshot({ path: `${SHOTS}/positive-17-satminkal-setelah-simpan.png` });
}

export async function runTC29N({ page }: Args) {
  for (const role of ["fasilitator", "instruktur"] as Role[]) {
    await asRole(page.context().browser()!, role, async (p) => {
      const res = await p.goto(USER_WILAYAH);
      note(`${role}: status ${res?.status()} url ${new URL(p.url()).pathname}`);
      expect(res?.status() === 403 || !p.url().includes(USER_WILAYAH)).toBe(true);
      await expect(card(p)).toHaveCount(0);
    });
  }
}

export async function runTC30N({ page }: Args) {
  for (const path of [USER_PESERTA_SIAGA, USER_LOKAL]) {
    await openUser(page, path);
    await expect(card(page), path).toHaveCount(0);
  }
}

export async function runTC31N({ page }: Args) {
  await openUser(page, USER_WILAYAH);
  const provinsi = await provinsiSatminkal(page).innerText();
  const values = await formValues(page);
  await page.getByTestId("user-profile-edit-form-submit").evaluate((form) => {
    for (const name of ["satminkal_provinsi", "satminkal_provinsi_id", "satminkal_kota"]) {
      const input = document.createElement("input");
      input.type = "hidden";
      input.name = name;
      input.value = name === "satminkal_kota" ? "3374" : "33";
      form.appendChild(input);
    }
  });
  await saveProfile(page);
  await openUser(page, USER_WILAYAH);
  await expect(provinsiSatminkal(page)).toHaveText(provinsi, { useInnerText: true });
  await expect(page.getByTestId("user-profile-edit-satminkal-kota")).toHaveCount(0);
  expect(await formValues(page)).toEqual(values);
}
