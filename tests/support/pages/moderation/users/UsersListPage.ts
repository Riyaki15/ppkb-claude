import type { Locator, Page } from "@playwright/test";
import { expect } from "@playwright/test";

// URL: /moderation/users/ (admin user list)
const USERS_PATH = "/moderation/users/";

export class UsersListPage {
  readonly page: Page;
  readonly searchInput: Locator;
  readonly addInstrukturLink: Locator;

  constructor(page: Page) {
    this.page = page;
    this.searchInput = page.getByPlaceholder(/Cari nama, email/i);
    this.addInstrukturLink = page.getByRole("link", { name: /Tambah Instruktur/i });
  }

  async visit() {
    await this.page.goto(USERS_PATH, { waitUntil: "domcontentloaded" });
    await expect(this.searchInput).toBeVisible();
  }

  // Searches by free text (name / email) and waits for the filtered list to load.
  async search(term: string) {
    await this.searchInput.fill(term);
    await Promise.all([this.page.waitForURL(/[?&]q=/), this.searchInput.press("Enter")]);
    await this.page.waitForLoadState("domcontentloaded");
  }

  rowByEmail(email: string): Locator {
    return this.page.getByRole("row").filter({ hasText: email });
  }

  // Opens "Edit Profil" of the row that contains the given email and returns the edit URL.
  async openEditFor(email: string): Promise<string> {
    const row = this.rowByEmail(email);
    await expect(row).toHaveCount(1);
    await row.getByRole("link", { name: "Edit Profil" }).click();
    await this.page.waitForURL(/\/moderation\/users\/[^/]+\/edit\/$/);
    return this.page.url();
  }
}
