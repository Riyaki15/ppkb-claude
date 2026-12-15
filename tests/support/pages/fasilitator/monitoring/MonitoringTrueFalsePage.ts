import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /fasilitator/monitoring/?tab=benar-salah (Admin and Fasilitator share this page).
const MONITORING_PATH = "/fasilitator/monitoring/";
const UUID_URL_PART = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const RESET_OPTION_RE = /^\s*Pilih (Pelatihan|Pelajaran)\s*$/i;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();

export class MonitoringTrueFalsePage {
  readonly page: Page;
  readonly courseInput: Locator;
  readonly lessonInput: Locator;
  readonly courseSelect: Locator;
  readonly lessonSelect: Locator;
  readonly courseList: Locator;
  readonly lessonList: Locator;
  readonly courseNoResult: Locator;
  readonly lessonNoResult: Locator;
  readonly clearCourseButton: Locator;
  readonly categorySelect: Locator;
  readonly searchInput: Locator;
  readonly emptyHint: Locator;

  constructor(page: Page) {
    this.page = page;
    this.courseInput = page.getByTestId("true-false-course-search");
    this.lessonInput = page.getByTestId("true-false-lesson-search");
    this.courseSelect = page.getByTestId("true-false-course");
    this.lessonSelect = page.getByTestId("true-false-lesson");
    this.courseList = page.locator("#tf-course-list");
    this.lessonList = page.locator("#tf-lesson-list");
    this.courseNoResult = page.locator('[data-select="tf-course"]').getByText("Tidak ditemukan", { exact: true });
    this.lessonNoResult = page.locator('[data-select="tf-lesson"]').getByText("Tidak ditemukan", { exact: true });
    this.clearCourseButton = page.getByTestId("true-false-course-clear");
    this.categorySelect = page.getByTestId("true-false-category");
    this.searchInput = page.getByTestId("true-false-search");
    this.emptyHint = page.getByText("Pilih pelatihan untuk melihat hasil pernyataan benar/salah peserta.");
  }

  urlFor(query: Record<string, string> = {}): string {
    return `${MONITORING_PATH}?${new URLSearchParams({ tab: "benar-salah", ...query }).toString()}`;
  }

  async visit(query: Record<string, string> = {}): Promise<Response | null> {
    const response = await this.page.goto(this.urlFor(query), { waitUntil: "domcontentloaded" });
    await expect(this.courseInput).toBeVisible();
    return response;
  }

  async openCourseList(): Promise<void> {
    await this.courseInput.click();
    await expect(this.courseList).toBeVisible();
  }

  async openLessonList(): Promise<void> {
    await this.lessonInput.click();
    await expect(this.lessonList).toBeVisible();
  }

  async typeCourse(text: string): Promise<void> {
    await this.courseInput.click();
    await this.courseInput.fill(text);
  }

  async typeLesson(text: string): Promise<void> {
    await this.lessonInput.click();
    await this.lessonInput.fill(text);
  }

  // Visible option labels, excluding the "Pilih ..." reset row.
  async courseOptionNames(): Promise<string[]> {
    const texts = await this.courseList.getByRole("option").allInnerTexts();
    return texts.map(normalize).filter((t) => !RESET_OPTION_RE.test(t));
  }

  async lessonOptionNames(): Promise<string[]> {
    const texts = await this.lessonList.getByRole("option").allInnerTexts();
    return texts.map(normalize).filter((t) => !RESET_OPTION_RE.test(t));
  }

  // Option labels of the hidden native <select>: the full set the role may pick from.
  async allCourseNames(): Promise<string[]> {
    const texts = await this.courseSelect.locator("option").evaluateAll((els) =>
      els.map((el) => ({ value: (el as HTMLOptionElement).value, text: el.textContent ?? "" })),
    );
    return texts.filter((o) => o.value !== "").map((o) => normalize(o.text));
  }

  // Types the course name, clicks the exact option and waits for the form submit navigation.
  async pickCourse(name: string): Promise<void> {
    await this.typeCourse(name);
    const option = this.courseList
      .getByRole("option")
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(name)}\\s*$`) });
    await Promise.all([this.page.waitForURL(new RegExp(`[?&]course_id=${UUID_URL_PART}`, "i")), option.click()]);
    await expect(this.courseInput).toBeVisible();
  }

  async pickLesson(typed: string, label: string): Promise<void> {
    await this.typeLesson(typed);
    const option = this.lessonList
      .getByRole("option")
      .filter({ hasText: new RegExp(`^\\s*${escapeRegExp(label)}\\s*$`) });
    await Promise.all([this.page.waitForURL(new RegExp(`[?&]lesson_id=${UUID_URL_PART}`, "i")), option.click()]);
    await expect(this.lessonInput).toBeVisible();
  }

  async clearCourse(): Promise<void> {
    await Promise.all([
      this.page.waitForURL((u) => !new RegExp(`[?&]course_id=${UUID_URL_PART}`, "i").test(u.search)),
      this.clearCourseButton.click(),
    ]);
    await expect(this.courseInput).toBeVisible();
  }

  async selectedCourseText(): Promise<string> {
    return this.courseSelect.evaluate((el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? "");
  }

  async selectedLessonText(): Promise<string> {
    return this.lessonSelect.evaluate((el) => (el as HTMLSelectElement).selectedOptions[0]?.textContent?.trim() ?? "");
  }
}
