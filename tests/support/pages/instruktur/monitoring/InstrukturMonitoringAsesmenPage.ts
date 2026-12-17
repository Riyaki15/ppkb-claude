import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=asesmen[&course_id=<uuid>][&quiz_id=<uuid>][&q=<text>][&page=<n>]
// Monitoring → Asesmen for the Instruktur role (ticket 00163N). Self-contained on purpose (POM rule: no
// cross-page imports); the Admin/Fasilitator counterpart lives under pages/fasilitator/monitoring/.

export interface SelectOption {
  value: string;
  text: string;
}

export class InstrukturMonitoringAsesmenPage {
  readonly page: Page;
  readonly asesmenTab: Locator;
  readonly courseSelect: Locator;
  readonly courseCombo: Locator;
  readonly quizSelect: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly exportLink: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly headerCells: Locator;
  readonly info: Locator;
  readonly selectCoursePrompt: Locator;
  readonly nextLink: Locator;
  readonly forms: Locator;

  constructor(page: Page) {
    this.page = page;
    this.asesmenTab = page.getByTestId("monitoring-link-asesmen");
    // The real <select> is visually hidden (sr-only) behind a searchable combobox; options are read from it.
    this.courseSelect = page.locator("#assessment-course");
    this.courseCombo = page.locator("#assessment-course-search");
    this.quizSelect = page.getByTestId("assessment-select-quiz-id");
    this.searchInput = page.getByTestId("assessment-input-search");
    this.searchButton = page.getByTestId("assessment-btn-search");
    this.exportLink = page.getByTestId("assessment-link-export");
    this.table = page.getByTestId("assessment-table");
    this.rows = page.getByTestId("assessment-row");
    this.headerCells = this.table.locator("thead th");
    this.info = page.getByTestId("assessment-info");
    this.selectCoursePrompt = page.getByText("Pilih pelatihan untuk melihat data asesmen peserta.");
    this.nextLink = page.getByTestId("pagination-link-selanjutnya");
    this.forms = page.locator("main form");
  }

  // `rawQuery` is appended as-is so payloads such as `' OR '1'='1` reach the server unmodified.
  async open(rawQuery: string): Promise<Response | null> {
    return this.page.goto(`/instruktur/monitoring/?${rawQuery}`, { waitUntil: "domcontentloaded" });
  }

  // Opens the Monitoring landing page and clicks the Asesmen tab like a user would.
  async openViaTab() {
    await this.page.goto("/instruktur/monitoring/", { waitUntil: "domcontentloaded" });
    await expect(this.asesmenTab).toBeVisible();
    await Promise.all([this.page.waitForURL(/[?&]tab=asesmen/), this.asesmenTab.click()]);
    await this.page.waitForLoadState("domcontentloaded");
  }

  // Picks a course through the searchable combobox (type the title, click the option).
  async pickCourse(title: string) {
    await this.courseCombo.click();
    await this.courseCombo.fill(title);
    await Promise.all([
      this.page.waitForURL(/[?&]course_id=/),
      this.page.getByRole("option", { name: title, exact: true }).click(),
    ]);
    await this.page.waitForLoadState("domcontentloaded");
  }

  async courseOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.courseSelect);
  }

  async quizOptions(): Promise<SelectOption[]> {
    return this.optionsOf(this.quizSelect);
  }

  private async optionsOf(select: Locator): Promise<SelectOption[]> {
    const all = await select
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").trim() })),
      );
    return all.filter((o) => o.value !== "");
  }

  async headers(): Promise<string[]> {
    return (await this.headerCells.allInnerTexts()).map((h) => h.replace(/\s+/g, " ").trim());
  }

  async rowCount(): Promise<number> {
    return this.rows.count();
  }

  async rowTexts(): Promise<string[]> {
    return (await this.rows.allInnerTexts()).map((t) => t.replace(/\s+/g, " ").trim());
  }

  // Participant name = second cell of each row (NO | NAMA | NO. AKUN | ...).
  async participantNames(): Promise<string[]> {
    const names = await this.rows.evaluateAll((trs) =>
      trs.map((tr) => ((tr.querySelectorAll("td")[1] as HTMLElement | undefined)?.innerText ?? "").replace(/\s+/g, " ").trim()),
    );
    return names.filter(Boolean);
  }

  // Stat cards: Peserta, Sudah submit, Belum submit, Rata-rata nilai.
  async statTexts(): Promise<string[]> {
    const ids = ["total", "submitted", "unsubmitted", "average"];
    const out: string[] = [];
    for (const id of ids) {
      const el = this.page.getByTestId(`assessment-stat-${id}`);
      out.push((await el.count()) > 0 ? (await el.innerText()).replace(/\s+/g, " ").trim() : "");
    }
    return out;
  }

  async search(term: string) {
    await this.searchInput.fill(term);
    await Promise.all([this.page.waitForURL(/[?&]q=/), this.searchButton.click()]);
    await this.page.waitForLoadState("domcontentloaded");
  }

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }
}
