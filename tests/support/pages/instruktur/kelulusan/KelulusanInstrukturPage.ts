import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/kelulusan/ (Instruktur → Kelulusan, role Instruktur Nasional only; ticket 0016BS, KEP-030).
// Same list as the Admin menu but read-only: no import/sync buttons, no sync status bar, no sync badge, no Status filter.
// Filters are a GET form (q, jenjang, kursus, per_page, page). Self-contained on purpose (POM rule: no cross-page imports).
const PATH = "/instruktur/kelulusan/";

export interface InstrukturKelulusanRow {
  id: string;
  no: string;
  nama: string;
  noAkun: string;
  jenjang: string;
  program: string;
  kursusLine: string;
  mode: string;
  cellCount: number;
}

export interface InstrukturKelulusanSummary {
  from: number;
  to: number;
  total: number;
  raw: string;
}

export class KelulusanInstrukturPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly rows: Locator;
  readonly summary: Locator;
  readonly empty: Locator;
  readonly filterForm: Locator;
  readonly search: Locator;
  readonly jenjang: Locator;
  readonly kursus: Locator;
  readonly perPage: Locator;
  readonly submit: Locator;
  readonly reset: Locator;
  readonly sidebarLink: Locator;
  // Controls that must NOT exist for Instruktur Nasional (AC 4 and 5).
  readonly btnImport: Locator;
  readonly btnSync: Locator;
  readonly syncStatus: Locator;
  readonly statusFilter: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Kelulusan", level: 1 });
    this.rows = page.locator('tr[data-testid^="kelulusan-row-"]');
    this.summary = page.getByTestId("kelulusan-summary");
    this.empty = page.getByTestId("kelulusan-empty");
    this.filterForm = page.getByTestId("kelulusan-filter-form");
    this.search = page.getByTestId("kelulusan-filter-q");
    this.jenjang = page.getByTestId("kelulusan-filter-jenjang");
    this.kursus = page.getByTestId("kelulusan-filter-kursus");
    this.perPage = page.getByTestId("kelulusan-filter-per-page");
    this.submit = page.getByTestId("kelulusan-filter-submit");
    this.reset = page.getByTestId("kelulusan-filter-reset");
    this.sidebarLink = page.getByTestId("sidebar-instruktur-link-kelulusan");
    this.btnImport = page.getByTestId("kelulusan-btn-import");
    this.btnSync = page.getByTestId("kelulusan-btn-sync");
    this.syncStatus = page.getByTestId("kelulusan-sync-status");
    this.statusFilter = page.getByTestId("kelulusan-filter-status");
  }

  async open(query: string = ""): Promise<Response | null> {
    return this.page.goto(query ? `${PATH}?${query}` : PATH, { waitUntil: "domcontentloaded" });
  }

  async openAndWait(query: string = ""): Promise<void> {
    await this.open(query);
    await this.heading.waitFor();
  }

  /** Trigger an action that submits the GET form and wait for the reloaded page. */
  async submitVia(action: () => Promise<unknown>): Promise<void> {
    await Promise.all([this.page.waitForEvent("load"), action()]);
    await this.heading.waitFor();
  }

  /** Pick a dropdown value; the form submits itself (ticket 0016FA). The value must differ from the current one. */
  async choose(select: Locator, value: string): Promise<void> {
    await this.page.waitForLoadState("load"); // the change handler is bound by a deferred script
    await this.submitVia(() => select.selectOption(value));
  }

  /** Apply filters one by one: keyword with Enter, then each dropdown (undefined or unchanged values are skipped). */
  async filter(opts: { q?: string; jenjang?: string; kursus?: string; perPage?: string }): Promise<void> {
    await this.page.waitForLoadState("load");
    if (opts.q !== undefined) {
      await this.search.fill(opts.q);
      await this.submitVia(() => this.search.press("Enter"));
    }
    if (opts.jenjang !== undefined && (await this.jenjang.inputValue()) !== opts.jenjang) await this.choose(this.jenjang, opts.jenjang);
    if (opts.kursus !== undefined && (await this.kursus.inputValue()) !== opts.kursus) await this.choose(this.kursus, opts.kursus);
    if (opts.perPage !== undefined && (await this.perPage.inputValue()) !== opts.perPage) await this.choose(this.perPage, opts.perPage);
  }

  async readRows(): Promise<InstrukturKelulusanRow[]> {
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
          cellCount: tds.length,
        };
      }),
    );
  }

  /** Parse "Menampilkan x–y dari z peserta"; null when the summary line is absent (e.g. empty state). */
  async readSummary(): Promise<InstrukturKelulusanSummary | null> {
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

  paginationLink(label: string | number): Locator {
    return this.page.getByRole("navigation").getByRole("link", { name: String(label), exact: true });
  }
}
