import type { Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=diskusi[&course_id=<uuid>]
// Raw navigation for access-control checks: the caller decides the exact query string and gets the response back
// untouched (no waiting for content, so denied pages such as 403/404 are fine).
// The same markup (select[name=course_id], "Total Diskusi" card, per-materi discussion lists) is served by
// /fasilitator/monitoring/ (Admin + Fasilitator), so `basePath` is configurable. Self-contained on purpose (POM rule:
// no cross-page imports).
const INSTRUKTUR_PATH = "/instruktur/monitoring/";
const TOTAL_RE = /(\d+)\s+total diskusi/i;
const MATERI_COUNT_RE = /\((\d+)\s+diskusi\)/gi;
const NO_DISCUSSION_TEXT = "Belum ada diskusi di materi ini.";

export interface SelectOption {
  value: string;
  text: string;
}

export interface ForumSnapshot {
  jenjang: string;
  total: number | null;
  materiCounts: number[];
  items: string[];
}

export class InstrukturMonitoringForumAccessPage {
  readonly page: Page;
  readonly basePath: string;
  readonly courseSelect: Locator;
  readonly forumTab: Locator;
  readonly jenjangLabel: Locator;
  readonly noDiscussionText: Locator;
  readonly discussionItems: Locator;

  constructor(page: Page, basePath: string = INSTRUKTUR_PATH) {
    this.page = page;
    this.basePath = basePath;
    this.courseSelect = page.locator('select[name="course_id"]');
    this.forumTab = page.getByRole("link", { name: "Forum Tanya Jawab" });
    this.jenjangLabel = page.getByTestId("monitoring-course-jenjang");
    this.noDiscussionText = page.getByText(NO_DISCUSSION_TEXT);
    // Instruktur wraps the items in div#disc-list-<id>.space-y-3, Admin/Fasilitator in a plain div.space-y-3 (no id).
    this.discussionItems = page.locator("main div.space-y-3 > div.rounded-3xl");
  }

  // `rawQuery` is appended as-is so payloads such as `' OR '1'='1` reach the server unmodified.
  async open(rawQuery: string = "tab=diskusi"): Promise<Response | null> {
    return this.page.goto([this.basePath, rawQuery].join("?"), { waitUntil: "domcontentloaded" });
  }

  async openCourse(courseId: string): Promise<Response | null> {
    return this.open(`tab=diskusi&course_id=${courseId}`);
  }

  // Options of the hidden native select: the full set the role may pick from.
  async courseOptions(): Promise<SelectOption[]> {
    const options = await this.courseSelect
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").replace(/\s+/g, " ").trim() })),
      );
    return options.filter((o) => o.value !== "");
  }

  async selectedCourseValue(): Promise<string> {
    return this.courseSelect.evaluate((el) => (el as HTMLSelectElement).value);
  }

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }

  private async mainText(): Promise<string> {
    return (await this.page.locator("main").first().innerText()).replace(/\s+/g, " ").trim();
  }

  // Number shown on the "Total Diskusi" card; null when the forum content is not rendered at all.
  async totalDiskusi(): Promise<number | null> {
    const match = (await this.bodyText()).match(TOTAL_RE);
    return match ? Number(match[1]) : null;
  }

  // "(N diskusi)" counter of every materi, in page order.
  async materiCounts(): Promise<number[]> {
    return [...(await this.mainText()).matchAll(MATERI_COUNT_RE)].map((m) => Number(m[1]));
  }

  async discussionTexts(): Promise<string[]> {
    const texts: string[] = await this.discussionItems.evaluateAll((els) =>
      els.map((el) => ((el as HTMLElement).innerText ?? "").replace(/\s+/g, " ").trim()),
    );
    return texts.filter(Boolean);
  }

  // Comparable view of a forum page (case-insensitive: Admin layout upper-cases some labels via CSS).
  async snapshot(): Promise<ForumSnapshot> {
    const jenjang = (await this.jenjangLabel.count()) > 0 ? (await this.jenjangLabel.innerText()).replace(/\s+/g, " ").trim() : "";
    return {
      jenjang: jenjang.toLowerCase(),
      total: await this.totalDiskusi(),
      materiCounts: await this.materiCounts(),
      items: (await this.discussionTexts()).map((t) => t.toLowerCase()),
    };
  }
}
