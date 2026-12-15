// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page, Response } from "@playwright/test";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { uniqueName } from "../helpers/run-id";
import { authStatePath, type Role } from "../helpers/auth-state";
import { SERVER_ERROR_RE, TINGKAT_ALL, TINGKAT_LABEL, type FormRole, type Tingkat } from "../helpers/course-form";
import { AdminCourseCreateFormPage, ADMIN_COURSE_CREATE_PATH } from "../pages/moderation/all-courses/create/AdminCourseCreateFormPage";
import { AdminCourseEditFormPage, adminCourseEditPath } from "../pages/moderation/all-courses/[courseId]/edit/AdminCourseEditFormPage";
import { AllCoursesListPage } from "../pages/moderation/all-courses/AllCoursesListPage";
import { FasilitatorCourseCreateFormPage, FASILITATOR_COURSE_CREATE_PATH } from "../pages/fasilitator/courses/create/FasilitatorCourseCreateFormPage";
import { FasilitatorCourseEditFormPage, fasilitatorCourseEditPath } from "../pages/fasilitator/courses/[courseId]/edit/FasilitatorCourseEditFormPage";
import { FasilitatorCoursesListPage } from "../pages/fasilitator/courses/FasilitatorCoursesListPage";

const TEST_NAME = "0007-kursus-instruktur-pengajar-test";
// Legacy course created before the field existed: none of the three checkboxes is checked (captured 2026-12-15).
const LEGACY_COURSE_ID = "05345ed7-07fb-4c1c-a754-90b0c6b7fa88";
// The success flash is a short-lived toast, so success is asserted by the redirect to the list instead.
const LIST_URL_RE: Record<FormRole, RegExp> = {
  admin: /\/moderation\/all-courses\/$/,
  fasilitator: /\/fasilitator\/courses\/$/,
};

let seq = 0;
const courseTitle = (label: string) => `${uniqueName(`Kursus ${label}`)} n${++seq}`;

export function createCtx(): SuiteContext {
  return { createdCourseTitles: [] as string[] };
}

