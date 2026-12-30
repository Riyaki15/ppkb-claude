import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/kompetensi/{kompetensiId}/materi/ (Mapping Materi).
export class KompetensiMateriPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly materiRows: Locator;
  readonly subRows: Locator;
  readonly modal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { level: 1 });
    this.materiRows = page.getByTestId(/^materi-row-[0-9a-f-]{36}$/);
    this.subRows = page.getByTestId(/^sub-materi-row-\d+$/);
    this.modal = page.locator("#kompetensi-modal-body");
  }

  async open(kompetensiId: string): Promise<Response | null> {
    return this.page.goto(`/moderation/kompetensi/${kompetensiId}/materi/`, { waitUntil: "domcontentloaded" });
  }

  materi(name: string): Locator {
    return this.materiRows.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  sub(name: string): Locator {
    return this.subRows.filter({ has: this.page.getByText(name, { exact: true }) });
  }

  card(key: "total" | "daring" | "luring" | "materi"): Locator {
    return this.page.getByTestId(`kompetensi-materi-card-${key}-value`);
  }

  async openAddMateri(): Promise<void> {
    await this.page.getByTestId("kompetensi-materi-btn-add-materi").click();
    await this.page.getByTestId("materi-form-input-name").waitFor();
  }
}
