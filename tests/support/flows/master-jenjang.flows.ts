import type { Browser, BrowserContext, Page } from "@playwright/test";
import { expect, test } from "../fixtures";
import { authStatePath, EMPTY_STATE, type Role } from "../helpers/auth-state";
import type { SuiteContext } from "../suite-context";
import { JenjangListPage } from "../pages/moderation/jenjang/JenjangListPage";
import { JenjangCreateFormPage } from "../pages/moderation/jenjang/create/JenjangCreateFormPage";
import { JenjangEditFormPage } from "../pages/moderation/jenjang/[jenjangId]/edit/JenjangEditFormPage";
import { AdminPaketSoalListPage } from "../pages/moderation/paket-soal/AdminPaketSoalListPage";

// Ticket 00131I (Jenjang CRUD) and 00159H (TK code). The seven real Jenjang rows are read-only:
// every write below targets a "QA20..." row created by the test itself.
const BASE = "https://ppkb-pai.internal.impstudio.id";
const SHOTS = "./results/tests/0020-master-jenjang-test/screenshots";
const LIST = "/moderation/jenjang/";
const STAMP = Date.now().toString(36).slice(-6).toUpperCase();
const SINCE = "2026-12-01";

type Args = { page: Page; ctx?: SuiteContext };
type Group = "PAUD" | "DASMEN" | "DIKSUS";

let seq = 0;
const newCode = (): string => `QA20${STAMP}${(seq += 1)}`;

export function createCtx(): SuiteContext {
  return { codes: [] as string[], pakets: [] as string[] };
}

const track = (ctx: SuiteContext | undefined, key: "codes" | "pakets", value: string): void => {
  (ctx?.[key] as string[] | undefined)?.push(value);
};

const shot = (page: Page, name: string) => page.screenshot({ path: `${SHOTS}/${name}.png`, fullPage: true });

async function createJenjang(
  args: Args,
  input: { code?: string; name?: string; group?: Group; active?: boolean } = {},
): Promise<{ code: string; name: string }> {
  const code = input.code ?? newCode();
  const name = input.name ?? `Nama ${code}`;
  track(args.ctx, "codes", code);
  const form = new JenjangCreateFormPage(args.page);
  await form.open();
  await form.fill({ code, name, group: input.group ?? "DASMEN", active: input.active });
  await form.submit();
  await expect(args.page).toHaveURL(new RegExp(`${LIST}$`));
  return { code, name };
}

async function listFor(page: Page, code: string): Promise<JenjangListPage> {
  const list = new JenjangListPage(page);
  await list.open(code);
  return list;
}

async function createPaket(args: Args, jenjang: string): Promise<{ id: string; code: string }> {
  const code = `QA20P_${STAMP}${(seq += 1)}`;
  track(args.ctx, "pakets", code);
  const id = await new AdminPaketSoalListPage(args.page).createPaket({ name: `QA20 Paket ${code}`, code, jenjang });
  return { id, code };
}

async function asRole<T>(browser: Browser, role: Role | null, run: (p: Page, c: BrowserContext) => Promise<T>): Promise<T> {
  const context = await browser.newContext({
    baseURL: BASE,
    ignoreHTTPSErrors: true,
    storageState: role ? authStatePath(role) : EMPTY_STATE,
  });
  try {
    return await run(await context.newPage(), context);
  } finally {
    await context.close();
  }
}

// Direct POST with the session's CSRF token; redirects are not followed.
async function post(context: BrowserContext, path: string, form: Record<string, string> = {}) {
  const csrf = (await context.cookies()).find((c) => c.name === "csrftoken")?.value ?? "";
  expect(csrf, "CSRF cookie tersedia").not.toBe("");
  return context.request.post(`${BASE}${path}`, {
    form: { csrfmiddlewaretoken: csrf, ...form },
    headers: { "X-CSRFToken": csrf, Referer: `${BASE}${path}`, Origin: BASE },
    maxRedirects: 0,
  });
}