function track(ctx: SuiteContext | undefined, title: string) {
  if (ctx) ((ctx.createdCourseTitles as string[]) ||= []).push(title);
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

// ---------------------------------------------------------------------------------------------
// Role-agnostic adapters (Admin and Fasilitator share the same form, only URLs and POMs differ)
// ---------------------------------------------------------------------------------------------
interface RoleKit {
  role: FormRole;
  createPath: string;
  openCreate(page: Page): Promise<ReturnType<typeof formOf>>;
  openEdit(page: Page, pathOrId: string): Promise<ReturnType<typeof formOf>>;
  editPathOf(page: Page, title: string): Promise<string>;
}

function formOf(page: Page, role: FormRole) {
  return role === "admin" ? new AdminCourseCreateFormPage(page).form : new FasilitatorCourseCreateFormPage(page).form;
}

const KITS: Record<FormRole, RoleKit> = {
  admin: {
    role: "admin",
    createPath: ADMIN_COURSE_CREATE_PATH,
    async openCreate(page) {
      const p = new AdminCourseCreateFormPage(page);
      await p.visit();
      return p.form;
    },
    async openEdit(page, pathOrId) {
      const p = new AdminCourseEditFormPage(page);
      await p.visit(pathOrId);
      return p.form;
    },
    async editPathOf(page, title) {
      const list = new AllCoursesListPage(page);
      await list.visit();
      return list.editPathFor(title);
    },
  },
  fasilitator: {
    role: "fasilitator",
    createPath: FASILITATOR_COURSE_CREATE_PATH,
    async openCreate(page) {
      const p = new FasilitatorCourseCreateFormPage(page);
      await p.visit();
      return p.form;
    },
    async openEdit(page, pathOrId) {
      const p = new FasilitatorCourseEditFormPage(page);
      await p.visit(pathOrId);
      return p.form;
    },
    async editPathOf(page, title) {
      const list = new FasilitatorCoursesListPage(page);
      await list.visit();
      return list.editPathFor(title);
    },
  },
};

// Creates a course through the UI with the given Instruktur Pengajar values and resolves its edit path.
async function createCourse(page: Page, ctx: SuiteContext | undefined, role: FormRole, label: string, tingkat: Tingkat[]) {
  const kit = KITS[role];
  const title = courseTitle(label);
  const form = await kit.openCreate(page);
  await form.fillRequired(title);
  await form.setTingkat(tingkat);
  const resp = await form.submit();
  expect(resp.status(), "create POST must be accepted (302 to the list)").toBeLessThan(400);
  await expect(page).toHaveURL(LIST_URL_RE[role]);
  track(ctx, title);
  const editPath = await kit.editPathOf(page, title);
  return { title, editPath, kit };
}

// Saves the open edit form and asserts that it was accepted.
async function saveEditAccepted(page: Page, form: ReturnType<typeof formOf>) {
  const resp = await form.submit();
  expect(resp.status(), "edit POST must be accepted").toBeLessThan(400);
  await expect(form.validation).toHaveCount(0);
  return resp;
}

async function expectRejected(resp: Response | null, form: ReturnType<typeof formOf>, page: Page) {
  expect(resp, "browser must not swallow the request").not.toBeNull();
  expect(resp!.status(), "rejected form is re-rendered, never a 5xx").toBeLessThan(500);
  expect(resp!.status(), "rejected form must not redirect (not saved)").not.toBe(302);
  await expect(form.validation).toBeVisible();
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
}

async function expectCourseAbsent(page: Page, role: FormRole, title: string) {
  if (role === "admin") {
    const list = new AllCoursesListPage(page);
    await list.visit();
    await expect(list.rowFor(title)).toHaveCount(0);
  } else {
    const list = new FasilitatorCoursesListPage(page);
    await list.visit();
    await expect(list.rowFor(title)).toHaveCount(0);
  }
}

// =============================================================================================
// POSITIVE
// =============================================================================================
export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const kit = KITS.admin;
  const title = courseTitle("TC01");
  let form!: Awaited<ReturnType<RoleKit["openCreate"]>>;
  await test.step("Buka form Tambah Kursus sebagai Admin", async () => {
    form = await kit.openCreate(page);
    await shot(page, "01", "form-tambah-kursus");
  });
  await test.step("Isi field wajib dan centang Pusat", async () => {
    await form.fillRequired(title);
    await form.box("pusat").check();
    await shot(page, "02", "pusat-dicentang");
  });
  await test.step("Simpan dan verifikasi kursus muncul di daftar", async () => {
    const resp = await form.submit();
    expect(resp.status()).toBeLessThan(400);
    await expect(page).toHaveURL(LIST_URL_RE.admin);
    track(ctx, title);
    const list = new AllCoursesListPage(page);
    await expect(list.rowFor(title)).toHaveCount(1);
    await shot(page, "03", "kursus-tersimpan-di-daftar");
  });
  await test.step("Buka Edit: hanya Pusat tercentang", async () => {
    const editPath = await new AllCoursesListPage(page).editPathFor(title);
    const edit = await kit.openEdit(page, editPath);
    expect(await edit.checkedValues()).toEqual(["pusat"]);
    await shot(page, "04", "edit-pusat-tercentang");
  });
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const form = await KITS.admin.openCreate(page);
  await test.step("Field tepat di bawah blok Cakupan Wilayah", async () => {
    await expect(form.cakupanFieldset).toBeVisible();
    expect(await form.isDirectlyBelowCakupan()).toBe(true);
    await shot(page, "01", "field-instruktur-pengajar");
  });
  await test.step("Legend wajib, tiga opsi, default kosong, teks bantuan", async () => {
    await expect(form.legend).toContainText("Instruktur Pengajar");
    await expect(form.legend).toContainText("*");
    await expect(form.fieldset.locator("input[type=checkbox]")).toHaveCount(3);
    for (const t of TINGKAT_ALL) {
      await expect(form.fieldset.getByText(TINGKAT_LABEL[t], { exact: true })).toBeVisible();
      await expect(form.box(t)).not.toBeChecked();
    }
    await expect(form.fieldset).toContainText(/Wajib diisi; pilih minimal satu/i);
  });
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  // Read-only: opens the legacy course edit page without saving.
  const form = await KITS.admin.openEdit(page, LEGACY_COURSE_ID);
  await test.step("Field di halaman Edit tepat di bawah Cakupan Wilayah", async () => {
    expect(await form.isDirectlyBelowCakupan()).toBe(true);
    await expect(form.fieldset.locator("input[type=checkbox]")).toHaveCount(3);
    for (const t of TINGKAT_ALL) {
      await expect(form.fieldset.getByText(TINGKAT_LABEL[t], { exact: true })).toBeVisible();
    }
    await shot(page, "01", "edit-field-instruktur-pengajar");
  });
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const kit = KITS.admin;
  const title = courseTitle("TC04");
  const form = await kit.openCreate(page);
  await form.fillRequired(title);
  await test.step("Centang ketiga opsi sekaligus", async () => {
    await form.setTingkat([...TINGKAT_ALL]);
    expect(await form.checkedValues()).toEqual(TINGKAT_ALL);
    await shot(page, "01", "tiga-opsi-dicentang");
  });
  await test.step("Simpan lalu buka Edit", async () => {
    const resp = await form.submit();
    expect(resp.status()).toBeLessThan(400);
    track(ctx, title);
    const edit = await kit.openEdit(page, await kit.editPathOf(page, title));
    expect(await edit.checkedValues()).toEqual(TINGKAT_ALL);
    await shot(page, "02", "edit-tiga-opsi-tercentang");
  });
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const { editPath, kit } = await createCourse(page, ctx, "admin", "TC05", ["wilayah"]);
  const edit = await kit.openEdit(page, editPath);
  await test.step("Hanya Wilayah tercentang sebagai default", async () => {
    expect(await edit.checkedValues()).toEqual(["wilayah"]);
    await expect(edit.box("pusat")).not.toBeChecked();
    await expect(edit.box("kabupaten")).not.toBeChecked();
    await shot(page, "01", "edit-prefill-wilayah");
  });
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const { editPath, kit } = await createCourse(page, ctx, "admin", "TC06", ["wilayah"]);
  const edit = await kit.openEdit(page, editPath);
  await test.step("Ganti Wilayah menjadi Pusat dan Kabupaten, simpan", async () => {
    await edit.setTingkat(["pusat", "kabupaten"]);
    await shot(page, "01", "edit-ubah-pilihan");
    await saveEditAccepted(page, edit);
  });
  await test.step("Buka Edit lagi: Pusat dan Kabupaten tersimpan", async () => {
    const again = await kit.openEdit(page, editPath);
    expect(await again.checkedValues()).toEqual(["pusat", "kabupaten"]);
    await shot(page, "02", "edit-setelah-ubah");
  });
}

