import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=progres[&course_id=<uuid>][&bundle_id=<uuid>]
// Raw navigation for access-control checks: the caller decides the exact query string and gets the
// response back untouched (no waiting for rows, so denied pages such as 403/404 are fine).
// Self-contained on purpose (POM rule: no cross-page imports).
const MONITORING_PATH = "/instruktur/monitoring/";

export interface CourseOption {
  value: string;
  text: string;
}

export class InstrukturMonitoringAccessPage {
  readonly page: Page;
  readonly courseSelect: Locator;
  readonly bundleSelect: Locator;
  readonly bodyRows: Locator;
  readonly headerCells: Locator;

  constructor(page: Page) {
    this.page = page;
    this.courseSelect = page.locator('select[name="course_id"]');
    this.bundleSelect = page.locator('select[name="bundle_id"]');
    this.bodyRows = page.locator("table tbody tr");
    this.headerCells = page.locator("table thead th");
  }

  // `rawQuery` is appended as-is so payloads such as `' OR '1'='1` reach the server unmodified.
  async open(rawQuery: string): Promise<Response | null> {
    return this.page.goto(this.url(rawQuery), { waitUntil: "domcontentloaded" });
  }

  private url(rawQuery: string): string {
    return `${MONITORING_PATH}?${rawQuery}`;
  }

  async courseOptions(): Promise<CourseOption[]> {
    const options = await this.courseSelect
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").trim() })),
      );
    return options.filter((o) => o.value !== "");
  }

  async bundleIds(): Promise<string[]> {
    const values = await this.bundleSelect
      .locator("option")
      .evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value));
    return values.filter(Boolean);
  }

  async studentNames(): Promise<string[]> {
    const cells: string[] = await this.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => ((tr.querySelector("td") as HTMLElement | null)?.innerText ?? "").replace(/\s+/g, " ").trim()),
    );
    return cells.filter(Boolean);
  }

  async rowCount(): Promise<number> {
    return this.bodyRows.count();
  }

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }
}
