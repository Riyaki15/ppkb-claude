import type { Locator, Page } from "@playwright/test";

// URL: /moderation/jenjang/create/
export class JenjangCreateFormPage {
  readonly page: Page;
  readonly codeInput: Locator;
  readonly nameInput: Locator;
  readonly groupSelect: Locator;
  readonly activeCheckbox: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.codeInput = page.getByTestId("jenjang-form-input-code");
    this.nameInput = page.getByTestId("jenjang-form-input-name");
    this.groupSelect = page.getByTestId("jenjang-form-select-group");
    this.activeCheckbox = page.getByTestId("jenjang-form-input-is-active");
    this.submitButton = page.getByTestId("jenjang-form-btn-submit");
  }

  async open(): Promise<void> {
    await this.page.goto("/moderation/jenjang/create/", { waitUntil: "domcontentloaded" });
  }

  async fill(input: { code?: string; name?: string; group?: string; active?: boolean }): Promise<void> {
    if (input.code !== undefined) await this.codeInput.fill(input.code);
    if (input.name !== undefined) await this.nameInput.fill(input.name);
    if (input.group !== undefined) await this.groupSelect.selectOption(input.group);
    if (input.active !== undefined) await this.activeCheckbox.setChecked(input.active);
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
    await this.page.waitForLoadState("load");
  }
}
