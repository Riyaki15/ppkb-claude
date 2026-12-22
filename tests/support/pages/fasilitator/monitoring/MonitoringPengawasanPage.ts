import type { Locator, Page, Response } from "@playwright/test";

// URL: /fasilitator/monitoring/?tab=pengawasan[&course_id=<uuid>][&quiz_id=<uuid>][&q=<text>]
// Monitoring → Pengawasan as seen by the Admin (reference behaviour for ticket 00163P). Self-contained on
// purpose (POM rule: no cross-page imports); the Instruktur counterpart lives under pages/instruktur/monitoring/.

export interface CourseOption {
  value: string;
  text: string;
}

export interface SupervisionRow {
  name: string;
  email: string;
  noAkun: string;
  jenjang: string;
  status: string;
  text: string;
}

export class MonitoringPengawasanPage {
  readonly page: Page;
  readonly pengawasanTab: Locator;
  readonly courseSelect: Locator;
  readonly quizSelect: Locator;
  readonly searchInput: Locator;
  readonly bodyRows: Locator;
  readonly headerCells: Locator;
  readonly attemptButtons: Locator;
  readonly timeline: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pengawasanTab = page.getByTestId("dashboard-fasilitator-monitoring-link-pengawasan");
    this.courseSelect = page.locator('select[name="course_id"]');
    this.quizSelect = page.locator('select[name="quiz_id"]');
    this.searchInput = page.locator('input[name="q"]');
    this.bodyRows = page.locator("table tbody tr");
    this.headerCells = page.locator("table thead th");
    this.attemptButtons = page.getByTestId("dashboard-fasilitator-monitoring-btn-attempt-timeline");
    this.timeline = page.getByTestId("supervision-timeline");
  }

  // `rawQuery` is appended as-is so payloads reach the server unmodified.
  async open(rawQuery = "tab=pengawasan"): Promise<Response | null> {
    return this.page.goto(`/fasilitator/monitoring/?${rawQuery}`, { waitUntil: "domcontentloaded" });
  }

  async openHome(): Promise<Response | null> {
    return this.page.goto("/fasilitator/monitoring/", { waitUntil: "domcontentloaded" });
  }

  async openCourse(courseId: string): Promise<Response | null> {
    return this.open(`tab=pengawasan&course_id=${courseId}`);
  }

  async courseOptions(): Promise<CourseOption[]> {
    const options = await this.courseSelect
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").replace(/\s+/g, " ").trim() })),
      );
    return options.filter((o) => o.value !== "");
  }

  async quizOptionTexts(): Promise<string[]> {
    return this.quizSelect.locator("option").evaluateAll((els) => els.map((el) => (el.textContent ?? "").replace(/\s+/g, " ").trim()));
  }

  async labelTexts(): Promise<string[]> {
    return (await this.page.locator("main label").allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  }

  async headers(): Promise<string[]> {
    return (await this.headerCells.allInnerTexts()).map((h) => h.replace(/\s+/g, " ").trim().toUpperCase());
  }

  async rows(): Promise<SupervisionRow[]> {
    return this.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => {
        const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
        const cells = Array.from(tr.querySelectorAll("td"));
        const identity = cells[0]?.querySelectorAll("p") ?? [];
        return {
          name: norm(identity[0]?.textContent),
          email: norm(identity[1]?.textContent),
          noAkun: norm(cells[1]?.textContent),
          // Column order since ticket 0016C1: PESERTA, NO. AKUN, JENJANG, MULAI, STATUS, ...
          jenjang: norm(cells[2]?.textContent),
          status: norm(cells[4]?.textContent),
          text: norm((tr as HTMLElement).innerText),
        };
      }),
    );
  }

  // Pagination link of the Pengawasan table (25 rows per page); waits for the page query to apply.
  async clickPage(n: number): Promise<void> {
    await this.page.locator(`a[href*="page=${n}"]`).first().click();
    await this.page.waitForURL(new RegExp(`[?&]page=${n}`));
  }

  async openFirstAttempt(): Promise<void> {
    const events = this.page.waitForResponse((r) => /\/attempt\/[0-9a-f-]+\/events\//.test(r.url()));
    await this.attemptButtons.first().click();
    await events;
    await this.timeline.waitFor({ state: "visible" });
  }

  async openAttemptAt(index: number): Promise<void> {
    const events = this.page.waitForResponse((r) => /\/attempt\/[0-9a-f-]+\/events\//.test(r.url()));
    await this.attemptButtons.nth(index).click();
    await events;
    await this.timeline.waitFor({ state: "visible" });
  }

  async timelineText(): Promise<string> {
    return (await this.timeline.innerText()).replace(/\s+/g, " ").trim();
  }
}
