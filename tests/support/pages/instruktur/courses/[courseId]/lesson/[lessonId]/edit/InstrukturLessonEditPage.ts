import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/courses/{courseId}/lesson/{lessonId}/edit/ (Instruktur — Edit Pelajaran)
export const instrukturLessonEditPath = (courseId: string, lessonId: string) =>
  `/instruktur/courses/${courseId}/lesson/${lessonId}/edit/`;

export class InstrukturLessonEditPage {
  readonly page: Page;
  readonly titleInput: Locator;
  readonly articleContent: Locator;
  readonly youtubeId: Locator;
  readonly mediaFile: Locator;
  readonly typeSelect: Locator;
  readonly lastUpdated: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.locator("input[name='title']").first();
    this.articleContent = page.locator("textarea[name='article_content']");
    this.youtubeId = page.locator("input[name='youtube_video_id']");
    this.mediaFile = page.locator("input[name='media_file']");
    this.typeSelect = page.locator("select[name='tipe']");
    this.lastUpdated = page.getByTestId("lesson-edit-text-last-updated");
  }

  async visit(courseId: string, lessonId: string): Promise<Response | null> {
    return this.page.goto(instrukturLessonEditPath(courseId, lessonId), { waitUntil: "domcontentloaded" });
  }

  submitButton(): Locator {
    return this.page.locator("form[method='post'] button[type='submit'][data-testid^='courses-fasilitator-lesson-edit-btn-submit']").first();
  }

  async save(): Promise<Response> {
    const [resp] = await Promise.all([
      this.page.waitForResponse((r) => r.request().method() === "POST" && /\/lesson\/[0-9a-f-]{36}\/edit\//.test(r.url())),
      this.submitButton().click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
    return resp;
  }

  async expectLoaded() {
    await expect(this.page.getByRole("heading", { name: /Pelajaran/ }).first()).toBeVisible();
  }
}
