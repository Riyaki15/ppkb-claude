import type { Browser, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { authStatePath } from "../helpers/auth-state";
import { postForm } from "../helpers/course-content-api";
import { CategoryListPage } from "../pages/moderation/categories/CategoryListPage";
import { CategoryCreateFormPage } from "../pages/moderation/categories/create/CategoryCreateFormPage";
import { CategoryEditFormPage } from "../pages/moderation/categories/[categoryId]/edit/CategoryEditFormPage";
import {
  LogSiagaListPage,
  type SiagaLogRow,
} from "../pages/moderation/log-siaga/LogSiagaListPage";
import type { SuiteContext } from "../suite-context";

// Tickets 0014XB, 0012TD, 0014XC. Seeded and pre-existing categories are only read.
type Args = { page: Page; ctx?: SuiteContext };
type Jenis = "" | "asesmen" | "akg_tot";

const BASE = "https://ppkb-pai.internal.impstudio.id";
const PREFIX = "QA23";
const STAMP = Date.now().toString(36).slice(-6);
// Permanent test courses, reused across runs. KU-1 is shown and sent to SIAGA, KU-2 stays a draft.
const KU1 = "96f058fe-0ba5-4813-afa9-6e0e4e5b5cce";
const KU2 = "29b0e276-6d83-49e5-98e2-79b23a355a51";
const JENIS_LABEL: Record<Jenis, string> = {
  "": "—",
  asesmen: "Asesmen",
  akg_tot: "AKG ToT",
};
const SEEDED = [
  ["Kompetensi Pedagogik", "kompetensi-pedagogik"],
  ["Kompetensi Profesional", "kompetensi-profesional"],
  ["BTQ", "btq"],
];
const DUPLICATE = "Nama kategori sudah digunakan.";
const INVALID_JENIS = "Jenis kategori tidak valid.";

let sequence = 0;
const uniqueCategory = (label: string) =>
  `${PREFIX} ${label} ${STAMP}${++sequence}`;
const shot = (page: Page, file: string) =>
  page.screenshot({
    path: `./results/tests/0023-master-kategori-test/screenshots/${file}.png`,
    fullPage: true,
  });

export function createCtx(): SuiteContext {
  return {};
}

interface CategoryInput {
  jenis?: Jenis;
  parent?: string;
  icon?: string;
  sort?: number;
}

async function createCategory(
  page: Page,
  name: string,
  input: CategoryInput = {},
): Promise<string> {
  const form = new CategoryCreateFormPage(page);
  await form.visit();
  await form.nameInput.fill(name);
  if (input.icon) await form.iconInput.fill(input.icon);
  if (input.parent) await form.parentSelect.selectOption(input.parent);
  if (input.jenis) await form.jenisSelect.selectOption(input.jenis);
  if (input.sort !== undefined) await form.sortInput.fill(String(input.sort));
  await form.submit();
  const list = new CategoryListPage(page);
  await expect(page).toHaveURL(/\/moderation\/categories\/$/);
  await expect(list.row(name)).toHaveCount(1);
  return list.idOf(name);
}

async function setJenis(
  page: Page,
  categoryId: string,
  jenis: Jenis,
): Promise<void> {
  const form = new CategoryEditFormPage(page);
  await form.visit(categoryId);
  await form.jenisSelect.selectOption(jenis);
  await form.submit();
  await expect(page).toHaveURL(/\/moderation\/categories\/$/);
}

async function rename(
  page: Page,
  categoryId: string,
  name: string,
): Promise<void> {
  const form = new CategoryEditFormPage(page);
  await form.visit(categoryId);
  await form.nameInput.fill(name);
  await form.submit();
}

async function deleteCategory(page: Page, name: string): Promise<number> {
  const list = new CategoryListPage(page);
  await list.visit();
  page.once("dialog", (dialog) => dialog.accept());
  const response = page.waitForResponse((r) =>
    /\/hx\/categories\/\d+\/delete\//.test(r.url()),
  );
  await list.deleteButton(name).click();
  return (await response).status();
}

const courseSelect = (page: Page) => page.locator('select[name="category"]');

// Saving the course form sends a published, shown course to SIAGA.
async function assignCategory(
  page: Page,
  courseId: string,
  categoryId: string,
): Promise<void> {
  await page.goto(`/moderation/all-courses/${courseId}/edit/`);
  await courseSelect(page).selectOption(categoryId);
  await page.getByTestId("admin-course-form-btn-submit").click();
  await expect(page).not.toHaveURL(/\/edit\/$/);
}

const logIds = async (page: Page, courseId: string) =>
  (await new LogSiagaListPage(page).rowsOfCourse(courseId)).map(
    (row) => row.id,
  );

// Rows added since `before`, after all of them left the pending state.
async function newLogRows(
  page: Page,
  courseId: string,
  before: string[],
): Promise<SiagaLogRow[]> {
  const log = new LogSiagaListPage(page);
  let added: SiagaLogRow[] = [];
  await expect
    .poll(
      async () => {
        added = (await log.rowsOfCourse(courseId)).filter(
          (row) => !before.includes(row.id),
        );
        return (
          added.length > 0 &&
          added.every(
            (row) => row.state === "Terkirim" || row.state === "Gagal",
          )
        );
      },
      { timeout: 60_000, intervals: [2_000, 3_000, 5_000] },
    )
    .toBe(true);
  return added;
}

function expectSent(row: SiagaLogRow, jenis: string | null) {
  expect(row.payload).toHaveProperty("jenis_program", jenis);
  expect(row.state).toBe("Terkirim");
  expect(row.result).toContain("HTTP 200");
}

async function asRole(
  browser: Browser,
  role: "fasilitator" | "instruktur" | "peserta" | null,
) {
  const context = await browser.newContext({
    baseURL: BASE,
    storageState: role ? authStatePath(role) : { cookies: [], origins: [] },
    ignoreHTTPSErrors: true,
  });
  return context.newPage();
}

// Removes every "QA23 " category; the test courses are detached first and are never deleted.
// Runs after each test: the list shows 20 rows per page, so leftovers would push rows off page 1.
export async function cleanupCategories(browser: Browser): Promise<void> {
  const context = await browser.newContext({
    baseURL: BASE,
    storageState: authStatePath("admin"),
  });
  const page = await context.newPage();
  const list = new CategoryListPage(page);
  try {
    for (const course of [KU1, KU2]) {
      await page.goto(`/moderation/all-courses/${course}/edit/`);
      if ((await courseSelect(page).inputValue()) !== "")
        await assignCategory(page, course, "");
    }
    for (let guard = 0; guard < 60; guard++) {
      await page.goto(`/moderation/categories/?q=${PREFIX}`);
      if ((await list.rows.count()) === 0) return;
      // Sub categories first.
      const children = list.rows.filter({
        hasNot: page.locator("td:nth-child(2)", { hasText: /^\s*—\s*$/ }),
      });
      const target = (await children.count())
        ? children.first()
        : list.rows.first();
      const response = page.waitForResponse((r) =>
        r.url().includes("/delete/"),
      );
      page.once("dialog", (dialog) => dialog.accept());
      await target.getByRole("button", { name: "Hapus" }).click();
      await response;
    }
  } finally {
    await context.close();
  }
}

export async function runTC01P({ page }: Args) {
  const list = new CategoryListPage(page);
  await page.goto("/moderation/");
  await page.locator('a[href="/moderation/categories/"]').first().click();
  await expect(page).toHaveURL(/\/moderation\/categories\/$/);
  await expect(list.headers).toHaveText(
    ["Kategori", "Parent", "Jenis", "Kursus", "Urutan", "Aksi"],
    { ignoreCase: true },
  );
  await expect(list.createLink).toBeVisible();
  await expect(list.cell("BTQ", "jenis")).toHaveText("—");
  await expect(list.cell("Asesmen Diri", "jenis")).toHaveText("Asesmen");
  await shot(page, "positive-01-daftar-kategori");
}

export async function runTC02P({ page }: Args) {
  const list = new CategoryListPage(page);
  await list.visit();
  for (const [name, slug] of SEEDED) {
    await expect(list.row(name)).toHaveCount(1);
    await expect(list.row(name).locator("td:first-child p").nth(1)).toHaveText(
      slug,
    );
    await expect(
      list.row(name).locator("td:first-child span").first(),
    ).toHaveText(/\p{Extended_Pictographic}/u);
  }
  await shot(page, "positive-02-kategori-bawaan");
}

export async function runTC03P({ page }: Args) {
  const form = new CategoryCreateFormPage(page);
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Biasa");
  await list.visit();
  await list.createLink.click();
  await expect(form.jenisSelect.locator("option")).toHaveText([
    "— Kategori biasa —",
    "Asesmen",
    "AKG ToT",
  ]);
  await form.nameInput.fill(name);
  await form.iconInput.fill("🧪");
  await form.sortInput.fill("7");
  await shot(page, "positive-03-form-tambah");
  await form.submit();
  await expect(list.cell(name, "jenis")).toHaveText("—");
  await expect(list.cell(name, "kursus")).toHaveText("0");
  await shot(page, "positive-04-kategori-tersimpan");
}

export async function runTC04P({ page }: Args) {
  const list = new CategoryListPage(page);
  const asesmen = uniqueCategory("Asesmen");
  const akg = uniqueCategory("AKG");
  await createCategory(page, asesmen, { jenis: "asesmen" });
  await createCategory(page, akg, { jenis: "akg_tot" });
  await expect(list.cell(asesmen, "jenis")).toHaveText("Asesmen");
  await expect(list.cell(akg, "jenis")).toHaveText("AKG ToT");
  await shot(page, "positive-05-jenis-tersimpan");
}

export async function runTC05P({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryEditFormPage(page);
  const name = uniqueCategory("Ganti Jenis");
  const id = await createCategory(page, name, { jenis: "asesmen" });
  await form.visit(id);
  await expect(form.nameInput).toHaveValue(name);
  await expect(form.jenisSelect).toHaveValue("asesmen");
  await shot(page, "positive-06-form-edit-nilai-lama");
  await setJenis(page, id, "akg_tot");
  await expect(list.cell(name, "jenis")).toHaveText("AKG ToT");
  await shot(page, "positive-07-jenis-diganti");
  await form.visit(id);
  await expect(form.jenisSelect).toHaveValue("akg_tot");
}

export async function runTC06P({ page }: Args) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Kosongkan");
  const id = await createCategory(page, name, { jenis: "akg_tot" });
  await setJenis(page, id, "");
  await page.reload();
  await expect(list.cell(name, "jenis")).toHaveText("—");
  await shot(page, "positive-08-jenis-dikosongkan");
}

export async function runTC07P({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryEditFormPage(page);
  const name = uniqueCategory("Urut Lama");
  const renamed = uniqueCategory("Urut Baru");
  const id = await createCategory(page, name, { sort: 9 });
  await form.visit(id);
  await form.nameInput.fill(renamed);
  await form.iconInput.fill("⭐");
  await form.sortInput.fill("0");
  await form.submit();
  await expect(list.row(name)).toHaveCount(0);
  await expect(list.cell(renamed, "urutan")).toHaveText("0");
  await expect(list.row(renamed)).toContainText("⭐");
  const names = await list.names();
  expect(names.indexOf(renamed)).toBeLessThan(names.indexOf("Asesmen Diri"));
  const orders = (
    await list.rows.locator("td:nth-child(5)").allInnerTexts()
  ).map(Number);
  expect(orders).toEqual([...orders].sort((a, b) => a - b));
  await shot(page, "positive-09-kategori-diubah");
}

export async function runTC08P({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  const parent = uniqueCategory("Induk");
  const child = uniqueCategory("Anak");
  await form.visit();
  await form.addParentToggle.click();
  await form.newParentName.fill(parent);
  await form.newParentSave.click();
  await expect(form.parentSelect.locator("option:checked")).toContainText(
    parent,
  );
  await form.nameInput.fill(child);
  await shot(page, "positive-10-induk-cepat");
  await form.submit();
  await expect(list.cell(child, "parent")).toContainText(parent);
  await shot(page, "positive-11-sub-kategori");
}

export async function runTC09P({ page }: Args) {
  const list = new CategoryListPage(page);
  const parent = uniqueCategory("Cari Induk");
  const child = uniqueCategory("Cari Anak");
  const parentId = await createCategory(page, parent);
  await createCategory(page, child, { parent: parentId });
  await list.search("Cari Induk");
  await expect(list.row(parent)).toHaveCount(1);
  for (const name of await list.names()) expect(name).toContain("Cari Induk");
  await shot(page, "positive-12-cari-nama");
  await list.search("", "root");
  await expect(list.row(parent)).toHaveCount(1);
  await expect(list.row(child)).toHaveCount(0);
  await shot(page, "positive-13-filter-kategori-utama");
  await list.search("", "sub");
  await expect(list.row(child)).toHaveCount(1);
  await expect(list.row(parent)).toHaveCount(0);
  for (const cell of await list.rows.locator("td:nth-child(2)").allInnerTexts())
    expect(cell.trim()).not.toBe("—");
  await shot(page, "positive-14-filter-sub-kategori");
}

export async function runTC10P({ page }: Args) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Hapus");
  await createCategory(page, name);
  let message = "";
  page.once("dialog", (dialog) => {
    message = dialog.message();
    void dialog.accept();
  });
  await list.deleteButton(name).click();
  await expect(list.row(name)).toHaveCount(0);
  expect(message).toContain(name);
  await page.reload();
  await expect(list.row(name)).toHaveCount(0);
  await shot(page, "positive-15-kategori-dihapus");
}

export async function runTC11P({ page }: Args) {
  const asesmen = uniqueCategory("Opsi Asesmen");
  const akg = uniqueCategory("Opsi AKG");
  const plain = uniqueCategory("Opsi Biasa");
  await createCategory(page, asesmen, { jenis: "asesmen" });
  await createCategory(page, akg, { jenis: "akg_tot" });
  await createCategory(page, plain);
  for (const [url, file] of [
    ["/moderation/all-courses/create/", "positive-16-opsi-tambah-kursus"],
    [`/moderation/all-courses/${KU1}/edit/`, "positive-17-opsi-edit-kursus"],
  ]) {
    await page.goto(url);
    const options = (
      await courseSelect(page).locator("option").allInnerTexts()
    ).map((t) => t.trim());
    expect(options).toContain(`${asesmen} (Asesmen)`);
    expect(options).toContain(`${akg} (AKG ToT)`);
    expect(options).toContain(plain);
    await courseSelect(page).selectOption({ label: `${asesmen} (Asesmen)` });
    await shot(page, file);
  }
}

// Creates a category and puts KU-1 into it, waiting until that send finished.
async function courseInCategory(
  page: Page,
  label: string,
  input: CategoryInput,
) {
  const name = uniqueCategory(label);
  const id = await createCategory(page, name, input);
  const before = await logIds(page, KU1);
  await assignCategory(page, KU1, id);
  const rows = await newLogRows(page, KU1, before);
  return { id, name, rows };
}

export async function runTC12P({ page }: Args) {
  const { rows } = await courseInCategory(page, "Payload", {
    jenis: "asesmen",
  });
  expectSent(rows[0], "asesmen");
  await shot(page, "positive-18-payload-asesmen");
}

async function resendAfterJenisChange(
  page: Page,
  from: Jenis,
  to: Jenis,
  file: string,
) {
  const { id } = await courseInCategory(
    page,
    `Kirim Ulang ${JENIS_LABEL[to] === "—" ? "Kosong" : "AKG"}`,
    { jenis: from },
  );
  const before = await logIds(page, KU1);
  await setJenis(page, id, to);
  const rows = await newLogRows(page, KU1, before);
  expect(rows).toHaveLength(1);
  expect(rows[0].trigger).toMatch(/kategori/i);
  expectSent(rows[0], to || null);
  await shot(page, file);
}

export async function runTC13P({ page }: Args) {
  await resendAfterJenisChange(
    page,
    "asesmen",
    "akg_tot",
    "positive-19-kirim-ulang-akg",
  );
}

export async function runTC14P({ page }: Args) {
  await resendAfterJenisChange(
    page,
    "akg_tot",
    "",
    "positive-20-kirim-ulang-null",
  );
}

export async function runTC15P({ page }: Args) {
  const { rows } = await courseInCategory(page, "Tanpa Jenis", {});
  expectSent(rows[0], null);
  await shot(page, "positive-21-payload-null");
}

async function expectRejected(
  page: Page,
  form: CategoryCreateFormPage,
  message: string,
) {
  await expect(page).toHaveURL(/\/create\/$/);
  await expect(form.errors).toContainText([message]);
}

export async function runTC16N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  await list.visit();
  const before = await list.rows.count();
  await form.visit();
  await form.submitButton.click();
  expect(
    await form.nameInput.evaluate(
      (el: HTMLInputElement) => el.validity.valueMissing,
    ),
  ).toBe(true);
  await expect(page).toHaveURL(/\/create\/$/);
  await list.visit();
  await expect(list.rows).toHaveCount(before);
}

export async function runTC17N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  await list.visit();
  const before = await list.rows.count();
  await form.visit();
  await form.nameInput.fill("   ");
  await form.submit();
  await expectRejected(page, form, "Nama kategori harus diisi.");
  await list.visit();
  await expect(list.rows).toHaveCount(before);
}

