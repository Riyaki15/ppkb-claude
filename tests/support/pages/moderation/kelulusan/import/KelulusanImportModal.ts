import type { Locator, Page } from "@playwright/test";

// URL: modal "Import data lulus" on /moderation/kelulusan/ (loaded via htmx from /moderation/kelulusan/import/).
// Step 1 = upload form, step 2 = preview (summary, Kursus LMS dropdown, row table, Simpan). Self-contained on purpose.
export interface PreviewRow {
  baris: string;
  noAkun: string;
  nama: string;
  jenjang: string;
  program: string;
  mode: string;
  keterangan: string;
}

export class KelulusanImportModal {
  readonly page: Page;
  readonly modal: Locator;
  readonly title: Locator;
  readonly linkTemplate: Locator;
  readonly inputFile: Locator;
  readonly btnUpload: Locator;
  readonly btnCancel: Locator;
  readonly btnClose: Locator;
  readonly error: Locator;
  readonly previewForm: Locator;
  readonly total: Locator;
  readonly valid: Locator;
  readonly invalid: Locator;
  readonly selectKursus: Locator;
  readonly btnSave: Locator;
  readonly btnReplace: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.getByTestId("kelulusan-import-modal");
    this.title = page.locator("#kelulusan-import-title");
    this.linkTemplate = page.getByTestId("kelulusan-import-link-template");
    this.inputFile = page.getByTestId("kelulusan-import-input-file");
    this.btnUpload = page.getByTestId("kelulusan-import-btn-upload");
    this.btnCancel = page.getByTestId("kelulusan-import-btn-cancel");
    this.btnClose = page.getByTestId("kelulusan-import-btn-close");
    this.error = page.locator("#kelulusan-import-error");
    this.previewForm = page.getByTestId("kelulusan-import-preview-form");
    this.total = page.getByTestId("kelulusan-import-total");
    this.valid = page.getByTestId("kelulusan-import-valid");
    this.invalid = page.getByTestId("kelulusan-import-invalid");
    this.selectKursus = page.getByTestId("kelulusan-import-select-kursus");
    this.btnSave = page.getByTestId("kelulusan-import-btn-save");
    this.btnReplace = page.getByTestId("kelulusan-import-btn-replace");
  }

  async open(): Promise<void> {
    await this.page.getByTestId("kelulusan-btn-import").click();
    await this.inputFile.waitFor();
  }

  async upload(file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    await this.inputFile.setInputFiles(file);
    await this.btnUpload.click();
  }

  /** Upload and wait until the preview step is shown. */
  async uploadToPreview(file: { name: string; mimeType: string; buffer: Buffer }): Promise<void> {
    await this.upload(file);
    await this.previewForm.waitFor({ timeout: 30_000 });
  }

  async counts(): Promise<{ total: number; valid: number; invalid: number }> {
    const n = async (l: Locator) => Number(((await l.textContent()) ?? "0").trim());
    return { total: await n(this.total), valid: await n(this.valid), invalid: await n(this.invalid) };
  }

  async readRows(): Promise<PreviewRow[]> {
    return this.page.locator('tr[data-testid^="kelulusan-import-row-"]').evaluateAll((trs) =>
      trs.map((tr) => {
        const c = Array.from(tr.querySelectorAll("td")).map((td) => (td.textContent ?? "").replace(/\s+/g, " ").trim());
        return { baris: c[0], noAkun: c[1], nama: c[2], jenjang: c[3], program: c[4], mode: c[5], keterangan: c[6] };
      }),
    );
  }

  async chooseKursus(valueOrLabel: string | { label: string }): Promise<void> {
    const reload = this.page.waitForResponse((r) => /kelulusan\/import\//.test(r.url()) && r.request().method() === "POST");
    await this.selectKursus.selectOption(valueOrLabel);
    await reload;
    await this.previewForm.waitFor();
  }

  async save(): Promise<void> {
    await this.btnSave.click();
  }

  async close(): Promise<void> {
    await this.btnClose.click();
  }
}
