import type { Download, Locator, Page, Response } from "@playwright/test";

// URL: /instruktur/paket-soal/<paketId>/ (detail: "Kelola Soal" for own packages, "Lihat Soal (baca-saja)" for others).
// Kelola Soal actions (tambah/edit/hapus soal, ubah urutan, Pengaturan Paket, Import Excel, Salin dari paket lain) are
// modals served by htmx on this same page. Self-contained on purpose (POM rule: no cross-page imports).
const HX_SOAL_POST_RE = /\/instruktur\/hx\/paket\/paket-soal\/\d+\/(question|soal)\//;

export interface SoalRow {
  no: number;
  text: string;
  kategori: string;
  bobot: number | null;
  choices: string;
  raw: string;
}

export interface SoalInput {
  kategori: "Pedagogik" | "Profesional";
  text: string;
  choices: string[];
  keyIndex: number;
  points?: string;
}

export class InstrukturPaketSoalDetailPage {
  readonly page: Page;
  readonly pengaturanLink: Locator;
  readonly importButton: Locator;
  readonly copyFromButton: Locator;
  readonly addSoalLink: Locator;
  readonly previewLink: Locator;
  readonly backLink: Locator;
  readonly modal: Locator;

  constructor(page: Page) {
    this.page = page;
    this.pengaturanLink = page.getByTestId("paket-detail-link-pengaturan");
    this.importButton = page.getByTestId("paket-detail-btn-import");
    this.copyFromButton = page.getByTestId("paket-detail-btn-copy-from");
    this.addSoalLink = page.getByTestId("paket-detail-tamsoal");
    this.previewLink = page.getByTestId("paket-detail-link-preview");
    this.backLink = page.getByTestId("paket-detail-link-back");
    this.modal = page.locator("dialog[open], [role='dialog']").first();
  }

  async open(paketId: string): Promise<Response | null> {
    return this.page.goto(`/instruktur/paket-soal/${paketId}/`, { waitUntil: "domcontentloaded" });
  }

  async mainText(): Promise<string> {
    return (await this.page.locator("main").innerText()).replace(/\s+/g, " ").trim();
  }

  async modalText(): Promise<string> {
    return ((await this.modal.innerText().catch(() => "")) || "").replace(/\s+/g, " ").trim();
  }

  // "KELOLA SOAL" (own package) or "LIHAT SOAL (BACA-SAJA)" (someone else's package).
  async modeLabel(): Promise<string> {
    const text = await this.mainText();
    const m = text.match(/(KELOLA SOAL|LIHAT SOAL \(BACA-SAJA\))/i);
    return m ? m[1].toUpperCase() : "";
  }

