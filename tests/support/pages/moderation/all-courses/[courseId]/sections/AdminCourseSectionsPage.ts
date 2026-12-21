import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /moderation/all-courses/{courseId}/sections/ (Admin — Kelola Konten)
export const adminSectionsPath = (courseId: string) => `/moderation/all-courses/${courseId}/sections/`;

export class AdminCourseSectionsPage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async visit(courseId: string): Promise<Response | null> {
    return this.page.goto(adminSectionsPath(courseId), { waitUntil: "domcontentloaded" });
  }

  lessonItems(): Locator {
    return this.page.locator("[data-lesson-item]");
  }

  lessonRow(title: string): Locator {
    return this.lessonItems().filter({ hasText: title });
  }

  subRow(title: string): Locator {
    return this.page.getByTestId("sub-lesson-item").filter({ hasText: title });
  }

  // Adds a lesson through the inline form (first section); resolves once the new row is listed.
  async addLesson(title: string, type: string): Promise<void> {
    await this.page.getByTestId("fasilitator-materi-btn-add-lesson").first().click();
    await this.page.getByTestId("fasilitator-materi-input-lesson-title").first().fill(title);
    await this.page.getByTestId("fasilitator-materi-select-lesson-type").first().selectOption(type);
    await this.page.getByTestId("fasilitator-materi-btn-lesson-create").first().click();
    await expect(this.lessonRow(title)).toHaveCount(1);
  }

  async firstSectionId(): Promise<string> {
    const form = this.page.getByTestId("fasilitator-section-item-form-lesson-create").first();
    const post = (await form.getAttribute("hx-post")) ?? "";
    const m = /\/hx\/section\/([0-9a-f-]{36})\/lesson\/create\//.exec(post);
    if (!m) throw new Error(`Section id not found in hx-post "${post}"`);
    return m[1];
  }

  async lessonTitles(): Promise<string[]> {
    return this.lessonItems().evaluateAll((els) =>
      els.map((e) => (e.querySelector("span.flex-1")?.textContent ?? "").replace(/\s+/g, " ").trim()),
    );
  }
}
