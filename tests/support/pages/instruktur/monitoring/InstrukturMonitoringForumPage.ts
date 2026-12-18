import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=diskusi (Instruktur has its own route). Autocomplete "Pelatihan" widget + Forum Tanya Jawab tab.
const MONITORING_PATH = "/instruktur/monitoring/";
const UUID_URL_PART = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const RESET_OPTION_RE = /^\s*(-+\s*)?Pilih Pelatihan(\s*-+)?\s*$/i;

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const normalize = (s: string) => s.replace(/\s+/g, " ").trim();

export class InstrukturMonitoringForumPage {
  readonly page: Page;
  readonly forumTab: Locator;
  readonly courseInput: Locator;
  readonly courseSelect: Locator;
  readonly courseList: Locator;
  readonly courseNoResult: Locator;
  readonly clearCourseButton: Locator;
  readonly emptyHint: Locator;

  constructor(page: Page) {
    this.page = page;
    this.forumTab = page.getByTestId("dashboard-instruktur-monitoring-link-forum-tanya-jawab");
    this.courseInput = page.getByTestId("dashboard-instruktur-monitoring-select-course-id-search");
    this.courseSelect = page.getByTestId("dashboard-instruktur-monitoring-select-course-id");
    this.courseList = page.getByTestId("dashboard-instruktur-monitoring-select-course-id-list");
    this.courseNoResult = page.getByText("Tidak ditemukan", { exact: true });
    this.clearCourseButton = page.getByRole("button", { name: "Reset pilih pelatihan" });
    this.emptyHint = page.getByText("Pilih pelatihan untuk melihat forum tanya jawab.");
  }

  urlFor(query: Record<string, string> = {}): string {
    return `${MONITORING_PATH}?${new URLSearchParams({ tab: "diskusi", ...query }).toString()}`;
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
