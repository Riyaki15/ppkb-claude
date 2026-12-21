import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/courses/{courseId}/sections/ (Instruktur — Kelola Konten, mode terbatas)
export const instrukturSectionsPath = (courseId: string) => `/instruktur/courses/${courseId}/sections/`;

export class InstrukturCourseSectionsPage {
  readonly page: Page;
  readonly sectionCreateForm: Locator;
  readonly addLessonButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.sectionCreateForm = page.getByTestId("courses-fasilitator-sections-form-section-create");
    this.addLessonButton = page.getByTestId("fasilitator-materi-btn-add-lesson");
  }

  async visit(courseId: string): Promise<Response | null> {
    return this.page.goto(instrukturSectionsPath(courseId), { waitUntil: "domcontentloaded" });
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

  // First section id, read from the hx-post of the add-lesson form (.../hx/section/<id>/lesson/create/).
  async firstSectionId(): Promise<string> {
    const form = this.page.getByTestId("fasilitator-section-item-form-lesson-create").first();
    const post = (await form.getAttribute("hx-post")) ?? "";
    const m = /\/hx\/section\/([0-9a-f-]{36})\/lesson\/create\//.exec(post);
    if (!m) throw new Error(`Section id not found in hx-post "${post}"`);
    return m[1];
  }

  // Adds a lesson through the inline form; resolves with the new lesson id.
  async addLesson(title: string, type: string): Promise<string> {
    await this.addLessonButton.first().click();
    await this.page.getByTestId("fasilitator-materi-input-lesson-title").first().fill(title);
    await this.page.getByTestId("fasilitator-materi-select-lesson-type").first().selectOption(type);
    await this.page.getByTestId("fasilitator-materi-btn-lesson-create").first().click();
    const row = this.lessonRow(title);
    await expect(row).toHaveCount(1);
    return this.lessonIdOf(title);
  }

  async lessonIdOf(title: string): Promise<string> {
    const href = await this.lessonRow(title).getByTestId("fasilitator-lesson-item-link-lesson-edit").first().getAttribute("href");
    const m = /\/lesson\/([0-9a-f-]{36})\/edit\//.exec(href ?? "");
    if (!m) throw new Error(`Lesson id not found for "${title}"`);
    return m[1];
  }

  // Titles of all lesson rows and sub-lesson rows in document order.
  async lessonTitles(): Promise<string[]> {
    return this.lessonItems().evaluateAll((els) =>
      els.map((e) => (e.querySelector("span.flex-1")?.textContent ?? "").replace(/\s+/g, " ").trim()),
    );
  }
}
