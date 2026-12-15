import type { Page } from "@playwright/test";
import { CourseForm } from "../../../../../helpers/course-form";

// URL: /fasilitator/courses/{courseId}/edit/ (Fasilitator — Edit Kursus)
export const fasilitatorCourseEditPath = (courseId: string) => `/fasilitator/courses/${courseId}/edit/`;

export class FasilitatorCourseEditFormPage {
  readonly page: Page;
  readonly form: CourseForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseForm(page, "fasilitator");
  }

  // `pathOrId` is either a course id or an already-resolved /edit/ path.
  async visit(pathOrId: string) {
    const path = pathOrId.startsWith("/") ? pathOrId : fasilitatorCourseEditPath(pathOrId);
    await this.page.goto(path, { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
