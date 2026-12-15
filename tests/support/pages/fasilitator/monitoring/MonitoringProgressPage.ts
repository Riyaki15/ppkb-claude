import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

export interface JenjangRow {
  label: string;
  count: number;
  percent: number;
}

export interface JenjangDistribution {
  scope: string;
  total: number;
  rows: JenjangRow[];
}

export interface SiagaCard {
  scope: string;
  countText: string | null;
  count: number | null;
  syncedAt: string | null;
  pending: boolean;
  failed: boolean;
  text: string;
}

export interface CourseOption {
  value: string;
  text: string;
}

const MONITORING_PATH = "/fasilitator/monitoring/";
const ROW_COUNT_RE = /(\d[\d.,]*)\s+peserta\s+\(([\d.,]+)%\)/i;
const toInt = (s: string) => Number.parseInt(s.replace(/[.,]/g, ""), 10);

export class MonitoringProgressPage {
  readonly page: Page;
  readonly distribution: Locator;
  readonly scope: Locator;
  readonly total: Locator;
  readonly rows: Locator;
  readonly courseJenjang: Locator;
  readonly totalPesertaStat: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly courseSelect: Locator;
  readonly siaga: Locator;
  readonly siagaScope: Locator;
  readonly siagaCount: Locator;
  readonly siagaSyncedAt: Locator;
  readonly siagaPending: Locator;
  readonly siagaFailed: Locator;

  constructor(page: Page) {
    this.page = page;
    this.siaga = page.getByTestId("dashboard-monitoring-siaga-verval");
    this.siagaScope = page.getByTestId("dashboard-monitoring-siaga-verval-scope");
    this.siagaCount = page.getByTestId("dashboard-monitoring-siaga-verval-count");
    this.siagaSyncedAt = page.getByTestId("dashboard-monitoring-siaga-verval-synced-at");
    this.siagaPending = page.getByTestId("dashboard-monitoring-siaga-verval-pending");
    this.siagaFailed = page.getByTestId("dashboard-monitoring-siaga-verval-failed");
    this.distribution = page.getByTestId("dashboard-monitoring-jenjang-distribution");
    this.scope = page.getByTestId("dashboard-monitoring-jenjang-scope");
    this.total = page.getByTestId("dashboard-monitoring-jenjang-total");
    this.rows = page.getByTestId(/^dashboard-monitoring-jenjang-row-\d+$/);
    this.courseJenjang = page.getByTestId("monitoring-course-jenjang");
    // Independent "Total Peserta" stat card (not the distribution card) — used as manual cross-check.
    this.totalPesertaStat = page.locator('div:has(> p:text-is("Total Peserta")) > p').first();
    this.searchInput = page.getByTestId("progress-input-search");
    this.searchButton = page.getByTestId("progress-btn-search");
    this.courseSelect = page.locator('select[name="course_id"]');
  }

  async visit(): Promise<Response | null> {
    return this.page.goto(this.url({ tab: "progres" }), { waitUntil: "domcontentloaded" });
  }

  async visitCourse(courseId: string): Promise<Response | null> {
    return this.page.goto(this.url({ tab: "progres", course_id: courseId }), { waitUntil: "domcontentloaded" });
  }

  // Page path is /fasilitator/monitoring/ — the tab and course are query params.
  private url(query: Record<string, string>): string {
    return `${MONITORING_PATH}?${new URLSearchParams(query).toString()}`;
  }

  async courseOptions(): Promise<CourseOption[]> {
    const options = await this.courseSelect
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").trim() })),
      );
    return options.filter((o) => o.value !== "");
  }

  async courseIdByName(name: string): Promise<string> {
    const options = await this.courseOptions();
    const wanted = name.trim().toLowerCase();
    const hit =
      options.find((o) => o.text.toLowerCase() === wanted) ??
      options.find((o) => o.text.toLowerCase().includes(wanted));
    if (!hit) throw new Error(`Kursus "${name}" tidak ada di filter kursus`);
    return hit.value;
  }

  async search(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  async readDistribution(): Promise<JenjangDistribution> {
    await expect(this.distribution).toBeVisible();
    const scope = ((await this.scope.textContent()) ?? "").trim();
    const total = toInt(((await this.total.textContent()) ?? "").trim());

    const count = await this.rows.count();
    const rows: JenjangRow[] = [];
    for (let i = 0; i < count; i++) {
      const row = this.rows.nth(i);
      const label = ((await row.locator("span").nth(0).textContent()) ?? "").trim();
      const valueText = ((await row.locator("span").nth(1).textContent()) ?? "").trim();
      const match = ROW_COUNT_RE.exec(valueText);
      if (!match) throw new Error(`Format baris distribusi tidak dikenali: "${label}" / "${valueText}"`);
      rows.push({ label, count: toInt(match[1]), percent: Number.parseFloat(match[2].replace(",", ".")) });
    }
    return { scope, total, rows };
  }

  // SIAGA card ("Jumlah Peserta PAI SIAGA"). Has either a count, or pending/failed status messages.
  async readSiaga(): Promise<SiagaCard> {
    await expect(this.siaga).toBeVisible();
    const text = ((await this.siaga.textContent()) ?? "").replace(/\s+/g, " ").trim();
    const scope = ((await this.siagaScope.textContent()) ?? "").trim();
    const hasCount = (await this.siagaCount.count()) > 0;
    const countText = hasCount ? ((await this.siagaCount.textContent()) ?? "").trim() : null;
    const syncedAt = (await this.siagaSyncedAt.count()) > 0 ? ((await this.siagaSyncedAt.textContent()) ?? "").trim() : null;
    return {
      scope,
      countText,
      count: countText === null ? null : toInt(countText),
      syncedAt,
      pending: (await this.siagaPending.count()) > 0,
      failed: (await this.siagaFailed.count()) > 0,
      text,
    };
  }

  async readTotalPesertaStat(): Promise<number> {
    return toInt(((await this.totalPesertaStat.textContent()) ?? "").trim());
  }
}
