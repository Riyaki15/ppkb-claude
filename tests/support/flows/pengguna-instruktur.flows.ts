// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page } from "@playwright/test";
import { expect } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { uniqueEmail, uniqueName } from "../helpers/run-id";
import { UsersListPage } from "../pages/moderation/users/UsersListPage";
import { InstrukturCreateFormPage, INSTRUKTUR_CREATE_PATH, type TingkatValue } from "../pages/moderation/instruktur/create/InstrukturCreateFormPage";
import { UserEditFormPage } from "../pages/moderation/users/[userId]/edit/UserEditFormPage";

const TEST_NAME = "0006-pengguna-field-instruktur-test";
const USERS_PATH = "/moderation/users/";
const CREATE_URL_RE = /\/moderation\/instruktur\/create\/$/;
const PLACEHOLDER_TEXT = "— Pilih Tingkat —";
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|Traceback|Server Error \(500\)/i;
const DUPLICATE_RE = /Email sudah terdaftar/i;
// Success = redirect (302) back to the blank create form plus this flash message.
const CREATED_RE = /Akun instruktur .* berhasil dibuat/i;
const EXISTING_PESERTA_EMAIL = "rakibpesertapaud@yopmail.com";

interface Account {
  email: string;
  fullName: string;
  password: string;
}

