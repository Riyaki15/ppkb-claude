import type { Locator, Page } from "@playwright/test";

// URL: /moderation/kompetensi/kategori/{kategoriId}/edit/
export class KategoriKompetensiEditFormPage {
  readonly page: Page;
  readonly name: Locator;
  readonly save: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByTestId("kategori-kompetensi-input-name");
    this.save = page.getByTestId("kategori-kompetensi-btn-save");
  }

  async open(kategoriId: string): Promise<void> {
    await this.page.goto(`/moderation/kompetensi/kategori/${kategoriId}/edit/`, { waitUntil: "domcontentloaded" });
    await this.name.waitFor();
  }

  async submit(value: string): Promise<void> {
    await this.name.fill(value);
    await this.save.click();
    await this.page.waitForURL(/\/kategori\/$/);
  }
}
