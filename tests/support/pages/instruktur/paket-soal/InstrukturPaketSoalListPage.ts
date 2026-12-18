import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/paket-soal/ (list + create/edit/delete modals served by htmx on the same page).
// Self-contained on purpose (POM rule: no cross-page imports).
const LIST_PATH = "/instruktur/paket-soal/";
const CREATE_PATH = "/instruktur/paket-soal/create/";

export interface PaketRow {
  name: string;
  code: string;
  id: string;
  kind: string;
  jenjang: string;
  creator: string;
  status: string;
  actions: string[]; // data-testid suffixes found in the row, e.g. "link-soal", "btn-edit", "btn-delete"
  publikasiSwitch: boolean;
  actionLabels: string[];
}

export interface PaketFormInput {
  name: string;
  code: string;
  kind?: "AKG" | "Pre-test" | "Post-test" | "Kuis materi";
  // Categories to tick with their target number (index 0 = first category = Pedagogik, 1 = Profesional).
  targets?: Array<{ index: number; target: string }>;
}

export class InstrukturPaketSoalListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly createButton: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly noJenjangAlert: Locator;
  readonly modal: Locator;
  readonly modalBody: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Paket Soal", level: 1 });
    this.createButton = page.getByTestId("paket-btn-create");
    this.searchInput = page.getByTestId("paket-input-q");
    this.searchButton = page.getByTestId("paket-btn-submit");
    this.noJenjangAlert = page.getByTestId("paket-alert-no-jenjang");
    this.modal = page.getByTestId("paket-modal");
    this.modalBody = page.locator("#paket-modal-body");
    this.rows = page.getByTestId("paket-row");
  }

  // `query` is appended as-is (e.g. "q=abc&page=2") so crafted values reach the server unmodified.
  async open(query: string = ""): Promise<Response | null> {
    const url = query ? `${LIST_PATH}?${query}` : LIST_PATH;
    return this.page.goto(url, { waitUntil: "domcontentloaded" });
  }

  async openAndWait(query: string = ""): Promise<void> {
    await this.open(query);
    await this.heading.waitFor();
  }

  // "Instruktur · Jenjang SD" label above the heading (empty jenjang -> just "Instruktur").
  async jenjangLabel(): Promise<string> {
    return ((await this.page.locator("main p").first().innerText()) || "").replace(/\s+/g, " ").trim();
  }

  async cardValue(card: "paket" | "siap" | "draf" | "dipakai"): Promise<number> {
    const text = await this.page.getByTestId(`paket-card-${card}-value`).innerText();
    return Number(text.trim());
  }

  async tabLabels(): Promise<string[]> {
    return (await this.page.getByTestId("paket-tabs").locator("a").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  }

  async columnHeaders(): Promise<string[]> {
    return (await this.page.locator("table thead th").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  }

  async filterNames(): Promise<string[]> {
    const names = await this.page.locator("#paket-form-filter select, form[id='paket-form-filter'] select, [data-testid='paket-form-filter'] select").evaluateAll(
      (els) => els.map((el) => (el as HTMLSelectElement).name),
    );
    return names;
  }

  async totalPages(): Promise<number> {
    const text = (await this.page.locator("main").innerText()).replace(/\s+/g, " ");
    const m = text.match(/Halaman\s+\d+\s+dari\s+(\d+)/i);
    return m ? Number(m[1]) : 1;
  }

  async totalCount(): Promise<number | null> {
    const text = (await this.page.locator("main").innerText()).replace(/\s+/g, " ");
    const m = text.match(/dari\s+(\d+)\s+paket/i);
    return m ? Number(m[1]) : null;
  }

  async noResultVisible(): Promise<boolean> {
    return this.page.getByText("Tidak ada paket yang cocok").isVisible();
  }

  async readRows(): Promise<PaketRow[]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => {
        const txt = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
        const link = tr.querySelector('[data-testid="paket-row-link-kelola"]');
        const href = link?.getAttribute("href") ?? "";
        const firstTdPs = Array.from(tr.querySelectorAll("td:first-child p"));
        const lastTd = tr.querySelector("td:last-child");
        const actionEls = Array.from(lastTd?.querySelectorAll('[data-testid^="paket-row-"]') ?? []);
        return {
          name: txt(link),
          code: txt(firstTdPs[1] ?? null),
          id: (href.match(/paket-soal\/(\d+)/) ?? [])[1] ?? "",
          kind: txt(tr.querySelectorAll("td")[1]),
          jenjang: txt(tr.querySelector('[data-testid="paket-row-text-jenjang"]')),
          creator: txt(tr.querySelector('[data-testid="paket-row-text-creator"]')),
          status: txt(tr.querySelector('[data-testid="paket-row-badge-status"]')),
          actions: actionEls.map((e) => (e.getAttribute("data-testid") ?? "").replace("paket-row-", "")),
          publikasiSwitch: !!tr.querySelector('[data-testid="paket-row-switch-publikasi"]'),
          actionLabels: actionEls.map((e) => txt(e).replace(/\s*\(tab baru\)/, "")),
        };
      }),
    );
  }

  // Walks every result page of the given query (?page=N) and returns all rows.
  async readAllRows(query: string = ""): Promise<PaketRow[]> {
    await this.openAndWait(query);
    const pages = await this.totalPages();
    const all = await this.readRows();
    for (let n = 2; n <= pages; n += 1) {
      await this.openAndWait([query, `page=${n}`].filter(Boolean).join("&"));
      all.push(...(await this.readRows()));
    }
    return all;
  }

  async search(q: string): Promise<void> {
    await this.openAndWait(`q=${encodeURIComponent(q)}`);
  }

  rowByName(name: string): Locator {
    return this.rows.filter({ has: this.page.getByTestId("paket-row-link-kelola").filter({ hasText: name }) });
  }

  // ---- create / edit form (modal) ----
  async openCreateModal(): Promise<void> {
    await this.createButton.click();
    await this.page.locator("#paket-name").waitFor();
  }

  async modalText(): Promise<string> {
    return (await this.modalBody.innerText()).replace(/\s+/g, " ").trim();
  }

  async fillForm(input: PaketFormInput): Promise<void> {
    await this.page.locator("#paket-name").fill(input.name);
    await this.page.locator("#paket-code").fill(input.code);
    if (input.kind) {
      await this.page.locator("#paket-kind").selectOption({ label: input.kind });
    }
    for (const t of input.targets ?? []) {
      await this.page.locator('input[name="kategori"]').nth(t.index).check();
      await this.page.locator(`input[name="target_${t.index + 1}"]`).fill(t.target);
    }
  }

  // The form opens with every kompetensi category pre-ticked (default targets); this clears them all.
  async uncheckAllKategori(): Promise<void> {
    const boxes = this.page.locator('input[name="kategori"]');
    for (let i = 0; i < (await boxes.count()); i += 1) {
      await boxes.nth(i).uncheck();
    }
  }

  async submitForm(): Promise<void> {
    await this.modalBody.getByRole("button", { name: "Simpan" }).click();
  }

  // Creates a package through the UI and returns its id (the app redirects to the new package's detail page).
  async createPaket(input: PaketFormInput): Promise<string> {
    await this.openAndWait();
    await this.openCreateModal();
    await this.fillForm(input);
    await this.submitForm();
    await this.page.waitForURL(/\/instruktur\/paket-soal\/\d+\/$/);
    return (this.page.url().match(/paket-soal\/(\d+)\//) ?? [])[1] ?? "";
  }

  async openEditModal(name: string): Promise<void> {
    await this.rowByName(name).getByTestId("paket-row-btn-edit").click();
    await this.page.locator("#paket-name").waitFor();
  }

  // Confirms the "Hapus paket?" modal opened from a row. Returns true when the row disappeared.
  async deleteByName(name: string): Promise<boolean> {
    const row = this.rowByName(name).first();
    if (!(await row.count())) return false;
    const del = row.getByTestId("paket-row-btn-delete");
    if (!(await del.count())) return false;
    await del.click();
    await this.modalBody.getByRole("button", { name: "Hapus" }).click();
    await this.page.waitForLoadState("domcontentloaded");
    return true;
  }

  async duplicateByName(name: string): Promise<void> {
    await this.rowByName(name).first().getByTestId("paket-row-btn-duplicate").click();
  }

  get createUrlPath(): string {
    return CREATE_PATH;
  }
}
