// TC helpers for test 0026 (Admin & Fasilitator course regression). Pure module: no test registration here.
import { expect, type Browser, type Locator, type Page } from "@playwright/test";
import * as h from "../helpers/course-regression";
import { JenjangListPage } from "../pages/moderation/jenjang/JenjangListPage";
import type { SuiteContext } from "../suite-context";

export interface Args {
  page: Page;
  browser: Browser;
  ctx?: SuiteContext;
}

export const createCtx = (): SuiteContext => ({});

const SHOTS = "./results/tests/0026-regresi-kursus-admin-fasilitator-test/screenshots";
const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/positive-${name}.png`, fullPage: false });
const f = h.field;
const soft = expect.soft;
const main = (page: Page) => page.locator("main");
const bodyText = async (page: Page) => h.flat(await page.locator("body").innerText());
const noServerError = async (page: Page) => soft(await bodyText(page)).not.toMatch(h.SERVER_ERROR);
const SOURCE_CONTENT = "Kursus DASMEN SD 22 Des 2026 3";

async function session(args: Args, actor: h.Actor = "admin") {
  await h.actAs(args.page, actor);
  return args.page;
}

async function courseAsAdmin(args: Args, label: string, fill?: (p: Page) => Promise<void>) {
  const admin = await session(args, "admin");
  const made = await h.createCourse(admin, admin, "admin", h.title(label), fill);
  return { admin, made };
}

async function duplicate(admin: Page, name: string): Promise<string> {
  const row = await h.adminRow(admin, name);
  await row.getByTestId("course-row-btn-copy").click();
  await admin.waitForLoadState("load");
  return `${name} (Duplikasi)`;
}

const values = (page: Page, name: string) =>
  page.locator(`input[name="${name}"]:checked`).evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value).sort());
const chosen = (select: Locator) =>
  select.evaluate((e) => (e as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? "");

// ---------------------------------------------------------------- Positive

export async function runTC01P(args: Args) {
  const page = await session(args);
  await page.goto(h.LIST.admin);
  const heads = (await page.locator("thead th").allInnerTexts()).map((s) => h.flat(s).toLowerCase());
  for (const col of ["kursus", "dibuat oleh", "moda", "kategori", "sasaran", "jenjang pendidikan", "status", "aktif", "selesai", "siaga", "tanggal", "aksi"])
    soft(heads, `column ${col}`).toContain(col);
  soft(heads.indexOf("moda")).toBe(heads.indexOf("kategori") - 1);
  await soft(page.getByPlaceholder(/cari kursus apa saja/i)).toHaveCount(0);
  await soft(page.locator("tbody tr")).toHaveCount(20);
  await shot(page, "01-daftar");
  await page.goto(`${h.LIST.admin}?page=2`);
  await soft(page.locator("tbody tr").first()).toBeVisible();
  const name = h.flat(await page.locator("tbody tr").first().locator("p").first().innerText());
  await soft((await h.adminRow(page, name)).first()).toBeVisible();
  for (const [label, other] of [["Draft", "Dipublikasikan"], ["Dipublikasikan", "Draft"]]) {
    await page.goto(h.LIST.admin);
    await page.locator('select[name="status"]').selectOption({ label });
    await page.getByRole("button", { name: "Filter" }).click();
    await page.waitForLoadState("load");
    const rows = await page.locator("tbody tr").allInnerTexts();
    soft(rows.filter((r) => r.includes(other) && !r.includes("Batalkan Publikasi")), `filter ${label}`).toEqual([]);
  }
}

export async function runTC02P(args: Args) {
  const page = await session(args, "fasilitator");
  await page.goto(h.LIST.fasilitator);
  const heads = (await page.locator("thead th").allInnerTexts()).map((s) => h.flat(s).toLowerCase());
  soft(heads).toEqual(["kursus", "sasaran", "status", "aktif", "peserta", "rating", "aksi"]);
  await shot(page, "02-kursus-saya");
  const mine: string[] = [];
  for (let p = 1; p <= 10; p++) {
    await page.goto(`${h.LIST.fasilitator}?page=${p}`);
    for (const a of await page.locator('tbody a[href*="/edit/"]').all()) mine.push((await a.getAttribute("href"))!.split("/")[3]);
    if (!(await page.getByTestId("pagination-link-selanjutnya").count())) break;
  }
  expect(mine.length).toBeGreaterThan(0);
  const admin = await h.open(args.browser, "admin");
  const owners = new Map<string, string>();
  for (let p = 1; p <= 15; p++) {
    await admin.goto(`${h.LIST.admin}?page=${p}`);
    for (const row of await admin.locator('tbody tr[data-testid^="course-row-"]').all())
      owners.set(((await row.getAttribute("data-testid")) ?? "").replace("course-row-", ""), h.flat(await row.locator("td").nth(1).innerText()));
    if (!(await admin.getByTestId("pagination-link-selanjutnya").count())) break;
  }
  soft([...new Set(mine.map((id) => owners.get(id)))]).toEqual(["Fasilitator Tes"]);
  await admin.context().close();
}

async function checkFormFields(page: Page, who: h.Who) {
  const options = async (name: string) => (await f(page, who, name).locator("option").allInnerTexts()).map(h.flat);
  soft((await options("select-moda")).slice(1).sort()).toEqual(["Daring", "Luring", "Semua"]);
  soft((await options("select-kelompok-jenjang")).slice(1)).toEqual(["PAUD", "DASMEN", "DIKSUS", "Semua"]);
  for (const id of ["fieldset-sasaran", "select-calon-instruktur", "fieldset-jenjang-pendidikan", "fieldset-cakupan-wilayah", "fieldset-instruktur-pengajar", "section-guide"])
    await soft(f(page, who, id), id).toBeVisible();
  const labels = (await page.locator("form label, form legend").allInnerTexts()).map(h.flat);
  soft(labels.filter((l) => /^(harga|level)\b|kkm post ?test/i.test(l))).toEqual([]);
}

export async function runTC03P(args: Args) {
  const page = await session(args);
  await h.goCreate(page, "admin");
  await soft(page.getByRole("heading", { level: 1 })).toHaveText("Tambah Kursus");
  await checkFormFields(page, "admin");
  const categories = (await f(page, "admin", "select-category").locator("option").allInnerTexts()).join("|");
  soft(categories).toMatch(/\((Asesmen|AKG ToT)\)/);
  await shot(page, "03-form-admin");
}

export async function runTC04P(args: Args) {
  const page = await session(args, "fasilitator");
  await h.goCreate(page, "fasilitator");
  await checkFormFields(page, "fasilitator");
  await soft(f(page, "fasilitator", "checkbox-is-active")).toBeVisible();
  await f(page, "fasilitator", "select-kelompok-jenjang").selectOption({ label: "DASMEN" });
  await soft(page.locator('input[name="jenjang"]')).toHaveCount(0);
  await shot(page, "04-form-fasilitator");
}

export async function runTC05P(args: Args) {
  const page = await session(args);
  const name = h.title("tambah-admin");
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", name);
  await f(page, "admin", "select-moda").selectOption({ label: "Luring" });
  await f(page, "admin", "select-kelompok-jenjang").selectOption({ label: "DIKSUS" });
  await f(page, "admin", "checkbox-sasaran-1").check();
  await f(page, "admin", "checkbox-sasaran-2").check();
  await f(page, "admin", "select-calon-instruktur").selectOption({ label: "Provinsi" });
  await f(page, "admin", "checkbox-jenjang-pendidikan-8").check();
  await f(page, "admin", "checkbox-jenjang-pendidikan-9").check();
  await f(page, "admin", "radio-cakupan-provinsi").check();
  await page.locator('input[type="checkbox"]').and(f(page, "admin", "checkbox-provinsi")).first().check();
  const sasaran = await values(page, "sasaran");
  expect(await h.save(page, "admin")).toBe(302);
  const row = await h.adminRow(page, name);
  await soft(row).toHaveCount(1);
  const text = h.flat(await row.innerText());
  soft(text).toContain("Luring");
  soft(text).toContain("SARJANA/S1");
  soft(text, "expected status Draft").toContain("Draft");
  await shot(page, "05-baris-kursus");
  const id = (await h.findId(page, name))!;
  await h.goEdit(page, "admin", id);
  soft(await chosen(f(page, "admin", "select-moda"))).toBe("Luring");
  soft(await chosen(f(page, "admin", "select-kelompok-jenjang"))).toBe("DIKSUS");
  soft(await chosen(f(page, "admin", "select-calon-instruktur"))).toBe("Provinsi");
  soft(await values(page, "sasaran")).toEqual(sasaran);
  await soft(f(page, "admin", "checkbox-jenjang-pendidikan-8")).toBeChecked();
  await soft(f(page, "admin", "checkbox-jenjang-pendidikan-9")).toBeChecked();
  await soft(f(page, "admin", "radio-cakupan-provinsi")).toBeChecked();
  await soft(f(page, "admin", "checkbox-instruktur-pengajar-nasional")).toBeChecked();
  await page.goto(`/moderation/courses/${id}/`);
  await soft(main(page)).toContainText("DIKSUS");
}

export async function runTC06P(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const name = h.title("F-tambah");
  const made = await h.createCourse(page, admin, "fasilitator", name, async (p) => {
    await f(p, "fasilitator", "select-moda").selectOption({ label: "Luring" });
    await f(p, "fasilitator", "checkbox-sasaran-1").check();
    await f(p, "fasilitator", "select-calon-instruktur").selectOption({ label: "Nasional" });
    await f(p, "fasilitator", "checkbox-jenjang-pendidikan-8").check();
  });
  await noServerError(page);
  await h.goEdit(page, "fasilitator", made.id);
  soft(await chosen(f(page, "fasilitator", "select-moda"))).toBe("Luring");
  soft(await chosen(f(page, "fasilitator", "select-calon-instruktur"))).toBe("Nasional");
  await soft(f(page, "fasilitator", "checkbox-sasaran-1")).toBeChecked();
  await soft(f(page, "fasilitator", "checkbox-jenjang-pendidikan-8")).toBeChecked();
  const row = await h.adminRow(admin, name);
  const text = h.flat(await row.innerText());
  soft(text).toContain("Dipublikasikan");
  soft(text).toContain("Fasilitator Tes");
  soft(text).not.toMatch(/Setujui|Tolak/);
  await shot(admin, "06-kursus-fasilitator-di-admin");
  await admin.context().close();
}

export async function runTC07P(args: Args) {
  const { admin: page, made } = await courseAsAdmin(args, "dasmen", async (p) => {
    await f(p, "admin", "select-kelompok-jenjang").selectOption({ label: "DASMEN" });
    const set = f(p, "admin", "fieldset-jenjang");
    await set.getByLabel("SD", { exact: true }).check();
    await set.getByLabel("SMP", { exact: true }).check();
  });
  const set = f(page, "admin", "fieldset-jenjang");
  await h.goEdit(page, "admin", made.id);
  for (const n of ["SD", "SMP", "SMA", "SMK"]) await soft(set.getByLabel(n, { exact: true })).toBeVisible();
  await soft(set.getByLabel("SD", { exact: true })).toBeChecked();
  await soft(set.getByLabel("SMP", { exact: true })).toBeChecked();
  await shot(page, "07-jenjang-dasmen");
  await f(page, "admin", "select-kelompok-jenjang").selectOption({ label: "PAUD" });
  await soft(set).toBeHidden();
  expect(await h.save(page, "admin")).toBe(302);
  await h.goEdit(page, "admin", made.id);
  await f(page, "admin", "select-kelompok-jenjang").selectOption({ label: "DASMEN" });
  soft(await values(page, "jenjang")).toEqual([]);
}

export async function runTC08P(args: Args) {
  const { admin: page, made } = await courseAsAdmin(args, "edit", async (p) => {
    await f(p, "admin", "checkbox-sasaran-1").check();
    await f(p, "admin", "select-calon-instruktur").selectOption({ label: "Provinsi" });
  });
  await h.goEdit(page, "admin", made.id);
  const renamed = `${made.title} diubah`;
  await f(page, "admin", "input-title").fill(renamed);
  await f(page, "admin", "select-moda").selectOption({ label: "Semua" });
  await f(page, "admin", "select-calon-instruktur").selectOption({ index: 0 });
  await f(page, "admin", "checkbox-sasaran-1").uncheck();
  expect(await h.save(page, "admin")).toBe(302);
  await h.goEdit(page, "admin", made.id);
  await soft(f(page, "admin", "input-title")).toHaveValue(renamed);
  soft(await chosen(f(page, "admin", "select-moda"))).toBe("Semua");
  soft(await f(page, "admin", "select-calon-instruktur").inputValue()).toBe("");
  soft(await values(page, "sasaran")).toEqual([]);
  await page.goto(`/moderation/courses/${made.id}/`);
  await soft(main(page)).toContainText(/Harga:\s*Gratis/);
  await shot(page, "08-detail-setelah-edit");
}

export async function runTC09P(args: Args) {
  const { admin: page, made } = await courseAsAdmin(args, "sasaran");
  const row = await h.adminRow(page, made.title);
  await row.getByTestId("course-row-link-course-targeting").click();
  await f(page, "admin", "checkbox-sasaran-2").check();
  await f(page, "admin", "select-calon-instruktur").selectOption({ label: "Kabupaten" });
  await f(page, "admin", "checkbox-jenjang-pendidikan-9").check();
  await f(page, "admin", "checkbox-instruktur-pengajar-provinsi").check();
  const sasaran = await values(page, "sasaran");
  expect(await h.submit(page, page.getByTestId("admin-course-targeting-btn-submit"))).toBe(302);
  await noServerError(page);
  await shot(page, "09-sasaran-tersimpan");
  await h.goEdit(page, "admin", made.id);
  soft(await values(page, "sasaran")).toEqual(sasaran);
  soft(await chosen(f(page, "admin", "select-calon-instruktur"))).toBe("Kabupaten");
  await soft(f(page, "admin", "checkbox-jenjang-pendidikan-9")).toBeChecked();
  await soft(f(page, "admin", "checkbox-instruktur-pengajar-provinsi")).toBeChecked();
  await soft(f(page, "admin", "input-title")).toHaveValue(made.title);
  soft(h.flat(await (await h.adminRow(page, made.title)).innerText())).toContain("MAGISTER/S2");
}

async function fasToggle(page: Page, id: string, on: boolean) {
  for (let p = 1; p <= 10; p++) {
    await page.goto(`${h.LIST.fasilitator}?page=${p}`);
    const row = page.locator("tbody tr").filter({ has: page.locator(`a[href="/fasilitator/courses/${id}/edit/"]`) });
    if (await row.count()) {
      const toggle = row.getByRole("switch");
      if ((await toggle.getAttribute("aria-checked")) !== String(on)) {
        await toggle.click();
        await expect(toggle).toHaveAttribute("aria-checked", String(on));
      }
      return;
    }
  }
  throw new Error(`course ${id} not found in Kursus Saya`);
}

export async function runTC10P(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const id = await h.ensureFixture(page, admin, h.FIXTURE.T);
  const anon = await h.open(args.browser, "anon");
  const url = `/courses/${h.slugOf(h.FIXTURE.T)}/`;
  const check = async (on: boolean) => {
    await fasToggle(page, id, on);
    const detail = await anon.goto(url);
    soft(detail?.status(), `detail when active=${on}`).toBe(on ? 200 : 404);
    await anon.goto(`/courses/?q=${encodeURIComponent(h.FIXTURE.T)}`);
    await soft(anon.locator(`a[href="${url}"]`).first(), `catalog when active=${on}`).toBeVisible({ visible: on });
  };
  await check(true);
  await shot(anon, "10-katalog-aktif");
  await check(false);
  await check(true);
  await fasToggle(page, id, false);
  await anon.context().close();
  await admin.context().close();
}

export async function runTC11P(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const id = await h.ensureFixture(page, admin, h.FIXTURE.T);
  await fasToggle(page, id, false);
  const rows = () => admin.locator("tbody tr").filter({ hasText: id });
  await admin.goto("/moderation/log-siaga/");
  const before = (await rows().allInnerTexts()).map(h.flat);
  await fasToggle(page, id, true);
  await expect
    .poll(async () => {
      await admin.goto("/moderation/log-siaga/");
      return (await rows().allInnerTexts()).map(h.flat).filter((r) => !before.includes(r)).join(" | ");
    }, { timeout: 30_000 })
    .toMatch(/Toggle Aktif|Publikasi/);
  await shot(admin, "11-log-siaga");
  await soft(await h.adminRow(admin, h.FIXTURE.T)).toContainText(/Terkirim|Menunggu/);
  await fasToggle(page, id, false);
  await admin.context().close();
}

export async function runTC12P(args: Args) {
  const { admin: page, made } = await courseAsAdmin(args, "panduan-admin");
  await h.goEdit(page, "admin", made.id);
  await h.addPdf(page, "admin");
  await h.addVideo(page, "admin", h.YOUTUBE);
  await f(page, "admin", "guide-textarea-info").fill("Informasi QA26");
  expect(await h.save(page, "admin"), "save guide with PDF + video").toBe(302);
  await h.goEdit(page, "admin", made.id);
  await expect(h.guideRows(page, "admin")).toHaveCount(2);
  await shot(page, "12-panduan-tersimpan");
  await h.guideRows(page, "admin").first().locator('input[type="file"]').setInputFiles(h.pdfFile(3_000, "pengganti-qa26.pdf"));
  await h.guideRows(page, "admin").last().getByTestId("admin-course-form-guide-btn-hapus").click();
  expect(await h.save(page, "admin")).toBe(302);
  await h.goEdit(page, "admin", made.id);
  await soft(h.guideRows(page, "admin")).toHaveCount(1);
  await soft(f(page, "admin", "guide-textarea-info")).toHaveValue("Informasi QA26");
}

export async function runTC13P(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const name = h.title("F-panduan");
  await h.goCreate(page, "fasilitator");
  await h.fillRequired(page, "fasilitator", name);
  await h.addPdf(page, "fasilitator");
  await h.addVideo(page, "fasilitator", h.YOUTUBE);
  await f(page, "fasilitator", "guide-textarea-info").fill("Informasi QA26");
  expect(await h.save(page, "fasilitator"), "create with PDF + video").toBe(302);
  const id = (await h.findId(admin, name))!;
  await h.goEdit(page, "fasilitator", id);
  await soft(h.guideRows(page, "fasilitator")).toHaveCount(2);
  await shot(page, "13-panduan-fasilitator");
  await admin.context().close();
}

export async function runTC14P(args: Args) {
  const { admin: page, made } = await courseAsAdmin(args, "popup", async (p) => {
    await f(p, "admin", "guide-textarea-info").fill("Informasi QA26 popup");
    await h.addVideo(p, "admin", h.YOUTUBE);
  });
  await h.setActive(page, made.title, true);
  const { made: plain } = await courseAsAdmin(args, "tanpa-panduan");
  await h.setActive(page, plain.title, true);
  await h.actAs(page, "peserta");
  await page.goto(`/courses/${made.slug}/`);
  const modal = page.getByTestId("course-modal-guide");
  await expect(modal).toBeVisible();
  await soft(page.getByTestId("course-modal-guide-text-info")).toHaveText("Informasi QA26 popup");
  await soft(page.getByTestId("course-modal-guide-link-video")).toHaveAttribute("href", h.YOUTUBE);
  await shot(page, "14-popup-panduan");
  await page.goto(`/courses/${plain.slug}/`);
  await soft(page.getByTestId("course-modal-guide")).toBeHidden();
  // PDF download part: uses any published course that already carries a PDF guide (new uploads are checked in TC12).
  await page.goto(`/courses/${h.slugOf("Kursus buat panduan")}/`);
  const link = page.locator('[data-testid="course-modal-guide"] a[href*="/panduan/"][href*="download=1"]').first();
  await expect(link, "a PDF guide is available to download").toBeVisible();
  const response = await h.get(page, (await link.getAttribute("href"))!);
  soft(response.status()).toBe(200);
  soft(response.headers()["content-disposition"]).toContain("attachment");
  soft(response.headers()["x-content-type-options"]).toBe("nosniff");
}

export async function runTC15P(args: Args) {
  const { admin: page, made: parent } = await courseAsAdmin(args, "induk-A");
  const { made: child } = await courseAsAdmin(args, "lanjutan-B");
  await h.goEdit(page, "admin", child.id);
  await f(page, "admin", "input-continues-from").click();
  await f(page, "admin", "input-continues-from").fill(parent.title);
  await f(page, "admin", "list-continues-from").getByText(parent.title).click();
  expect(await h.save(page, "admin")).toBe(302);
  await h.goEdit(page, "admin", child.id);
  soft(await h.parentValue(page, "admin")).toBe(parent.id);
  await shot(page, "15-kelanjutan-program");
  await f(page, "admin", "btn-continues-from-clear").click();
  expect(await h.save(page, "admin")).toBe(302);
  await h.goEdit(page, "admin", child.id);
  soft(await h.parentValue(page, "admin")).toBe("");
}

// Fixture chain A -> B -> C plus branch D under A.
async function lineage(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const ids = {
    A: await h.ensureFixture(page, admin, h.FIXTURE.A),
    B: await h.ensureFixture(page, admin, h.FIXTURE.B),
    C: await h.ensureFixture(page, admin, h.FIXTURE.C),
    D: await h.ensureFixture(page, admin, h.FIXTURE.B2),
  };
  for (const [child, parent] of [[ids.B, ids.A], [ids.C, ids.B], [ids.D, ids.A]]) {
    await h.goEdit(page, "fasilitator", child);
    if ((await h.parentValue(page, "fasilitator")) !== parent) {
      await h.setParent(page, "fasilitator", parent);
      expect(await h.save(page, "fasilitator")).toBe(302);
    }
  }
  return { page, admin, ids };
}

export async function runTC16P(args: Args) {
  const { page, admin, ids } = await lineage(args);
  await h.goEdit(page, "fasilitator", ids.B);
  const options = await h.parentOptions(page, "fasilitator");
  soft(options.some((o) => o.includes(h.FIXTURE.A))).toBe(true);
  soft(options.filter((o) => o === h.FIXTURE.B || o === h.FIXTURE.C), "self and descendants excluded").toEqual([]);
  soft(options.filter((o) => o.startsWith("QA23") || o === SOURCE_CONTENT), "other owners excluded").toEqual([]);
  await f(page, "fasilitator", "input-continues-from").click();
  await f(page, "fasilitator", "input-continues-from").fill(h.FIXTURE.A);
  const list = f(page, "fasilitator", "list-continues-from");
  await soft(list).toContainText(h.FIXTURE.A);
  await soft(list).not.toContainText("Kursus Fasil 2");
  await soft(list).toContainText(/Nonaktif|Draft/);
  await shot(page, "16-opsi-induk-fasilitator");
  await list.getByText(h.FIXTURE.A, { exact: true }).click();
  expect(await h.save(page, "fasilitator")).toBe(302);
  await h.goEdit(page, "fasilitator", ids.B);
  soft(await h.parentValue(page, "fasilitator")).toBe(ids.A);
  await admin.context().close();
}

export async function runTC17P(args: Args) {
  const { page, admin, ids } = await lineage(args);
  await h.goEdit(page, "fasilitator", ids.B);
  const modal = page.getByTestId("program-lineage-modal");
  const titleBefore = await f(page, "fasilitator", "input-title").inputValue();
  const openModal = async () => {
    await f(page, "fasilitator", "btn-program-lineage").click();
    await expect(modal).toContainText(h.FIXTURE.A, { useInnerText: true });
  };
  await openModal();
  const text = h.flat(await modal.innerText());
  soft(text.indexOf(h.FIXTURE.A)).toBeLessThan(text.indexOf(h.FIXTURE.B));
  soft(text.indexOf(h.FIXTURE.B)).toBeLessThan(text.indexOf(h.FIXTURE.C));
  soft(text.indexOf(h.FIXTURE.C)).toBeLessThan(text.indexOf(h.FIXTURE.B2));
  soft(text).toContain("Kursus ini");
  await shot(page, "17-riwayat-program");
  for (const close of [
    () => page.getByTestId("program-lineage-modal-btn-tutup").click(),
    () => page.getByTestId("program-lineage-modal-btn-close").click(),
    () => page.keyboard.press("Escape"),
    () => page.mouse.click(5, 5),
  ]) {
    await close();
    await soft(modal).toBeHidden();
    if (await modal.isVisible()) await page.keyboard.press("Escape");
    await openModal();
  }
  await page.keyboard.press("Escape");
  await soft(f(page, "fasilitator", "input-title")).toHaveValue(titleBefore);
  soft(await h.parentValue(page, "fasilitator")).toBe(ids.A);
  await h.goCreate(page, "fasilitator");
  await f(page, "fasilitator", "btn-program-lineage").click();
  await soft(modal).toContainText("Belum ada riwayat program");
  await page.keyboard.press("Escape");
  await h.setParent(page, "fasilitator", ids.C);
  await f(page, "fasilitator", "btn-program-lineage").click();
  await soft(modal).toContainText("Kursus baru (belum disimpan)");
  await admin.context().close();
}

export async function runTC18P(args: Args) {
  const { page, admin, ids } = await lineage(args);
  const has = async (p: Page, url: string) => {
    await p.goto(url);
    await soft(main(p)).toContainText("Rangkaian Program");
    for (const n of [h.FIXTURE.A, h.FIXTURE.C, h.FIXTURE.B2]) await soft(main(p)).toContainText(n);
    await soft(main(p)).toContainText("Kursus ini");
  };
  await has(admin, `/moderation/courses/${ids.B}/`);
  await has(admin, `/moderation/all-courses/${ids.B}/sections/`);
  await has(page, `/fasilitator/courses/${ids.B}/sections/`);
  await shot(page, "18-panel-rangkaian");
  const lone = await h.createCourse(admin, admin, "admin", h.title("tanpa-rangkaian"));
  await admin.goto(`/moderation/courses/${lone.id}/`);
  await soft(main(admin)).not.toContainText("Rangkaian Program");
  await admin.context().close();
}

export async function runTC19P(args: Args) {
  const { admin, ids } = await lineage(args);
  await h.goEdit(admin, "admin", ids.B);
  const options = await h.parentOptions(admin, "admin");
  soft(options.some((o) => o.includes(h.FIXTURE.A))).toBe(true);
  soft(options.filter((o) => o.startsWith("QA23") || o === SOURCE_CONTENT), "admin-owned courses excluded").toEqual([]);
  soft(await h.parentValue(admin, "admin")).toBe(ids.A);
  await f(admin, "admin", "btn-program-lineage").click();
  await soft(admin.getByTestId("program-lineage-modal")).toContainText(h.FIXTURE.C);
  await shot(admin, "19-admin-rangkaian-fasilitator");
  await admin.context().close();
}

export async function runTC20P(args: Args) {
  const { admin, ids } = await lineage(args);
  const transfer = async (owner: RegExp) => {
    await admin.goto(`/moderation/courses/${ids.B}/atur-kelas/`);
    const select = admin.getByTestId("course-staff-select-fasilitator");
    const options = await select.locator("option").evaluateAll((os) =>
      os.map((o) => ({ value: (o as HTMLOptionElement).value, text: (o.textContent ?? "").trim() })),
    );
    await select.selectOption(options.find((o) => owner.test(o.text))!.value);
    await admin.getByTestId("course-staff-btn-submit").click();
    await admin.waitForLoadState("load");
  };
  try {
    await transfer(/^Ubay/);
    await h.goEdit(admin, "admin", ids.B);
    soft(await h.parentValue(admin, "admin")).toBe(ids.A);
    expect(await h.save(admin, "admin")).toBe(302);
    await h.goEdit(admin, "admin", ids.B);
    soft(await h.parentValue(admin, "admin"), "old parent survives save").toBe(ids.A);
    await f(admin, "admin", "btn-program-lineage").click();
    const modal = admin.getByTestId("program-lineage-modal");
    for (const n of [h.FIXTURE.A, h.FIXTURE.C]) await soft(modal).toContainText(n);
    await shot(admin, "20-setelah-hibah");
  } finally {
    await transfer(/^Fasilitator Tes/);
  }
  await admin.context().close();
}

export async function runTC21P(args: Args) {
  const admin = await session(args);
  const source = await h.ensureFixture(await h.open(args.browser, "fasilitator"), admin, h.FIXTURE.B);
  const row = await h.adminRow(admin, h.FIXTURE.B);
  let message = "";
  admin.once("dialog", (d) => (message = d.message()));
  soft(h.flat(await row.locator("td").last().innerText())).toMatch(/Konten\s*Duplikasi/);
  await row.getByTestId("course-row-btn-copy").click();
  await admin.waitForLoadState("load");
  soft(message).toContain("Duplikasi kursus");
  await soft(admin.locator("body")).toContainText("berhasil diduplikasi");
  const copy = `${h.FIXTURE.B} (Duplikasi)`;
  const copied = h.flat(await (await h.adminRow(admin, copy)).first().innerText());
  soft(copied).toContain("Draft");
  soft(copied).not.toMatch(/\bAktif\b/);
  soft(copied).toContain("admin");
  await shot(admin, "21-hasil-duplikasi");
  const id = (await h.findId(admin, copy))!;
  expect(id).not.toBe(source);
  await h.goEdit(admin, "admin", id);
  soft(await h.parentValue(admin, "admin")).toBe("");
  await soft(f(admin, "admin", "checkbox-instruktur-pengajar-nasional")).toBeChecked();
}

export async function runTC22P(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const id = await h.ensureFixture(page, admin, h.FIXTURE.A);
  for (let p = 1; p <= 10; p++) {
    await page.goto(`${h.LIST.fasilitator}?page=${p}`);
    if (await page.locator(`a[href="/fasilitator/courses/${id}/edit/"]`).count()) break;
  }
  const row = page.locator("tbody tr").filter({ has: page.locator(`a[href="/fasilitator/courses/${id}/edit/"]`) });
  await row.getByTestId("courses-fasilitator-courses-btn-copy").click();
  await page.waitForLoadState("load");
  await soft(page.locator("body")).toContainText("berhasil diduplikasi");
  const copy = `${h.FIXTURE.A} (Duplikasi)`;
  const copied = h.flat(await (await h.adminRow(admin, copy)).first().innerText());
  soft(copied).toContain("Draft");
  soft(copied).toContain("Fasilitator Tes");
  soft(copied).not.toMatch(/\bAktif\b/);
  await page.goto(h.LIST.fasilitator);
  await soft(page.locator("tbody")).toContainText(copy);
  await shot(page, "22-duplikasi-fasilitator");
  await soft((await h.adminRow(admin, h.FIXTURE.A)).first()).toContainText("Dipublikasikan");
  await admin.context().close();
}

export async function runTC23P(args: Args) {
  const admin = await session(args);
  const outline = async (id: string) => {
    await admin.goto(`/moderation/all-courses/${id}/sections/`);
    return admin.locator("[data-lesson-item], [data-testid='sub-lesson-item']").evaluateAll((els) =>
      els.map((e) => (e.querySelector("span.flex-1")?.textContent ?? "").replace(/\s+/g, " ").trim()),
    );
  };
  const sourceId = (await h.findId(admin, SOURCE_CONTENT))!;
  expect(sourceId, "content source course").toBeTruthy();
  const before = await outline(sourceId);
  expect(before.length).toBeGreaterThan(5);
  const copy = await duplicate(admin, SOURCE_CONTENT);
  const copyId = (await h.findId(admin, copy))!;
  // Renamed so the cleanup sweep recognises the copy as disposable test data.
  await h.goEdit(admin, "admin", copyId);
  await f(admin, "admin", "input-title").fill(h.title("salinan-konten"));
  expect(await h.save(admin, "admin")).toBe(302);
  soft(await outline(copyId), "lesson outline of the copy equals the source").toEqual(before);
  await soft(main(admin)).toContainText("GAYA_BELAJAR_01");
  await shot(admin, "23-konten-salinan");
  await admin.goto(`/moderation/courses/${copyId}/`);
  // A draft has no participant counter, so only a non-zero count would be a defect.
  await soft(main(admin)).not.toContainText(/\b[1-9]\d* peserta terdaftar/);
  soft(await outline(sourceId), "source unchanged").toEqual(before);
}

export async function runTC24P(args: Args) {
  const fas = await h.open(args.browser, "fasilitator");
  const admin = await session(args);
  const id = await h.ensureFixture(fas, admin, h.FIXTURE.B2);
  const note = `Diubah admin ${h.title("catatan")}`;
  await h.goEdit(admin, "admin", id);
  await f(admin, "admin", "textarea-description").fill(note);
  expect(await h.save(admin, "admin")).toBe(302);
  await admin.goto(`/moderation/all-courses/${id}/sections/`);
  const section = h.title("bagian");
  await admin.getByLabel(/Judul bagian/).first().fill(section);
  await admin.getByRole("button", { name: "+ Tambah Bagian" }).click();
  await expect(admin.locator("body")).toContainText(section);
  await shot(admin, "24-admin-tambah-bagian");
  await admin
    .locator("div, section, li")
    .filter({ hasText: section })
    .filter({ has: admin.getByRole("button", { name: "Hapus" }) })
    .last()
    .getByRole("button", { name: "Hapus" })
    .first()
    .click();
  await expect(admin.getByText(section)).toHaveCount(0);
  await soft(await h.adminRow(admin, h.FIXTURE.B2)).toContainText("Fasilitator Tes");
  await h.goEdit(fas, "fasilitator", id);
  await soft(f(fas, "fasilitator", "textarea-description")).toHaveValue(note);
  expect(await h.save(fas, "fasilitator")).toBe(302);
  await fas.context().close();
}

async function scheduled(args: Args, label: string, start?: number, end?: number) {
  const { admin, made } = await courseAsAdmin(args, label, async (p) => {
    if (start !== undefined) await f(p, "admin", "input-start-date").fill(h.day(start));
    if (end !== undefined) await f(p, "admin", "input-end-date").fill(h.day(end));
  });
  await h.setActive(admin, made.title, true);
  return { admin, made };
}

async function enroll(peserta: Page, slug: string) {
  await peserta.goto(`/courses/${slug}/`);
  const button = peserta.getByTestId("enroll-btn-daftar-gratis");
  if (await button.count()) {
    const close = peserta.getByTestId("course-modal-guide-btn-selesai");
    if (await close.isVisible()) await close.click();
    await button.first().click();
    await peserta.waitForLoadState("load");
  }
  await peserta.goto(`/courses/${slug}/`);
}

const startButton = (p: Page) => main(p).getByRole("link", { name: /Mulai Belajar/ }).or(main(p).getByRole("button", { name: /Mulai Belajar/ }));

async function setDates(admin: Page, id: string, start: string, end: string) {
  await h.goEdit(admin, "admin", id);
  await f(admin, "admin", "input-start-date").fill(start);
  await f(admin, "admin", "input-end-date").fill(end);
  expect(await h.save(admin, "admin")).toBe(302);
}

export async function runTC25P(args: Args) {
  const { admin, made } = await scheduled(args, "mulai-besok", 1);
  const peserta = await h.open(args.browser, "peserta");
  await enroll(peserta, made.slug);
  await soft(main(peserta)).toContainText("Program ini dapat diakses sesuai tanggal mulai");
  await soft(startButton(peserta)).toHaveCount(0);
  await shot(peserta, "25-sebelum-mulai");
  await admin.goto(`/moderation/courses/${made.id}/`);
  await soft(main(admin)).toContainText("Tanggal Mulai");
  await setDates(admin, made.id, h.day(0), "");
  await peserta.reload();
  await soft(main(peserta)).not.toContainText("Program ini dapat diakses sesuai tanggal mulai");
  await soft(startButton(peserta).first()).toBeVisible();
  await shot(peserta, "25-hari-mulai");
  await peserta.context().close();
}

export async function runTC26P(args: Args) {
  const admin = await session(args);
  const made = await contentCourse(args, admin, "tutup-h3", "", h.day(3));
  const peserta = await h.open(args.browser, "peserta");
  await enroll(peserta, made.slug);
  await soft(main(peserta)).toContainText("Program ini akan segera ditutup pada");
  await shot(peserta, "26-alert-detail");
  await peserta.goto(`/learn/${made.slug}/`);
  await soft(peserta.locator("body"), "alert in player").toContainText("Program ini akan segera ditutup pada");
  const anon = await h.open(args.browser, "anon");
  await anon.goto(`/courses/${made.slug}/`);
  await soft(main(anon)).not.toContainText("akan segera ditutup");
  await anon.context().close();
  await peserta.context().close();
}

// Two-stage check: the first run creates the course that ended yesterday, a run after 00:10 WIB verifies it.
export async function runTC27P(args: Args): Promise<"verified" | "prepared"> {
  const admin = await session(args);
  await admin.goto(`${h.LIST.admin}?q=QA26+AUTOOFF`);
  const old = admin.locator('tbody tr[data-testid^="course-row-"]').first();
  if (await old.count()) {
    const name = h.flat(await old.locator("p").first().innerText());
    const created = name.split(" ").pop()!;
    if (created < h.day(0)) {
      await soft(old.getByRole("switch")).toHaveAttribute("aria-checked", "false");
      await shot(admin, "27-nonaktif-otomatis");
      await admin.goto("/moderation/log-siaga/");
      await soft(admin.locator("tbody tr").filter({ hasText: name }).first()).toContainText("Otomatis (tanggal selesai)");
      return "verified";
    }
    return "prepared";
  }
  const made = await h.createCourse(admin, admin, "admin", `QA26 AUTOOFF ${h.day(0)}`, async (p) => {
    await f(p, "admin", "input-end-date").fill(h.day(-1));
  });
  await h.setActive(admin, made.title, true);
  return "prepared";
}

// ---------------------------------------------------------------- Negative

export async function runTC28N(args: Args) {
  const cases: [h.Who, "input-title" | "select-moda" | "select-kelompok-jenjang"][] = [
    ["admin", "input-title"],
    ["admin", "select-moda"],
    ["admin", "select-kelompok-jenjang"],
    ["fasilitator", "input-title"],
  ];
  for (const [who, empty] of cases) {
    const page = await session(args, who);
    const name = h.title("wajib");
    await h.goCreate(page, who);
    await h.fillRequired(page, who, name);
    if (empty === "input-title") await f(page, who, empty).fill("");
    else await f(page, who, empty).selectOption({ index: 0 });
    const status = await h.save(page, who);
    soft(status === null || status === 200, `${who} ${empty}: status ${status}`).toBe(true);
    soft(page.url()).toContain("/create/");
    const admin = await h.open(args.browser, "admin");
    soft(await h.findId(admin, name), "no course created").toBeNull();
    await admin.context().close();
  }
}

export async function runTC29N(args: Args) {
  for (const who of ["admin", "fasilitator"] as h.Who[]) {
    const page = await session(args, who);
    const name = h.title("tanpa-instruktur");
    await h.goCreate(page, who);
    await h.fillRequired(page, who, name);
    await f(page, who, "checkbox-instruktur-pengajar-nasional").uncheck();
    await h.save(page, who);
    await soft(page.locator("body")).toContainText(/minimal satu instruktur/i);
    await soft(f(page, who, "input-title")).toHaveValue(name);
    const admin = await h.open(args.browser, "admin");
    soft(await h.findId(admin, name)).toBeNull();
    await admin.context().close();
  }
}

export async function runTC30N(args: Args) {
  const page = await session(args);
  const name = h.title("dasmen-kosong");
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", name);
  await f(page, "admin", "select-kelompok-jenjang").selectOption({ label: "DASMEN" });
  const status = await h.save(page, "admin");
  soft(status === null || status === 200, `status ${status}`).toBe(true);
  soft(await h.findId(page, name)).toBeNull();
}

export async function runTC31N(args: Args) {
  const page = await session(args);
  const cases = [
    { name: "catatan.docx", mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document", buffer: Buffer.from("PK qa26") },
    h.pdfFile(6 * 1024 * 1024, "besar.pdf"),
  ];
  for (const file of cases) {
    const name = h.title("file-invalid");
    await h.goCreate(page, "admin");
    await h.fillRequired(page, "admin", name);
    await h.addPdf(page, "admin", file);
    const status = await h.save(page, "admin");
    soft(status === null || status === 200, `${file.name}: status ${status}`).toBe(true);
    if (status === 200) await soft(page.locator("body")).toContainText(/pdf|5 MB/i);
    soft(await h.findId(page, name), `${file.name} not saved`).toBeNull();
  }
}

export async function runTC32N(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  for (const url of ["https://vimeo.com/1", "abc"]) {
    const name = h.title("url-invalid");
    await h.goCreate(page, "fasilitator");
    await h.fillRequired(page, "fasilitator", name);
    await h.addVideo(page, "fasilitator", url);
    const status = await h.save(page, "fasilitator");
    soft(status === null || status === 200, `${url}: status ${status}`).toBe(true);
    await soft(page.locator("body")).toContainText(/URL video YouTube yang valid/i);
    soft(await h.findId(admin, name)).toBeNull();
  }
  await admin.context().close();
}

export async function runTC33N(args: Args) {
  const { page, admin, ids } = await lineage(args);
  const foreign = (await h.findId(admin, SOURCE_CONTENT))!;
  for (const [value, message] of [
    [foreign, null],
    [ids.B, "Kursus tidak dapat menjadi kelanjutan dari dirinya sendiri"],
  ] as const) {
    await h.goEdit(page, "fasilitator", ids.B);
    await h.setParent(page, "fasilitator", value);
    soft(await h.save(page, "fasilitator")).not.toBe(302);
    await noServerError(page);
    if (message) await soft(page.locator("body")).toContainText(message);
    await h.goEdit(page, "fasilitator", ids.B);
    soft(await h.parentValue(page, "fasilitator"), "stored parent unchanged").toBe(ids.A);
  }
  await admin.context().close();
}

export async function runTC34N(args: Args) {
  const { page, admin, ids } = await lineage(args);
  await h.goEdit(page, "fasilitator", ids.A);
  await h.setParent(page, "fasilitator", ids.C);
  soft(await h.save(page, "fasilitator")).not.toBe(302);
  await soft(page.locator("body")).toContainText("Relasi melingkar");
  await h.goEdit(page, "fasilitator", ids.A);
  soft(await h.parentValue(page, "fasilitator")).toBe("");
  await admin.context().close();
}

export async function runTC35N(args: Args) {
  const { admin: tab1, made } = await courseAsAdmin(args, "stale", async (p) => {
    await f(p, "admin", "select-calon-instruktur").selectOption({ label: "Nasional" });
  });
  await h.goEdit(tab1, "admin", made.id);
  const tab2 = await h.open(args.browser, "admin");
  await tab2.goto(`/moderation/all-courses/${made.id}/sasaran/`);
  await f(tab2, "admin", "select-calon-instruktur").selectOption({ label: "Provinsi" });
  expect(await h.submit(tab2, tab2.getByTestId("admin-course-targeting-btn-submit"))).toBe(302);
  soft(await h.save(tab1, "admin")).not.toBe(302);
  await soft(tab1.locator("body")).toContainText(/muat ulang/i);
  await h.goEdit(tab2, "admin", made.id);
  soft(await chosen(f(tab2, "admin", "select-calon-instruktur")), "newer value kept").toBe("Provinsi");
  await h.goEdit(tab1, "admin", made.id);
  await f(tab1, "admin", "textarea-description").fill("simpan setelah muat ulang");
  soft(await h.save(tab1, "admin")).toBe(302);
  await tab2.context().close();
}

export async function runTC36N(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const foreign = (await h.findId(admin, SOURCE_CONTENT))!;
  const countBefore = await (await h.adminRow(admin, `${SOURCE_CONTENT} (Duplikasi)`)).count();
  await page.goto(h.LIST.fasilitator);
  soft((await h.get(page, `/fasilitator/courses/${foreign}/edit/`)).status()).toBe(404);
  soft(await h.csrfPost(page, `/fasilitator/courses/${foreign}/copy/`)).toBe(404);
  soft((await h.get(page, `/fasilitator/courses/${foreign}/hx/riwayat-program/`)).status()).toBe(404);
  soft(await (await h.adminRow(admin, `${SOURCE_CONTENT} (Duplikasi)`)).count()).toBe(countBefore);
  await admin.context().close();
}

export async function runTC37N(args: Args) {
  const admin = await h.open(args.browser, "admin");
  const id = (await h.findId(admin, SOURCE_CONTENT))!;
  const page = await session(args, "fasilitator");
  await page.goto(h.LIST.fasilitator);
  for (const path of [h.LIST.admin, `${h.LIST.admin}${id}/edit/`, `${h.LIST.admin}${id}/sasaran/`])
    soft([302, 403], path).toContain((await h.get(page, path)).status());
  soft([302, 403]).toContain(await h.csrfPost(page, `${h.LIST.admin}${id}/copy/`));
  await admin.context().close();
}

export async function runTC38N(args: Args) {
  const admin = await h.open(args.browser, "admin");
  const id = (await h.findId(admin, SOURCE_CONTENT))!;
  const paths = [`${h.LIST.admin}create/`, `${h.LIST.fasilitator}create/`, `${h.LIST.admin}hx/riwayat-program/`, `${h.LIST.fasilitator}hx/riwayat-program/`];
  const page = await session(args, "peserta");
  await page.goto("/courses/");
  for (const path of paths) soft((await h.get(page, path)).status(), `peserta ${path}`).toBe(403);
  soft(await h.csrfPost(page, `${h.LIST.admin}${id}/copy/`), "peserta copy").toBe(403);
  await h.actAs(page, "anon");
  await page.goto("/courses/");
  for (const path of paths) {
    const response = await h.get(page, path);
    soft(response.status(), `anon ${path}`).toBe(302);
    soft(response.headers()["location"] ?? "").toContain("login");
  }
  soft([302, 403]).toContain(await h.csrfPost(page, `${h.LIST.admin}${id}/copy/`));
  await admin.context().close();
}

export async function runTC39N(args: Args) {
  const page = await session(args);
  const id = (await h.findId(page, SOURCE_CONTENT))!;
  soft((await h.get(page, `${h.LIST.admin}${id}/copy/`)).status()).toBe(405);
}

// A published, active copy of a course that has lessons; returns its id and catalog slug.
async function contentCourse(args: Args, admin: Page, label: string, start: string, end: string): Promise<{ id: string; slug: string }> {
  const copy = await duplicate(admin, SOURCE_CONTENT);
  const id = (await h.findId(admin, copy))!;
  const name = h.title(label);
  await h.goEdit(admin, "admin", id);
  await f(admin, "admin", "input-title").fill(name);
  await f(admin, "admin", "select-kelompok-jenjang").selectOption({ label: "Semua" });
  await f(admin, "admin", "input-start-date").fill(start);
  await f(admin, "admin", "input-end-date").fill(end);
  expect(await h.save(admin, "admin")).toBe(302);
  await (await h.adminRow(admin, name)).getByRole("button", { name: "Publikasikan" }).click();
  await admin.waitForLoadState("load");
  await h.setActive(admin, name, true);
  // The slug is fixed at creation time, so it is read from the catalog.
  const anon = await h.open(args.browser, "anon");
  await anon.goto(`/courses/?q=${encodeURIComponent(name)}`);
  const href = await anon.locator("main a[href^='/courses/']").filter({ hasText: name }).first().getAttribute("href");
  await anon.context().close();
  return { id, slug: href!.split("/")[2] };
}

export async function runTC40N(args: Args) {
  const admin = await session(args);
  const { id, slug } = await contentCourse(args, admin, "belum-mulai", "", "");
  const peserta = await h.open(args.browser, "peserta");
  await enroll(peserta, slug);
  await peserta.goto(`/learn/${slug}/`);
  const lesson = peserta.locator(`a[href^="/learn/${slug}/"], [hx-get*="/learn/${slug}/"]`).first();
  const link = (await lesson.count()) ? ((await lesson.getAttribute("href")) ?? (await lesson.getAttribute("hx-get"))) : null;
  const lessonUrl = link && new URL(link, `${h.BASE}/learn/${slug}/`).href;
  soft(peserta.url(), "player reachable before the start date is set").toContain("/learn/");
  await setDates(admin, id, h.day(2), "");
  for (const url of [`/learn/${slug}/`, ...(lessonUrl ? [lessonUrl] : [])]) {
    await peserta.goto(url);
    soft(new URL(peserta.url()).pathname, url).toBe(`/courses/${slug}/`);
  }
  await soft(main(peserta)).toContainText("Program ini dapat diakses sesuai tanggal mulai");
  await peserta.context().close();
}

export async function runTC41N(args: Args) {
  let popup = "";
  const xss = `${h.title("xss")} <script>alert(1)</script>`;
  const info = "<img src=x onerror=alert(1)>";
  const page = await session(args);
  page.on("dialog", (d) => {
    if (d.message() === "1") popup = d.message();
  });
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", xss);
  await f(page, "admin", "guide-textarea-info").fill(info);
  const status = await h.save(page, "admin");
  await noServerError(page);
  soft(status, "expected: the script title is saved and shown literally").toBe(302);
  const name = status === 302 ? xss : h.title("xss-aman");
  if (status !== 302) {
    await f(page, "admin", "input-title").fill(name);
    expect(await h.save(page, "admin")).toBe(302);
  }
  const id = (await h.findId(page, name))!;
  await h.setActive(page, name, true);
  await page.goto(`${h.LIST.admin}?q=${encodeURIComponent("' OR '1'='1")}`);
  await noServerError(page);
  await soft(page.locator('tbody tr[data-testid^="course-row-"]')).toHaveCount(0);
  await page.goto(`/moderation/courses/${id}/`);
  await soft(main(page)).toContainText(name);
  await h.actAs(page, "peserta");
  page.on("dialog", (d) => (popup = d.message()));
  await page.goto(`/courses/?q=${encodeURIComponent(name)}`);
  await noServerError(page);
  await page.locator("main a[href^='/courses/']").filter({ hasText: name }).first().click();
  await soft(page.getByTestId("course-modal-guide-text-info")).toHaveText(info);
  soft(popup, "no script executed").toBe("");
}

export async function runTC42N(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const id = await h.ensureFixture(page, admin, h.FIXTURE.C);
  await h.actAs(page, "fasilitator", false);
  let posted = 0;
  page.on("request", (r) => r.method() === "POST" && posted++);
  for (let p = 1; p <= 10; p++) {
    await page.goto(`${h.LIST.fasilitator}?page=${p}`);
    if (await page.locator(`a[href="/fasilitator/courses/${id}/edit/"]`).count()) break;
  }
  const row = page.locator("tbody tr").filter({ has: page.locator(`a[href="/fasilitator/courses/${id}/edit/"]`) });
  await row.getByTestId("courses-fasilitator-courses-btn-copy").click();
  await page.waitForTimeout(2_000); // nothing should happen, there is no event to wait for
  soft(posted).toBe(0);
  soft(await h.findId(admin, `${h.FIXTURE.C} (Duplikasi)`)).toBeNull();
  await admin.context().close();
}

// ---------------------------------------------------------------- Edge

const longTitle = (label: string, length: number) => `${h.title(label)} `.padEnd(length, "x");

export async function runTC43E(args: Args) {
  const page = await session(args);
  const ok = longTitle("panjang200", 200);
  await h.createCourse(page, page, "admin", ok);
  const tooLong = longTitle("panjang201", 201);
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", tooLong);
  const status = await h.save(page, "admin");
  await noServerError(page);
  soft(status, "201 characters").not.toBe(500);
  if (status === 302) soft(await h.findId(page, tooLong), "full 201 characters must not be stored").toBeNull();
}

export async function runTC44E(args: Args) {
  const page = await session(args);
  const name = longTitle("duplikat200", 200);
  await h.createCourse(page, page, "admin", name);
  const row = await h.adminRow(page, name);
  await row.getByTestId("course-row-btn-copy").click();
  await page.waitForLoadState("load");
  await noServerError(page);
  await page.goto(`${h.LIST.admin}?q=${encodeURIComponent(name.slice(0, 40))}`);
  const names = (await page.locator('tbody tr[data-testid^="course-row-"] td:first-child p:first-child').allInnerTexts()).map((s) => s.trim());
  const copy = names.find((n) => n.endsWith("(Duplikasi)"));
  expect(copy, "copy exists").toBeTruthy();
  soft(copy!.length).toBeLessThanOrEqual(200);
}

export async function runTC45E(args: Args) {
  const fas = await h.open(args.browser, "fasilitator");
  const admin = await session(args);
  const fixture = await h.ensureFixture(fas, admin, h.FIXTURE.T);
  for (const who of ["admin", "fasilitator"] as h.Who[]) {
    const page = who === "admin" ? admin : fas;
    for (const [input, value] of [["jp", "-1"], ["jp", "99999999999"], ["quota", "-1"], ["quota", "1.5"], ["quota", "99999999999"]] as const) {
      if (who === "admin") {
        await h.goCreate(page, who);
        await h.fillRequired(page, who, h.title(`angka-${input}`));
      } else await h.goEdit(page, who, fixture);
      await f(page, who, `input-${input}`).fill(value);
      const status = await h.save(page, who);
      soft(status, `${who} ${input}=${value}`).not.toBe(500);
      await noServerError(page);
      if (who === "fasilitator" && status === 302) {
        await h.goEdit(page, who, fixture);
        await f(page, who, `input-${input}`).fill("");
        await h.save(page, who);
      }
    }
  }
  await fas.context().close();
}

export async function runTC46E(args: Args) {
  const page = await session(args);
  const five = 5 * 1024 * 1024;
  const over = h.title("pdf-5mb-lebih");
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", over);
  await h.addPdf(page, "admin", h.pdfFile(five + 1, "lebih.pdf"));
  const status = await h.save(page, "admin");
  soft(status === null || status === 200, `5MB+1: status ${status}`).toBe(true);
  soft(await h.findId(page, over)).toBeNull();
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", h.title("pdf-5mb"));
  await h.addPdf(page, "admin", h.pdfFile(five, "pas.pdf"));
  soft(await h.save(page, "admin"), "exactly 5MB accepted").toBe(302);
}

export async function runTC47E(args: Args) {
  const page = await session(args);
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", h.title("baris"));
  await h.addPdf(page, "admin", h.pdfFile(6 * 1024 * 1024, "besar.pdf"));
  await h.addPdf(page, "admin");
  const button = f(page, "admin", "btn-submit");
  await soft(button).toBeDisabled();
  await h.guideRows(page, "admin").first().getByTestId("admin-course-form-guide-btn-hapus").click();
  await soft(button).toBeEnabled();
}

export async function runTC48E(args: Args) {
  const page = await session(args, "fasilitator");
  const admin = await h.open(args.browser, "admin");
  const id = await h.ensureFixture(page, admin, h.FIXTURE.T);
  // Deleted-row variant first: it must save even though the hidden URL input holds invalid text.
  await h.goEdit(page, "fasilitator", id);
  await h.addVideo(page, "fasilitator", "abc");
  await h.guideRows(page, "fasilitator").last().getByTestId("fasilitator-course-form-guide-btn-hapus").click();
  soft(await h.save(page, "fasilitator"), "removed row does not block").toBe(302);
  await h.goEdit(page, "fasilitator", id);
  await h.addVideo(page, "fasilitator", "abc");
  const row = h.guideRows(page, "fasilitator").last();
  await row.getByTestId("fasilitator-course-form-guide-radio-pdf").check();
  await row.getByTestId("fasilitator-course-form-guide-input-file").setInputFiles(h.pdfFile());
  soft(await h.save(page, "fasilitator"), "type switched to PDF saves").toBe(302);
  await admin.context().close();
}

export async function runTC49E(args: Args) {
  const { admin, made } = await courseAsAdmin(args, "pdf-bersama");
  await h.goEdit(admin, "admin", made.id);
  await h.addPdf(admin, "admin");
  expect(await h.save(admin, "admin"), "precondition: upload PDF guide").toBe(302);
  const copy = await duplicate(admin, made.title);
  await h.goEdit(admin, "admin", made.id);
  await h.guideRows(admin, "admin").first().getByTestId("admin-course-form-guide-btn-hapus").click();
  expect(await h.save(admin, "admin")).toBe(302);
  const copyId = (await h.findId(admin, copy))!;
  await h.goEdit(admin, "admin", copyId);
  const href = await f(admin, "admin", "section-guide").locator('a[href*="/panduan/"], a[href*=".pdf"]').first().getAttribute("href");
  soft((await h.get(admin, href!)).status()).toBe(200);
}

export async function runTC50E(args: Args) {
  const { admin, made } = await scheduled(args, "tanpa-tanggal");
  const peserta = await h.open(args.browser, "peserta");
  await enroll(peserta, made.slug);
  await soft(main(peserta)).not.toContainText(/akan segera ditutup|sesuai tanggal mulai/);
  await setDates(admin, made.id, "", h.day(4));
  await peserta.reload();
  await soft(main(peserta), "H-4").not.toContainText("akan segera ditutup");
  const { made: lastDay } = await scheduled(args, "hari-terakhir", undefined, 0);
  await enroll(peserta, lastDay.slug);
  await soft(main(peserta), "last day").toContainText("akan segera ditutup");
  await soft((await h.adminRow(args.page, lastDay.title)).getByRole("switch")).toHaveAttribute("aria-checked", "true");
  await peserta.context().close();
}

export async function runTC51E(args: Args) {
  const { made } = await scheduled(args, "daftar-awal", 2);
  const page = args.page;
  await h.actAs(page, "peserta");
  await page.goto(`/courses/${made.slug}/`);
  const button = page.getByTestId("enroll-btn-daftar-gratis").first();
  await expect(button).toBeVisible();
  await button.click();
  await page.waitForLoadState("load");
  soft(new URL(page.url()).pathname).toBe(`/courses/${made.slug}/`);
  await soft(main(page)).toContainText("Program ini dapat diakses sesuai tanggal mulai");
}

export async function runTC52E(args: Args) {
  const admin = await session(args);
  const list = new JenjangListPage(admin);
  const label = () => f(admin, "admin", "fieldset-jenjang").getByLabel("SMK", { exact: true });
  const formShows = async (visible: boolean) => {
    await h.goCreate(admin, "admin");
    await f(admin, "admin", "select-kelompok-jenjang").selectOption({ label: "DASMEN" });
    await expect(f(admin, "admin", "fieldset-jenjang").getByLabel("SD", { exact: true })).toBeVisible();
    await soft(label()).toHaveCount(visible ? 1 : 0);
  };
  await list.open();
  try {
    await list.toggle("SMK");
    await formShows(false);
  } finally {
    await list.open();
    if ((await list.row("SMK").innerText()).includes("Tidak Aktif")) await list.toggle("SMK");
  }
  await formShows(true);
}

export async function runTC53E(args: Args) {
  const page = await session(args);
  const name = h.title("tanggal-terbalik");
  await h.goCreate(page, "admin");
  await h.fillRequired(page, "admin", name);
  await f(page, "admin", "input-start-date").fill(h.day(1));
  await f(page, "admin", "input-end-date").fill(h.day(-1));
  const status = await h.save(page, "admin");
  soft(status === null || status === 200, `status ${status}`).toBe(true);
  soft(await h.findId(page, name)).toBeNull();
}
