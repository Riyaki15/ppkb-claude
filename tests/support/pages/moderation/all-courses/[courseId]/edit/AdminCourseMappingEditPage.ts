import type { Page } from "@playwright/test";
import { CourseMappingForm } from "../../../../../helpers/course-mapping-form";

// URL: /moderation/all-courses/{courseId}/edit/ (Admin — Edit Kursus), mapping fields only
export const adminCourseMappingEditPath = (courseId: string) => `/moderation/all-courses/${courseId}/edit/`;

export class AdminCourseMappingEditPage {
  readonly page: Page;
  readonly form: CourseMappingForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseMappingForm(page);
  }

  async visit(courseId: string) {
    await this.page.goto(adminCourseMappingEditPath(courseId), { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