export function createCtx(): SuiteContext {
  return { createdInstrukturEmails: [] as string[] };
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

// Random strong password, deliberately unrelated to the email/name (the app rejects passwords too similar to them).
function strongPassword(): string {
  return `Wk#${Math.random().toString(36).slice(2, 12)}!x7Pm`;
}

function newAccount(label: string): Account {
  return {
    email: uniqueEmail(label),
    fullName: uniqueName(label),
    password: strongPassword(),
  };
}

function track(ctx: SuiteContext | undefined, email: string) {
  if (ctx) ((ctx.createdInstrukturEmails as string[]) ||= []).push(email);
}

// Creates an Instruktur account through the UI and asserts that the form was accepted.
async function createAccount(page: Page, ctx: SuiteContext | undefined, label: string, tingkat?: TingkatValue): Promise<Account> {
  const account = newAccount(label);
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill({ ...account, tingkat });
  const response = await form.submit();
  expect(response.status(), "create POST must be accepted (302 back to the form)").toBeLessThan(400);
  await expect(page.getByText(CREATED_RE)).toBeVisible();
  track(ctx, account.email);
  return account;
}

// Finds the account in the user list and opens its edit page. Returns the edit URL.
async function openEditOf(page: Page, email: string): Promise<string> {
  const list = new UsersListPage(page);
  await list.visit();
  await list.search(email);
  return list.openEditFor(email);
}

async function createAndOpenEdit(page: Page, ctx: SuiteContext | undefined, label: string, tingkat?: TingkatValue) {
  const account = await createAccount(page, ctx, label, tingkat);
  const editUrl = await openEditOf(page, account.email);
  const edit = new UserEditFormPage(page);
  await edit.waitUntilLoaded();
  return { account, editUrl, edit };
}

type Args = { page: Page; ctx?: SuiteContext };

// ───────────────────────── Positive ─────────────────────────

export async function runTC01P({ page }: Args) {
  const list = new UsersListPage(page);
  const form = new InstrukturCreateFormPage(page);

  await list.visit();
  await list.addInstrukturLink.click();
  await expect(page).toHaveURL(CREATE_URL_RE);
  await expect(form.heading).toBeVisible();

  await expect(form.tingkatSelect).toBeVisible();
  await expect(form.tingkatLabel).toContainText("Tingkat Instruktur");
  await expect(form.tingkatLabel).toContainText("(opsional)");
  expect(await form.optionTexts()).toEqual([PLACEHOLDER_TEXT, "Pusat", "Wilayah", "Kabupaten"]);
  expect(await form.optionValues()).toEqual(["", "pusat", "wilayah", "kabupaten"]);
  await expect(form.tingkatSelect).toHaveValue("");
  await shot(page, "01", "form-tambah-akun-instruktur");
}

async function runCreateWithTingkat(args: Args, label: string, tingkat: Exclude<TingkatValue, "">, nn: string) {
  const { page, ctx } = args;
  const { account, edit } = await createAndOpenEdit(page, ctx, label, tingkat);
  await expect(edit.fullNameInput).toHaveValue(account.fullName);
  await expect(edit.tingkatSelect).toHaveValue(tingkat);
  await shot(page, nn, `edit-tingkat-${tingkat}-tersimpan`);
}

export async function runTC02P(args: Args) {
  await runCreateWithTingkat(args, "tc02-pusat", "pusat", "02");
}

export async function runTC03P(args: Args) {
  await runCreateWithTingkat(args, "tc03-wilayah", "wilayah", "03");
}

export async function runTC04P(args: Args) {
  await runCreateWithTingkat(args, "tc04-kabupaten", "kabupaten", "04");
}

export async function runTC05P({ page, ctx }: Args) {
  const account = await createAccount(page, ctx, "tc05-kosong", "");
  const list = new UsersListPage(page);
  await list.visit();
  await list.search(account.email);
  await expect(list.rowByEmail(account.email)).toHaveCount(1);
  await shot(page, "05", "daftar-akun-tanpa-tingkat");
}

export async function runTC06P({ page, ctx }: Args) {
  const { edit } = await createAndOpenEdit(page, ctx, "tc06-edit", "pusat");
  await expect(edit.tingkatLabel).toContainText("Tingkat Instruktur");
  expect(await edit.optionTexts()).toEqual([PLACEHOLDER_TEXT, "Pusat", "Wilayah", "Kabupaten"]);
  await expect(edit.tingkatSelect).toHaveValue("pusat");
  await shot(page, "06", "edit-dropdown-nilai-tersimpan");
}

export async function runTC07P({ page, ctx }: Args) {
  const { editUrl, edit } = await createAndOpenEdit(page, ctx, "tc07-ubah", "pusat");
  await edit.tingkatSelect.selectOption("kabupaten");
  const response = await edit.save();
  expect(response.status()).toBeLessThan(400);

  await edit.visit(editUrl);
  await expect(edit.tingkatSelect).toHaveValue("kabupaten");
  await shot(page, "07", "edit-setelah-ubah-kabupaten");
}

export async function runTC08P({ page, ctx }: Args) {
  const { editUrl, edit } = await createAndOpenEdit(page, ctx, "tc08-kosongkan", "wilayah");
  await edit.tingkatSelect.selectOption("");
  const response = await edit.save();
  expect(response.status()).toBeLessThan(400);

  await edit.visit(editUrl);
  await expect(edit.tingkatSelect).toHaveValue("");
  await shot(page, "08", "edit-setelah-dikosongkan");
}

// ───────────────────────── Negative ─────────────────────────

export async function runTC09N({ page }: Args) {
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.tingkatSelect.selectOption("pusat");
  await form.clickSubmit();

  // Browser-side required validation blocks the submit: still on the form, nothing created.
  await expect(page).toHaveURL(CREATE_URL_RE);
  expect(await form.isInvalid(form.emailInput)).toBe(true);
  expect(await form.isInvalid(form.fullNameInput)).toBe(true);
  expect(await form.isInvalid(form.passwordInput)).toBe(true);
  await expect(page.getByText(CREATED_RE)).toHaveCount(0);
}

export async function runTC10N({ page }: Args) {
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill({ email: "bukan-email", fullName: uniqueName("tc10"), password: strongPassword() });
  await form.clickSubmit();

  await expect(page).toHaveURL(CREATE_URL_RE);
  expect(await form.isInvalid(form.emailInput)).toBe(true);
  await expect(page.getByText(CREATED_RE)).toHaveCount(0);
}

export async function runTC11N({ page, ctx }: Args) {
  const account = newAccount("tc11-tamper");
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill(account);
  await form.injectTingkatOption("nasional");
  const response = await form.submit();

  expect(response.status(), "server must not crash on tampered value").toBeLessThan(500);
  // Tampered value is rejected: no success message and no account is created.
  await expect(page.getByText(CREATED_RE)).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);

  const list = new UsersListPage(page);
  await list.visit();
  await list.search(account.email);
  const created = await list.rowByEmail(account.email).count();
  if (created) track(ctx, account.email);
  expect(created, "account with tampered Tingkat must not be created").toBe(0);
}

export async function runTC12N({ page, ctx }: Args) {
  const { editUrl, edit } = await createAndOpenEdit(page, ctx, "tc12-tamper", "pusat");
  await edit.injectTingkatOption("nasional");
  const response = await edit.save();
  expect(response.status(), "server must not crash on tampered value").toBeLessThan(500);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);

  await edit.visit(editUrl);
  await expect(edit.tingkatSelect).toHaveValue("pusat");
}

// Admin-only pages must not be reachable by other roles (storageState is set by the spec).
async function expectAdminPageDenied(page: Page, path: string) {
  const response = await page.goto(path, { waitUntil: "domcontentloaded" });
  const status = response?.status() ?? 0;
  const finalPath = new URL(page.url()).pathname;
  const redirectedAway = !finalPath.startsWith(path.replace(/\/$/, ""));
  expect(status >= 400 || redirectedAway, `${path} must be denied (status ${status}, landed on ${finalPath})`).toBe(true);
  await expect(page.getByRole("columnheader", { name: "No. Akun" })).toHaveCount(0);
  await expect(page.getByTestId("instruktur-create-form-submit")).toHaveCount(0);
}

