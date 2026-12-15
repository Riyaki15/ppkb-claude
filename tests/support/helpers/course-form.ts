import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// Shared building block for the Admin (/moderation/all-courses/...) and Fasilitator
// (/fasilitator/courses/...) course forms. Both forms are identical apart from the data-testid prefix.
export type FormRole = "admin" | "fasilitator";
export type Tingkat = "pusat" | "wilayah" | "kabupaten";

export const TINGKAT_ALL: Tingkat[] = ["pusat", "wilayah", "kabupaten"];
export const TINGKAT_LABEL: Record<Tingkat, string> = {
  pusat: "Pusat",
  wilayah: "Wilayah",
  kabupaten: "Kabupaten",
};
export const VALIDATION_RE = /Pilih minimal satu instruktur pengajar/i;
export const SERVER_ERROR_RE = /Server Error \(500\)|Traceback|OperationalError|ProgrammingError/i;

export class CourseForm {
  readonly page: Page;
  readonly prefix: string;
  readonly titleInput: Locator;
  readonly modaSelect: Locator;
  readonly kelompokSelect: Locator;
  readonly cakupanFieldset: Locator;
  readonly fieldset: Locator;
  readonly legend: Locator;
  readonly submitButton: Locator;
  readonly validation: Locator;

  constructor(page: Page, role: FormRole) {
    this.page = page;
    this.prefix = `${role}-course-form`;
    this.titleInput = page.getByTestId(`${this.prefix}-input-title`);
    this.modaSelect = page.getByTestId(`${this.prefix}-select-moda`);
    this.kelompokSelect = page.getByTestId(`${this.prefix}-select-kelompok-jenjang`);
    this.cakupanFieldset = page.getByTestId(`${this.prefix}-fieldset-cakupan-wilayah`);
    this.fieldset = page.getByTestId(`${this.prefix}-fieldset-instruktur-pengajar`);
    this.legend = this.fieldset.locator("legend");
    this.submitButton = page.getByTestId(`${this.prefix}-btn-submit`);
    this.validation = page.getByText(VALIDATION_RE);
  }

  box(value: Tingkat): Locator {
    return page_box(this.page, this.prefix, value);
  }

  radioCakupan(value: "nasional" | "provinsi" | "kabupaten_kota"): Locator {
    return this.page.getByTestId(`${this.prefix}-radio-cakupan-${value}`);
  }

  async waitUntilLoaded() {
    await expect(this.fieldset).toBeVisible();
    await expect(this.titleInput).toBeVisible();
  }

  // Required fields other than Instruktur Pengajar: Judul, Moda = Daring, Kelompok Jenjang = SEMUA.
  async fillRequired(title: string) {
    await this.titleInput.fill(title);
    await this.modaSelect.selectOption("daring");
    await this.kelompokSelect.selectOption("SEMUA");
  }

  // Makes the checkboxes match exactly the given values (checks wanted ones, unchecks the rest).
  async setTingkat(values: Tingkat[]) {
    for (const t of TINGKAT_ALL) {
      await this.box(t).setChecked(values.includes(t));
    }
  }

  async checkedValues(): Promise<Tingkat[]> {
    const out: Tingkat[] = [];
    for (const t of TINGKAT_ALL) {
      if (await this.box(t).isChecked()) out.push(t);
    }
    return out;
  }

  // True when the Instruktur Pengajar fieldset directly follows the block that contains Cakupan Wilayah.
  async isDirectlyBelowCakupan(): Promise<boolean> {
    const fs = await this.fieldset.elementHandle();
    const cak = await this.cakupanFieldset.elementHandle();
    if (!fs || !cak) return false;
    return this.page.evaluate(
      ([f, c]) => !!f.previousElementSibling && f.previousElementSibling.contains(c),
      [fs, cak] as const,
    );
  }

  // Clicks Simpan and returns the POST response (302 on success, 200 when the form is re-rendered with errors).
  async submit(): Promise<Response> {
    const [resp] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() === "POST"),
      this.submitButton.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    return resp;
  }

  // Same as submit() but returns null when the browser blocks the request (client-side validation).
  async trySubmit(): Promise<Response | null> {
    const waiter = this.page
      .waitForResponse((r) => r.request().method() === "POST", { timeout: 8_000 })
      .catch(() => null);
    await this.submitButton.click();
    const resp = await waiter;
    await this.page.waitForLoadState("domcontentloaded");
    return resp;
  }
}

function page_box(page: Page, prefix: string, value: Tingkat): Locator {
  return page.getByTestId(`${prefix}-checkbox-instruktur-pengajar-${value}`);
}
