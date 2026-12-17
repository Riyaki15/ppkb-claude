import type { Page } from "@playwright/test";
import { CourseMappingForm } from "../../../../helpers/course-mapping-form";

// URL: /moderation/all-courses/create/ (Admin — Tambah Kursus), mapping fields only
export const ADMIN_COURSE_MAPPING_CREATE_PATH = "/moderation/all-courses/create/";

export class AdminCourseMappingCreatePage {
  readonly page: Page;
  readonly form: CourseMappingForm;

  constructor(page: Page) {
    this.page = page;
    this.form = new CourseMappingForm(page);
  }

  async visit() {
    await this.page.goto(ADMIN_COURSE_MAPPING_CREATE_PATH, { waitUntil: "domcontentloaded" });
    await this.form.waitUntilLoaded();
  }
}