  async creatorLabel(): Promise<string> {
    const text = await this.mainText();
    const m = text.match(/Pembuat:\s*(Admin|Instruktur \([^)]*\))/);
    return m ? m[1] : "";
  }

  // ---- soal list ----
  // Number from the "Semua N" tab (all soal in the package, ignoring paging).
  async totalSoal(): Promise<number> {
    const text = (await this.page.getByTestId("paket-detail-tab-all").innerText()).replace(/\s+/g, " ");
    return Number((text.match(/(\d+)/) ?? [])[1] ?? 0);
  }

  // One entry per soal on the current page: the block around each row's Edit button.
  async soalRows(): Promise<SoalRow[]> {
    await this.page.waitForLoadState("networkidle");
    return this.page.getByTestId("paket-detail-btn-edit").evaluateAll((btns) =>
      btns.map((btn) => {
        let el: HTMLElement | null = btn as HTMLElement;
        // Climb to the smallest ancestor whose text starts with the soal number ("1. ...").
        while (el && el.parentElement && !/^\s*\d+\.\s/.test(el.innerText)) {
          el = el.parentElement;
        }
        const raw = (el?.innerText ?? "").replace(/\s+/g, " ").trim();
        const head = raw.match(/^(\d+)\.\s+(.*?)\s+(Pedagogik|Profesional)\b/);
        const bobot = raw.match(/Bobot nilai:\s*(\d+)%/);
        const choices = raw.match(/\bA\s.*$/);
        return {
          no: head ? Number(head[1]) : 0,
          text: head ? head[2].trim() : raw,
          kategori: head ? head[3] : "",
          bobot: bobot ? Number(bobot[1]) : null,
          choices: choices ? choices[0] : "",
          raw,
        };
      }),
    );
  }

  private soalPost(): Promise<Response> {
    return this.page.waitForResponse((r) => r.request().method() === "POST" && HX_SOAL_POST_RE.test(r.url()));
  }

  // ---- tambah / edit soal ----
  async openAddForm(): Promise<void> {
    await this.addSoalLink.first().click();
    await this.page.locator("#pq-kategori").waitFor();
  }

  async fillSoalForm(input: Partial<SoalInput> & { clear?: boolean }): Promise<void> {
    if (input.kategori) await this.page.locator("#pq-kategori").selectOption({ label: input.kategori });
    if (input.text !== undefined) {
      const editor = this.page.locator(".ck-editor__editable").first();
      await editor.click();
      if (input.clear) await this.page.keyboard.press("Control+A");
      await this.page.keyboard.type(input.text);
    }
    const choiceInputs = this.page.getByTestId("paket-question-form-input-choice");
    for (const [i, value] of (input.choices ?? []).entries()) {
      await choiceInputs.nth(i).fill(value);
    }
    if (input.keyIndex !== undefined) await this.page.getByTestId("paket-question-form-radio-key").nth(input.keyIndex).check();
    if (input.points !== undefined) await this.page.getByTestId("paket-question-form-input-points").fill(input.points);
  }

  // Saves the open soal form; resolves with the POST response once the page has settled.
  async submitSoalForm(): Promise<Response> {
    const post = this.soalPost();
    await this.page.getByTestId("paket-question-form-btn-submit").click();
    const res = await post;
    // On success the form closes through an hx-redirect; on validation failure it stays open.
    await this.page.locator("#pq-kategori").waitFor({ state: "detached", timeout: 5_000 }).catch(() => undefined);
    await this.page.waitForLoadState("networkidle");
    return res;
  }

  async cancelSoalForm(): Promise<void> {
    await this.page.getByTestId("paket-question-form-btn-batal").click();
  }

  async addSoal(input: SoalInput): Promise<void> {
    await this.openAddForm();
    await this.fillSoalForm(input);
    await this.submitSoalForm();
  }

  async openEditSoal(index: number): Promise<void> {
    await this.page.getByTestId("paket-detail-btn-edit").nth(index).click();
    await this.page.locator("#pq-kategori").waitFor();
  }

  async editorText(): Promise<string> {
    return (await this.page.locator(".ck-editor__editable").first().innerText()).trim();
  }

  async keyIndexChecked(): Promise<number> {
    const radios = this.page.getByTestId("paket-question-form-radio-key");
    for (let i = 0; i < (await radios.count()); i += 1) {
      if (await radios.nth(i).isChecked()) return i;
    }
    return -1;
  }

  // Stored values of the soal shown in the open edit form.
  async readForm(): Promise<{ choices: string[]; keyIndex: number; explanation: string }> {
    const choices = await this.page
      .getByTestId("paket-question-form-input-choice")
      .evaluateAll((els) => els.map((e) => (e as HTMLInputElement).value));
    return { choices, keyIndex: await this.keyIndexChecked(), explanation: await this.page.locator("#pq-explanation").inputValue() };
  }

  // ---- hapus soal ----
  async openDeleteSoal(index: number): Promise<void> {
    await this.page.getByTestId("paket-detail-btn-delete").nth(index).click();
    await this.page.getByTestId("kompetensi-confirm-btn-submit").waitFor();
  }

  async cancelDeleteSoal(): Promise<void> {
    await this.page.getByTestId("kompetensi-confirm-btn-batal").click();
  }

  async confirmDeleteSoal(): Promise<void> {
    const post = this.soalPost();
    await this.page.getByTestId("kompetensi-confirm-btn-submit").click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }

  // ---- ubah urutan ----
  async moveDown(index: number): Promise<void> {
    const post = this.soalPost();
    await this.page.getByTestId("paket-detail-btn-move-down").nth(index).click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }

  async moveUp(index: number): Promise<void> {
    const post = this.soalPost();
    await this.page.getByTestId("paket-detail-btn-move-up").nth(index).click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }

  // ---- Pengaturan Paket (same form as the Edit modal on the list page) ----
  async openPengaturan(): Promise<void> {
    await this.pengaturanLink.click();
    await this.page.locator("#paket-name").waitFor();
  }

  async savePengaturan(): Promise<Response> {
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && /\/instruktur\/paket-soal\/\d+\/edit\//.test(r.url()));
    await this.page.locator("#paket-modal-body").getByRole("button", { name: "Simpan" }).click();
    const res = await post;
    await this.page.waitForLoadState("networkidle");
    return res;
  }

  async closePengaturan(): Promise<void> {
    await this.page.locator("#paket-modal-body").getByRole("button", { name: "Batal" }).click();
  }

  // ---- Import Excel ----
  async openImport(): Promise<void> {
    await this.importButton.click();
    await this.page.getByTestId("paket-import-input-file").waitFor({ state: "attached" });
  }

  async downloadTemplate(): Promise<Download> {
    const [download] = await Promise.all([this.page.waitForEvent("download"), this.page.getByTestId("paket-import-link-template").click()]);
    return download;
  }

  async uploadImportFile(name: string, buffer: Buffer): Promise<string> {
    await this.page.getByTestId("paket-import-input-file").setInputFiles({
      name,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      buffer,
    });
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && /\/paket-soal\/\d+\/import\//.test(r.url()));
    await this.page.getByTestId("paket-import-btn-baca").click();
    await post;
    await this.page.getByTestId("paket-import-btn-import").waitFor();
    return this.modalText();
  }

  async confirmImport(mode: "append" | "replace" = "append"): Promise<void> {
    await this.page.getByTestId(`paket-import-mode-${mode}`).check();
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && /\/paket-soal\/\d+\/import\//.test(r.url()));
    await this.page.getByTestId("paket-import-btn-import").click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }

  // ---- Salin dari paket lain ----
  async openCopyFrom(): Promise<void> {
    await this.copyFromButton.click();
    await this.page.getByTestId("paket-copy-btn-submit").waitFor();
  }

  // Sources offered in the modal: id, label text ("<name> <code> · <kind> <n> soal").
  async copySources(): Promise<Array<{ id: string; label: string; soal: number }>> {
    return this.page.locator('[data-testid^="paket-copy-radio-"]').evaluateAll((radios) =>
      radios.map((r) => {
        const label = (r.closest("label") as HTMLElement | null)?.innerText.replace(/\s+/g, " ").trim() ?? "";
        const n = label.match(/(\d+)\s+soal/);
        return { id: (r.getAttribute("data-testid") ?? "").replace("paket-copy-radio-", ""), label, soal: n ? Number(n[1]) : 0 };
      }),
    );
  }

  async copyFromSource(sourceId: string): Promise<void> {
    await this.page.getByTestId(`paket-copy-radio-${sourceId}`).check();
    const post = this.page.waitForResponse((r) => r.request().method() === "POST" && /\/copy-from\//.test(r.url()));
    await this.page.getByTestId("paket-copy-btn-submit").click();
    await post;
    await this.page.waitForLoadState("networkidle");
  }
}
