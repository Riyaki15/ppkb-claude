import { expect, test, type Browser, type Page } from "@playwright/test";
import { authStatePath, type Role } from "../helpers/auth-state";
import { MyCoursesPage } from "../pages/enrollment/my-courses/MyCoursesPage";
import { CertificateGeneratePage } from "../pages/moderation/certificates/generate/CertificateGeneratePage";

const SHOTS =
  "./results/tests/0017-guard-sertifikat-kuis-gagal-test/screenshots";
const PENDING_TEXT = "Lulus, sertifikat dalam proses";
const NOT_ISSUED = "Sertifikat Belum Diterbitkan";

const PASSED = {
  email: "rakibpeserta@yopmail.com",
  course: "Pretest PPKB PAI",
};
const FAILED = {
  email: "rakibpeserta2@yopmail.com",
  name: "Rakib Peserta 2",
  course: "Kursus DASMEN SD 14Des 2026",
  slug: "kursus-dasmen-sd-14des-2026",
};
const UNFINISHED_QUIZ_FAILED = "Kursus DASMEN SD 14Des 2026 4";
const UNFINISHED_NO_ATTEMPT = "Kursus DASMEN SD 14Des 2026 3";

type Args = { page: Page; browser: Browser };

// Opens a second session next to the test's own page (admin + participant in one TC).
async function withRole(
  browser: Browser,
  role: Role,
  run: (page: Page) => Promise<void>,
) {
  const context = await browser.newContext({
    storageState: authStatePath(role),
  });
  try {
    await run(await context.newPage());
  } finally {
    await context.close();
  }
}

async function expectNotEligible(
  browser: Browser,
  course: string,
): Promise<void> {
  await withRole(browser, "admin", async (page) => {
    const generate = new CertificateGeneratePage(page);
    await generate.visit();
    await generate.selectCourse(course);
    await expect(generate.eligibleList).not.toContainText(FAILED.email);
  });
}

export async function runTC01P({ browser }: Args) {
  await withRole(browser, "peserta", async (page) => {
    const myCourses = new MyCoursesPage(page);
    await myCourses.visit();
    const card = myCourses.card(PASSED.course);
    await expect(card).toContainText("Selesai · 100%");
    await expect(card).toContainText(PENDING_TEXT);
    await card.scrollIntoViewIfNeeded();
    await page.screenshot({
      path: `${SHOTS}/positive-01-kartu-peserta-lulus.png`,
      fullPage: true,
    });
  });
}

export async function runTC02P({ page }: Args) {
  const generate = new CertificateGeneratePage(page);
  await test.step("Pilih kursus di Generate Sertifikat", async () => {
    await generate.visit();
    await generate.selectCourse(PASSED.course);
  });
  await expect(generate.eligibleList).toContainText(PASSED.email);
  await generate.eligibleList.screenshot({
    path: `${SHOTS}/positive-02-daftar-eligible.png`,
  });
}

export async function runTC03N({ page }: Args) {
  const myCourses = new MyCoursesPage(page);
  await test.step("Data uji: kuis peserta memang Tidak Lulus", async () => {
    await page.goto(`/learn/${FAILED.slug}/`);
    await expect(page.getByText("Tidak Lulus").first()).toBeVisible();
  });
  await myCourses.visit();
  const card = myCourses.card(FAILED.course);
  await expect(card).toContainText("Selesai · 100%");
  await expect(card).not.toContainText(PENDING_TEXT);
}

export async function runTC04N({ page }: Args) {
  const myCourses = new MyCoursesPage(page);
  await myCourses.visit();
  await myCourses.certificateLink(FAILED.course).click();
  await expect(page.getByText(NOT_ISSUED, { exact: true })).toBeVisible();
  await page.goto("/account/certificates/");
  await expect(
    page.getByRole("heading", { name: "Sertifikat Saya" }),
  ).toBeVisible();
  await expect(page.getByText(FAILED.course, { exact: true })).toHaveCount(0);
}

export async function runTC05N({ browser }: Args) {
  await expectNotEligible(browser, FAILED.course);
}

async function expectUnfinishedRejected(browser: Browser, course: string) {
  await expectNotEligible(browser, course);
  await withRole(browser, "peserta2", async (page) => {
    const myCourses = new MyCoursesPage(page);
    await myCourses.visit();
    const card = myCourses.card(course);
    await expect(card).toContainText(/Sedang dikerjakan · \d{1,2}%/);
    await expect(card).not.toContainText(PENDING_TEXT);
    await expect(myCourses.certificateLink(course)).toHaveCount(0);
  });
}

export async function runTC06N({ browser }: Args) {
  await expectUnfinishedRejected(browser, UNFINISHED_QUIZ_FAILED);
}

export async function runTC07N({ browser }: Args) {
  await expectUnfinishedRejected(browser, UNFINISHED_NO_ATTEMPT);
}

export async function runTC08E({ page, browser }: Args) {
  // The certificate link carries the enrollment id used by the generate form.
  let enrollmentId = "";
  let certificatePath = "";
  await withRole(browser, "peserta2", async (participant) => {
    const myCourses = new MyCoursesPage(participant);
    await myCourses.visit();
    const link = myCourses.certificateLink(FAILED.course);
    certificatePath = (await link.getAttribute("href")) ?? "";
    enrollmentId = certificatePath.split("/").filter(Boolean).pop() ?? "";
  });
  expect(enrollmentId, "enrollment id").toMatch(/^[0-9a-f-]{36}$/);

  const generate = new CertificateGeneratePage(page);
  await generate.visit();
  await generate.selectCourse(FAILED.course);

  await test.step("Kirim form Generate dengan ID peserta Tidak Lulus", async () => {
    const response = await page.request.post(
      "/moderation/certificates/generate/",
      {
        form: {
          csrfmiddlewaretoken: await generate.csrfToken.inputValue(),
          course_id: await generate.courseSelect.inputValue(),
          template_id: "",
          enrollment_ids: enrollmentId,
        },
        headers: { Referer: page.url() },
      },
    );
    // 403 would mean a CSRF rejection, so the graduation guard was never reached.
    expect(response.status(), "request reached the view").not.toBe(403);
    expect(response.status()).toBeLessThan(500);
    const text = (await response.text())
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ");
    const message = text.match(
      /[^.]{0,120}(berhasil|diterbitkan|eligible|dipilih|gagal)[^.]{0,120}/gi,
    );
    test.info().annotations.push({
      type: "respons",
      description: `HTTP ${response.status()} ${response.url()} | ${message?.join(" / ")}`,
    });
  });

  await test.step("Tidak ada sertifikat baru", async () => {
    await page.goto("/moderation/certificates/");
    await expect(page.getByRole("table")).toContainText("LMS-2026-");
    await expect(page.getByRole("table")).not.toContainText(FAILED.email);
    await withRole(browser, "peserta2", async (participant) => {
      await participant.goto(certificatePath);
      await expect(
        participant.getByText(NOT_ISSUED, { exact: true }),
      ).toBeVisible();
    });
  });
}
