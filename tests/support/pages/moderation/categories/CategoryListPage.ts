import type { Locator, Page } from "@playwright/test";

export class CategoryListPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly headers: Locator;
  readonly createLink: Locator;
  readonly searchInput: Locator;
  readonly levelSelect: Locator;
  readonly filterButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.rows = page.locator('tbody tr[id^="category-row-"]');
    this.headers = page.locator("main thead th");
    this.createLink = page.getByRole("link", { name: "Tambah Kategori" });
    this.searchInput = page.getByTestId("categories-input-q");
    this.levelSelect = page.getByTestId("categories-select-parent");
    this.filterButton = page.getByTestId("categories-btn-submit");
  }

  async visit() {
    await this.page.goto("/moderation/categories/");
  }

  async search(q: string, level: "" | "root" | "sub" = "") {
    await this.searchInput.fill(q);
    await this.levelSelect.selectOption(level);
    await this.filterButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  // Matched on the first cell only: the Parent column repeats category names.
  row(name: string): Locator {
    return this.rows.filter({ has: this.page.locator("td:first-child").getByText(name, { exact: true }) });
  }

  cell(name: string, column: "parent" | "jenis" | "kursus" | "urutan"): Locator {
    const index = { parent: 1, jenis: 2, kursus: 3, urutan: 4 }[column];
    return this.row(name).locator("td").nth(index);
  }

  async names(): Promise<string[]> {
    return (await this.rows.locator("td:first-child p:first-child").allInnerTexts()).map((t) => t.trim());
  }

  async idOf(name: string): Promise<string> {
    return (await this.row(name).getAttribute("id"))!.replace("category-row-", "");
  }

  deleteButton(name: string): Locator {
    return this.row(name).getByRole("button", { name: "Hapus" });
  }
}
