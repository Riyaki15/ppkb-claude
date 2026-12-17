import type { Locator, Page, Response } from "@playwright/test";

// URL: /fasilitator/monitoring/?tab=asesmen[&course_id=<uuid>][&quiz_id=<uuid>][&q=<text>][&page=<n>]
// Monitoring → Asesmen for Admin and Fasilitator (the reference view of ticket 00163N). Self-contained on
// purpose (POM rule: no cross-page imports); the Instruktur counterpart lives under pages/instruktur/monitoring/.

export interface SelectOption {
  value: string;
  text: string;
}

export class MonitoringAsesmenPage {
  readonly page: Page;
  readonly asesmenTab: Locator;
  readonly courseSelect: Locator;
  readonly quizSelect: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly headerCells: Locator;

  constructor(page: Page) {
    this.page = page;
    this.asesmenTab = page.getByTestId("monitoring-link-asesmen");
    this.courseSelect = page.locator("#assessment-course");
    this.quizSelect = page.getByTestId("assessment-select-quiz-id");
    this.table = page.getByTestId("assessment-table");
    this.rows = page.getByTestId("assessment-row");
    this.headerCells = this.table.locator("thead th");
  }

  async visit(): Promise<Response | null> {
    return this.page.goto("/fasilitator/monitoring/", { waitUntil: "domcontentloaded" });
  }

  async open(rawQuery: string): Promise<Response | null> {
    return this.page.goto(`/fasilitator/monitoring/?${rawQuery}`, { waitUntil: "domcontentloaded" });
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

  async bodyText(): Promise<string> {
    return (await this.page.locator("body").innerText()).replace(/\s+/g, " ").trim();
  }
}
