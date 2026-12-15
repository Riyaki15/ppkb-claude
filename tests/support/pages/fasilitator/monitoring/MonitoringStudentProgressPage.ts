import type { Locator, Page, Response } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /fasilitator/monitoring/?tab=progres&course_id=<uuid>  (Admin + Fasilitator share this page).
// Self-contained on purpose (POM rule: no cross-page imports).

export interface StudentRow {
  name: string;
  email: string;
  noAkun: string;
  tglDaftar: string;
  progres: string;
  statusProgres: string;
  statusQuiz: string;
  statusKelulusan: string;
  nilaiQuiz: string;
  nilaiBenarSalah: string;
  nilaiPenugasan: string;
}

export interface CourseOption {
  value: string;
  text: string;
}

const MONITORING_PATH = "/fasilitator/monitoring/";
const EMPTY_TEXT = "Tidak ada peserta yang cocok dengan pencarian.";
const norm = (s: string) => s.replace(/\s+/g, " ").trim();

export class MonitoringStudentProgressPage {
  readonly page: Page;
  readonly courseSelect: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly headerCells: Locator;
  readonly bodyRows: Locator;
  readonly emptyNotice: Locator;

  constructor(page: Page) {
    this.page = page;
    this.courseSelect = page.locator('select[name="course_id"]');
    this.searchInput = page.getByTestId("progress-input-search");
    this.searchButton = page.getByTestId("progress-btn-search");
    this.headerCells = page.locator("table thead th");
    this.bodyRows = page.locator("table tbody tr");
    this.emptyNotice = page.getByText(EMPTY_TEXT);
  }

  private url(query: Record<string, string>): string {
    return `${MONITORING_PATH}?${new URLSearchParams(query).toString()}`;
  }

  async visit(): Promise<Response | null> {
    return this.page.goto(this.url({ tab: "progres" }), { waitUntil: "domcontentloaded" });
  }

  async visitCourse(courseId: string): Promise<void> {
    await this.page.goto(this.url({ tab: "progres", course_id: courseId }), { waitUntil: "domcontentloaded" });
    await this.waitForTable();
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
    const hit = options.find((o) => o.text.toLowerCase() === wanted);
    if (!hit) throw new Error(`Kursus "${name}" tidak ada di filter kursus`);
    return hit.value;
  }

  // Opens the monitoring table of a course by its exact name.
  async openCourse(name: string): Promise<void> {
    await this.visit();
    await this.visitCourse(await this.courseIdByName(name));
  }

  async waitForTable(): Promise<void> {
    await expect(this.bodyRows.first().or(this.emptyNotice)).toBeVisible();
  }

  async search(keyword: string): Promise<void> {
    await this.searchInput.fill(keyword);
    await this.searchButton.click();
    await this.page.waitForLoadState("domcontentloaded");
    await this.waitForTable();
  }

  async headers(): Promise<string[]> {
    return (await this.headerCells.allInnerTexts()).map(norm);
  }

  // Reads every visible row, mapping cells by the header text (column order independent).
  async readRows(): Promise<StudentRow[]> {
    await this.waitForTable();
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
          email: lines[2] ?? "",
          noAkun: at("no. akun"),
          tglDaftar: at("tgl daftar"),
          progres: at("progres"),
          statusProgres: at("status progres"),
          statusQuiz: at("status quiz"),
          statusKelulusan: at("status kelulusan"),
          nilaiQuiz: at("nilai quiz"),
          nilaiBenarSalah: at("nilai benar/salah"),
          nilaiPenugasan: at("nilai penugasan"),
        };
      });
  }

  async findRow(name: string): Promise<StudentRow> {
    const rows = await this.readRows();
    const hit = rows.find((r) => r.name.toLowerCase() === name.toLowerCase());
    if (!hit) throw new Error(`Peserta "${name}" tidak ada di tabel (baris terbaca: ${rows.length})`);
    return hit;
  }

  rowLocator(name: string): Locator {
    return this.bodyRows.filter({ hasText: name }).first();
  }

  detailLink(name: string): Locator {
    return this.rowLocator(name).getByRole("link", { name: "Lihat Detail" });
  }

  async openDetail(name: string): Promise<void> {
    await this.detailLink(name).click();
    await this.page.waitForURL(/\/students\//);
  }

  async hasEmptyNotice(): Promise<boolean> {
    return this.emptyNotice.isVisible();
  }

  paginationLink(pageNumber: number): Locator {
    return this.page.getByRole("link", { name: String(pageNumber), exact: true });
  }
}
