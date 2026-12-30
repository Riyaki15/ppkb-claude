import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/kompetensi/kategori/ (Daftar Nama Kompetensi).
export class KategoriKompetensiListPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly rows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole("heading", { name: "Daftar Nama Kompetensi" });
    this.rows = page.getByTestId(/^kategori-kompetensi-row-\d+$/);
  }

  async open(): Promise<Response | null> {
    return this.page.goto("/moderation/kompetensi/kategori/", { waitUntil: "domcontentloaded" });
  }

  row(name: string): Locator {
    return this.rows.filter({ has: this.page.getByRole("cell", { name, exact: true }) });
  }

  async idOf(name: string): Promise<string> {
    const testId = (await this.row(name).first().getAttribute("data-testid")) ?? "";
    return testId.replace("kategori-kompetensi-row-", "");
  }

  // "Hapus" uses a native confirm() dialog; returns the status of the delete request.
  async remove(name: string, accept = true): Promise<number | null> {
    this.page.once("dialog", (d) => void (accept ? d.accept() : d.dismiss()));
    const response = this.page
      .waitForResponse((r) => r.request().method() === "POST" && /\/delete\/$/.test(r.url()), { timeout: 8_000 })
      .catch(() => null);
    await this.row(name).first().getByRole("button", { name: "Hapus" }).click();
    return (await response)?.status() ?? null;
  }
}
