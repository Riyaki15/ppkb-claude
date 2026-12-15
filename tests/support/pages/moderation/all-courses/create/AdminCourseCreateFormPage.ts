import type { Page } from "@playwright/test";
import { CourseForm } from "../../../../helpers/course-form";

// URL: /moderation/all-courses/create/ (Admin — Tambah Kursus)
export const ADMIN_COURSE_CREATE_PATH = "/moderation/all-courses/create/";

export class AdminCourseCreateFormPage {
  readonly page: Page;
  readonly form: CourseForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseForm(page, "admin");
  }

  async visit() {
    await this.page.goto(ADMIN_COURSE_CREATE_PATH, { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
