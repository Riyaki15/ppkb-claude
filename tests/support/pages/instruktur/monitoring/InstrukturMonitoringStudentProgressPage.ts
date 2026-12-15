import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /instruktur/monitoring/?tab=progres&course_id=<uuid>&bundle_id=<uuid>
// The Instruktur view is per Materi (bundle): column "Progres Materi", no search box, no "Lihat Detail".
// Self-contained on purpose (POM rule: no cross-page imports).

export interface InstrukturStudentRow {
  name: string;
  progresMateri: string;
  statusProgres: string;
  statusQuiz: string;
  statusKelulusan: string;
  nilaiQuiz: string;
}

const MONITORING_PATH = "/instruktur/monitoring/";
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

export class InstrukturMonitoringStudentProgressPage {
  readonly page: Page;
  readonly courseSelect: Locator;
  readonly bundleSelect: Locator;
  readonly headerCells: Locator;
  readonly bodyRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.courseSelect = page.locator('select[name="course_id"]');
    this.bundleSelect = page.locator('select[name="bundle_id"]');
    this.headerCells = page.locator("table thead th");
    this.bodyRows = page.locator("table tbody tr");
  }

  private url(query: Record<string, string>): string {
    return `${MONITORING_PATH}?${new URLSearchParams(query).toString()}`;
  }

  async visit(): Promise<void> {
    await this.page.goto(this.url({ tab: "progres" }), { waitUntil: "domcontentloaded" });
  }

  async courseIdByName(name: string): Promise<string> {
    const options = await this.courseSelect
      .locator("option")
      .evaluateAll((els) =>
        els.map((el) => ({ value: (el as HTMLOptionElement).value, text: (el.textContent ?? "").trim() })),
      );
    const hit = options.find((o) => o.value && o.text.toLowerCase() === name.trim().toLowerCase());
    if (!hit) throw new Error(`Kursus "${name}" tidak ada di filter kursus Instruktur`);
    return hit.value;
  }

  async bundleIds(): Promise<string[]> {
    const values = await this.bundleSelect
      .locator("option")
      .evaluateAll((els) => els.map((el) => (el as HTMLOptionElement).value));
    return values.filter(Boolean);
  }

  async visitCourse(courseId: string): Promise<void> {
    await this.page.goto(this.url({ tab: "progres", course_id: courseId }), { waitUntil: "domcontentloaded" });
  }

  async visitBundle(courseId: string, bundleId: string): Promise<void> {
    await this.page.goto(this.url({ tab: "progres", course_id: courseId, bundle_id: bundleId }), {
      waitUntil: "domcontentloaded",
    });
    await expect(this.bodyRows.first()).toBeVisible();
  }

  async headers(): Promise<string[]> {
    return (await this.headerCells.allInnerTexts()).map(norm);
  }

  async readRows(): Promise<InstrukturStudentRow[]> {
    await expect(this.bodyRows.first()).toBeVisible();
    const headers = (await this.headers()).map((h) => h.toLowerCase());
    const cells: string[][] = await this.bodyRows.evaluateAll((trs) =>
      trs.map((tr) => Array.from(tr.querySelectorAll("td")).map((td) => (td as HTMLElement).innerText)),
    );
    const idx = (h: string) => headers.indexOf(h);
    return cells
      .filter((c) => c.length >= headers.length - 1)
      .map((c) => {
        const at = (h: string) => norm(c[idx(h)] ?? "");
        const lines = (c[idx("peserta")] ?? "").split("\n").map(norm).filter(Boolean);
        return {
          name: lines[1] ?? lines[0] ?? "",
          progresMateri: at("progres materi"),
          statusProgres: at("status progres"),
          statusQuiz: at("status quiz"),
          statusKelulusan: at("status kelulusan"),
          nilaiQuiz: at("nilai quiz"),
        };
      });
  }
}
