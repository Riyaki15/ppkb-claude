// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Browser, BrowserContext, Page } from "@playwright/test";
import ExcelJS from "exceljs";
import { expect, test } from "../fixtures";
import type { SuiteContext } from "../suite-context";
import { authStatePath, type Role } from "../helpers/auth-state";
import { uniqueId } from "../helpers/run-id";
import { InstrukturPaketSoalListPage, type PaketRow } from "../pages/instruktur/paket-soal/InstrukturPaketSoalListPage";
import { InstrukturPaketSoalDetailPage, type SoalInput } from "../pages/instruktur/paket-soal/[paketId]/InstrukturPaketSoalDetailPage";
import { AdminPaketSoalListPage, type AdminPaketRow } from "../pages/moderation/paket-soal/AdminPaketSoalListPage";

const TEST_NAME = "0014-paket-soal-instruktur-test";
const BASE = "https://ppkb-pai.internal.impstudio.id";

const ACCOUNT = {
  I1: "instruktur_i1", // Nasional + SD
  I2: "instruktur_i2", // Provinsi + SD
  I3: "instruktur_i3", // Kabupaten + SD
  I4: "instruktur_i4", // Nasional + SMP
  I5: "instruktur_i5", // no jenjang on profile
  I6: "instruktur", // Nasional + TK-PAUD
  I7: "instruktur_i7", // Nasional + SMA
  ADMIN: "admin",
  FASILITATOR: "fasilitator",
  PESERTA: "peserta",
} as const satisfies Record<string, Role>;

// Jenjang values a role may see in the "Jenjang" column (SD/SMP/SMA packages plus the DASMEN group packages).
const ALLOWED_JENJANG: Record<string, string[]> = {
  [ACCOUNT.I1]: ["SD", "DASMEN"],
  [ACCOUNT.I2]: ["SD", "DASMEN"],
  [ACCOUNT.I3]: ["SD", "DASMEN"],
  [ACCOUNT.I4]: ["SMP", "DASMEN"],
  [ACCOUNT.I6]: ["PAUD"],
  [ACCOUNT.I7]: ["SMA", "DASMEN"],
};

const DENY_STATUS = [301, 302, 303, 307, 308, 401, 403, 404];
const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError|SQLSTATE|You have an error in your SQL/i;
const CREATOR_INSTRUKTUR_RE = /^Instruktur \(.+\)$/;
const OWNER_ONLY_ACTIONS = ["btn-edit", "btn-delete", "switch-publikasi"];
const RO_ACTIONS = ["link-kelola", "link-soal", "link-preview", "btn-duplicate", "text-publikasi", "text-terpasang", "text-soal-count", "text-peserta"];

interface Own {
  id: string;
  name: string;
  code: string;
  creator: string;
  jenjang: string;
}

interface Created {
  role: Role;
  id: string;
}

export function createCtx(): SuiteContext {
  return { created: [] as Created[] };
}

// ---------------------------------------------------------------------------------------------
// Session / request helpers
// ---------------------------------------------------------------------------------------------
async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

function browserOf(page: Page): Browser {
  const b = page.context().browser();
  if (!b) throw new Error("Browser instance is not available from the page context");
  return b;
}

// Runs `fn` with a fresh page logged in as `role` (saved storageState), then closes the context.
async function inRole<T>(browser: Browser, role: Role, fn: (page: Page, context: BrowserContext) => Promise<T>): Promise<T> {
  const context = await browser.newContext({ storageState: authStatePath(role), ignoreHTTPSErrors: true, baseURL: BASE });
  try {
    const page = await context.newPage();
    return await fn(page, context);
  } finally {
    await context.close();
  }
}

interface HttpResult {
  status: number;
  location: string;
  text: string;
}

async function csrfToken(context: BrowserContext): Promise<string> {
  const cookies = await context.cookies(BASE);
  return cookies.find((c) => c.name === "csrftoken")?.value ?? "";
}

async function http(
  context: BrowserContext,
  method: "GET" | "POST",
  path: string,
  form?: Record<string, string | string[]>,
): Promise<HttpResult> {
  const headers: Record<string, string> = { Referer: `${BASE}/instruktur/paket-soal/`, Origin: BASE };
  let res;
  if (method === "GET") {
    res = await context.request.get(`${BASE}${path}`, { maxRedirects: 0, headers });
  } else {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(form ?? {})) {
      for (const item of Array.isArray(v) ? v : [v]) params.append(k, item);
    }
    headers["X-CSRFToken"] = await csrfToken(context);
    headers["Content-Type"] = "application/x-www-form-urlencoded";
    params.append("csrfmiddlewaretoken", headers["X-CSRFToken"]);
    res = await context.request.post(`${BASE}${path}`, { maxRedirects: 0, headers, data: params.toString() });
  }
  return { status: res.status(), location: res.headers()["location"] ?? res.headers()["hx-redirect"] ?? "", text: await res.text() };
}

function expectDenied(label: string, r: HttpResult, forbiddenTexts: string[] = []) {
  expect(DENY_STATUS, `${label}: got HTTP ${r.status} (expected 301/302/401/403/404, KEP-014)`).toContain(r.status);
  expect(r.text, `${label}: server error leaked`).not.toMatch(SERVER_ERROR_RE);
  for (const t of forbiddenTexts) {
    if (t) expect(r.text, `${label}: response leaks "${t}"`).not.toContain(t);
  }
}

// ---------------------------------------------------------------------------------------------
// Data helpers
// ---------------------------------------------------------------------------------------------
function track(ctx: SuiteContext | undefined, role: Role, id: string) {
  if (!ctx || !id) return;
  const list = ((ctx.created as Created[]) ||= []);
  if (!list.some((c) => c.role === role && c.id === id)) list.push({ role, id });
}

async function trackByCode(ctx: SuiteContext | undefined, page: Page, role: Role, code: string): Promise<PaketRow[]> {
  const list = new InstrukturPaketSoalListPage(page);
  await list.search(code);
  const rows = (await list.readRows()).filter((r) => r.code === code);
  for (const r of rows) track(ctx, role, r.id);
  return rows;
}

let tagSeq = 0;
// uniqueId() is constant per process, so add a sequence + random suffix to make every package code unique (codes must be unique).
function uniqueTag(): string {
  tagSeq += 1;
  return `${uniqueId("QA14")}-${tagSeq}${Math.random().toString(16).slice(2, 5)}`;
}

function uniquePaket(label: string): { name: string; code: string } {
  const tag = uniqueTag();
  // The app upper-cases package codes, so generate them upper-case to compare with what the list shows.
  return { name: `QA Test Paket ${label} ${tag}`, code: `QA-${tag}`.toUpperCase() };
}