async function submitName(page: Page, name: string) {
  const form = new CategoryCreateFormPage(page);
  await form.visit();
  await form.nameInput.fill(name);
  await form.submit();
  return form;
}

export async function runTC18N({ page }: Args) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Duplikat");
  await createCategory(page, name);
  await expectRejected(page, await submitName(page, name), DUPLICATE);
  await list.visit();
  await expect(list.row(name)).toHaveCount(1);
}

export async function runTC19N({ page }: Args) {
  const list = new CategoryListPage(page);
  await expectRejected(page, await submitName(page, "BTQ"), DUPLICATE);
  await list.visit();
  await expect(list.row("BTQ")).toHaveCount(1);
}

export async function runTC20N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryEditFormPage(page);
  const first = uniqueCategory("Nama E");
  const second = uniqueCategory("Nama F");
  await createCategory(page, first);
  const secondId = await createCategory(page, second);
  await rename(page, secondId, first);
  await expect(form.errors).toContainText([DUPLICATE]);
  await list.visit();
  await expect(list.row(first)).toHaveCount(1);
  await expect(list.row(second)).toHaveCount(1);
}

// Adds an option that the server does not offer, the way a tampered request would.
async function selectForeignJenis(page: Page) {
  const select = page.getByTestId("category-form-select-jenis");
  await select.evaluate((el: HTMLSelectElement) =>
    el.add(new Option("lainnya", "lainnya")),
  );
  await select.selectOption("lainnya");
}

