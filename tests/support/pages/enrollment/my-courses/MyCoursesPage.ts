// URL: /enrollment/my-courses/
import type { Locator, Page } from "@playwright/test";

export class MyCoursesPage {
  constructor(private readonly page: Page) {}

  async visit(): Promise<void> {
    await this.page.goto("/enrollment/my-courses/");
  }

  // Exact title match: several course titles share the same prefix.
  card(title: string): Locator {
    return this.page
      .getByRole("article")
      .filter({
        has: this.page.getByRole("link", { name: title, exact: true }),
      });
  }

  certificateLink(title: string): Locator {
    return this.card(title).getByRole("link", {
      name: "Sertifikat",
      exact: true,
    });
  }
}
