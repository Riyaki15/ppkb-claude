import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/paket-soal/<paketId>/ (detail: "Kelola Soal" for own packages, "Lihat Soal (baca-saja)" for others).
// Self-contained on purpose (POM rule: no cross-page imports).
export class InstrukturPaketSoalDetailPage {
  readonly page: Page;
  readonly pengaturanLink: Locator;
  readonly importButton: Locator;
  readonly copyFromButton: Locator;
  readonly addSoalLink: Locator;
  readonly previewLink: Locator;
  readonly backLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pengaturanLink = page.getByTestId("paket-detail-link-pengaturan");
    this.importButton = page.getByTestId("paket-detail-btn-import");
    this.copyFromButton = page.getByTestId("paket-detail-btn-copy-from");
    this.addSoalLink = page.getByTestId("paket-detail-tamsoal");
    this.previewLink = page.getByTestId("paket-detail-link-preview");
    this.backLink = page.getByTestId("paket-detail-link-back");
  }

  async open(paketId: string): Promise<Response | null> {
    return this.page.goto(`/instruktur/paket-soal/${paketId}/`, { waitUntil: "domcontentloaded" });
  }

  async mainText(): Promise<string> {
    return (await this.page.locator("main").innerText()).replace(/\s+/g, " ").trim();
  }

  // "KELOLA SOAL" (own package) or "LIHAT SOAL (BACA-SAJA)" (someone else's package).
  async modeLabel(): Promise<string> {
    const text = await this.mainText();
    const m = text.match(/(KELOLA SOAL|LIHAT SOAL \(BACA-SAJA\))/i);
    return m ? m[1].toUpperCase() : "";
  }

  async creatorLabel(): Promise<string> {
    const text = await this.mainText();
    const m = text.match(/Pembuat:\s*(Admin|Instruktur \([^)]*\))/);
    return m ? m[1] : "";
  }
}
