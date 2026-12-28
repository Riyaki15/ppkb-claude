import type { Locator, Page } from "@playwright/test";

// URL: /moderation/paket-soal/<paketId>/ (Admin "Kelola Soal": Excel import and soal edit form as htmx modals).
// Self-contained on purpose (POM rule: no cross-page imports).
const IMPORT_POST_RE = /\/paket-soal\/\d+\/import\//;

export interface SoalValues {
  choices: string[];
  keyIndex: number;
  explanation: string;
}

export class AdminPaketSoalDetailPage {
  readonly page: Page;
  readonly modal: Locator;
  readonly cards: Locator;
  readonly previewLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.modal = page.locator("dialog[open], [role='dialog']").first();
    // Question cards are "paket-detail-question-<numeric id>".
    this.cards = page.getByTestId(/^paket-detail-question-\d+$/);
    this.previewLink = page.getByTestId("paket-detail-link-preview");
  }

  async open(paketId: string): Promise<void> {
    await this.page.goto(`/moderation/paket-soal/${paketId}/`, { waitUntil: "domcontentloaded" });
    await this.page.getByTestId("paket-detail-btn-import").waitFor();
    await this.page.waitForLoadState("networkidle");
  }

  async totalSoal(): Promise<number> {
    const text = await this.page.getByTestId("paket-detail-tab-all").innerText();
    return Number((text.match(/(\d+)/) ?? [])[1] ?? 0);
  }

  // Uploads the file and returns the preview summary text (also when zero rows are accepted).
  async previewImport(name: string, buffer: Buffer): Promise<string> {
    await this.page.getByTestId("paket-detail-btn-import").click();
    await this.page.getByTestId("paket-import-input-file").waitFor({ state: "attached" });
    await this.page.getByTestId("paket-import-input-file").setInputFiles({
      name,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer,
    });
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && IMPORT_POST_RE.test(r.url()));
    await this.page.getByTestId("paket-import-btn-baca").click();
    await post;
    await this.modal.getByText(/baris siap di-import|baris ditolak/i).first().waitFor();
    return (await this.modal.innerText()).replace(/\s+/g, " ").trim();
  }

  async confirmImport(): Promise<void> {
    await this.page.getByTestId("paket-import-mode-append").check();
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && IMPORT_POST_RE.test(r.url()));
    await this.page.getByTestId("paket-import-btn-import").click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }

  card(text: string): Locator {
    return this.cards.filter({ hasText: text });
  }

  async bobot(text: string): Promise<number> {
    const raw = await this.card(text).first().innerText();
    return Number((raw.match(/Bobot nilai:\s*(\d+(?:[.,]\d+)?)\s*%/) ?? [])[1] ?? NaN);
  }

  // Opens the edit form of the soal containing `text`, reads the stored values, and closes it.
  async openEdit(text: string): Promise<void> {
    await this.card(text).first().getByTestId("paket-detail-btn-edit").click();
    await this.page.locator("#pq-kategori").waitFor();
  }

  async readForm(): Promise<SoalValues> {
    const inputs = this.page.getByTestId("paket-question-form-input-choice");
    const radios = this.page.getByTestId("paket-question-form-radio-key");
    const choices = await inputs.evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
    const checked = await radios.evaluateAll((els) => els.findIndex((e) => (e as HTMLInputElement).checked));
    return { choices, keyIndex: checked, explanation: await this.page.locator("#pq-explanation").inputValue() };
  }

  async closeForm(): Promise<void> {
    await this.page.getByTestId("paket-question-form-btn-batal").click();
    await this.page.locator("#pq-kategori").waitFor({ state: "hidden" });
  }
}
