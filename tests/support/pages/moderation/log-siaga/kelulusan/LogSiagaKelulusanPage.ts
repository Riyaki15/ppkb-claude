import type { Locator, Page } from "@playwright/test";

// URL: /moderation/log-siaga/kelulusan/ (tab "Kelulusan" of Log Pengiriman ke SIAGA). Columns: Waktu, Pelaku, Data, Berhasil,
// Tidak cocok, Gagal, Status, Pesan SIAGA. The page does not show the request payload. Self-contained on purpose.
const PATH = "/moderation/log-siaga/kelulusan/";

export interface LogRow {
  id: string;
  waktu: string;
  pelaku: string;
  data: number;
  berhasil: number;
  tidakCocok: number;
  gagal: number;
  status: string;
  pesan: string;
}

export class LogSiagaKelulusanPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly tabKelulusan: Locator;

  constructor(page: Page) {
    this.page = page;
    this.rows = page.locator('tr[data-testid^="kelulusan-log-row-"]');
    this.tabKelulusan = page.getByTestId("siaga-log-tab-kelulusan");
  }

  async open(): Promise<void> {
    await this.page.goto(PATH, { waitUntil: "domcontentloaded" });
    await this.tabKelulusan.waitFor();
  }

  async headers(): Promise<string[]> {
    return this.page.locator("table thead th").evaluateAll((ths) => ths.map((t) => (t.textContent ?? "").replace(/\s+/g, " ").trim().toUpperCase()));
  }

  async readRows(): Promise<LogRow[]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => {
        const c = Array.from(tr.querySelectorAll("td")).map((td) => (td.textContent ?? "").replace(/\s+/g, " ").trim());
        return {
          id: (tr.getAttribute("data-testid") ?? "").replace("kelulusan-log-row-", ""),
          waktu: c[0],
          pelaku: c[1],
          data: Number(c[2]),
          berhasil: Number(c[3]),
          tidakCocok: Number(c[4]),
          gagal: Number(c[5]),
          status: c[6],
          pesan: c[7],
        };
      }),
    );
  }
}
