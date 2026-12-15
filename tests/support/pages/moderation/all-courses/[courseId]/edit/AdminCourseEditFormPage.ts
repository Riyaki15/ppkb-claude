import type { Page } from "@playwright/test";
import { CourseForm } from "../../../../../helpers/course-form";

// URL: /moderation/all-courses/{courseId}/edit/ (Admin — Edit Kursus)
export const adminCourseEditPath = (courseId: string) => `/moderation/all-courses/${courseId}/edit/`;

export class AdminCourseEditFormPage {
  readonly page: Page;
  readonly form: CourseForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseForm(page, "admin");
  }

  // `pathOrId` is either a course id or an already-resolved /edit/ path.
  async visit(pathOrId: string) {
    const path = pathOrId.startsWith("/") ? pathOrId : adminCourseEditPath(pathOrId);
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
