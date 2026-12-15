import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /fasilitator/courses/ (Fasilitator — Kursus Saya)
export const FASILITATOR_COURSES_PATH = "/fasilitator/courses/";

export class FasilitatorCoursesListPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async visit() {
    await this.page.goto(FASILITATOR_COURSES_PATH, { waitUntil: "domcontentloaded" });
    await expect(this.page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  }

  rowFor(title: string): Locator {
    return this.page.getByRole("row").filter({ hasText: title });
  }

  // Returns the edit path (/fasilitator/courses/<id>/edit/) of the row with the given title.
  async editPathFor(title: string): Promise<string> {
    const row = this.rowFor(title);
    await expect(row).toHaveCount(1);
    const href = await row.getByTestId("courses-fasilitator-courses-link-course-edit").getAttribute("href");
    if (!href) throw new Error(`Edit link not found for course "${title}"`);
    return href;
  }
}
