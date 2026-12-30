import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/kompetensi/ (Data Master Kompetensi list; create/edit/delete run in a shared modal).
const LIST_PATH = "/moderation/kompetensi/";

export class KompetensiListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly rows: Locator;
  readonly search: Locator;
  readonly status: Locator;
  readonly modal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Kompetensi", level: 1 });
    this.rows = page.getByTestId(/^kompetensi-row-\d+$/);
    this.search = page.getByTestId("kompetensi-input-q");
    this.status = page.getByTestId("kompetensi-select-status");
    this.modal = page.locator("#kompetensi-modal-body");
  }

  async open(query = ""): Promise<Response | null> {
    return this.page.goto(query ? `${LIST_PATH}?${query}` : LIST_PATH, { waitUntil: "domcontentloaded" });
  }

  // Row of one kompetensi name; `kelompok` narrows it to one group chip.
  row(name: string, kelompok?: string): Locator {
    const byName = this.rows.filter({ has: this.page.getByText(name, { exact: true }) });
    return kelompok ? byName.filter({ hasText: new RegExp(kelompok, "i") }) : byName;
  }

  async openCreate(): Promise<void> {
    await this.page.getByTestId("kompetensi-btn-create").click();
    await this.page.getByTestId("kompetensi-form-select-kategori").waitFor();
  }

  async openEdit(row: Locator): Promise<void> {
    await row.getByTestId("kompetensi-row-btn-edit").click();
    await this.page.getByTestId("kompetensi-form-select-kategori").waitFor();
  }

  async openDelete(row: Locator): Promise<void> {
    await row.getByTestId("kompetensi-row-btn-delete").click();
    await this.modal.getByRole("heading", { name: /hapus kompetensi/i }).waitFor();
  }
}