// Removes packages first, then the Jenjang rows, through the UI.
export async function cleanupCreated(browser: Browser, ctx: SuiteContext): Promise<void> {
  await asRole(browser, "admin", async (page) => {
    for (const code of ctx.pakets as string[]) {
      const ok = await new AdminPaketSoalListPage(page).deleteByCode(code).catch(() => false);
      if (!ok) console.warn(`cleanup: paket ${code} tidak terhapus`);
    }
    for (const code of ctx.codes as string[]) {
      try {
        const list = await listFor(page, code);
        // Search is case-insensitive and partial, so match the exact cell only.
        while (await list.row(code).count()) {
          await list.remove(code, true);
          await list.open(code);
        }
      } catch (err) {
        console.warn(`cleanup: jenjang ${code} tidak terhapus: ${String(err).slice(0, 200)}`);
      }
    }
  });
}

interface Payload {
  judul: string;
  kelompok_jenjang: string;
  jenjang_mengajar: string[];
  updated_at: string;
  state: string;
}

// Reads the existing SIAGA program log (never presses "Kirim Ulang").
async function readPayloads(page: Page): Promise<Payload[]> {
  const out: Payload[] = [];
  for (let n = 1; n <= 20; n += 1) {
    const res = await page.goto(`/moderation/log-siaga/?page=${n}`, { waitUntil: "domcontentloaded" });
    if (!res || res.status() !== 200) break;
    const items = await page.getByTestId(/^siaga-log-row-/).evaluateAll((trs) =>
      trs.map((tr) => ({
        raw: tr.querySelector('[data-testid="siaga-log-payload"]')?.textContent ?? "",
        state: (tr.querySelector('[data-testid="siaga-log-badge-state"]')?.textContent ?? "").trim(),
      })),
    );
    if (!items.length) break;
    for (const { raw, state } of items) {
      if (raw.includes("{")) out.push({ ...JSON.parse(raw.slice(raw.indexOf("{"))), state });
    }
  }
  return out.filter((p) => p.updated_at >= SINCE);
}

// ---------------------------------------------------------------- Positive

export async function runTC01P({ page }: Args) {
  await page.goto("/moderation/", { waitUntil: "domcontentloaded" });
  await page.getByTestId("sidebar-admin-link-jenjang").click();
  await expect(page).toHaveURL(new RegExp(`${LIST}$`));
  const headers = (await page.getByRole("columnheader").allInnerTexts()).map((h) => h.trim().toUpperCase());
  expect(headers).toEqual(["KODE", "JENJANG", "KELOMPOK JENJANG", "STATUS", "AKSI"]);
  await expect(page.getByTestId("jenjang-link-jenjang-create")).toBeVisible();
  await expect(page.getByTestId("jenjang-input-q")).toBeVisible();
  await shot(page, "positive-01-daftar-jenjang");
}

export async function runTC02P(args: Args) {
  const { page } = args;
  const code = newCode();
  track(args.ctx, "codes", code);
  const form = new JenjangCreateFormPage(page);
  await new JenjangListPage(page).open();
  await page.getByTestId("jenjang-link-jenjang-create").click();
  await expect(form.activeCheckbox).toBeChecked();
  await form.fill({ code, name: `Nama ${code}`, group: "DASMEN" });
  await form.submit();
  await expect(page).toHaveURL(new RegExp(`${LIST}$`));
  await expect(page.getByText(/berhasil/i).first()).toBeVisible();
  await expect(new JenjangListPage(page).row(code)).toContainText("Aktif");
  await shot(page, "positive-02-tambah-aktif");
}

export async function runTC03P(args: Args) {
  const { code } = await createJenjang(args, { active: false });
  const list = await listFor(args.page, code);
  await expect(list.toggleButton(code)).toHaveText(/Tidak Aktif|Nonaktif/i);
  await shot(args.page, "positive-03-tambah-tidak-aktif");
}