// Creates a package as I-1 (once per ctx) and returns it; later TCs reuse it (ctx-aware).
async function ensureOwnPaket(browser: Browser, ctx: SuiteContext | undefined): Promise<Own> {
  if (ctx?.own) return ctx.own as Own;
  const own = await inRole(browser, ACCOUNT.I1, async (page) => {
    const list = new InstrukturPaketSoalListPage(page);
    const { name, code } = uniquePaket("Milik I-1");
    const id = await list.createPaket({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
    track(ctx, ACCOUNT.I1, id);
    await list.search(code);
    const row = (await list.readRows()).find((r) => r.code === code);
    expect(row, "freshly created package must appear in I-1's list").toBeTruthy();
    return { id, name, code, creator: row!.creator, jenjang: row!.jenjang } satisfies Own;
  });
  if (ctx) ctx.own = own;
  return own;
}

async function adminRows(browser: Browser, ctx: SuiteContext | undefined): Promise<AdminPaketRow[]> {
  if (ctx?.adminRows) return ctx.adminRows as AdminPaketRow[];
  const rows = await inRole(browser, ACCOUNT.ADMIN, async (page) => new AdminPaketSoalListPage(page).readAllRows());
  const master = rows.filter((r) => r.creator === "Admin");
  if (ctx) ctx.adminRows = master;
  return master;
}

// Picks an Admin package visible to `role` (jenjang in its allowed set) or, with `jenjang`, of that exact jenjang.
async function pickAdmin(browser: Browser, ctx: SuiteContext | undefined, jenjang: string[]): Promise<AdminPaketRow> {
  const rows = await adminRows(browser, ctx);
  const hit = rows.find((r) => jenjang.includes(r.jenjang));
  expect(hit, `an Admin package with jenjang in [${jenjang.join(", ")}] must exist on staging`).toBeTruthy();
  return hit!;
}

function snapshot(r: AdminPaketRow) {
  return { name: r.name, code: r.code, kind: r.kind, jenjang: r.jenjang, creator: r.creator, status: r.status, soalCount: r.soalCount, publikasi: r.publikasi };
}

function assertJenjangSubset(rows: Array<{ jenjang: string }>, allowed: string[], who: string) {
  const seen = [...new Set(rows.map((r) => r.jenjang))];
  const bad = seen.filter((j) => !allowed.includes(j));
  expect(bad, `${who}: unexpected jenjang values in the list (seen: ${seen.join(", ")})`).toEqual([]);
}

// ---------------------------------------------------------------------------------------------
// Cleanup (called from the spec's afterAll)
// ---------------------------------------------------------------------------------------------
export async function cleanupCreated(browser: Browser, ctx: SuiteContext): Promise<void> {
  const created = (ctx.created as Created[]) || [];
  const roles = [...new Set(created.map((c) => c.role))];
  for (const role of roles) {
    const ids = created.filter((c) => c.role === role).map((c) => c.id);
    await inRole(browser, role, async (page, context) => {
      // Warm the session (csrftoken cookie) before posting the same delete request the "Hapus" button sends.
      await new InstrukturPaketSoalListPage(page).openAndWait();
      for (const id of ids) {
        const r = await http(context, "POST", `/instruktur/hx/paket/paket-soal/${id}/delete/`, {});
        if (![200, 204, 301, 302].includes(r.status)) console.warn(`[cleanup] ${role} paket ${id}: HTTP ${r.status}`);
      }
    });
  }
  // Sweep leftovers of earlier failed runs (own rows whose name starts with the QA prefix).
  for (const role of [ACCOUNT.I1, ACCOUNT.I2, ACCOUNT.I3] as Role[]) {
    await inRole(browser, role, async (page, context) => {
      const list = new InstrukturPaketSoalListPage(page);
      await list.search("QA Test Paket");
      const rows = (await list.readRows()).filter((r) => r.actions.includes("btn-delete") && /QA Test Paket /.test(r.name));
      for (const r of rows) {
        const res = await http(context, "POST", `/instruktur/hx/paket/paket-soal/${r.id}/delete/`, {});
        if (![200, 204, 301, 302].includes(res.status)) console.warn(`[cleanup-sweep] ${role} paket ${r.id}: HTTP ${res.status}`);
      }
    });
  }
}

// ---------------------------------------------------------------------------------------------
// Positive
// ---------------------------------------------------------------------------------------------
export async function runTC01P({ page }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const checks: Array<[Role, string]> = [
    [ACCOUNT.I1, "i1"],
    [ACCOUNT.I2, "i2"],
    [ACCOUNT.I3, "i3"],
  ];
  for (const [role, tag] of checks) {
    await inRole(browser, role, async (p) => {
      await test.step(`Menu Paket Soal tersedia untuk ${role}`, async () => {
        await p.goto("/instruktur/", { waitUntil: "domcontentloaded" });
        const link = p.getByTestId("sidebar-instruktur-link-paket-soal");
        await expect(link).toBeVisible();
        await link.click();
        await expect(p).toHaveURL(/\/instruktur\/paket-soal\/$/);
        const list = new InstrukturPaketSoalListPage(p);
        await expect(list.heading).toBeVisible();
        expect(await list.jenjangLabel()).toMatch(/Jenjang SD/i);
        await shot(p, `01-${tag}`, `menu-paket-soal-${tag}`);
      });
    });
  }
}

export async function runTC02P({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  await test.step("Buka Paket Soal sebagai I-1 dan telusuri semua halaman", async () => {
    await list.openAndWait();
    expect(await list.jenjangLabel()).toMatch(/Jenjang SD/i);
    await shot(page, "02a", "daftar-paket-i1");
  });
  const total = await list.totalCount();
  const cardPaket = await list.cardValue("paket");
  const rows = await list.readAllRows();
  await test.step("Jenjang hanya SD atau DASMEN, Pembuat selalu terisi", async () => {
    assertJenjangSubset(rows, ALLOWED_JENJANG[ACCOUNT.I1], "I-1");
    for (const r of rows) expect(r.creator, `Pembuat of "${r.name}"`).toMatch(/^Admin$|^Instruktur \(.+\)$/);
    expect(rows.length).toBeGreaterThan(0);
  });
  await test.step("Jumlah baris sama dengan kartu Paket", async () => {
    expect(rows.length).toBe(cardPaket);
    if (total !== null) expect(rows.length).toBe(total);
    await shot(page, "02b", "kolom-pembuat");
  });
}

export async function runTC03P({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  await list.openAndWait();
  expect(await list.jenjangLabel()).toMatch(/Jenjang TK-PAUD/i);
  await shot(page, "03", "daftar-paket-tk-paud");
  const rows = await list.readAllRows();
  expect(rows.length).toBeGreaterThan(0);
  assertJenjangSubset(rows, ALLOWED_JENJANG[ACCOUNT.I6], "I-6 (TK-PAUD)");
}

export async function runTC04P({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  await list.openAndWait();
  expect(await list.jenjangLabel()).toMatch(/Jenjang SMP/i);
  await shot(page, "04", "daftar-paket-smp");
  const rows = await list.readAllRows();
  expect(rows.length).toBeGreaterThan(0);
  assertJenjangSubset(rows, ALLOWED_JENJANG[ACCOUNT.I4], "I-4 (SMP)");
  expect(rows.filter((r) => r.jenjang === "SD")).toEqual([]);
}

export async function runTC05P({ page }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const sets: Record<string, string[]> = {};
  for (const [role, tag] of [
    [ACCOUNT.I1, "i1"],
    [ACCOUNT.I2, "i2"],
    [ACCOUNT.I3, "i3"],
  ] as Array<[Role, string]>) {
    sets[role] = await inRole(browser, role, async (p) => {
      const l = new InstrukturPaketSoalListPage(p);
      const rows = await l.readAllRows();
      if (tag === "i2") await shot(p, "05", "daftar-paket-i2");
      return rows.map((r) => r.id).sort();
    });
  }
  await test.step("Tiga daftar berisi himpunan paket yang sama", async () => {
    expect(sets[ACCOUNT.I2]).toEqual(sets[ACCOUNT.I1]);
    expect(sets[ACCOUNT.I3]).toEqual(sets[ACCOUNT.I1]);
  });
}

export async function runTC06P({ page }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const list = new InstrukturPaketSoalListPage(page);
  await list.openAndWait();
  await test.step("Kartu ringkasan dan tab peruntukan", async () => {
    for (const card of ["paket", "siap", "draf", "dipakai"] as const) {
      expect(Number.isNaN(await list.cardValue(card)), `card ${card}`).toBe(false);
    }
    const tabs = (await list.tabLabels()).join(" | ");
    for (const t of ["Semua", "AKG", "Pre-test", "Post-test", "Kuis materi"]) expect(tabs).toContain(t);
  });
  await test.step("Kolom tabel sama dengan Admin, filter Jenjang tidak ada di Instruktur", async () => {
    const headers = (await list.columnHeaders()).map((h) => h.toUpperCase());
    expect(headers).toEqual(["PAKET", "PERUNTUKAN", "JENJANG", "PEMBUAT", "SOAL", "STATUS", "PUBLIKASI", "AKSI"]);
    const filters = await list.filterNames();
    expect(filters).toEqual(expect.arrayContaining(["status", "publikasi"]));
    expect(filters).not.toContain("jenjang");
    const adminHeaders = await inRole(browser, ACCOUNT.ADMIN, async (p) => {
      const a = new AdminPaketSoalListPage(p);
      await a.openAndWait();
      return (await p.locator("table thead th").allInnerTexts()).map((h) => h.replace(/\s+/g, " ").trim().toUpperCase());
    });
    expect(headers).toEqual(adminHeaders);
    await shot(page, "06a", "tampilan-daftar-i1");
  });
  await test.step("Pencarian, filter Status, Publikasi, dan tab Kuis materi", async () => {
    const all = await list.readAllRows();
    const first = all[0];
    await list.search(first.name);
    const found = await list.readRows();
    expect(found.map((r) => r.id)).toContain(first.id);
    assertJenjangSubset(found, ALLOWED_JENJANG[ACCOUNT.I1], "search");

    const draf = await list.readAllRows("status=draft");
    for (const r of draf) expect(r.status).toMatch(/Draf/i);
    assertJenjangSubset(draf, ALLOWED_JENJANG[ACCOUNT.I1], "filter status");

    const aktif = await list.readAllRows("publikasi=aktif");
    assertJenjangSubset(aktif, ALLOWED_JENJANG[ACCOUNT.I1], "filter publikasi");

    const kuis = await list.readAllRows("kind=kuis_materi");
    for (const r of kuis) expect(r.kind).toMatch(/Kuis materi/i);
    assertJenjangSubset(kuis, ALLOWED_JENJANG[ACCOUNT.I1], "tab kuis materi");
    await shot(page, "06b", "tab-kuis-materi-i1");
  });
}

export async function runTC07P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { name, code } = uniquePaket("Baru I-1");
  await list.openAndWait();
  await test.step("Klik Tambah Paket dan periksa jenjang otomatis", async () => {
    await list.openCreateModal();
    const text = await list.modalText();
    expect(text).toContain("Berlaku untuk jenjang");
    expect(text).toMatch(/SD\s*\(DASMEN\)/);
    expect(text).toMatch(/otomatis mengikuti jenjang pada profil/i);
    await shot(page, "07a", "modal-tambah-paket");
  });
  await test.step("Isi form dan simpan", async () => {
    await list.fillForm({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
    await list.submitForm();
    await page.waitForURL(/\/instruktur\/paket-soal\/\d+\/$/);
    const id = (page.url().match(/paket-soal\/(\d+)\//) ?? [])[1] ?? "";
    track(ctx, ACCOUNT.I1, id);
    await shot(page, "07b", "setelah-simpan-detail");
  });
  await test.step("Paket baru tampil di daftar dengan jenjang dan pembuat yang benar", async () => {
    await list.search(code);
    const row = (await list.readRows()).find((r) => r.code === code);
    expect(row, "new package must be listed").toBeTruthy();
    expect(row!.jenjang).toBe("SD");
    expect(row!.creator).toMatch(CREATOR_INSTRUKTUR_RE);
    expect(row!.status).toMatch(/Draf/i);
    await shot(page, "07c", "paket-baru-di-daftar");
    if (ctx && !ctx.own) ctx.own = { id: row!.id, name, code, creator: row!.creator, jenjang: row!.jenjang } satisfies Own;
  });
}

export async function runTC08P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const own = await ensureOwnPaket(browser, ctx);
  for (const [role, tag] of [
    [ACCOUNT.I2, "i2"],
    [ACCOUNT.I3, "i3"],
  ] as Array<[Role, string]>) {
    await inRole(browser, role, async (p) => {
      const l = new InstrukturPaketSoalListPage(p);
      await l.search(own.code);
      const row = (await l.readRows()).find((r) => r.code === own.code);
      expect(row, `${role} must see I-1's package`).toBeTruthy();
      expect(row!.creator).toBe(own.creator);
      for (const a of OWNER_ONLY_ACTIONS) expect(row!.actions, `${role} must not get ${a}`).not.toContain(a);
      expect(row!.actions).toEqual(expect.arrayContaining(["link-soal", "link-preview", "btn-duplicate"]));
      await shot(p, "08", `paket-i1-terlihat-${tag}`);
    });
  }
}

export async function runTC09P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const own = await ensureOwnPaket(browser, ctx);
  const list = new InstrukturPaketSoalListPage(page);
  const newName = `${own.name} (ubah)`;
  await test.step("Tombol Edit ada pada paket milik sendiri", async () => {
    await list.search(own.code);
    const row = (await list.readRows()).find((r) => r.code === own.code);
    expect(row!.actions).toContain("btn-edit");
    await shot(page, "09a", "aksi-edit-paket-sendiri");
  });
  await test.step("Ubah nama paket dan simpan", async () => {
    await list.openEditModal(own.name);
    await page.locator("#paket-name").fill(newName);
    await shot(page, "09b", "modal-edit-paket");
    const saved = page.waitForResponse((r) => /\/edit\//.test(r.url()) && r.request().method() === "POST");
    await list.submitForm();
    expect((await saved).status()).toBeLessThan(400);
    await page.waitForLoadState("networkidle");
  });
  await test.step("Perubahan tersimpan dan pembuat serta jenjang tidak berubah", async () => {
    await list.search(own.code);
    const row = (await list.readRows()).find((r) => r.code === own.code);
    expect(row, "package still listed after edit").toBeTruthy();
    expect(row!.name).toBe(newName);
    expect(row!.creator).toBe(own.creator);
    expect(row!.jenjang).toBe(own.jenjang);
    await shot(page, "09c", "nama-baru-di-daftar");
    own.name = newName;
  });
}

export async function runTC10P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const list = new InstrukturPaketSoalListPage(page);
  const rows = await list.readAllRows();
  const adminOwned = rows.filter((r) => r.creator === "Admin");
  expect(adminOwned.length).toBeGreaterThan(0);
  await test.step("Aksi pada semua baris Admin hanya Lihat Soal, Preview, Duplikat", async () => {
    for (const r of adminOwned) {
      for (const a of OWNER_ONLY_ACTIONS) expect(r.actions, `"${r.name}" must not have ${a}`).not.toContain(a);
      expect(r.publikasiSwitch, `"${r.name}" publikasi must be plain text`).toBe(false);
      expect(r.actions.filter((a) => !RO_ACTIONS.includes(a)), `"${r.name}" unexpected actions`).toEqual([]);
      expect(r.actionLabels).toEqual(expect.arrayContaining(["Lihat Soal", "Duplikat"]));
    }
    await list.openAndWait();
    await shot(page, "10a", "aksi-paket-admin-baca-saja");
  });
  const target = adminOwned[0];
  await test.step("Detail paket Admin bersifat baca-saja", async () => {
    const detail = new InstrukturPaketSoalDetailPage(page);
    await detail.open(target.id);
    expect(await detail.modeLabel()).toBe("LIHAT SOAL (BACA-SAJA)");
    expect(await detail.creatorLabel()).toBe("Admin");
    for (const c of [detail.pengaturanLink, detail.importButton, detail.copyFromButton, detail.addSoalLink]) {
      await expect(c).toHaveCount(0);
    }
    await shot(page, "10b", "detail-paket-admin-baca-saja");
  });
  await test.step("Pembanding: baris yang sama di Admin punya Edit dan Hapus", async () => {
    const adminRow = (await adminRows(browser, ctx)).find((r) => r.id === target.id);
    expect(adminRow, "same package in Admin list").toBeTruthy();
    expect(adminRow!.actions).toEqual(expect.arrayContaining(["btn-edit", "btn-delete"]));
  });
}

export async function runTC11P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const own = await ensureOwnPaket(browserOf(page), ctx);
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(own.id);
  expect(await detail.modeLabel()).toBe("KELOLA SOAL");
  expect(await detail.creatorLabel()).toBe(own.creator);
  await expect(detail.pengaturanLink).toBeVisible();
  await expect(detail.importButton).toBeVisible();
  await expect(detail.copyFromButton).toBeVisible();
  await expect(detail.addSoalLink).toBeVisible();
  await shot(page, "11a", "detail-paket-sendiri-kelola-soal");
  await detail.addSoalLink.click();
  await expect(
    page.locator("textarea:visible, [contenteditable]:visible").first(),
    "the Tambah Soal form must open for the owner",
  ).toBeVisible();
  await shot(page, "11b", "form-tambah-soal");
}

export async function runTC12P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const p = await pickAdmin(browser, ctx, ALLOWED_JENJANG[ACCOUNT.I1]);
  const adminBefore = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
  expect(adminBefore, "Admin package P").toBeTruthy();
  const list = new InstrukturPaketSoalListPage(page);
  const before = new Set((await list.readAllRows()).map((r) => r.id));
  await test.step("Klik Duplikat pada paket Admin", async () => {
    await list.search(p.code);
    await shot(page, "12a", "sebelum-duplikat");
    const dup = page.waitForResponse((r) => /\/duplicate\//.test(r.url()) && r.request().method() === "POST");
    await list.duplicateByName(p.name);
    const res = await dup;
    expect(res.status()).toBeLessThan(400);
    await page.waitForLoadState("networkidle");
  });
  await test.step("Salinan menjadi milik instruktur", async () => {
    const after = await list.readAllRows();
    const copies = after.filter((r) => !before.has(r.id));
    for (const c of copies) track(ctx, ACCOUNT.I1, c.id);
    expect(copies.length, "exactly one new package after Duplikat").toBe(1);
    expect(copies[0].creator).toMatch(CREATOR_INSTRUKTUR_RE);
    expect(copies[0].actions).toEqual(expect.arrayContaining(["btn-edit", "btn-delete"]));
    expect(ALLOWED_JENJANG[ACCOUNT.I1]).toContain(copies[0].jenjang);
    await list.openAndWait();
    await shot(page, "12b", "salinan-milik-instruktur");
  });
  await test.step("Paket Admin P tidak berubah", async () => {
    const adminAfter = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
    expect(adminAfter, "Admin package P still exists").toBeTruthy();
    expect(snapshot(adminAfter!)).toEqual(snapshot(adminBefore!));
  });
}

export async function runTC13P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const own = await ensureOwnPaket(browserOf(page), ctx);
  const a = new AdminPaketSoalListPage(page);
  const row = await a.findByCode(own.code);
  expect(row, "Admin must see the instructor's package").toBeTruthy();
  expect(row!.creator).toBe(own.creator);
  expect(row!.jenjang).toContain("SD");
  await shot(page, "13", "admin-melihat-paket-instruktur");
  const all = await a.readAllRows();
  expect(all.filter((r) => r.creator === "Admin").length).toBeGreaterThan(0);
}

// ---------------------------------------------------------------------------------------------
// Negative
// ---------------------------------------------------------------------------------------------
export async function runTC14N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const p = await pickAdmin(browser, ctx, ALLOWED_JENJANG[ACCOUNT.I1]);
  const before = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
  await new InstrukturPaketSoalListPage(page).openAndWait();
  const context = page.context();
  await test.step("GET halaman edit paket Admin", async () => {
    expectDenied("GET edit", await http(context, "GET", `/instruktur/paket-soal/${p.id}/edit/`), [p.code]);
  });
  await test.step("POST ubah nama paket Admin", async () => {
    const r = await http(context, "POST", `/instruktur/paket-soal/${p.id}/edit/`, { name: `HACKED ${uniqueId("QA14")}`, code: p.code, kind: "kuis_materi" });
    expectDenied("POST edit", r);
  });
  await test.step("Paket Admin tidak berubah", async () => {
    const after = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
    expect(after && snapshot(after)).toEqual(before && snapshot(before));
  });
}

export async function runTC15N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const p = await pickAdmin(browser, ctx, ALLOWED_JENJANG[ACCOUNT.I1]);
  const before = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
  await new InstrukturPaketSoalListPage(page).openAndWait();
  const context = page.context();
  const hx = `/instruktur/hx/paket/paket-soal/${p.id}`;
  await test.step("GET modal hapus paket Admin", async () => {
    expectDenied("GET delete", await http(context, "GET", `${hx}/delete/`), [p.code]);
  });
  await test.step("POST hapus, publish, dan duplikat-ubah paket Admin", async () => {
    expectDenied("POST delete", await http(context, "POST", `${hx}/delete/`, {}));
    expectDenied("POST publish", await http(context, "POST", `${hx}/publish/`, { published: before?.publikasi.includes("Aktif") ? "off" : "on" }));
  });
  await test.step("Paket Admin tetap ada dan tidak berubah", async () => {
    const after = await inRole(browser, ACCOUNT.ADMIN, async (ap) => new AdminPaketSoalListPage(ap).findByCode(p.code));
    expect(after, "Admin package must still exist").toBeTruthy();
    expect(snapshot(after!)).toEqual(snapshot(before!));
  });
}

export async function runTC16N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const own = await ensureOwnPaket(browser, ctx);
  // `page` is logged in as I-2 (same jenjang, different account).
  const list = new InstrukturPaketSoalListPage(page);
  await test.step("Baris paket I-1 di daftar I-2 tanpa Edit, Hapus, dan saklar Publikasi", async () => {
    await list.search(own.code);
    const row = (await list.readRows()).find((r) => r.code === own.code);
    expect(row, "I-2 sees the package").toBeTruthy();
    for (const a of OWNER_ONLY_ACTIONS) expect(row!.actions).not.toContain(a);
  });
  const context = page.context();
  await test.step("Request langsung ubah, hapus, publish oleh I-2 ditolak", async () => {
    expectDenied("GET edit", await http(context, "GET", `/instruktur/paket-soal/${own.id}/edit/`));
    expectDenied("POST edit", await http(context, "POST", `/instruktur/paket-soal/${own.id}/edit/`, { name: `HACKED ${own.name}`, code: own.code, kind: "kuis_materi" }));
    expectDenied("GET delete", await http(context, "GET", `/instruktur/hx/paket/paket-soal/${own.id}/delete/`));
    expectDenied("POST delete", await http(context, "POST", `/instruktur/hx/paket/paket-soal/${own.id}/delete/`, {}));
    expectDenied("POST publish", await http(context, "POST", `/instruktur/hx/paket/paket-soal/${own.id}/publish/`, { published: "on" }));
  });
  await test.step("Paket milik I-1 tidak berubah", async () => {
    await inRole(browser, ACCOUNT.I1, async (p1) => {
      const l1 = new InstrukturPaketSoalListPage(p1);
      await l1.search(own.code);
      const row = (await l1.readRows()).find((r) => r.code === own.code);
      expect(row, "package must still exist for I-1").toBeTruthy();
      expect(row!.name).toBe(own.name);
      expect(row!.creator).toBe(own.creator);
    });
  });
}

export async function runTC17N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const paud = await pickAdmin(browser, ctx, ["PAUD"]);
  const sd = await pickAdmin(browser, ctx, ["SD"]);
  await new InstrukturPaketSoalListPage(page).openAndWait();
  const context = page.context();
  await test.step("I-1 membuka detail dan preview paket PAUD lewat URL", async () => {
    expectDenied("detail PAUD", await http(context, "GET", `/instruktur/paket-soal/${paud.id}/`), [paud.name, paud.code]);
    expectDenied("preview PAUD", await http(context, "GET", `/instruktur/paket-soal/${paud.id}/preview/`), [paud.name, paud.code]);
  });
  await test.step("I-6 (TK-PAUD) membuka detail paket SD lewat URL", async () => {
    await inRole(browser, ACCOUNT.I6, async (_p, c6) => {
      expectDenied("detail SD oleh TK-PAUD", await http(c6, "GET", `/instruktur/paket-soal/${sd.id}/`), [sd.name, sd.code]);
      expectDenied("preview SD oleh TK-PAUD", await http(c6, "GET", `/instruktur/paket-soal/${sd.id}/preview/`), [sd.name, sd.code]);
    });
  });
}

