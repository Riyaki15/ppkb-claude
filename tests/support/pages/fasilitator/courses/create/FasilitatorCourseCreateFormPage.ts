import type { Page } from "@playwright/test";
import { CourseForm } from "../../../../helpers/course-form";

// URL: /fasilitator/courses/create/ (Fasilitator — Buat Kursus Baru)
export const FASILITATOR_COURSE_CREATE_PATH = "/fasilitator/courses/create/";

export class FasilitatorCourseCreateFormPage {
  readonly page: Page;
  readonly form: CourseForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseForm(page, "fasilitator");
  }

  async visit() {
    await this.page.goto(FASILITATOR_COURSE_CREATE_PATH, { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
