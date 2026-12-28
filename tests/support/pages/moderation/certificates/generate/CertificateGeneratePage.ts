// URL: /moderation/certificates/generate/
// The submit button is intentionally not exposed: issuing a certificate cannot be undone.
import { expect, type Locator, type Page } from "@playwright/test";

export class CertificateGeneratePage {
  readonly courseSelect: Locator;
  readonly eligibleList: Locator;
  readonly csrfToken: Locator;

  constructor(private readonly page: Page) {
    this.courseSelect = page.getByTestId("cert-generate-select-course-id");
    this.eligibleList = page.locator("#eligible-students");
    this.csrfToken = page
      .getByTestId("cert-generate-form-submit")
      .locator('input[name="csrfmiddlewaretoken"]');
  }

  async visit(): Promise<void> {
    await this.page.goto("/moderation/certificates/generate/");
  }

  async selectCourse(title: string): Promise<void> {
    const loaded = this.page.waitForResponse((r) =>
      r.url().includes("/hx/certificates/eligible-students/"),
    );
    await this.courseSelect.selectOption({ label: title });
    expect((await loaded).ok(), "eligible list request").toBeTruthy();
    // Guards the negative assertions against passing on an empty, not yet rendered list.
    await expect(this.eligibleList).toContainText(
      /Pilih Semua|Tidak ada peserta yang eligible/,
    );
  }
}