export async function runTC18N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const list = new InstrukturPaketSoalListPage(page);
  await list.openAndWait();
  await test.step("Pesan jenjang belum diatur, kartu 0, daftar kosong, tanpa tombol Tambah Paket", async () => {
    await expect(list.noJenjangAlert).toBeVisible();
    await expect(list.noJenjangAlert).toContainText(/Jenjang mengajar belum diatur pada profil Anda/i);
    for (const card of ["paket", "siap", "draf", "dipakai"] as const) expect(await list.cardValue(card)).toBe(0);
    expect(await list.noResultVisible()).toBe(true);
    await expect(list.rows).toHaveCount(0);
    await expect(list.createButton).toHaveCount(0);
  });
  const p = await pickAdmin(browser, ctx, ["DASMEN", "SD"]);
  await test.step("Akses langsung ke form create dan detail paket ditolak", async () => {
    const context = page.context();
    expectDenied("GET create", await http(context, "GET", "/instruktur/paket-soal/create/"));
    expectDenied("GET detail", await http(context, "GET", `/instruktur/paket-soal/${p.id}/`), [p.name, p.code]);
  });
}

export async function runTC19N({ page }: { page: Page; ctx?: SuiteContext }) {
  // `page` is logged in as I-1.
  const browser = browserOf(page);
  await test.step("I-1 membuka halaman Admin /moderation/paket-soal/", async () => {
    expectDenied("Instruktur -> moderation", await http(page.context(), "GET", "/moderation/paket-soal/"));
  });
  await test.step("Fasilitator dan Peserta membuka /instruktur/paket-soal/", async () => {
    for (const role of [ACCOUNT.FASILITATOR, ACCOUNT.PESERTA] as Role[]) {
      await inRole(browser, role, async (_p, c) => {
        expectDenied(`${role} -> instruktur`, await http(c, "GET", "/instruktur/paket-soal/"));
      });
    }
  });
}