export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const kit = KITS.fasilitator;
  const title = courseTitle("TC07");
  let form!: Awaited<ReturnType<RoleKit["openCreate"]>>;
  await test.step("Buka form Buat Kursus Baru sebagai Fasilitator", async () => {
    form = await kit.openCreate(page);
    expect(await form.isDirectlyBelowCakupan()).toBe(true);
    await shot(page, "01", "form-fasilitator");
  });
  await test.step("Isi field wajib, centang Wilayah, simpan", async () => {
    await form.fillRequired(title);
    await form.box("wilayah").check();
    const resp = await form.submit();
    expect(resp.status()).toBeLessThan(400);
    await expect(page).toHaveURL(LIST_URL_RE.fasilitator);
    track(ctx, title);
    await expect(new FasilitatorCoursesListPage(page).rowFor(title)).toHaveCount(1);
    await shot(page, "02", "kursus-di-kursus-saya");
  });
  await test.step("Buka Edit: Wilayah tercentang", async () => {
    const edit = await kit.openEdit(page, await kit.editPathOf(page, title));
    expect(await edit.checkedValues()).toEqual(["wilayah"]);
    await shot(page, "03", "edit-wilayah-tercentang");
  });
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const { editPath, kit } = await createCourse(page, ctx, "fasilitator", "TC08", ["wilayah"]);
  const edit = await kit.openEdit(page, editPath);
  await test.step("Prefill Wilayah, tambahkan Kabupaten, simpan", async () => {
    expect(await edit.checkedValues()).toEqual(["wilayah"]);
    await shot(page, "01", "fasilitator-edit-prefill");
    await edit.box("kabupaten").check();
    await saveEditAccepted(page, edit);
  });
  await test.step("Buka Edit lagi: Wilayah dan Kabupaten tersimpan", async () => {
    const again = await kit.openEdit(page, editPath);
    expect(await again.checkedValues()).toEqual(["wilayah", "kabupaten"]);
    await shot(page, "02", "fasilitator-edit-setelah-ubah");
  });
}