export async function runTC21N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  const name = uniqueCategory("Jenis Asing");
  await form.visit();
  await form.nameInput.fill(name);
  await selectForeignJenis(page);
  await form.submit();
  await expectRejected(page, form, INVALID_JENIS);
  await list.visit();
  await expect(list.row(name)).toHaveCount(0);
}

export async function runTC22N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryEditFormPage(page);
  const name = uniqueCategory("Jenis Tetap");
  const id = await createCategory(page, name, { jenis: "asesmen" });
  await form.visit(id);
  await selectForeignJenis(page);
  await form.submit();
  await expect(form.errors).toContainText([INVALID_JENIS]);
  await list.visit();
  await expect(list.cell(name, "jenis")).toHaveText("Asesmen");
}

const PROTECTED_URLS = [
  "/moderation/categories/",
  "/moderation/categories/create/",
  "/moderation/categories/1/edit/",
];

export async function runTC23N({ page }: Args) {
  await page.goto("/fasilitator/courses/");
  await expect(page.locator('a[href="/moderation/categories/"]')).toHaveCount(
    0,
  );
  for (const url of PROTECTED_URLS)
    expect((await page.goto(url))!.status(), url).toBe(403);
}

export async function runTC24N({ browser }: { browser: Browser }) {
  for (const role of ["instruktur", "peserta"] as const) {
    const page = await asRole(browser, role);
    expect((await page.goto("/moderation/categories/"))!.status(), role).toBe(
      403,
    );
    await expect(page.locator('tbody tr[id^="category-row-"]')).toHaveCount(0);
    await page.context().close();
  }
}