export async function runTC04P(args: Args) {
  const paud = await createJenjang(args, { group: "PAUD" });
  const diksus = await createJenjang(args, { group: "DIKSUS" });
  const list = await listFor(args.page, `QA20${STAMP}`);
  await expect(list.row(paud.code)).toContainText("PAUD");
  await expect(list.row(diksus.code)).toContainText("DIKSUS");
  await shot(args.page, "positive-04-paud-diksus");
}

export async function runTC05P(args: Args) {
  const { page } = args;
  const { code, name } = await createJenjang(args);
  const list = await listFor(page, code);
  await list.row(code).getByTestId("jenjang-row-link-jenjang-edit").click();
  const form = new JenjangEditFormPage(page);
  await expect(form.codeInput).toHaveValue(code);
  await expect(form.nameInput).toHaveValue(name);
  await expect(form.groupSelect).toHaveValue("DASMEN");
  await form.nameInput.fill(`Ubah ${code}`);
  await form.groupSelect.selectOption("DIKSUS");
  await form.submit();
  await expect(page).toHaveURL(new RegExp(`${LIST}$`));
  await list.open(code);
  await expect(list.row(code)).toContainText(`Ubah ${code}`);
  await expect(list.row(code)).toContainText("DIKSUS");
  await shot(page, "positive-05-ubah");
}

export async function runTC06P(args: Args) {
  const { code } = await createJenjang(args);
  const list = await listFor(args.page, code);
  for (const expected of [/Tidak Aktif|Nonaktif/i, /^\s*Aktif\s*$/]) {
    await list.toggle(code);
    await expect(list.toggleButton(code)).toHaveText(expected);
    await args.page.reload();
    await expect(list.toggleButton(code)).toHaveText(expected);
  }
  await shot(args.page, "positive-06-toggle");
}

export async function runTC07P(args: Args) {
  const { code, name } = await createJenjang(args);
  const list = await listFor(args.page, code);
  const message = await list.remove(code, true);
  expect(message).toContain(name);
  await expect(list.row(code)).toHaveCount(0);
  await list.open(code);
  await expect(list.row(code)).toHaveCount(0);
  await shot(args.page, "positive-07-hapus");
}

export async function runTC08P(args: Args) {
  const a = await createJenjang(args, { name: `Alfa ${STAMP}` });
  const b = await createJenjang(args, { name: `Beta ${STAMP}` });
  const list = new JenjangListPage(args.page);
  await list.open();
  const total = await list.rows.count();
  await list.search(a.code.slice(2));
  await expect(list.rows).toHaveCount(1);
  await expect(list.row(a.code)).toBeVisible();
  await list.search(b.name.slice(0, -1));
  await expect(list.rows).toHaveCount(1);
  await expect(list.row(b.code)).toBeVisible();
  await shot(args.page, "positive-08-cari-nama");
  await args.page.getByRole("link", { name: "Reset" }).click();
  await expect(list.rows).toHaveCount(total);
}

export async function runTC09P(args: Args) {
  const { page } = args;
  const { code, name } = await createJenjang(args);
  await page.goto("/moderation/paket-soal/create/", { waitUntil: "domcontentloaded" });
  const options = await page.getByTestId("paket-form-select-jenjang").locator("option").allInnerTexts();
  expect.soft(options.map((o) => o.trim()), "dropdown Jenjang paket soal").toEqual(expect.arrayContaining([expect.stringMatching(new RegExp(`${code}|${name}`))]));
  await page.goto("/moderation/all-courses/create/", { waitUntil: "domcontentloaded" });
  await page.getByTestId("admin-course-form-select-kelompok-jenjang").selectOption("DASMEN");
  await expect.soft(page.getByRole("checkbox", { name, exact: true }), "pilihan jenjang form kursus").toBeVisible();
  await shot(page, "positive-09-referensi-kursus");
}