export async function runTC20N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { name, code } = uniquePaket("Palsu");
  await list.openAndWait();
  await list.openCreateModal();
  const kindValue = await page.locator("#paket-kind option", { hasText: "Kuis materi" }).getAttribute("value");
  const kategoriValue = (await page.locator('input[name="kategori"]').first().getAttribute("value")) ?? "";
  await page.keyboard.press("Escape");
  const context = page.context();
  const r = await http(context, "POST", "/instruktur/paket-soal/create/", {
    name,
    code,
    kind: kindValue ?? "kuis_materi",
    jenjang_groups: ["PAUD"],
    jenjang: "PAUD",
    kategori: kategoriValue,
    target_1: "1",
    created_by: "1",
    creator_role: "admin",
    created_by_role: "admin",
  });
  expect(r.status, "forged create must not cause a server error").toBeLessThan(500);
  await test.step("Paket (jika tersimpan) memakai jenjang dan pembuat dari akun login", async () => {
    const rows = await trackByCode(ctx, page, ACCOUNT.I1, code);
    for (const row of rows) {
      expect(ALLOWED_JENJANG[ACCOUNT.I1], `forged jenjang must be ignored (got ${row.jenjang})`).toContain(row.jenjang);
      expect(row.creator, "forged creator role must be ignored").toMatch(CREATOR_INSTRUKTUR_RE);
    }
    expect(DENY_STATUS.concat([200]), `HTTP ${r.status}`).toContain(r.status);
    void name;
  });
  await test.step("Tidak ada paket berjenjang PAUD atau berPembuat Admin dengan kode itu di Admin", async () => {
    await inRole(browserOf(page), ACCOUNT.ADMIN, async (ap) => {
      const found = await new AdminPaketSoalListPage(ap).findByCode(code);
      if (found) {
        expect(found.jenjang).not.toContain("PAUD");
        expect(found.creator).not.toBe("Admin");
      }
    });
  });
}

