import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=benar-salah[&course_id=<uuid>][&lesson_id=<uuid>][&category=<id>][&q=<text>]
// Raw navigation for access-control checks: the caller decides the exact query string and gets the response back
// untouched (no waiting for rows, so denied pages such as 403/404 are fine).
// The same markup is served by /fasilitator/monitoring/ (Admin + Fasilitator), so `basePath` is configurable.
// Self-contained on purpose (POM rule: no cross-page imports).
const INSTRUKTUR_PATH = "/instruktur/monitoring/";
const EXPORT_PATH = "/instruktur/monitoring/export-benar-salah/";
const EMPTY_ROW_RE = /Tidak ada peserta/i;

export interface SelectOption {
  value: string;
  text: string;
}

export class InstrukturMonitoringTrueFalseAccessPage {
  readonly page: Page;
  readonly basePath: string;
  readonly courseSelect: Locator;
  readonly lessonSelect: Locator;
  readonly categorySelect: Locator;
  readonly searchInput: Locator;
  readonly searchSubmit: Locator;
  readonly exportLink: Locator;
  readonly emptyHint: Locator;
  readonly bodyRows: Locator;
  readonly headerCells: Locator;

  constructor(page: Page, basePath: string = INSTRUKTUR_PATH) {
    this.page = page;
    this.basePath = basePath;
    this.courseSelect = page.getByTestId("true-false-course");
    this.lessonSelect = page.getByTestId("true-false-lesson");
    this.categorySelect = page.getByTestId("true-false-category");
    this.searchInput = page.getByTestId("true-false-search");
    this.searchSubmit = page.getByTestId("true-false-search-submit");
    this.exportLink = page.locator('a[href*="export-benar-salah"]');
    this.emptyHint = page.getByText("Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta.");
    this.bodyRows = page.locator("table tbody tr");
    this.headerCells = page.locator("table thead th");
  }

  // `rawQuery` is appended as-is so payloads such as `' OR '1'='1` reach the server unmodified.
  async open(rawQuery: string = "tab=benar-salah"): Promise<Response | null> {
    return this.page.goto(this.url(rawQuery), { waitUntil: "domcontentloaded" });
  }

  private url(rawQuery: string): string {
    return [this.basePath, rawQuery].join("?");
  }

  async openCourse(courseId: string): Promise<Response | null> {
    return this.open(`tab=benar-salah&course_id=${courseId}`);
  }

  async openLesson(courseId: string, lessonId: string): Promise<Response | null> {
    return this.open(`tab=benar-salah&course_id=${courseId}&lesson_id=${lessonId}`);
  }

  exportPath(courseId: string, lessonId: string): string {
    return `${EXPORT_PATH}?course_id=${courseId}&lesson_id=${lessonId}&category=&q=`;
  }

  // Options of the hidden native selects: the full set the role may pick from.
  async courseOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.courseSelect);
  }

  async lessonOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.lessonSelect);
  }

  async categoryOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.categorySelect);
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

  async selectedLessonValue(): Promise<string> {
    return this.lessonSelect.evaluate((el) => (el as HTMLSelectElement).value);
  }

  async headerTexts(): Promise<string[]> {
    const texts = await this.headerCells.allInnerTexts();
    return texts.map((t) => t.replace(/\s+/g, " ").trim());
  }

  // Full text of every participant row; the "Tidak ada peserta yang sesuai filter." placeholder row is excluded.
  async participantRows(): Promise<string[]> {
    const texts: string[] = await this.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => ((tr as HTMLElement).innerText ?? "").replace(/\s+/g, " ").trim()),
    );
    return texts.filter((t) => t && !EMPTY_ROW_RE.test(t));
  }

  async rowCount(): Promise<number> {
    return (await this.participantRows()).length;
  }

  // Values of one table column (matched by header text, case-insensitive), skipping the placeholder row.
  async columnValues(header: string): Promise<string[]> {
    const headers = (await this.headerTexts()).map((h) => h.toLowerCase());
    const index = headers.indexOf(header.toLowerCase());
    if (index < 0) return [];
    const values: string[] = await this.bodyRows.evaluateAll(
      (trs, idx) =>
        trs.map((tr) => ((tr.children[idx] as HTMLElement | undefined)?.innerText ?? "").replace(/\s+/g, " ").trim()),
      index,
    );
    return values;
  }

  async accountNumbers(): Promise<string[]> {
    const rows = await this.participantRows();
    return rows.map((r) => /\b\d{10,}\b/.exec(r)?.[0] ?? "").filter(Boolean);
  }

  async selectCategory(value: string): Promise<void> {
    await Promise.all([
      this.page.waitForURL((u) => u.searchParams.get("category") === value),
      this.categorySelect.selectOption(value),
    ]);
  }

  async search(text: string): Promise<void> {
    await this.searchInput.fill(text);
    await Promise.all([this.page.waitForURL((u) => u.searchParams.has("q")), this.searchSubmit.click()]);
  }

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }
}