export async function runTC10P({ page }: Args) {
  const list = new JenjangListPage(page);
  await list.open();
  const rows = await list.readRows();
  const paud = rows.filter((r) => r[1] === "TK-PAUD");
  expect(paud).toEqual([["TK", "TK-PAUD", "PAUD", "Aktif"]]);
  expect(rows.map((r) => r[0])).not.toContain("TK-PAUD");
  await shot(page, "positive-10-kode-tk");
}

export async function runTC11P({ page }: Args) {
  await new AdminPaketSoalListPage(page).openAndWait("jenjang=PAUD");
  const rows = await new AdminPaketSoalListPage(page).readRows();
  expect(rows.length).toBeGreaterThan(0);
  // The column shows the Jenjang code (TK) when the package is bound to one, else the group (PAUD).
  expect(rows.map((r) => r.jenjang).filter((j) => !/^(PAUD|TK)\b/.test(j))).toEqual([]);
  await shot(page, "positive-11-paket-paud");
  await page.goto("/moderation/users/?q=rakibinstruktur1%40yopmail.com", { waitUntil: "domcontentloaded" });
  await page.locator('a[href*="/moderation/users/"][href$="/edit/"]').first().click();
  const select = page.getByTestId("user-profile-edit-input-jenjang_mengajar");
  await expect(select.locator("option:checked")).toHaveText("TK-PAUD");
}

export async function runTC12P({ page }: Args) {
  const paud = (await readPayloads(page)).filter((p) => p.kelompok_jenjang === "PAUD");
  expect(paud.length, "ada program PAUD di log").toBeGreaterThan(0);
  for (const p of paud) expect(p.jenjang_mengajar, p.judul).toEqual(["TK"]);
  expect(paud.some((p) => /Terkirim/i.test(p.state))).toBe(true);
  await page.goto("/moderation/log-siaga/", { waitUntil: "domcontentloaded" });
  await shot(page, "positive-12-log-siaga-paud");
}

export async function runTC13P({ page }: Args) {
  const all = (await readPayloads(page)).filter((p) => /^semua$/i.test(p.kelompok_jenjang));
  expect(all.length, "ada program Semua di log").toBeGreaterThan(0);
  for (const p of all) {
    expect(p.jenjang_mengajar, p.judul).toContain("TK");
    expect(p.jenjang_mengajar, p.judul).not.toContain("TK-PAUD");
  }
  await page.goto("/moderation/log-siaga/", { waitUntil: "domcontentloaded" });
  await shot(page, "positive-13-log-siaga-semua");
}

// ---------------------------------------------------------------- Negative

async function expectRejected(page: Page, form: JenjangCreateFormPage, field: "codeInput" | "nameInput" | "groupSelect") {
  await form.submitButton.click();
  await expect(page).toHaveURL(/\/jenjang\/create\/$/);
  expect(await form[field].evaluate((e) => (e as HTMLInputElement).validationMessage)).not.toBe("");
}

async function missingField(args: Args, field: "codeInput" | "nameInput" | "groupSelect") {
  const code = newCode();
  track(args.ctx, "codes", code);
  const form = new JenjangCreateFormPage(args.page);
  await form.open();
  await form.fill({
    code: field === "codeInput" ? undefined : code,
    name: field === "nameInput" ? undefined : `Nama ${code}`,
    group: field === "groupSelect" ? undefined : "DASMEN",
  });
  await expectRejected(args.page, form, field);
  const list = await listFor(args.page, code);
  await expect(list.rows).toHaveCount(0);
}

export const runTC15N = (args: Args) => missingField(args, "codeInput");
export const runTC16N = (args: Args) => missingField(args, "nameInput");
export const runTC17N = (args: Args) => missingField(args, "groupSelect");

