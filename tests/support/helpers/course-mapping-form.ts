import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// Admin course form, mapping-related fields only (Instruktur Pengajar + Jenjang + Kelompok Jenjang).
// Staging renamed the Instruktur Pengajar checkboxes to Nasional / Provinsi / Kabupaten
// (data-testid ...-instruktur-pengajar-nasional|provinsi|kabupaten); the older `course-form.ts`
// still targets the Pusat/Wilayah ids and is left untouched on purpose.
export type Pengajar = "nasional" | "provinsi" | "kabupaten";
export const PENGAJAR_ALL: Pengajar[] = ["nasional", "provinsi", "kabupaten"];
export type KelompokJenjang = "PAUD" | "DASMEN" | "DIKSUS" | "SEMUA";
// Jenjang checkbox ids as rendered for kelompok DASMEN: 1 = SD, 2 = SMP, 3 = SMA, 4 = SMK.
export type JenjangId = 1 | 2 | 3 | 4;

export class CourseMappingForm {
  readonly page: Page;
  readonly prefix = "admin-course-form";
  readonly titleInput: Locator;
  readonly modaSelect: Locator;
  readonly kelompokSelect: Locator;
  readonly pengajarFieldset: Locator;
  readonly submitButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.getByTestId(`${this.prefix}-input-title`);
    this.modaSelect = page.getByTestId(`${this.prefix}-select-moda`);
    this.kelompokSelect = page.getByTestId(`${this.prefix}-select-kelompok-jenjang`);
    this.pengajarFieldset = page.getByTestId(`${this.prefix}-fieldset-instruktur-pengajar`);
    this.submitButton = page.getByTestId(`${this.prefix}-btn-submit`);
  }

  pengajarBox(value: Pengajar): Locator {
    return this.page.getByTestId(`${this.prefix}-checkbox-instruktur-pengajar-${value}`);
  }

  jenjangBox(id: JenjangId): Locator {
    return this.page.getByTestId(`${this.prefix}-checkbox-jenjang-${id}`);
  }

  async waitUntilLoaded() {
    await expect(this.titleInput).toBeVisible();
    await expect(this.pengajarFieldset).toBeVisible();
  }

  async fillRequired(title: string, kelompok: KelompokJenjang) {
    await this.titleInput.fill(title);
    await this.modaSelect.selectOption("daring");
    await this.kelompokSelect.selectOption(kelompok);
  }

  // Makes the checkboxes match exactly the given values (checks wanted ones, unchecks the rest).
  async setPengajar(values: Pengajar[]) {
    for (const v of PENGAJAR_ALL) await this.pengajarBox(v).setChecked(values.includes(v));
  }

  async checkedPengajar(): Promise<Pengajar[]> {
    const out: Pengajar[] = [];
    for (const v of PENGAJAR_ALL) if (await this.pengajarBox(v).isChecked()) out.push(v);
    return out;
  }

  async setJenjang(ids: JenjangId[]) {
    for (const id of [1, 2, 3, 4] as JenjangId[]) {
      const box = this.jenjangBox(id);
      if ((await box.count()) > 0) await box.setChecked(ids.includes(id));
    }
  }

  // Clicks Simpan and returns the POST response (302 on success, 200 when re-rendered with errors).
  async submit(): Promise<Response> {
    const [resp] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() === "POST"),
      this.submitButton.click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    return resp;
  }
}
