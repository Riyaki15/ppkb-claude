import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=umpan-balik (Instruktur has its own route). Autocomplete "Pelatihan" widget.
const MONITORING_PATH = "/instruktur/monitoring/";
const UUID_URL_PART = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const RESET_OPTION_RE = /^\s*Pilih Pelatihan\s*$/i;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();

export class InstrukturMonitoringFeedbackPage {
  readonly page: Page;
  readonly courseInput: Locator;
  readonly courseSelect: Locator;
  readonly courseList: Locator;
  readonly courseNoResult: Locator;
  readonly clearCourseButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.courseInput = page.getByTestId("instructor-feedback-course-search");
    this.courseSelect = page.getByTestId("instructor-feedback-course");
    this.courseList = page.getByTestId("instructor-feedback-course-list");
    this.courseNoResult = page.locator('[data-select="instructor-feedback-course"]').getByText("Tidak ditemukan", { exact: true });
    this.clearCourseButton = page.getByTestId("instructor-feedback-course-clear");
  }

  urlFor(query: Record<string, string> = {}): string {
    return `${MONITORING_PATH}?${new URLSearchParams({ tab: "umpan-balik", ...query }).toString()}`;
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

  async typeCourse(text: string): Promise<void> {
    await this.courseInput.click();
    await this.courseInput.fill(text);
  }

  // Visible option labels, excluding the "Pilih Pelatihan" reset row.
  async courseOptionNames(): Promise<string[]> {
    const texts = await this.courseList.getByRole("option").allInnerTexts();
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
}