// Submits the open create modal and waits until the outcome is settled: returns true when the app redirected to the new package.
async function submitAndSettle(page: Page, list: InstrukturPaketSoalListPage): Promise<boolean> {
  const post = page.waitForResponse((r) => /\/instruktur\/paket-soal\/create\//.test(r.url()) && r.request().method() === "POST");
  await list.submitForm();
  const res = await post;
  const redirect = res.headers()["hx-redirect"] ?? "";
  if (/paket-soal\/\d+\/$/.test(redirect)) {
    await page.waitForURL(/\/instruktur\/paket-soal\/\d+\/$/);
    return true;
  }
  await page.waitForLoadState("networkidle");
  return false;
}

async function formErrors(page: Page): Promise<{ native: string[]; server: string[] }> {
  const native = await page.locator("#paket-modal-body input, #paket-modal-body select").evaluateAll((els) =>
    els.map((e) => (e as HTMLInputElement).validationMessage).filter(Boolean),
  );
  const server = await page
    .locator("#paket-modal-body [role='alert'], #paket-modal-body .text-red-600, #paket-modal-body .text-red-700, #paket-modal-body .text-red-500, #paket-modal-body [data-testid*='error']")
    .allInnerTexts();
  return { native, server: server.map((s) => s.trim()).filter(Boolean) };
}

async function expectFormRejected(page: Page, list: InstrukturPaketSoalListPage, label: string) {
  await page.waitForLoadState("networkidle");
  await expect(page.locator("#paket-name"), `${label}: modal must stay open`).toBeVisible();
  expect(page.url(), `${label}: must not redirect to a package detail`).not.toMatch(/paket-soal\/\d+\/$/);
  const errs = await formErrors(page);
  expect(errs.native.length + errs.server.length, `${label}: a validation message must be shown (native or server)`).toBeGreaterThan(0);
  void list;
}

export async function runTC21N({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { code } = uniquePaket("Nama kosong");
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name: "", code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
  await list.submitForm();
  await expectFormRejected(page, list, "nama kosong");
  await list.search(code);
  expect((await list.readRows()).filter((r) => r.code === code)).toEqual([]);
}

export async function runTC22N({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { name } = uniquePaket("Kode kosong");
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name, code: "", kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
  await list.submitForm();
  await expectFormRejected(page, list, "kode kosong");
  await list.search(name);
  expect((await list.readRows()).filter((r) => r.name === name)).toEqual([]);
}

export async function runTC23N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { name, code } = uniquePaket("AKG tanpa kompetensi");
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name, code, kind: "AKG" });
  // The modal opens with all kompetensi pre-ticked: untick them so the AKG package has no kompetensi target.
  await list.uncheckAllKategori();
  expect(await page.locator('input[name="kategori"]:checked').count()).toBe(0);
  const saved = await submitAndSettle(page, list);
  if (saved) await trackByCode(ctx, page, ACCOUNT.I1, code);
  expect(saved, "AKG package without any kompetensi target must not be saved").toBe(false);
  await expectFormRejected(page, list, "AKG tanpa kompetensi");
  await expect(list.modalBody).toContainText(/Paket AKG wajib menandai minimal satu kompetensi/i);
  await list.search(code);
  expect((await list.readRows()).filter((r) => r.code === code)).toEqual([]);
}

