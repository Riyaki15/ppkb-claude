import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /fasilitator/courses/{courseId}/students/{studentId}/  ("Lihat Detail" from Monitoring → Progres Belajar Peserta)
// Self-contained on purpose (POM rule: no cross-page imports).

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

export class StudentProgressDetailPage {
  readonly page: Page;
  readonly badgeProgress: Locator;
  readonly badgeQuizSummary: Locator;
  readonly badgeGraduation: Locator;
  readonly lessonScores: Locator;
  readonly failedVerdicts: Locator;

  constructor(page: Page) {
    this.page = page;
    this.badgeProgress = page.getByTestId("student-progress-badge-progress");
    this.badgeQuizSummary = page.getByTestId("student-progress-badge-quiz-summary");
    this.badgeGraduation = page.getByTestId("student-progress-badge-graduation");
    this.lessonScores = page.getByTestId("lesson-score");
    this.failedVerdicts = page.getByTestId("lesson-score-verdict-failed");
  }

  async waitForLoaded(): Promise<void> {
    await expect(this.badgeGraduation).toBeVisible();
  }

  async statusProgres(): Promise<string> {
    return norm((await this.badgeProgress.textContent()) ?? "");
  }

  async statusQuiz(): Promise<string> {
    return norm((await this.badgeQuizSummary.textContent()) ?? "");
  }

  async statusKelulusan(): Promise<string> {
    return norm((await this.badgeGraduation.textContent()) ?? "");
  }

  // "PROGRES KESELURUHAN  5 / 6 materi selesai  83%" → "83%"
  async overallProgress(): Promise<string> {
    const text = norm((await this.page.locator("main").innerText()) ?? "");
    const match = /PROGRES KESELURUHAN.*?(\d+(?:[.,]\d+)?)%/i.exec(text);
    if (!match) throw new Error("Persentase PROGRES KESELURUHAN tidak ditemukan di halaman detail peserta");
    return `${match[1]}%`;
  }
}
