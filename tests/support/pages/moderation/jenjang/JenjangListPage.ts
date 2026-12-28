import type { Locator, Page, Response } from "@playwright/test";

// URL: /moderation/jenjang/ (master Jenjang list; toggle and delete are htmx actions, delete uses a native confirm).
const LIST_PATH = "/moderation/jenjang/";

export class JenjangListPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly searchInput: Locator;

  constructor(page: Page) {
    this.page = page;
    this.rows = page.getByTestId(/^jenjang-row-\d+$/);
    this.searchInput = page.getByTestId("jenjang-input-q");
  }

  async open(query = ""): Promise<Response | null> {
    return this.page.goto(query ? `${LIST_PATH}?q=${encodeURIComponent(query)}` : LIST_PATH, { waitUntil: "domcontentloaded" });
  }

  async search(q: string): Promise<void> {
    await this.searchInput.fill(q);
    await this.page.getByTestId("jenjang-btn-submit").click();
    await this.page.waitForURL(/[?&]q=/);
  }

  row(code: string): Locator {
    return this.rows.filter({ has: this.page.getByRole("cell", { name: code, exact: true }) });
  }

  async idOf(code: string): Promise<string> {
    const testId = (await this.row(code).first().getAttribute("data-testid")) ?? "";
    return testId.replace("jenjang-row-", "");
  }

  // Cell texts of every row: [code, name, group, status].
  async readRows(): Promise<string[][]> {
    return this.rows.evaluateAll((trs) =>
      trs.map((tr) => Array.from(tr.querySelectorAll("td")).slice(0, 4).map((td) => (td.textContent ?? "").replace(/\s+/g, " ").trim())),
    );
  }

  toggleButton(code: string): Locator {
    return this.row(code).getByTestId("jenjang-row-btn-toggle");
  }

  async toggle(code: string): Promise<void> {
    const done = this.page.waitForResponse((r) => r.url().includes("/toggle/"));
    await this.toggleButton(code).click();
    await done;
  }

  // Clicks "Hapus", answers the native confirm, and returns the dialog message.
  async remove(code: string, accept: boolean): Promise<string> {
    let message = "";
    this.page.once("dialog", async (dialog) => {
      message = dialog.message();
      await (accept ? dialog.accept() : dialog.dismiss());
    });
    const done = accept ? this.page.waitForResponse((r) => r.url().includes("/delete/")) : null;
    await this.row(code).getByTestId("jenjang-row-btn-jenjang-delete").click();
    await done;
    return message;
  }
}
