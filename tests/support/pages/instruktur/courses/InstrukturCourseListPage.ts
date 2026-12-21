import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/courses/ (Instruktur — Kursus; reuses the Admin all-courses list component)
export const INSTRUKTUR_COURSES_PATH = "/instruktur/courses/";

export class InstrukturCourseListPage {
  readonly page: Page;
  readonly sidebarLink: Locator;
  readonly filterForm: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sidebarLink = page.getByTestId("sidebar-instruktur-link-courses");
    this.filterForm = page.getByTestId("all-courses-form-filter");
  }

  async visit(): Promise<Response | null> {
    const resp = await this.page.goto(INSTRUKTUR_COURSES_PATH, { waitUntil: "domcontentloaded" });
    return resp;
  }

  async waitUntilLoaded() {
    await expect(this.page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  }

  row(courseId: string): Locator {
    return this.page.getByTestId(`course-row-${courseId}`);
  }

  // Course ids of all rows currently listed (data-testid = course-row-<uuid>).
  async courseIds(): Promise<string[]> {
    const ids = await this.page
      .locator("[data-testid^='course-row-']:not([data-testid^='course-row-link'])")
      .evaluateAll((els) => els.map((e) => (e.getAttribute("data-testid") ?? "").replace("course-row-", "")));
    return ids.filter((i) => /^[0-9a-f-]{36}$/.test(i));
  }

  detailLink(courseId: string): Locator {
    return this.row(courseId).getByTestId("course-row-link-course-review");
  }

  kontenLink(courseId: string): Locator {
    return this.row(courseId).getByTestId("course-row-link-all-courses-sections");
  }
}
