import type { Page } from "@playwright/test";

export interface SiagaLogRow {
  id: string;
  trigger: string;
  state: string;
  result: string;
  payload: Record<string, unknown>;
}

export class LogSiagaListPage {
  constructor(readonly page: Page) {}

  async visit() {
    await this.page.goto("/moderation/log-siaga/");
  }

  // First page only; rows are ordered newest first.
  async rowsOfCourse(courseId: string): Promise<SiagaLogRow[]> {
    await this.visit();
    await this.page.getByTestId("siaga-log-filter-status").waitFor();
    await this.page.goto(`${this.page.url()}?kelas=${courseId}`);
    return this.page.locator('tbody tr[id^="siaga-log-row-"]').evaluateAll((rows) =>
      rows.map((row) => {
        const cells = row.querySelectorAll(":scope > td");
        return {
          id: row.id,
          trigger: (cells[3] as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
          state: (row.querySelector('[data-testid="siaga-log-badge-state"]')?.textContent ?? "").trim(),
          result: (cells[4] as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
          payload: JSON.parse(row.querySelector("pre")?.textContent || "{}"),
        };
      }),
    );
  }
}
