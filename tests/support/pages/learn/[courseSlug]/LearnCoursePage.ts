import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /learn/{courseSlug}/ (optionally ?lesson=<uuid>) — peserta learning player with "Daftar Materi" sidebar.
// Self-contained on purpose (POM rule: no cross-page imports).

export interface LessonItem {
  id: string;
  label: string; // sidebar text, e.g. "4 Tidak Lulus" or "↳ quiz Lulus ✓"
  verdict: string | null; // sidebar-quiz-verdict text, null when the quiz has no verdict
}

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

export class LearnCoursePage {
  readonly page: Page;
  readonly lessonLinks: Locator;
  readonly sidebarVerdicts: Locator;
  readonly startButton: Locator;
  readonly attemptsChip: Locator;
  readonly scoreCompact: Locator;
  readonly remedialNotice: Locator;
  readonly passBanner: Locator;
  readonly lastAttempt: Locator;

  constructor(page: Page) {
    this.page = page;
    this.lessonLinks = page.locator('[data-testid^="player-link-lesson-content-"]');
    this.sidebarVerdicts = page.locator('[data-testid^="sidebar-quiz-verdict-"]');
    this.startButton = page.getByRole("button", { name: /Mulai Quiz|Lanjutkan Quiz|Coba Lagi/ });
    this.attemptsChip = page.getByTestId("lesson-content-quiz-chip-attempts");
    this.scoreCompact = page.getByTestId("competency-scores-compact");
    this.remedialNotice = page.getByTestId("remedial-notice");
    this.passBanner = page.getByText("Selamat, Anda Lulus!");
    this.lastAttempt = page.getByText(/Percobaan terakhir:/);
  }

  async visit(courseSlug: string): Promise<void> {
    await this.page.goto(`/learn/${courseSlug}/`, { waitUntil: "domcontentloaded" });
    await expect(this.lessonLinks.first()).toBeVisible();
  }

  async lessons(): Promise<LessonItem[]> {
    await expect(this.lessonLinks.first()).toBeVisible();
    return this.lessonLinks.evaluateAll((els) =>
      els.map((el) => {
        const href = el.getAttribute("href") ?? "";
        const id = href.replace(/^.*lesson=/, "");
        const verdictEl = el.parentElement?.querySelector(`[data-testid="sidebar-quiz-verdict-${id}"]`);
        return {
          id,
          label: (el as HTMLElement).innerText.replace(/\s+/g, " ").trim(),
          verdict: verdictEl ? (verdictEl as HTMLElement).innerText.replace(/\s+/g, " ").trim() : null,
        };
      }),
    );
  }

  // Lesson whose sidebar label starts with the given number, e.g. "4" → "4", "4 Lulus".
  async lessonByNumber(number: string): Promise<LessonItem> {
    const hit = (await this.lessons()).find((l) => new RegExp(`^${number}(\\s|$)`).test(l.label));
    if (!hit) throw new Error(`Pelajaran nomor ${number} tidak ada di daftar materi`);
    return hit;
  }

  // Lesson whose sidebar label matches the pattern, e.g. /^↳ quiz/ for the sub-lesson named "quiz".
  async lessonByLabel(pattern: RegExp): Promise<LessonItem> {
    const hit = (await this.lessons()).find((l) => pattern.test(l.label));
    if (!hit) throw new Error(`Pelajaran dengan label ${pattern} tidak ada di daftar materi`);
    return hit;
  }

  async sidebarVerdictTexts(): Promise<string[]> {
    return (await this.sidebarVerdicts.allInnerTexts()).map(norm);
  }

  async openLesson(courseSlug: string, lessonId: string): Promise<void> {
    await this.page.goto(`/learn/${courseSlug}/?lesson=${lessonId}`, { waitUntil: "domcontentloaded" });
    await expect(this.page.getByTestId("lesson-nav-link-course-detail").or(this.startButton).first()).toBeVisible();
  }

  // Quiz result texts shown in the lesson content area (everything outside the sidebar "Daftar Materi").
  async resultVerdictTexts(): Promise<string[]> {
    return this.page.evaluate(() => {
      const sidebar = document.querySelector('[data-testid="player-drawer-curriculum"]');
      const out: string[] = [];
      document.querySelectorAll("body *").forEach((el) => {
        if (sidebar?.contains(el)) return;
        if (el.children.length > 0) return;
        const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
        if (/^(Belum Lulus|Tidak Lulus|Lulus)$/.test(text)) out.push(text);
        // Pass banner on the result page: "Selamat, Anda Lulus!" → counted as "Lulus".
        else if (/^Selamat, Anda Lulus!?$/.test(text)) out.push("Lulus");
      });
      return out;
    });
  }

  // "Skor lulus: 50 poin" → 50
  async passingScore(): Promise<number> {
    const text = norm(await this.page.locator("body").innerText());
    const match = /Skor lulus:\s*(\d+)\s*poin/i.exec(text);
    if (!match) throw new Error('Teks "Skor lulus: N poin" tidak ditemukan di halaman Quiz');
    return Number(match[1]);
  }

  // "Pedagogik 40%" → 40
  async obtainedPercent(): Promise<number> {
    const match = /(\d+(?:[.,]\d+)?)%/.exec(norm((await this.scoreCompact.textContent()) ?? ""));
    if (!match) throw new Error("Persentase nilai Quiz tidak ditemukan (competency-scores-compact)");
    return Number(match[1].replace(",", "."));
  }
}
