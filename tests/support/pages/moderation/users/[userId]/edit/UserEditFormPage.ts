import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /moderation/users/<userId>/edit/ (admin edit profile)
const EDIT_URL_RE = /\/moderation\/users\/[^/]+\/edit\/$/;

export class UserEditFormPage {
  readonly page: Page;
  readonly fullNameInput: Locator;
  readonly phoneInput: Locator;
  readonly tingkatSelect: Locator;
  readonly tingkatLabel: Locator;
  readonly jenjangSelect: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.fullNameInput = page.getByTestId("user-profile-edit-input-full_name");
    this.phoneInput = page.getByTestId("user-profile-edit-input-phone");
    this.tingkatSelect = page.getByTestId("user-profile-edit-input-tingkat_instruktur");
    this.tingkatLabel = page.locator("label[for='id_tingkat_instruktur']");
    this.jenjangSelect = page.getByTestId("user-profile-edit-input-jenjang_mengajar");
    this.submitButton = page.getByTestId("user-profile-edit-btn-submit");
  }

  // Jenjang Mengajar of an instruktur (option labels: SD, SMP, SMA, SMK, DIKSUS, SLB, TK-PAUD).
  async currentJenjangLabel(): Promise<string> {
    return (await this.jenjangSelect.locator("option:checked").innerText()).trim();
  }

  async selectJenjang(label: string) {
    await this.jenjangSelect.selectOption({ label });
  }

  async visit(editUrl: string) {
    await this.page.goto(editUrl, { waitUntil: "domcontentloaded" });
    await this.waitUntilLoaded();
  }

  async waitUntilLoaded() {
    await expect(this.page).toHaveURL(EDIT_URL_RE);
    await expect(this.fullNameInput).toBeVisible();
  }

  // Clicks "Simpan Perubahan" and returns the POST response.
  async save(): Promise<Response> {
    const [response] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() === "POST" && EDIT_URL_RE.test(new URL(r.url()).pathname)),
      this.submitButton.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    return response;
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

  async optionValues(): Promise<string[]> {
    return this.tingkatSelect.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  }

  async optionTexts(): Promise<string[]> {
    return (await this.tingkatSelect.locator("option").allInnerTexts()).map((t) => t.trim());
  }
}
