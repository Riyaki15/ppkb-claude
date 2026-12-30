import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /moderation/wilayah/ (Admin — Data Master Wilayah)
export const WILAYAH_PATH = "/moderation/wilayah/";
export const WILAYAH_SYNC_PATH = "/moderation/wilayah/sinkronisasi/";

export type WilayahTab = "provinsi" | "kota";

export class WilayahListPage {
  readonly page: Page;
  readonly info: Locator;
  readonly rows: Locator;
  readonly range: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly indukSelect: Locator;
  readonly emptyText: Locator;
  readonly resetLink: Locator;
  readonly syncButton: Locator;
  readonly syncConfirm: Locator;
  readonly syncCancel: Locator;
  readonly syncCard: Locator;
  readonly syncSuccess: Locator;
  readonly history: Locator;
  readonly historyRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.info = page.getByTestId("wilayah-info-sumber-data");
    this.rows = page.locator('[data-testid^="wilayah-row-"]');
    this.range = page.getByTestId("wilayah-text-range");
    this.searchInput = page.getByTestId("wilayah-input-q");
    this.searchButton = page.getByTestId("wilayah-btn-submit");
    this.indukSelect = page.getByRole("combobox", { name: /Filter provinsi induk/i });
    this.emptyText = page.getByTestId("wilayah-text-empty");
    this.resetLink = page.getByTestId("wilayah-link-reset");
    this.syncButton = page.getByTestId("wilayah-btn-sync");
    this.syncConfirm = page.getByTestId("wilayah-btn-sync-confirm");
    this.syncCancel = page.getByTestId("wilayah-btn-sync-cancel");
    this.syncCard = page.getByTestId("wilayah-sync-card");
    this.syncSuccess = page.getByTestId("wilayah-sync-success");
    this.history = page.getByTestId("wilayah-history");
    this.historyRows = page.locator('[data-testid^="wilayah-history-row-"]');
  }

  async visit(tab: WilayahTab = "provinsi") {
    await this.page.goto("/moderation/wilayah/", { waitUntil: "domcontentloaded" });
    if (tab === "kota") {
      await Promise.all([this.page.waitForURL(/tab=kota/), this.page.getByTestId("wilayah-tab-kota").click()]);
    }
    await expect(this.info).toBeVisible();
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await Promise.all([this.page.waitForURL(/[?&]q=/), this.searchButton.click()]);
    await this.page.waitForLoadState("domcontentloaded");
  }

  // Total rows according to "Menampilkan a–b dari N data".
  async total(): Promise<number> {
    const text = await this.range.innerText();
    return Number(/dari\s+([\d.]+)/i.exec(text)?.[1].replace(/\./g, ""));
  }

  async cells(): Promise<string[][]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => Array.from(tr.querySelectorAll("td"), (td) => (td.textContent || "").trim())),
    );
  }

  historyHeaders(): Promise<string[]> {
    return this.history.locator("th").allTextContents().then((h) => h.map((x) => x.trim()));
  }

  historyIds(): Promise<string[]> {
    return this.historyRows.evaluateAll((trs) => trs.map((tr) => tr.getAttribute("data-testid") || ""));
  }
}