export async function runTC25N({ browser }: { browser: Browser }) {
  const page = await asRole(browser, null);
  for (const url of [PROTECTED_URLS[0], PROTECTED_URLS[2]]) {
    await page.goto(url);
    await expect(page).toHaveURL(`${BASE}/accounts/login/?next=${url}`);
  }
  await page.context().close();
}

export async function runTC26N({
  page,
  browser,
}: {
  page: Page;
  browser: Browser;
}) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Lindungi");
  const forged = uniqueCategory("Susupan");
  const id = await createCategory(page, name);
  const intruder = await asRole(browser, "fasilitator");
  await intruder.goto("/fasilitator/courses/create/");
  const requests: [string, Record<string, string>][] = [
    ["/moderation/categories/create/", { name: forged, sort_order: "0" }],
    [`/moderation/categories/${id}/edit/`, { name: forged, sort_order: "0" }],
    [`/moderation/hx/categories/${id}/delete/`, {}],
  ];
  for (const [path, fields] of requests) {
    const response = await postForm(intruder, path, fields);
    expect(response.status(), path).toBe(403);
    expect(await response.text()).not.toMatch(/csrf/i);
  }
  await intruder.context().close();
  await list.visit();
  await expect(list.row(name)).toHaveCount(1);
  await expect(list.row(forged)).toHaveCount(0);
}