export async function runTC24N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const adminPack = await pickAdmin(browser, ctx, ALLOWED_JENJANG[ACCOUNT.I1]);
  const list = new InstrukturPaketSoalListPage(page);
  const { name } = uniquePaket("Kode ganda");
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name, code: adminPack.code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
  const saved = await submitAndSettle(page, list);
  if (saved) {
    const id = (page.url().match(/paket-soal\/(\d+)\//) ?? [])[1] ?? "";
    track(ctx, ACCOUNT.I1, id);
  }
  expect(saved, `a package with the existing Admin code "${adminPack.code}" must not be saved`).toBe(false);
  await expectFormRejected(page, list, "kode ganda");
}

export async function runTC25N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const dialogs: string[] = [];
  page.on("dialog", async (d) => {
    dialogs.push(d.message());
    await d.dismiss();
  });
  const payloads = ["<script>alert(1)</script>", "<img src=x onerror=alert(1)>"];
  for (const [i, payload] of payloads.entries()) {
    const tag = uniqueTag();
    const name = `${payload} QA Test Paket XSS ${tag}`;
    const code = `QA-${tag}`.toUpperCase();
    await test.step(`Simpan nama paket berisi ${payload}`, async () => {
      await list.openAndWait();
      await list.openCreateModal();
      await list.fillForm({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
    });
    const saved = await test.step("Simpan", async () => submitAndSettle(page, list));
    if (saved) {
      await trackByCode(ctx, page, ACCOUNT.I1, code);
      await test.step("Nama tampil sebagai teks literal di detail dan daftar", async () => {
        await expect(page.locator("main")).toContainText(payload);
        await expect(page.locator("main script", { hasText: "alert(1)" })).toHaveCount(0);
        await expect(page.locator('main img[src="x"]')).toHaveCount(0);
        await list.search(code);
        await expect(list.rows.first().getByTestId("paket-row-link-kelola")).toContainText(payload);
        await expect(page.locator('main img[src="x"]')).toHaveCount(0);
      });
    } else {
      await expectFormRejected(page, list, `XSS payload ${i + 1} rejected`);
    }
  }
  expect(dialogs, "no alert dialog may fire").toEqual([]);
}

export async function runTC26N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const browser = browserOf(page);
  const paud = await pickAdmin(browser, ctx, ["PAUD"]);
  const list = new InstrukturPaketSoalListPage(page);
  for (const q of [paud.name, paud.code]) {
    await test.step(`Cari "${q}"`, async () => {
      await list.search(q);
      await expect(list.rows).toHaveCount(0);
      expect(await list.noResultVisible()).toBe(true);
    });
  }
}

// ---------------------------------------------------------------------------------------------
// Edge
// ---------------------------------------------------------------------------------------------
export async function runTC27E({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  // `page` is logged in as I-4 (SMP).
  const browser = browserOf(page);
  const own = await ensureOwnPaket(browser, ctx);
  const list = new InstrukturPaketSoalListPage(page);
  await test.step("I-4 (SMP) tidak melihat paket buatan I-1 (SD)", async () => {
    await list.search(own.code);
    await expect(list.rows).toHaveCount(0);
    expectDenied("detail oleh SMP", await http(page.context(), "GET", `/instruktur/paket-soal/${own.id}/`), [own.name, own.code]);
  });
  await test.step("I-6 (TK-PAUD) tidak melihat paket buatan I-1", async () => {
    await inRole(browser, ACCOUNT.I6, async (p, c) => {
      const l = new InstrukturPaketSoalListPage(p);
      await l.search(own.code);
      await expect(l.rows).toHaveCount(0);
      expectDenied("detail oleh TK-PAUD", await http(c, "GET", `/instruktur/paket-soal/${own.id}/`), [own.name, own.code]);
    });
  });
  await test.step("Admin tetap melihat paket tersebut", async () => {
    await inRole(browser, ACCOUNT.ADMIN, async (p) => {
      expect(await new AdminPaketSoalListPage(p).findByCode(own.code)).toBeTruthy();
    });
  });
}

export async function runTC28E({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const allowed = ALLOWED_JENJANG[ACCOUNT.I1];
  for (const query of ["jenjang=PAUD", "jenjang=PAUD&page=2", "page=2", "jenjang=SMP&kind=kuis_materi"]) {
    await test.step(`Buka ?${query}`, async () => {
      const res = await list.open(query);
      expect(res?.status(), `?${query}`).toBeLessThan(500);
      const rows = await list.readRows();
      assertJenjangSubset(rows, allowed, `?${query}`);
    });
  }
  const all = await list.readAllRows("jenjang=PAUD");
  assertJenjangSubset(all, allowed, "?jenjang=PAUD (all pages)");
}

export async function runTC29E({ page }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  await list.openAndWait();
  expect(await list.jenjangLabel()).toMatch(/Jenjang SMA/i);
  const rows = await list.readAllRows();
  expect(rows.length).toBeGreaterThan(0);
  assertJenjangSubset(rows, ALLOWED_JENJANG[ACCOUNT.I7], "I-7 (SMA)");
  expect(rows.filter((r) => ["SD", "SMP", "SMK", "PAUD", "DIKSUS"].includes(r.jenjang))).toEqual([]);
}

export async function runTC30E({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const tag = uniqueTag();
  const code = `QA-${tag}`.toUpperCase();
  const name = `QA Test Paket ${"A".repeat(300)} ${tag}`;
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
  const post = page.waitForResponse((r) => /\/create\//.test(r.url()) && r.request().method() === "POST", { timeout: 15_000 });
  const saved = await submitAndSettle(page, list);
  expect((await post).status(), "long name must not cause a server error").toBeLessThan(500);
  if (saved) {
    await trackByCode(ctx, page, ACCOUNT.I1, code);
    await list.search(code);
    await expect(list.rows.first()).toBeVisible();
  } else {
    await expectFormRejected(page, list, "nama 300 karakter");
  }
}

export async function runTC31E({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const list = new InstrukturPaketSoalListPage(page);
  const { name, code } = uniquePaket("Klik ganda");
  await list.openAndWait();
  await list.openCreateModal();
  await list.fillForm({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
  const save = list.modalBody.getByRole("button", { name: "Simpan" });
  await save.dblclick({ noWaitAfter: true }).catch(() => undefined);
  await page.waitForURL(/\/instruktur\/paket-soal\/\d+\/$/);
  await page.waitForLoadState("networkidle");
  const rows = await trackByCode(ctx, page, ACCOUNT.I1, code);
  expect(rows.length, "double click must create exactly one package").toBe(1);
  void name;
}

export async function runTC32E({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  // `page` is logged in as I-2.
  const browser = browserOf(page);
  const own = await ensureOwnPaket(browser, ctx);
  const list = new InstrukturPaketSoalListPage(page);
  const before = new Set((await list.readAllRows()).map((r) => r.id));
  await list.search(own.code);
  const dup = page.waitForResponse((r) => /\/duplicate\//.test(r.url()) && r.request().method() === "POST");
  await list.duplicateByName(own.name);
  expect((await dup).status()).toBeLessThan(400);
  await page.waitForLoadState("networkidle");
  const after = await list.readAllRows();
  const copies = after.filter((r) => !before.has(r.id));
  for (const c of copies) track(ctx, ACCOUNT.I2, c.id);
  expect(copies.length, "exactly one new package for I-2").toBe(1);
  expect(copies[0].creator).toMatch(CREATOR_INSTRUKTUR_RE);
  expect(copies[0].creator, "copy belongs to I-2, not I-1").not.toBe(own.creator);
  expect(copies[0].actions).toContain("btn-edit");
  await inRole(browser, ACCOUNT.I1, async (p1) => {
    const l1 = new InstrukturPaketSoalListPage(p1);
    await l1.search(own.code);
    const row = (await l1.readRows()).find((r) => r.id === own.id);
    expect(row, "original must remain").toBeTruthy();
    expect(row!.creator).toBe(own.creator);
    expect(row!.name).toBe(own.name);
  });
}

// ---------------------------------------------------------------------------------------------
// Kelola Soal (TC33-TC42): works on dedicated QA packages owned by I-1, separate from ctx.own
// ---------------------------------------------------------------------------------------------
const IMPORT_HEADERS = ["No", "Pertanyaan", "A", "B", "C", "D", "E", "Kunci", "Kompetensi", "Bobot", "Pembahasan"];

// Creates (once per ctx key) a package owned by I-1 with a Pedagogik target and returns its id/code/name.
async function ensureSoalPaket(browser: Browser, ctx: SuiteContext | undefined, key: string): Promise<Own> {
  const cached = ctx?.[key] as Own | undefined;
  if (cached) return cached;
  const own = await inRole(browser, ACCOUNT.I1, async (page) => {
    const list = new InstrukturPaketSoalListPage(page);
    const { name, code } = uniquePaket(`Kelola Soal ${key}`);
    const id = await list.createPaket({ name, code, kind: "Kuis materi", targets: [{ index: 0, target: "1" }] });
    track(ctx, ACCOUNT.I1, id);
    return { id, name, code, creator: "", jenjang: "SD" } satisfies Own;
  });
  if (ctx) ctx[key] = own;
  return own;
}

function soalInput(label: string, keyIndex = 1): SoalInput {
  const tag = uniqueTag();
  return { kategori: "Pedagogik", text: `Soal QA ${label} ${tag}`, choices: ["1", "2", "3", "4"], keyIndex, points: "5" };
}

// Adds soal through the UI until the package holds at least `min` soal.
async function seedSoal(page: Page, detail: InstrukturPaketSoalDetailPage, min: number): Promise<void> {
  while ((await detail.totalSoal()) < min) {
    const before = await detail.totalSoal();
    await detail.addSoal(soalInput("seed"));
    await expect.poll(() => detail.totalSoal(), { message: "soal count after seeding" }).toBe(before + 1);
  }
  void page;
}

async function buildImportFile(rows: Array<Array<string | number | null>>): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("Soal");
  ws.addRow(IMPORT_HEADERS);
  for (const r of rows) ws.addRow(r);
  return Buffer.from(await wb.xlsx.writeBuffer());
}

export async function runTC33P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  const input = soalInput("tambah");
  await detail.open(paket.id);
  const before = await detail.totalSoal();
  const creatorBefore = await detail.creatorLabel();
  await test.step("Buka form Tambah Soal", async () => {
    await detail.openAddForm();
    await shot(page, "33a", "form-tambah-soal");
  });
  await test.step("Isi kompetensi, pertanyaan, pilihan A-D, kunci B, bobot lalu Simpan", async () => {
    await detail.fillSoalForm(input);
    await shot(page, "33b", "form-tambah-soal-terisi");
    await detail.submitSoalForm();
  });
  await test.step("Soal tampil di daftar dengan data yang diisi", async () => {
    await expect.poll(() => detail.totalSoal()).toBe(before + 1);
    const rows = await detail.soalRows();
    const row = rows.find((r) => r.text.includes(input.text));
    expect(row, "new soal must be listed").toBeTruthy();
    expect(row!.kategori).toBe("Pedagogik");
    expect(row!.choices).toMatch(/A\s+1\s+B\s+2\s+C\s+3\s+D\s+4/);
    expect(row!.bobot, "Bobot nilai must be shown").not.toBeNull();
    expect(await detail.creatorLabel()).toBe(creatorBefore);
    await shot(page, "33c", "soal-baru-di-daftar");
  });
}

export async function runTC34P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  await seedSoal(page, detail, 1);
  const before = await detail.totalSoal();
  const original = (await detail.soalRows())[0];
  const newText = `Soal QA ubah ${uniqueTag()}`;
  await test.step("Buka form Edit Soal berisi data soal", async () => {
    await detail.openEditSoal(0);
    expect(await detail.editorText()).toContain(original.text.slice(0, 20));
    await shot(page, "34a", "form-edit-soal");
  });
  await test.step("Ubah pertanyaan dan pindahkan kunci lalu Simpan", async () => {
    await detail.fillSoalForm({ text: newText, clear: true, keyIndex: 2 });
    await detail.submitSoalForm();
  });
  await test.step("Perubahan tersimpan, urutan dan jumlah tidak berubah", async () => {
    expect(await detail.totalSoal()).toBe(before);
    const first = (await detail.soalRows())[0];
    expect(first.no).toBe(1);
    expect(first.text).toContain(newText);
    await shot(page, "34b", "soal-setelah-edit");
    await detail.openEditSoal(0);
    expect(await detail.keyIndexChecked(), "new key must be persisted").toBe(2);
    await detail.cancelSoalForm();
  });
}

export async function runTC35P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  await seedSoal(page, detail, 2);
  const before = await detail.totalSoal();
  const [first, second] = await detail.soalRows();
  await test.step("Modal Hapus soal? dan Batal", async () => {
    await detail.openDeleteSoal(0);
    const text = await detail.modalText();
    expect(text).toContain("Hapus soal?");
    expect(text).toMatch(/Soal nomor 1/);
    await shot(page, "35a", "modal-hapus-soal");
    await detail.cancelDeleteSoal();
    expect(await detail.totalSoal(), "Batal must not delete").toBe(before);
  });
  await test.step("Konfirmasi Hapus menghapus soal dan menomori ulang", async () => {
    await detail.openDeleteSoal(0);
    await detail.confirmDeleteSoal();
    await expect.poll(() => detail.totalSoal()).toBe(before - 1);
    const rows = await detail.soalRows();
    expect(rows.map((r) => r.text).join("|")).not.toContain(first.text);
    expect(rows[0].no).toBe(1);
    expect(rows[0].text).toBe(second.text);
    await shot(page, "35b", "setelah-hapus-soal");
  });
}

export async function runTC36P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  await seedSoal(page, detail, 2);
  const [x, y] = await detail.soalRows();
  await test.step("Klik ↓ pada soal nomor 1", async () => {
    await shot(page, "36a", "urutan-awal");
    await detail.moveDown(0);
    const after = await detail.soalRows();
    expect([after[0].text, after[1].text]).toEqual([y.text, x.text]);
    await shot(page, "36b", "setelah-pindah-bawah");
  });
  await test.step("Urutan bertahan setelah muat ulang", async () => {
    await detail.open(paket.id);
    const reloaded = await detail.soalRows();
    expect([reloaded[0].text, reloaded[1].text]).toEqual([y.text, x.text]);
  });
  await test.step("Klik ↑ pada soal nomor 2 mengembalikan urutan", async () => {
    await detail.moveUp(1);
    const back = await detail.soalRows();
    expect([back[0].text, back[1].text]).toEqual([x.text, y.text]);
    await shot(page, "36c", "setelah-pindah-atas");
  });
}

export async function runTC37P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "pengaturanPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  const newName = `${paket.name} (atur)`;
  await detail.open(paket.id);
  const creatorBefore = await detail.creatorLabel();
  await test.step("Buka Pengaturan Paket", async () => {
    await detail.openPengaturan();
    await expect(page.locator("#paket-name")).toHaveValue(paket.name);
    await shot(page, "37a", "modal-pengaturan-paket");
  });
  await test.step("Ubah nama dan centang Profesional dengan target 1 lalu Simpan", async () => {
    await page.locator("#paket-name").fill(newName);
    await page.locator('input[name="kategori"]').nth(1).check();
    await page.locator('input[name="target_2"]').fill("1");
    expect((await detail.savePengaturan()).status()).toBeLessThan(400);
    paket.name = newName;
  });
  await test.step("Perubahan tersimpan dan terlihat di detail serta Pengaturan Paket", async () => {
    await detail.open(paket.id);
    expect(await detail.mainText()).toContain(newName);
    expect(await detail.creatorLabel()).toBe(creatorBefore);
    await detail.openPengaturan();
    await expect(page.locator("#paket-name")).toHaveValue(newName);
    await expect(page.locator('input[name="kategori"]').nth(1)).toBeChecked();
    await expect(page.locator('input[name="target_2"]')).toHaveValue("1");
    await shot(page, "37b", "pengaturan-tersimpan");
    await detail.closePengaturan();
  });
}

export async function runTC38P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "importPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  const before = await detail.totalSoal();
  const tag = uniqueTag();
  await test.step("Unduh template .xlsx", async () => {
    await detail.openImport();
    await shot(page, "38a", "modal-import-excel");
    const download = await detail.downloadTemplate();
    expect(download.suggestedFilename()).toMatch(/\.xlsx$/i);
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.readFile((await download.path()) as string);
    const headers = (wb.getWorksheet("Soal")?.getRow(1).values as unknown[]).filter((v) => v !== undefined && v !== null);
    expect(headers).toEqual(IMPORT_HEADERS);
  });
  await test.step("Unggah berkas 2 baris valid dan baca ringkasan", async () => {
    const file = await buildImportFile([
      [1, `Import QA ${tag} satu`, "5", "6", "7", "8", null, "B", "Pedagogik", null, "Pembahasan satu"],
      [2, `Import QA ${tag} dua`, "7", "8", "9", "10", null, "C", "Pedagogik", null, null],
    ]);
    const summary = await detail.uploadImportFile(`soal-qa-${tag}.xlsx`, file);
    expect(summary).toMatch(/2 baris siap di-import, 0 baris ditolak/);
    await shot(page, "38b", "ringkasan-import");
  });
  await test.step("Import dengan mode Tambahkan ke soal yang ada", async () => {
    await detail.confirmImport("append");
    await expect(page.locator("main")).toContainText(/2 soal di-import/);
    await expect.poll(() => detail.totalSoal()).toBe(before + 2);
    const texts = (await detail.soalRows()).map((r) => r.text).join("|");
    expect(texts).toContain(`Import QA ${tag} satu`);
    expect(texts).toContain(`Import QA ${tag} dua`);
    await shot(page, "38c", "soal-hasil-import");
  });
}

export async function runTC39P({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  const before = await detail.totalSoal();
  await detail.openCopyFrom();
  const sources = (await detail.copySources()).filter((s) => s.soal > 0 && s.id !== paket.id);
  expect(sources.length, "at least one source package with soal must be offered").toBeGreaterThan(0);
  const source = sources.reduce((a, b) => (b.soal < a.soal ? b : a));
  await shot(page, "39a", "modal-salin-dari-paket-lain");
  const snapshotSource = async () =>
    inRole(browserOf(page), ACCOUNT.I1, async (sp) => {
      const d = new InstrukturPaketSoalDetailPage(sp);
      await d.open(source.id);
      return { total: await d.totalSoal(), creator: await d.creatorLabel(), soal: (await d.soalRows()).map((r) => r.text), text: (await d.mainText()).replace(/Menampilkan[^]*$/, "") };
    });
  const sourceBefore = await snapshotSource();
  await test.step("Pilih paket sumber lalu Salin soalnya", async () => {
    await detail.copyFromSource(source.id);
  });
  await test.step("Soal tersalin ke paket sendiri dengan pesan jumlah butir", async () => {
    await expect(page.locator("main")).toContainText(/butir soal disalin dari paket/i);
    await expect.poll(() => detail.totalSoal()).toBe(before + source.soal);
    await shot(page, "39b", "setelah-salin-soal");
  });
  await test.step("Paket sumber tidak berubah", async () => {
    const sourceAfter = await snapshotSource();
    expect(sourceAfter).toEqual(sourceBefore);
  });
}

export async function runTC40N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "importPaketTolak");
  const detail = new InstrukturPaketSoalDetailPage(page);
  await detail.open(paket.id);
  const before = await detail.totalSoal();
  const tag = uniqueTag();
  await detail.openImport();
  const file = await buildImportFile([
    [1, `Import QA ${tag} valid`, "5", "6", "7", "8", null, "B", "Pedagogik", null, null],
    [2, `Import QA ${tag} tanpa kunci`, "5", "6", "7", "8", null, null, "Pedagogik", null, null],
    [3, `Import QA ${tag} kompetensi lain`, "5", "6", "7", "8", null, "B", "Profesional", null, null],
  ]);
  await test.step("Ringkasan menolak baris tidak valid", async () => {
    const summary = await detail.uploadImportFile(`soal-qa-${tag}.xlsx`, file);
    expect(summary).toMatch(/1 baris siap di-import, 2 baris ditolak/);
    expect(summary).toMatch(/Baris 3\s*—\s*Kunci kosong|Baris \d+\s*—\s*Kunci kosong/);
    expect(summary).toMatch(/Kompetensi 'Profesional' tidak boleh dipakai di paket ini/);
  });
  await test.step("Hanya baris valid yang masuk", async () => {
    await detail.confirmImport("append");
    await expect.poll(() => detail.totalSoal()).toBe(before + 1);
    const texts = (await detail.soalRows()).map((r) => r.text).join("|");
    expect(texts).toContain(`Import QA ${tag} valid`);
    expect(texts).not.toContain(`Import QA ${tag} tanpa kunci`);
    expect(texts).not.toContain(`Import QA ${tag} kompetensi lain`);
  });
}

export async function runTC41N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  // `page` is logged in as I-1: target = Admin package; then I-2 targets I-1's own package.
  const browser = browserOf(page);
  const adminPaket = await pickAdmin(browser, ctx, ALLOWED_JENJANG[ACCOUNT.I1]);
  const own = await ensureSoalPaket(browser, ctx, "soalPaket");
  await inRole(browser, ACCOUNT.I1, async (p1) => {
    const d = new InstrukturPaketSoalDetailPage(p1);
    await d.open(own.id);
    await seedSoal(p1, d, 1);
  });
  // Real soal ids (read from the owner's own view) so the request is not rejected merely for a missing object.
  const soalIdOf = async (role: Role, path: string): Promise<string> =>
    inRole(browser, role, async (_p, c) => {
      const html = (await http(c, "GET", path)).text;
      return (html.match(/\/soal\/(\d+)\/(?:delete|move)\//) ?? [])[1] ?? "0";
    });
  const adminSoalId = await soalIdOf(ACCOUNT.ADMIN, `/moderation/paket-soal/${adminPaket.id}/`);
  const ownSoalId = await soalIdOf(ACCOUNT.I1, `/instruktur/paket-soal/${own.id}/`);
  const countOf = async (role: Role, path: string) =>
    inRole(browser, role, async (p) => {
      await p.goto(path, { waitUntil: "domcontentloaded" });
      return ((await p.locator("main").innerText()).replace(/\s+/g, " ").match(/Semua (\d+)/) ?? [])[1] ?? "?";
    });
  const adminCountBefore = await countOf(ACCOUNT.ADMIN, `/moderation/paket-soal/${adminPaket.id}/`);
  const ownCountBefore = await countOf(ACCOUNT.I1, `/instruktur/paket-soal/${own.id}/`);
  const attack = async (context: BrowserContext, paketId: string, soalId: string, label: string) => {
    const hx = `/instruktur/hx/paket/paket-soal/${paketId}`;
    expectDenied(`${label} question/create`, await http(context, "POST", `${hx}/question/create/`, { kategori: "1", correct_choice_pick: "0", choice_text: ["a", "b", "c", "d"], points: "5" }));
    expectDenied(`${label} import`, await http(context, "POST", `${hx}/import/`, { mode: "append" }));
    expectDenied(`${label} copy-from`, await http(context, "POST", `${hx}/copy-from/`, { source: adminPaket.id }));
    expectDenied(`${label} soal delete`, await http(context, "POST", `${hx}/soal/${soalId}/delete/`, {}));
    expectDenied(`${label} soal move`, await http(context, "POST", `${hx}/soal/${soalId}/move/`, { direction: "down" }));
  };
  await new InstrukturPaketSoalListPage(page).openAndWait();
  await test.step("I-1 menyerang endpoint Kelola Soal paket Admin", async () => {
    await attack(page.context(), adminPaket.id, adminSoalId, "I-1 -> paket Admin");
  });
  await test.step("I-2 menyerang endpoint Kelola Soal paket milik I-1", async () => {
    await inRole(browser, ACCOUNT.I2, async (p2, c2) => {
      await new InstrukturPaketSoalListPage(p2).openAndWait();
      await attack(c2, own.id, ownSoalId, "I-2 -> paket I-1");
    });
  });
  await test.step("Jumlah soal kedua paket tidak berubah", async () => {
    expect(await countOf(ACCOUNT.ADMIN, `/moderation/paket-soal/${adminPaket.id}/`)).toBe(adminCountBefore);
    expect(await countOf(ACCOUNT.I1, `/instruktur/paket-soal/${own.id}/`)).toBe(ownCountBefore);
  });
}

export async function runTC42N({ page, ctx }: { page: Page; ctx?: SuiteContext }) {
  const paket = await ensureSoalPaket(browserOf(page), ctx, "soalPaket");
  const detail = new InstrukturPaketSoalDetailPage(page);
  const cases: Array<{ label: string; fill: () => Promise<void>; message: RegExp }> = [
    {
      label: "tanpa kunci",
      fill: () => detail.fillSoalForm({ kategori: "Pedagogik", text: "Tanpa kunci QA", choices: ["a", "b", "c", "d"] }),
      message: /Kunci wajib ditandai\./,
    },
    {
      label: "tanpa kompetensi",
      fill: () => detail.fillSoalForm({ text: "Tanpa kompetensi QA", choices: ["a", "b", "c", "d"], keyIndex: 0 }),
      message: /Kompetensi wajib dipilih\./,
    },
    {
      label: "pilihan C dan D kosong",
      fill: () => detail.fillSoalForm({ kategori: "Pedagogik", text: "Pilihan kosong QA", choices: ["a", "b", "", ""], keyIndex: 0 }),
      message: /Pilihan C masih kosong\. Isi atau hapus pilihan tersebut\./,
    },
  ];
  for (const c of cases) {
    await test.step(`Simpan soal ${c.label}`, async () => {
      await detail.open(paket.id);
      const before = await detail.totalSoal();
      await detail.openAddForm();
      await c.fill();
      await detail.submitSoalForm();
      await expect(page.locator("#pq-kategori"), "modal must stay open").toBeVisible();
      expect(await detail.modalText()).toMatch(c.message);
      await detail.open(paket.id);
      expect(await detail.totalSoal(), "no soal may be added").toBe(before);
    });
  }
}