export async function runTC18N(args: Args) {
  const { page } = args;
  const list = new JenjangListPage(page);
  await list.open();
  const before = await list.readRows();
  const form = new JenjangCreateFormPage(page);
  await form.open();
  await form.fill({ code: "   ", name: "   ", group: "DASMEN" });
  await form.submit();
  await expect(page.getByText("Wajib diisi.")).toHaveCount(2);
  await list.open();
  expect(await list.readRows()).toEqual(before);
}

async function duplicate(args: Args, transform: (code: string) => string) {
  const { page } = args;
  const { code } = await createJenjang(args);
  const second = transform(code);
  if (second.trim() !== code) track(args.ctx, "codes", second.trim());
  const form = new JenjangCreateFormPage(page);
  await form.open();
  await form.fill({ code: second, name: `Dup ${code}`, group: "DASMEN" });
  await form.submit();
  await expect(page.getByText("Kode Jenjang sudah dipakai.")).toBeVisible();
  const list = await listFor(page, code);
  await expect(list.rows).toHaveCount(1);
}

export const runTC19N = (args: Args) => duplicate(args, (c) => c);
export const runTC20N = (args: Args) => duplicate(args, (c) => c.toLowerCase());

export async function runTC21N(args: Args) {
  const { page } = args;
  const a = await createJenjang(args);
  const b = await createJenjang(args);
  const id = await (await listFor(page, b.code)).idOf(b.code);
  const form = new JenjangEditFormPage(page);
  await form.open(id);
  await form.codeInput.fill(a.code);
  await form.submit();
  await expect(page.getByText("Kode Jenjang sudah dipakai.")).toBeVisible();
  await form.open(id);
  await expect(form.codeInput).toHaveValue(b.code);
}

export async function runTC22N(args: Args) {
  const { page } = args;
  const code = newCode();
  track(args.ctx, "codes", code);
  const form = new JenjangCreateFormPage(page);
  await form.open();
  const options = (await form.groupSelect.locator("option").allInnerTexts()).map((o) => o.trim());
  expect(options.slice(1)).toEqual(["PAUD", "DASMEN", "DIKSUS"]);
  const res = await post(page.context(), `${LIST}create/`, { code, name: code, group: "SEMUA", is_active: "on" });
  expect(res.status(), "tidak redirect (tidak tersimpan)").toBe(200);
  const list = await listFor(page, code);
  await expect(list.rows).toHaveCount(0);
}

export async function runTC23N(args: Args) {
  const { page } = args;
  const { code } = await createJenjang(args);
  const paket = await createPaket(args, code);
  const list = await listFor(page, code);
  await list.remove(code, true);
  await expect.soft(page.getByText(/dipakai|digunakan|tidak (dapat|bisa) dihapus/i).first(), "pesan penolakan").toBeVisible();
  await list.open(code);
  await expect(list.row(code)).toHaveCount(1);
  expect(await new AdminPaketSoalListPage(page).findByCode(paket.code)).toBeDefined();
}

export async function runTC24N(args: Args) {
  const { page } = args;
  const { code, name } = await createJenjang(args, { active: false });
  await page.goto("/moderation/paket-soal/create/", { waitUntil: "domcontentloaded" });
  const options = await page.getByTestId("paket-form-select-jenjang").locator("option").allInnerTexts();
  expect(options.join("|")).not.toContain(code);
  await page.goto("/moderation/all-courses/create/", { waitUntil: "domcontentloaded" });
  await page.getByTestId("admin-course-form-select-kelompok-jenjang").selectOption("DASMEN");
  await expect(page.getByRole("checkbox", { name: "SD", exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name, exact: true })).toHaveCount(0);
}

export async function runTC25N({ page }: Args) {
  await page.goto("/fasilitator/monitoring/", { waitUntil: "domcontentloaded" });
  await expect(page).not.toHaveURL(/accounts\/login/);
  await expect(page.locator(`a[href="${LIST}"]`)).toHaveCount(0);
  for (const path of [LIST, `${LIST}create/`]) {
    const res = await page.goto(path);
    expect(res?.status(), path).toBe(403);
  }
}