export async function runTC27N({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  const name = `${PREFIX} <img src=x onerror=alert(1)> ${STAMP}`;
  const alerts: string[] = [];
  page.on("dialog", (dialog) => {
    if (dialog.type() === "alert") alerts.push(dialog.message());
    void dialog.dismiss();
  });
  await form.visit();
  await form.nameInput.fill(name);
  await form.iconInput.fill("<b>x</b>");
  await form.submit();
  await list.visit();
  if (await list.row(name).count()) {
    await list.deleteButton(name).click();
    await form.visit();
    await expect(
      form.parentSelect.locator("option", { hasText: name }),
    ).toHaveCount(1);
    await page.goto("/moderation/all-courses/create/");
    await expect(
      courseSelect(page).locator("option", { hasText: name }),
    ).toHaveCount(1);
  }
  await expect(page.locator('main img[src="x"]')).toHaveCount(0);
  expect(alerts).toEqual([]);
}

export async function runTC28N({ page }: Args) {
  const list = new CategoryListPage(page);
  await list.visit();
  await list.search("' OR '1'='1");
  await expect(list.rows).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(
    /server error|traceback|sql syntax|ProgrammingError/i,
  );
}

export async function runTC29E({ page }: Args) {
  const { id } = await courseInCategory(page, "Tetap", { jenis: "asesmen" });
  const before = await logIds(page, KU1);
  await setJenis(page, id, "asesmen");
  expect(await logIds(page, KU1)).toEqual(before);
}

export async function runTC30E({ page }: Args) {
  const { id } = await courseInCategory(page, "Nama Awal", {
    jenis: "asesmen",
  });
  const before = await logIds(page, KU1);
  const renamed = uniqueCategory("Nama Akhir");
  await rename(page, id, renamed);
  await expect(new CategoryListPage(page).row(renamed)).toHaveCount(1);
  expect(await logIds(page, KU1)).toEqual(before);
}

export async function runTC31E({ page }: Args) {
  const name = uniqueCategory("Draf");
  const id = await createCategory(page, name, { jenis: "asesmen" });
  await assignCategory(page, KU2, id);
  await setJenis(page, id, "akg_tot");
  expect(await logIds(page, KU2)).toEqual([]);
  await assignCategory(page, KU2, "");
}

async function parentAndChild(page: Page, label: string) {
  const parent = uniqueCategory(`${label} Induk`);
  const child = uniqueCategory(`${label} Anak`);
  const parentId = await createCategory(page, parent, { jenis: "asesmen" });
  const childId = await createCategory(page, child, { parent: parentId });
  return { parent, child, parentId, childId };
}

export async function runTC32E({ page }: Args) {
  const { child, childId } = await parentAndChild(page, "Waris");
  await page.goto("/moderation/all-courses/create/");
  const option = courseSelect(page).locator(`option[value="${childId}"]`);
  await expect(option).toContainText(child);
  await expect(option).not.toContainText("(Asesmen)");
  const before = await logIds(page, KU1);
  await assignCategory(page, KU1, childId);
  expectSent((await newLogRows(page, KU1, before))[0], null);
}

export async function runTC33E({ page }: Args) {
  const { parentId, childId } = await parentAndChild(page, "Ubah");
  const start = await logIds(page, KU1);
  await assignCategory(page, KU1, childId);
  await newLogRows(page, KU1, start);
  const before = await logIds(page, KU1);
  await setJenis(page, parentId, "akg_tot");
  expect(await logIds(page, KU1)).toEqual(before);
}

export async function runTC34E({ page }: Args) {
  const list = new CategoryListPage(page);
  const form = new CategoryCreateFormPage(page);
  const name = `${PREFIX} ${STAMP} `.padEnd(500, "a");
  await form.visit();
  await form.nameInput.fill(name);
  const response = page.waitForResponse(
    (r) =>
      r.request().method() === "POST" &&
      r.url().endsWith("/categories/create/"),
  );
  await form.submit();
  expect((await response).status()).toBeLessThan(500);
  if (await form.errors.count()) return;
  await list.visit();
  const saved = (await list.names()).find((n) =>
    n.startsWith(`${PREFIX} ${STAMP}`),
  );
  expect(saved, "kategori tersimpan").toBeTruthy();
  expect(saved!.length).toBeLessThan(500);
}

export async function runTC35E({ page }: Args) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Batal");
  await createCategory(page, name, { jenis: "akg_tot", sort: 6 });
  page.once("dialog", (dialog) => dialog.dismiss());
  await list.deleteButton(name).click();
  await page.reload();
  await expect(list.cell(name, "jenis")).toHaveText("AKG ToT");
  await expect(list.cell(name, "urutan")).toHaveText("6");
}

