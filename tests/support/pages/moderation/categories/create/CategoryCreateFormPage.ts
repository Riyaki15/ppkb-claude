import type { Locator, Page } from "@playwright/test";

export class CategoryCreateFormPage {
  readonly page: Page;
  readonly nameInput: Locator;
  readonly iconInput: Locator;
  readonly parentSelect: Locator;
  readonly jenisSelect: Locator;
  readonly sortInput: Locator;
  readonly submitButton: Locator;
  readonly addParentToggle: Locator;
  readonly newParentName: Locator;
  readonly newParentSave: Locator;
  readonly errors: Locator;

  constructor(page: Page) {
    this.page = page;
    this.nameInput = page.getByTestId("category-form-input-name");
    this.iconInput = page.getByTestId("category-form-input-icon");
    this.parentSelect = page.getByTestId("category-form-select-parent");
    this.jenisSelect = page.getByTestId("category-form-select-jenis");
    this.sortInput = page.getByTestId("category-form-input-sort-order");
    this.submitButton = page.getByTestId("category-form-btn-submit");
    this.addParentToggle = page.getByTestId("category-form-btn-tambah-kategori-utama");
    this.newParentName = page.getByTestId("category-form-input-new-parent-name");
    this.newParentSave = page.getByTestId("category-form-btn-category-quick-create");
    this.errors = page.locator("main p.text-red-600");
  }

  async visit() {
    await this.page.goto("/moderation/categories/create/");
  }

  async submit() {
    await this.submitButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }
}