export async function runTC26N({ page }: Args) {
  const browser = page.context().browser()!;
  for (const role of ["instruktur", "peserta"] as const) {
    await asRole(browser, role, async (p) => {
      const res = await p.goto(LIST, { waitUntil: "domcontentloaded" });
      // A redirect to the login page would mean an expired session, not an access check.
      await expect(p, role).not.toHaveURL(/accounts\/login/);
      expect([403, 404], role).toContain(res?.status());
      await expect(p.getByTestId(/^jenjang-row-/)).toHaveCount(0);
    });
  }
}

export async function runTC27N({ page }: Args) {
  await asRole(page.context().browser()!, null, async (p) => {
    for (const path of [LIST, `${LIST}1/edit/`]) {
      await p.goto(path, { waitUntil: "domcontentloaded" });
      expect(new URL(p.url()).pathname).toBe("/accounts/login/");
      expect(new URL(p.url()).searchParams.get("next")).toBe(path);
    }
  });
}

export async function runTC28N(args: Args) {
  const { page } = args;
  const { code } = await createJenjang(args);
  const id = await (await listFor(page, code)).idOf(code);
  const intruder = newCode();
  track(args.ctx, "codes", intruder);
  await asRole(page.context().browser()!, "fasilitator", async (p, context) => {
    await p.goto("/fasilitator/monitoring/", { waitUntil: "domcontentloaded" });
    await expect(p).not.toHaveURL(/accounts\/login/);
    const calls: [string, Record<string, string>][] = [
      [`${LIST}create/`, { code: intruder, name: intruder, group: "DASMEN", is_active: "on" }],
      [`/moderation/hx/jenjang/${id}/toggle/`, {}],
      [`/moderation/hx/jenjang/${id}/delete/`, {}],
    ];
    for (const [path, form] of calls) {
      const res = await post(context, path, form);
      expect(res.status(), path).toBe(403);
      expect(await res.text(), "403 bukan karena CSRF").not.toMatch(/CSRF verification failed/i);
    }
  });
  const list = await listFor(page, code);
  await expect(list.toggleButton(code)).toHaveText(/^\s*Aktif\s*$/);
  await list.open(intruder);
  await expect(list.rows).toHaveCount(0);
}

export async function runTC29N(args: Args) {
  const { page } = args;
  const alerts: string[] = [];
  page.on("dialog", (d) => {
    if (d.type() === "alert") {
      alerts.push(d.message());
      void d.dismiss();
    }
  });
  const payload = "<img src=x onerror=alert(1)>";
  const { code } = await createJenjang(args, { name: payload });
  const list = await listFor(page, code);
  await expect(list.row(code)).toContainText(payload);
  expect(await list.remove(code, false)).toContain("<img");
  const form = new JenjangEditFormPage(page);
  await form.open(await list.idOf(code));
  await expect(form.nameInput).toHaveValue(payload);
  await page.goto("/moderation/paket-soal/create/", { waitUntil: "networkidle" });
  await page.goto("/moderation/all-courses/create/", { waitUntil: "networkidle" });
  await expect(page.locator('img[src="x"]')).toHaveCount(0);
  expect(alerts).toEqual([]);
}

export async function runTC30N({ page }: Args) {
  const list = new JenjangListPage(page);
  await list.open();
  const res = await list.open("' OR '1'='1");
  expect(res?.status()).toBe(200);
  await expect(list.rows).toHaveCount(0);
  await expect(page.getByText("Tidak ada jenjang ditemukan")).toBeVisible();
}

// ---------------------------------------------------------------- Edge

export async function runTC31E(args: Args) {
  const base = newCode();
  const code = base.padEnd(20, "X");
  const name = `N${base}`.padEnd(100, "n");
  await createJenjang(args, { code, name });
  const list = await listFor(args.page, code);
  await expect(list.row(code)).toContainText(name);
}