async function expectUsersMenuDenied(page: Page) {
  await expectAdminPageDenied(page, USERS_PATH);
  await expectAdminPageDenied(page, INSTRUKTUR_CREATE_PATH);
}

export async function runTC13N({ page }: Args) {
  await expectUsersMenuDenied(page);
}

export async function runTC14N({ page }: Args) {
  await expectUsersMenuDenied(page);
}

export async function runTC15N({ page }: Args) {
  await expectUsersMenuDenied(page);
}

export async function runTC16N({ page }: Args) {
  for (const path of [USERS_PATH, INSTRUKTUR_CREATE_PATH]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page).toHaveURL(/\/accounts\/login\//);
    await expect(page.getByTestId("instruktur-create-form-submit")).toHaveCount(0);
  }
}

export async function runTC17N({ page, ctx }: Args) {
  const payload = "<script>alert(1)</script>";
  let dialogs = 0;
  page.on("dialog", async (dialog) => {
    dialogs += 1;
    await dialog.dismiss();
  });

  const account = { ...newAccount("tc17-xss"), fullName: payload };
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill(account);
  const response = await form.submit();
  expect(response.status()).toBeLessThan(500);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);

  const list = new UsersListPage(page);
  await list.visit();
  await list.search(account.email);
  const row = list.rowByEmail(account.email);
  if (await row.count()) {
    track(ctx, account.email);
    // Stored as plain text: the literal payload is shown, never executed.
    await expect(row).toContainText(payload);
  }
  expect(dialogs, "no alert dialog may appear").toBe(0);
}

export async function runTC18N({ page }: Args) {
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill({
    email: EXISTING_PESERTA_EMAIL,
    fullName: uniqueName("tc18-duplikat"),
    password: strongPassword(),
    tingkat: "pusat",
  });
  const response = await form.submit();
  expect(response.status()).toBeLessThan(500);

  // Duplicate email is rejected: form re-rendered (200) with "Email sudah terdaftar." and no success message.
  await expect(page).toHaveURL(CREATE_URL_RE);
  await expect(page.locator("body")).toContainText(DUPLICATE_RE);
  await expect(page.getByText(CREATED_RE)).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
}

// ───────────────────────── Edge Case ─────────────────────────

export async function runTC19E({ page, ctx }: Args) {
  const account = newAccount("tc19-batal");
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill({ ...account, tingkat: "pusat" });
  await form.tingkatSelect.selectOption("");
  const response = await form.submit();
  expect(response.status()).toBeLessThan(400);
  await expect(page.getByText(CREATED_RE)).toBeVisible();
  track(ctx, account.email);

  await openEditOf(page, account.email);
  const edit = new UserEditFormPage(page);
  await edit.waitUntilLoaded();
  await expect(edit.tingkatSelect).toHaveValue("");
}

export async function runTC20E({ page, ctx }: Args) {
  const longName = "A".repeat(300);
  const account = { ...newAccount("tc20-panjang"), fullName: longName };
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill(account);
  const response = await form.submit();
  expect(response.status(), "long name must not cause a server error").toBeLessThan(500);
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);

  const accepted = (await page.getByText(CREATED_RE).count()) > 0;
  if (!accepted) return; // rejected by validation: acceptable outcome

  // Accepted: the full name must be stored untruncated.
  track(ctx, account.email);
  await openEditOf(page, account.email);
  const edit = new UserEditFormPage(page);
  await edit.waitUntilLoaded();
  await expect(edit.fullNameInput).toHaveValue(longName);
}

export async function runTC21E({ page, ctx }: Args) {
  const account = newAccount("tc21-dobel");
  const form = new InstrukturCreateFormPage(page);
  await form.visit();
  await form.fill({ ...account, tingkat: "pusat" });
  await form.submitButton.dblclick();
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("body")).not.toContainText(SERVER_ERROR_RE);
  track(ctx, account.email);

  const list = new UsersListPage(page);
  await list.visit();
  await list.search(account.email);
  await expect(list.rowByEmail(account.email)).toHaveCount(1);
}

export async function runTC22E({ page, ctx }: Args) {
  const phone = "081234567890";
  const { editUrl, edit } = await createAndOpenEdit(page, ctx, "tc22-telepon", "kabupaten");
  await edit.phoneInput.fill(phone);
  const response = await edit.save();
  expect(response.status()).toBeLessThan(400);

  await edit.visit(editUrl);
  await expect(edit.phoneInput).toHaveValue(phone);
  await expect(edit.tingkatSelect).toHaveValue("kabupaten");
}

export async function runTC23E({ page }: Args) {
  await openEditOf(page, EXISTING_PESERTA_EMAIL);
  const edit = new UserEditFormPage(page);
  await edit.waitUntilLoaded();
  await expect(edit.fullNameInput).toBeVisible();
  await expect(edit.tingkatSelect).toHaveCount(0);
}
