import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=umpan-balik[&course_id=<uuid>][&lesson_id=<uuid>][&q=<text>]
// Raw navigation for access-control checks: the caller decides the exact query string and gets the response back
// untouched (no waiting for rows, so denied pages such as 403/404 are fine).
// The same markup (select[name=course_id], select[name=lesson_id], table) is served by /fasilitator/monitoring/
// (Admin + Fasilitator), so `basePath` is configurable. Self-contained on purpose (POM rule: no cross-page imports).
const INSTRUKTUR_PATH = "/instruktur/monitoring/";
const EXPORT_PATH = "/instruktur/monitoring/export-feedback/";
const EMPTY_ROW_RE = /Tidak ada peserta/i;

export interface SelectOption {
  value: string;
  text: string;
}

export class InstrukturMonitoringFeedbackAccessPage {
  readonly page: Page;
  readonly basePath: string;
  readonly courseSelect: Locator;
  readonly versionSelect: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly exportLink: Locator;
  readonly emptyHint: Locator;
  readonly bodyRows: Locator;
  readonly headerCells: Locator;

  constructor(page: Page, basePath: string = INSTRUKTUR_PATH) {
    this.page = page;
    this.basePath = basePath;
    this.courseSelect = page.locator('select[name="course_id"]');
    this.versionSelect = page.locator('select[name="lesson_id"]');
    this.searchInput = page.getByTestId("instructor-feedback-search");
    this.searchSubmit = page.getByTestId("instructor-feedback-search-submit");
    this.exportLink = page.locator('a[href*="export-feedback"]');
    this.emptyHint = page.getByText("Belum ada umpan balik yang dapat dipantau.");
    this.bodyRows = page.locator("table tbody tr");
    this.headerCells = page.locator("table thead th");
  }

  // `rawQuery` is appended as-is so payloads such as `' OR '1'='1` reach the server unmodified.
  async open(rawQuery: string = "tab=umpan-balik"): Promise<Response | null> {
    return this.page.goto([this.basePath, rawQuery].join("?"), { waitUntil: "domcontentloaded" });
  }

  async openCourse(courseId: string): Promise<Response | null> {
    return this.open(`tab=umpan-balik&course_id=${courseId}`);
  }

  async openVersion(courseId: string, lessonId: string): Promise<Response | null> {
    return this.open(`tab=umpan-balik&course_id=${courseId}&lesson_id=${lessonId}`);
  }

  exportPath(courseId: string, lessonId: string): string {
    return `${EXPORT_PATH}?course_id=${courseId}&lesson_id=${lessonId}&q=`;
  }

  // Options of the hidden native selects: the full set the role may pick from.
  async courseOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.courseSelect);
  }

  async versionOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.versionSelect);
  }

  private async optionsOf(select: Locator): Promise<SelectOption[]> {
    const options = await select
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").replace(/\s+/g, " ").trim() })),
      );
    return options.filter((o) => o.value !== "");
  }

  async selectedCourseValue(): Promise<string> {
    return this.courseSelect.evaluate((el) => (el as HTMLSelectElement).value);
  }

  async selectedVersionValue(): Promise<string> {
    return this.versionSelect.evaluate((el) => (el as HTMLSelectElement).value);
  }

  async headerTexts(): Promise<string[]> {
    const texts = await this.headerCells.allInnerTexts();
    return texts.map((t) => t.replace(/\s+/g, " ").trim());
  }

  // Full text of every participant row; the "Tidak ada peserta ditemukan." placeholder row is excluded.
  async participantRows(): Promise<string[]> {
    const texts: string[] = await this.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => ((tr as HTMLElement).innerText ?? "").replace(/\s+/g, " ").trim()),
    );
    return texts.filter((t) => t && !EMPTY_ROW_RE.test(t));
  }

  async rowCount(): Promise<number> {
    return (await this.participantRows()).length;
  }

  // Values of one table column (matched by header text, case-insensitive).
  async columnValues(header: string): Promise<string[]> {
    const headers = (await this.headerTexts()).map((h) => h.toLowerCase());
    const index = headers.indexOf(header.toLowerCase());
    if (index < 0) return [];
    return this.bodyRows.evaluateAll(
      (trs, idx) =>
        trs.map((tr) => ((tr.children[idx] as HTMLElement | undefined)?.innerText ?? "").replace(/\s+/g, " ").trim()),
      index,
    );
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await Promise.all([this.page.waitForURL((u) => u.searchParams.has("q")), this.searchSubmit.click()]);
  }

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }
}