export async function runTC32E(args: Args) {
  const { page } = args;
  const base = newCode();
  const code = base.padEnd(21, "X");
  const name = "n".repeat(101);
  track(args.ctx, "codes", code);
  track(args.ctx, "codes", code.slice(0, 20));
  const form = new JenjangCreateFormPage(page);
  await form.open();
  await form.codeInput.pressSequentially(code);
  await form.nameInput.pressSequentially(name);
  await expect(form.codeInput).toHaveValue(code.slice(0, 20));
  await expect(form.nameInput).toHaveValue(name.slice(0, 100));
  const res = await post(page.context(), `${LIST}create/`, { code, name, group: "DASMEN", is_active: "on" });
  expect(res.status(), "ditolak validasi, bukan 500 atau redirect").toBe(200);
  const list = await listFor(page, base);
  await expect(list.rows).toHaveCount(0);
}

export async function runTC33E(args: Args) {
  const { code } = await createJenjang(args);
  const list = await listFor(args.page, code);
  expect(await list.remove(code, false)).not.toBe("");
  await args.page.reload();
  await expect(list.row(code)).toHaveCount(1);
  await expect(list.toggleButton(code)).toHaveText(/^\s*Aktif\s*$/);
}

export async function runTC34E({ page }: Args) {
  const list = new JenjangListPage(page);
  await list.open();
  await list.search(`zzz-${STAMP}-tidak-ada`);
  await expect(page.getByText("Tidak ada jenjang ditemukan")).toBeVisible();
  await expect(page.getByRole("link", { name: "Reset" })).toBeVisible();
}

export const runTC35E = (args: Args) => duplicate(args, (c) => ` ${c} `);

export async function runTC36E(args: Args) {
  const { page } = args;
  const { code } = await createJenjang(args);
  const paket = await createPaket(args, code);
  const list = await listFor(page, code);
  await list.toggle(code);
  await expect(list.toggleButton(code)).toHaveText(/Tidak Aktif|Nonaktif/i);
  const row = await new AdminPaketSoalListPage(page).findByCode(paket.code);
  expect(row?.jenjang).toContain(code);
}

export async function runTC37E(args: Args) {
  const { page } = args;
  const { code } = await createJenjang(args);
  const paket = await createPaket(args, code);
  const renamed = `${code}R`;
  track(args.ctx, "codes", renamed);
  const id = await (await listFor(page, code)).idOf(code);
  const form = new JenjangEditFormPage(page);
  await form.open(id);
  await form.codeInput.fill(renamed);
  await form.submit();
  await expect((await listFor(page, renamed)).row(renamed)).toHaveCount(1);
  const row = await new AdminPaketSoalListPage(page).findByCode(paket.code);
  expect(row?.jenjang).toContain(renamed);
}

export async function runTC38E(args: Args) {
  const { page } = args;
  const list = new JenjangListPage(page);
  await list.open();
  const pager = page.getByTestId("pagination-link-selanjutnya");
  for (let i = 0; i < 25 && !(await pager.count()); i += 1) {
    const code = newCode();
    track(args.ctx, "codes", code);
    const res = await post(page.context(), `${LIST}create/`, { code, name: code, group: "DASMEN", is_active: "on" });
    expect(res.status()).toBe(302);
    await list.open();
  }
  test.skip(!(await pager.count()), `Kontrol halaman tidak muncul sampai ${await list.rows.count()} baris`);
  const first = (await list.readRows()).map((r) => r[0]);
  await page.goto(`${LIST}?page=2`, { waitUntil: "domcontentloaded" });
  const second = (await list.readRows()).map((r) => r[0]);
  expect(second.length).toBeGreaterThan(0);
  expect(second.filter((c) => first.includes(c))).toEqual([]);
}