// =============================================================================================
// NEGATIVE
// =============================================================================================
async function addWithoutTingkat(page: Page, ctx: SuiteContext | undefined, role: FormRole, label: string) {
  const title = courseTitle(label);
  const form = await KITS[role].openCreate(page);
  await form.fillRequired(title);
  expect(await form.checkedValues()).toEqual([]);
  const resp = await form.trySubmit();
  await expectRejected(resp, form, page);
  await expect(page).toHaveURL(new RegExp(KITS[role].createPath.replace(/\//g, "\\/") + "$"));
  await expectCourseAbsent(page, role, title);
  return title;
}

export async function runTC09N(args: { page: Page; ctx?: SuiteContext }) {
  await addWithoutTingkat(args.page, args.ctx, "admin", "TC09");
}

export async function runTC10N(args: { page: Page; ctx?: SuiteContext }) {
  await addWithoutTingkat(args.page, args.ctx, "fasilitator", "TC10");
}

async function clearOnEdit(page: Page, ctx: SuiteContext | undefined, role: FormRole, label: string) {
  const { editPath, kit } = await createCourse(page, ctx, role, label, ["pusat"]);
  const edit = await kit.openEdit(page, editPath);
  await edit.box("pusat").uncheck();
  expect(await edit.checkedValues()).toEqual([]);
  const resp = await edit.trySubmit();
  await expectRejected(resp, edit, page);
  const again = await kit.openEdit(page, editPath);
  expect(await again.checkedValues(), "old value must stay saved").toEqual(["pusat"]);
}

export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  await clearOnEdit(args.page, args.ctx, "admin", "TC11");
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  await clearOnEdit(args.page, args.ctx, "fasilitator", "TC12");
}

async function legacyEditRejected(page: Page, role: FormRole) {
  const kit = KITS[role];
  const path = role === "admin" ? adminCourseEditPath(LEGACY_COURSE_ID) : fasilitatorCourseEditPath(LEGACY_COURSE_ID);
  const edit = await kit.openEdit(page, path);
  const checked = await edit.checkedValues();
  test.skip(checked.length > 0, `BLOCKED: kursus lama ${LEGACY_COURSE_ID} sudah punya Instruktur Pengajar (${checked.join(", ")})`);
  const resp = await edit.trySubmit();
  await expectRejected(resp, edit, page);
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  await legacyEditRejected(args.page, "admin");
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  await legacyEditRejected(args.page, "fasilitator");
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const title = courseTitle("TC15");
  const form = await KITS.admin.openCreate(page);
  await form.fillRequired(title);
  await test.step("Hapus fieldset dari DOM sehingga request tanpa instruktur_pengajar", async () => {
    await form.fieldset.evaluate((el) => el.remove());
    await expect(form.fieldset).toHaveCount(0);
  });
  const resp = await form.submit();
  expect(resp.status(), "server must not crash").toBeLessThan(500);
  expect(resp.status(), "server must not accept a course without Instruktur Pengajar").not.toBe(302);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  await expectCourseAbsent(page, "admin", title);
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const title = courseTitle("TC16");
  const form = await KITS.admin.openCreate(page);
  await form.fillRequired(title);
  await test.step("Ubah value checkbox Pusat menjadi nilai tidak dikenal", async () => {
    await form.box("pusat").evaluate((el: HTMLInputElement) => {
      el.value = "semua";
    });
    await form.box("pusat").check();
  });
  const resp = await form.submit();
  expect(resp.status(), "server must not crash").toBeLessThan(500);
  expect(resp.status(), "server must reject a value outside pusat/wilayah/kabupaten").not.toBe(302);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  await expectCourseAbsent(page, "admin", title);
}

export async function runTC17N(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const payload = `<script>alert(1)</script> ${courseTitle("TC17")}`;
  let dialogFired = false;
  page.on("dialog", async (d) => {
    dialogFired = true;
    await d.dismiss();
  });
  const form = await KITS.admin.openCreate(page);
  await form.fillRequired(payload);
  await form.box("pusat").check();
  const resp = await form.submit();
  expect(resp.status(), "server must not crash").toBeLessThan(500);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  if (resp.status() === 302) {
    track(ctx, payload);
    await test.step("Tersimpan: judul tampil sebagai teks literal di daftar", async () => {
      const list = new AllCoursesListPage(page);
      await list.visit();
      await expect(list.rowFor(payload)).toHaveCount(1);
      await expect(list.rowFor(payload)).toContainText("<script>alert(1)</script>");
    });
  }
  expect(dialogFired, "no alert dialog may fire").toBe(false);
}

export async function runTC18N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  for (const path of [ADMIN_COURSE_CREATE_PATH, adminCourseEditPath(LEGACY_COURSE_ID)]) {
    await test.step(`Fasilitator membuka ${path}`, async () => {
      const resp = await page.goto(path, { waitUntil: "domcontentloaded" });
      expect(resp?.status()).toBe(403);
      await expect(page.getByRole("group", { name: /Instruktur Pengajar/ })).toHaveCount(0);
    });
  }
}

export async function runTC19N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const browser = page.context().browser()!;
  const urls = [ADMIN_COURSE_CREATE_PATH, FASILITATOR_COURSE_CREATE_PATH];
  const probe = async (p: Page, role: string) => {
    for (const url of urls) {
      await test.step(`${role} membuka ${url}`, async () => {
        const resp = await p.goto(url, { waitUntil: "domcontentloaded" });
        expect(resp?.status(), `${role} ${url}`).toBe(403);
        await expect(p.getByRole("group", { name: /Instruktur Pengajar/ })).toHaveCount(0);
      });
    }
  };
  await probe(page, "Instruktur"); // spec supplies the instruktur session
  const pesertaCtx = await browser.newContext({ storageState: authStatePath("peserta" satisfies Role) });
  try {
    await probe(await pesertaCtx.newPage(), "Peserta");
  } finally {
    await pesertaCtx.close();
  }
}

