import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/kelulusan/ (Admin → Sertifikat → Kelulusan). The ticket proposes /admin/kelulusan (404 on staging, KEP-025).
// Filters are a GET form (q, jenjang, kursus, status, per_page, page). Self-contained on purpose (POM rule: no cross-page imports).
const PATH = "/moderation/kelulusan/";

export interface KelulusanRow {
  id: string;
  no: string;
  nama: string;
  noAkun: string;
  jenjang: string;
  program: string;
  kursusLine: string;
  mode: string;
  syncText: string;
}

export interface KelulusanSummary {
  from: number;
  to: number;
  total: number;
  raw: string;
}

export class KelulusanPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly rows: Locator;
  readonly summary: Locator;
  readonly empty: Locator;
  readonly search: Locator;
  readonly jenjang: Locator;
  readonly kursus: Locator;
  readonly status: Locator;
  readonly perPage: Locator;
  readonly submit: Locator;
  readonly reset: Locator;
  readonly btnSync: Locator;
  readonly btnImport: Locator;
  readonly syncStatus: Locator;
  readonly sidebarLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Kelulusan", level: 1 });
    this.rows = page.locator('tr[data-testid^="kelulusan-row-"]');
    this.summary = page.getByTestId("kelulusan-summary");
    this.empty = page.getByTestId("kelulusan-empty");
    this.search = page.getByTestId("kelulusan-filter-q");
    this.jenjang = page.getByTestId("kelulusan-filter-jenjang");
    this.kursus = page.getByTestId("kelulusan-filter-kursus");
    this.status = page.getByTestId("kelulusan-filter-status");
    this.perPage = page.getByTestId("kelulusan-filter-per-page");
    this.submit = page.getByTestId("kelulusan-filter-submit");
    this.reset = page.getByTestId("kelulusan-filter-reset");
    this.btnSync = page.getByTestId("kelulusan-btn-sync");
    this.btnImport = page.getByTestId("kelulusan-btn-import");
    this.syncStatus = page.getByTestId("kelulusan-sync-status");
    this.sidebarLink = page.getByTestId("sidebar-admin-link-kelulusan");
  }

  async open(query: string = ""): Promise<Response | null> {
    return this.page.goto(query ? `${PATH}?${query}` : PATH, { waitUntil: "domcontentloaded" });
  }

  async openAndWait(query: string = ""): Promise<void> {
    await this.open(query);
    await this.heading.waitFor();
  }

  /** Fill the filter form and submit (any argument left undefined keeps the current value). */
  async filter(opts: { q?: string; jenjang?: string; kursus?: string; status?: string; perPage?: string }): Promise<void> {
    if (opts.q !== undefined) await this.search.fill(opts.q);
    if (opts.jenjang !== undefined) await this.jenjang.selectOption(opts.jenjang);
    if (opts.kursus !== undefined) await this.kursus.selectOption(opts.kursus);
    if (opts.status !== undefined) await this.status.selectOption(opts.status);
    if (opts.perPage !== undefined) await this.perPage.selectOption(opts.perPage);
    await Promise.all([this.page.waitForURL(/kelulusan\//), this.submit.click()]);
    await this.heading.waitFor();
  }

  async readRows(): Promise<KelulusanRow[]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => {
        const txt = (el: Element | null | undefined) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
        const tds = Array.from(tr.querySelectorAll("td"));
        const progP = Array.from(tds[4]?.querySelectorAll("p") ?? []);
        return {
          id: (tr.getAttribute("data-testid") ?? "").replace("kelulusan-row-", ""),
          no: txt(tds[0]),
          nama: txt(tds[1]),
          noAkun: txt(tds[2]),
          jenjang: txt(tds[3]),
          program: txt(progP[0]),
          kursusLine: txt(progP[1]),
          mode: txt(tds[5]),
          syncText: txt(tds[6]),
        };
      }),
    );
  }

  /** Parse "Menampilkan x–y dari z peserta"; null when the summary line is absent (e.g. empty state). */
  async readSummary(): Promise<KelulusanSummary | null> {
    if (!(await this.summary.count())) return null;
    const raw = ((await this.summary.textContent()) ?? "").replace(/\s+/g, " ").trim();
    const m = raw.match(/Menampilkan\s+(\d+)\s*[–-]\s*(\d+)\s+dari\s+(\d+)\s+peserta/);
    return m ? { from: +m[1], to: +m[2], total: +m[3], raw } : { from: 0, to: 0, total: 0, raw };
  }

  async columnHeaders(): Promise<string[]> {
    return this.page.locator("table thead th").evaluateAll((ths) => ths.map((t) => (t.textContent ?? "").replace(/\s+/g, " ").trim()));
  }

  async selectOptions(select: Locator): Promise<{ value: string; text: string }[]> {
    return select.locator("option").evaluateAll((os) => os.map((o) => ({ value: (o as HTMLOptionElement).value, text: (o.textContent ?? "").trim() })));
  }

  /** Number in the sync button badge (0 when the button has no badge). */
  async syncBadgeCount(): Promise<number> {
    const t = ((await this.btnSync.textContent()) ?? "").replace(/Sinkronisasi ke SIAGA/, "").replace(/\s+/g, " ").trim();
    const m = t.match(/\d+/);
    return m ? +m[0] : 0;
  }

  /** Unsynced count shown in the status bar ("N data belum sinkron"); 0 when "Semua data sudah tersinkron". */
  async statusBarUnsynced(): Promise<number> {
    const t = ((await this.syncStatus.textContent()) ?? "").replace(/\s+/g, " ");
    const m = t.match(/(\d+)\s+data\s+belum/i);
    return m ? +m[1] : 0;
  }

  paginationLink(label: string | number): Locator {
    return this.page.getByRole("navigation").getByRole("link", { name: String(label), exact: true });
  }
}
