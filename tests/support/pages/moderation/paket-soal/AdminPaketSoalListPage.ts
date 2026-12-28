import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/paket-soal/ (Admin master list; same markup as the Instruktur list plus Jenjang filter, Edit, Hapus, and a
// publikasi switch). Self-contained on purpose (POM rule: no cross-page imports).
const LIST_PATH = "/moderation/paket-soal/";

export interface AdminPaketRow {
  name: string;
  code: string;
  id: string;
  kind: string;
  jenjang: string;
  creator: string;
  status: string;
  soalCount: string;
  publikasi: string;
  actions: string[];
}

export class AdminPaketSoalListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Paket Soal", level: 1 });
    this.rows = page.getByTestId("paket-row");
  }

  async open(query: string = ""): Promise<Response | null> {
    return this.page.goto(query ? `${LIST_PATH}?${query}` : LIST_PATH, { waitUntil: "domcontentloaded" });
  }

  async openAndWait(query: string = ""): Promise<void> {
    await this.open(query);
    await this.heading.waitFor();
  }

  async search(q: string): Promise<void> {
    await this.openAndWait(`q=${encodeURIComponent(q)}`);
  }

  // Creates a "Kuis materi" DASMEN package with a Pedagogik target and returns its id (redirects to the detail page).
  async createPaket(input: { name: string; code: string; jenjang?: string }): Promise<string> {
    await this.openAndWait();
    await this.page.getByTestId("paket-btn-create").click();
    await this.page.getByTestId("paket-form-input-name").fill(input.name);
    await this.page.getByTestId("paket-form-input-code").fill(input.code);
    await this.page.getByTestId("paket-form-select-kind").selectOption({ label: "Kuis materi" });
    await this.page.getByTestId("paket-form-jenjang-dasmen").check();
    if (input.jenjang) await this.page.getByTestId("paket-form-select-jenjang").selectOption(input.jenjang);
    await this.page.getByTestId("paket-form-kategori-2-check").uncheck();
    await this.page.getByTestId("paket-form-kategori-1-check").check();
    await this.page.getByTestId("paket-form-target-1").fill("1");
    await this.page.getByTestId("paket-form-btn-submit").click();
    await this.page.waitForURL(/\/moderation\/paket-soal\/\d+\/$/);
    return (this.page.url().match(/paket-soal\/(\d+)\//) ?? [])[1] ?? "";
  }

  // Deletes the package with this exact code through the row's "Hapus" button. Returns true when it is gone.
  async deleteByCode(code: string): Promise<boolean> {
    await this.search(code);
    const row = this.rows.filter({ hasText: code });
    if (!(await row.count())) return true;
    await row.first().getByTestId("paket-row-btn-delete").click();
    await this.page.locator("#paket-modal-body").getByRole("button", { name: "Hapus" }).click();
    await this.page.waitForLoadState("networkidle");
    await this.search(code);
    return (await this.rows.filter({ hasText: code }).count()) === 0;
  }

  async readRows(): Promise<AdminPaketRow[]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => {
        const txt = (el: Element | null) => (el?.textContent ?? "").replace(/\s+/g, " ").trim();
        const link = tr.querySelector('[data-testid="paket-row-link-kelola"]');
        const href = link?.getAttribute("href") ?? "";
        const firstTdPs = Array.from(tr.querySelectorAll("td:first-child p"));
        const lastTd = tr.querySelector("td:last-child");
        const tds = tr.querySelectorAll("td");
        return {
          name: txt(link),
          code: txt(firstTdPs[1] ?? null),
          id: (href.match(/paket-soal\/(\d+)/) ?? [])[1] ?? "",
          kind: txt(tds[1]),
          jenjang: txt(tr.querySelector('[data-testid="paket-row-text-jenjang"]')),
          creator: txt(tr.querySelector('[data-testid="paket-row-text-creator"]')),
          status: txt(tr.querySelector('[data-testid="paket-row-badge-status"]')),
          soalCount: txt(tr.querySelector('[data-testid="paket-row-text-soal-count"]')),
          publikasi: txt(tds[6]),
          actions: Array.from(lastTd?.querySelectorAll('[data-testid^="paket-row-"]') ?? []).map((e) =>
            (e.getAttribute("data-testid") ?? "").replace("paket-row-", ""),
          ),
        };
      }),
    );
  }

  // Walks the result pages (?page=N) of a query and returns all rows.
  async readAllRows(query: string = ""): Promise<AdminPaketRow[]> {
    await this.openAndWait(query);
    const text = (await this.page.locator("main").innerText()).replace(/\s+/g, " ");
    const pages = Number((text.match(/Halaman\s+\d+\s+dari\s+(\d+)/i) ?? [])[1] ?? 1);
    const all = await this.readRows();
    for (let n = 2; n <= pages; n += 1) {
      await this.openAndWait([query, `page=${n}`].filter(Boolean).join("&"));
      all.push(...(await this.readRows()));
    }
    return all;
  }

  // Finds a row by exact package code via the search box (the code is unique per package).
  async findByCode(code: string): Promise<AdminPaketRow | undefined> {
    await this.search(code);
    return (await this.readRows()).find((r) => r.code === code);
  }
}
