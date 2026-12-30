import type { Locator, Page } from "@playwright/test";

// URL: /moderation/kompetensi/kategori/create/
export class KategoriKompetensiCreateFormPage {
  readonly page: Page;
  readonly name: Locator;
  readonly save: Locator;

  constructor(page: Page) {
    this.page = page;
    this.name = page.getByTestId("kategori-kompetensi-input-name");
    this.save = page.getByTestId("kategori-kompetensi-btn-save");
  }

  async open(): Promise<void> {
    await this.page.goto("/moderation/kompetensi/kategori/create/", { waitUntil: "domcontentloaded" });
    await this.name.waitFor();
  }

  // Full-page POST: resolves once the next document is loaded (list on success, same form on rejection).
  async submit(value: string): Promise<void> {
    await this.name.fill(value);
    const response = this.page
      .waitForResponse((r) => r.request().method() === "POST", { timeout: 8_000 })
      .catch(() => null);
    await this.save.click();
    if (await response) await this.page.waitForLoadState("domcontentloaded");
  }
}