// =============================================================================================
// EDGE CASE
// =============================================================================================
export async function runTC20E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const title = courseTitle("TC20");
  const form = await KITS.admin.openCreate(page);
  await form.fillRequired(title);
  await form.box("wilayah").check();
  await form.box("wilayah").uncheck();
  expect(await form.checkedValues()).toEqual([]);
  const resp = await form.trySubmit();
  await expectRejected(resp, form, page);
  await expectCourseAbsent(page, "admin", title);
}

export async function runTC21E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const form = await KITS.admin.openCreate(page);
  await form.modaSelect.selectOption("daring");
  await form.kelompokSelect.selectOption("SEMUA");
  await form.setTingkat(["wilayah", "kabupaten"]);
  const resp = await form.trySubmit();
  if (resp) {
    expect(resp.status(), "server must re-render, never crash").toBeLessThan(500);
    expect(resp.status(), "course without Judul must not be saved").not.toBe(302);
  }
  await expect(page).toHaveURL(new RegExp(ADMIN_COURSE_CREATE_PATH.replace(/\//g, "\\/") + "$"));
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  expect(await form.checkedValues(), "Instruktur Pengajar choices must survive a failed submit").toEqual(["wilayah", "kabupaten"]);
}

export async function runTC22E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const kit = KITS.admin;
  const title = courseTitle("TC22");
  const form = await kit.openCreate(page);
  await form.fillRequired(title);
  await test.step("Pilih Cakupan Wilayah = Provinsi dan satu provinsi", async () => {
    await form.radioCakupan("provinsi").check();
    const provinsi = page.getByTestId("admin-course-form-checkbox-provinsi").first();
    await expect(provinsi).toBeVisible();
    await provinsi.check();
    expect(await form.isDirectlyBelowCakupan(), "field stays after the whole Cakupan Wilayah block").toBe(true);
  });
  await form.box("wilayah").check();
  const resp = await form.submit();
  expect(resp.status()).toBeLessThan(400);
  track(ctx, title);
  const edit = await kit.openEdit(page, await kit.editPathOf(page, title));
  expect(await edit.checkedValues()).toEqual(["wilayah"]);
  await expect(edit.radioCakupan("provinsi")).toBeChecked();
}

export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const { page, ctx } = args;
  const { title, editPath, kit } = await createCourse(page, ctx, "admin", "TC23", ["pusat", "wilayah"]);
  const edit = await kit.openEdit(page, editPath);
  const newTitle = `${title} (diubah)`;
  await edit.titleInput.fill(newTitle);
  await saveEditAccepted(page, edit);
  track(ctx, newTitle);
  const again = await kit.openEdit(page, editPath);
  await expect(again.titleInput).toHaveValue(newTitle);
  expect(await again.checkedValues(), "editing Judul must not touch Instruktur Pengajar").toEqual(["pusat", "wilayah"]);
}

export async function runTC24E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const form = await KITS.admin.openCreate(page);
  await test.step("Klik teks label Wilayah mencentang opsi", async () => {
    await form.fieldset.getByText("Wilayah", { exact: true }).click();
    await expect(form.box("wilayah")).toBeChecked();
  });
  await test.step("Tab lalu Spasi mencentang Kabupaten", async () => {
    await form.box("wilayah").focus();
    await page.keyboard.press("Tab");
    await expect(form.box("kabupaten")).toBeFocused();
    await page.keyboard.press("Space");
    await expect(form.box("kabupaten")).toBeChecked();
  });
  expect(await form.checkedValues()).toEqual(["wilayah", "kabupaten"]);
}
