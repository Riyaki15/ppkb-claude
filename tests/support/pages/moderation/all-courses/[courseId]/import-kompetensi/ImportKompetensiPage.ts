import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/all-courses/<courseId>/import-kompetensi/ (the Fasilitator area serves the same markup under
// /fasilitator/courses/<courseId>/, so the course base path is passed in).
export class ImportKompetensiPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly options: Locator;
  readonly totalJp: Locator;
  readonly previewEmpty: Locator;
  readonly emptyState: Locator;
  readonly emptyError: Locator;
  readonly lockedText: Locator;
  readonly submit: Locator;
  readonly resetOrderButton: Locator;
  readonly previewRows: Locator;
  readonly previewMateri: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Import Master Kompetensi", level: 1 });
    this.options = page.getByRole("listitem").filter({
      has: page.getByTestId("courses-import-kompetensi-checkbox-kompetensi"),
    });
    this.totalJp = page.getByTestId("courses-import-kompetensi-text-total-jp");
    this.previewEmpty = page.getByTestId("courses-import-kompetensi-text-preview-empty");
    this.emptyState = page.getByTestId("courses-import-kompetensi-text-empty");
    this.emptyError = page.getByTestId("courses-import-kompetensi-text-empty-error");
    this.lockedText = page.getByTestId("courses-import-kompetensi-text-locked");
    this.submit = page.getByTestId("courses-import-kompetensi-btn-submit");
    this.resetOrderButton = page.getByTestId("courses-import-kompetensi-btn-reset-order");
    this.previewRows = page.locator("[data-sort-kompetensi]");
    this.previewMateri = page.locator("[data-sort-materi]");
  }

  async open(courseBase: string): Promise<Response | null> {
    const path = [courseBase, "import-kompetensi", ""].join("/");
    return this.page.goto(path, { waitUntil: "networkidle" });
  }

  moda(value: "daring" | "luring"): Locator {
    return this.page.getByTestId(`courses-import-kompetensi-radio-moda-${value}`);
  }

  kelompok(value: "paud" | "dasmen" | "diksus"): Locator {
    return this.page.getByTestId(`courses-import-kompetensi-radio-kelompok-${value}`);
  }

  // The group radios are visually hidden behind their chip label.
  async chooseKelompok(value: "paud" | "dasmen" | "diksus"): Promise<void> {
    await this.page.locator("label").filter({ has: this.kelompok(value) }).click();
  }

  option(name: string): Locator {
    return this.options.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  checkbox(name: string): Locator {
    return this.option(name).getByTestId("courses-import-kompetensi-checkbox-kompetensi");
  }

  // Materi names of the preview in display order.
  async previewMateriNames(): Promise<string[]> {
    return this.previewMateri.evaluateAll((items) =>
      items.map((li) => (li.querySelector(":scope > div > span:nth-of-type(3)")?.textContent ?? "").trim()),
    );
  }

  async moveMateriDown(index: number): Promise<void> {
    await this.page.getByTestId("courses-import-kompetensi-btn-materi-down").nth(index).click();
  }
}