export async function runTC36E({ page }: Args) {
  const list = new CategoryListPage(page);
  const name = uniqueCategory("Terpakai");
  const id = await createCategory(page, name);
  await assignCategory(page, KU2, id);
  const status = await deleteCategory(page, name);
  await list.visit();
  const stillThere = (await list.row(name).count()) === 1;
  const course = await page.goto(`/moderation/all-courses/${KU2}/edit/`);
  expect(status).toBeLessThan(500);
  expect(course!.status()).toBe(200);
  await expect(page.locator("#id_title")).toHaveValue("QA23 KU-2");
  const selected = await courseSelect(page).inputValue();
  test.info().annotations.push({
    type: "observed",
    description: `delete status ${status}; category ${stillThere ? "kept" : "removed"}; course category = "${selected}"`,
  });
}

export async function runTC37E({ page }: Args) {
  const list = new CategoryListPage(page);
  const { parent, child } = await parentAndChild(page, "Hapus");
  const status = await deleteCategory(page, parent);
  await list.visit();
  const parentKept = (await list.row(parent).count()) === 1;
  expect(status).toBeLessThan(500);
  await expect(list.row(child)).toHaveCount(1);
  const childParent = (await list.cell(child, "parent").innerText()).trim();
  test.info().annotations.push({
    type: "observed",
    description: `delete status ${status}; parent ${parentKept ? "kept" : "removed"}; child parent column = "${childParent}"`,
  });
}

export async function runTC38E({
  page,
  browser,
}: {
  page: Page;
  browser: Browser;
}) {
  const name = uniqueCategory("Fasilitator");
  await createCategory(page, name, { jenis: "asesmen" });
  const other = await asRole(browser, "fasilitator");
  await other.goto("/fasilitator/courses/create/");
  const options = (
    await courseSelect(other).locator("option").allInnerTexts()
  ).map((t) => t.trim());
  expect(options).toContain(name);
  expect(options.filter((o) => /\((Asesmen|AKG ToT)\)/.test(o))).toEqual([]);
  await other.context().close();
}
