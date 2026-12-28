import type { Locator, Page } from "@playwright/test";

// URL: /moderation/jenjang/{jenjangId}/edit/
export class JenjangEditFormPage {
  readonly page: Page;
  readonly codeInput: Locator;
  readonly nameInput: Locator;
  readonly groupSelect: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.codeInput = page.getByTestId("jenjang-form-input-code");
    this.nameInput = page.getByTestId("jenjang-form-input-name");
    this.groupSelect = page.getByTestId("jenjang-form-select-group");
    this.submitButton = page.getByTestId("jenjang-form-btn-submit");
  }

  async open(jenjangId: string): Promise<void> {
    await this.page.goto(`/moderation/jenjang/${jenjangId}/edit/`, { waitUntil: "domcontentloaded" });
  }

  async submit(): Promise<void> {
    await this.submitButton.click();
    await this.page.waitForLoadState("load");
  }
}
