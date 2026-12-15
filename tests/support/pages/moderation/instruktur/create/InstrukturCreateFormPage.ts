import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /moderation/instruktur/create/ ("Tambah Akun Instruktur")
export const INSTRUKTUR_CREATE_PATH = "/moderation/instruktur/create/";

export type TingkatValue = "" | "pusat" | "wilayah" | "kabupaten";

export interface InstrukturAccountInput {
  email: string;
  fullName: string;
  password: string;
  tingkat?: TingkatValue;
}

export class InstrukturCreateFormPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly form: Locator;
  readonly emailInput: Locator;
  readonly fullNameInput: Locator;
  readonly passwordInput: Locator;
  readonly tingkatSelect: Locator;
  readonly tingkatLabel: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Tambah Akun Instruktur" });
    this.form = page.getByTestId("instruktur-create-form-submit");
    this.emailInput = page.getByTestId("instruktur-create-input-email");
    this.fullNameInput = page.getByTestId("instruktur-create-input-full-name");
    this.passwordInput = page.getByTestId("instruktur-create-input-password");
    this.tingkatSelect = page.getByTestId("instruktur-create-select-tingkat");
    this.tingkatLabel = page.locator("label[for='id_tingkat_instruktur']");
    this.submitButton = page.getByTestId("instruktur-create-btn-submit");
  }

  async visit() {
    await this.page.goto(INSTRUKTUR_CREATE_PATH, { waitUntil: "domcontentloaded" });
    await expect(this.heading).toBeVisible();
  }

  async fill(input: InstrukturAccountInput) {
    await this.emailInput.fill(input.email);
    await this.fullNameInput.fill(input.fullName);
    await this.passwordInput.fill(input.password);
    if (input.tingkat !== undefined) await this.tingkatSelect.selectOption(input.tingkat);
  }

  // Submits and returns the POST response (success is normally a redirect away from the form).
  async submit(): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() === "POST" && r.url().includes(INSTRUKTUR_CREATE_PATH)),
      this.submitButton.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    return response;
  }

  // Click without waiting for a POST (browser-side validation may block the submit).
  async clickSubmit() {
    await this.submitButton.click();
  }

  // Simulates a tampered request by injecting an option that the dropdown does not offer.
  async injectTingkatOption(value: string) {
    await this.tingkatSelect.evaluate((el, v) => {
      const select = el as HTMLSelectElement;
      const option = document.createElement("option");
      option.value = v;
      option.text = v;
      select.appendChild(option);
      select.value = v;
    }, value);
  }

  async optionTexts(): Promise<string[]> {
    return (await this.tingkatSelect.locator("option").allInnerTexts()).map((t) => t.trim());
  }

  async optionValues(): Promise<string[]> {
    return this.tingkatSelect.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  }

  async isInvalid(input: Locator): Promise<boolean> {
    return input.evaluate((el) => !(el as HTMLInputElement).validity.valid);
  }
}
