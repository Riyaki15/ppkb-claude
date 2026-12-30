import type { Locator, Page } from "@playwright/test";

export class CategoryEditFormPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly iconInput: Locator;
  readonly jenisSelect: Locator;
  readonly sortInput: Locator;
  readonly submitButton: Locator;
  readonly errors: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByTestId("category-form-input-name");
    this.iconInput = page.getByTestId("category-form-input-icon");
    this.jenisSelect = page.getByTestId("category-form-select-jenis");
    this.sortInput = page.getByTestId("category-form-input-sort-order");
    this.submitButton = page.getByTestId("category-form-btn-submit");
    this.errors = page.locator("main p.text-red-600");
  }

  async visit(categoryId: string) {
    await this.page.goto(`/moderation/categories/${categoryId}/edit/`);
  }

  async submit() {
    await this.submitButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }
}
