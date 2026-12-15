// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page } from "@playwright/test";
import { expect } from "../fixtures";
import { authStatePath, type Role } from "../helpers/auth-state";
import { MonitoringTrueFalsePage } from "../pages/fasilitator/monitoring/MonitoringTrueFalsePage";
import { InstrukturMonitoringTrueFalsePage } from "../pages/instruktur/monitoring/InstrukturMonitoringTrueFalsePage";
import type { SuiteContext } from "../suite-context";

const TEST_NAME = "0004-monitoring-benar-salah-autocomplete-test";
const UUID = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";
const COURSE_ID_RE = new RegExp(`[?&]course_id=${UUID}`, "i");
const LESSON_ID_RE = new RegExp(`[?&]lesson_id=${UUID}`, "i");
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|Traceback|Server Error \(500\)|SQL syntax/i;

// Data that exists on the test environment (read-only).
const ADMIN_DATA = { course: "Kursus DASMEN SD 11 Des 2026", courseKeyword: "DASMEN SD 11", lesson: "2 › okeh", lessonKeyword: "okeh" };
const FASIL_DATA = {
  course: "Kursus PPKB 4 Des 2026 lagi",
  courseKeyword: "PPKB 4 Des",
  lesson: "PDF › benar/salah",
  lessonKeyword: "benar",
  courseWithoutLesson: "Kursus Baru Fasil 3",
};
const INSTRUKTUR_DATA = ADMIN_DATA;
const ADMIN_ONLY_COURSE = "Coba Ulasan Kursus Ini";
// Course owned by Admin/Instruktur but NOT in the Fasilitator's list.
const COURSE_ID_OUTSIDE_FASILITATOR = "f15473c9-37a1-46f1-88f9-9d060b120b0d";

const XSS_PAYLOAD = "<script>alert(1)</script>";
const SQLI_PAYLOAD = "' OR '1'='1";

export type TrueFalsePom = MonitoringTrueFalsePage | InstrukturMonitoringTrueFalsePage;

export function createCtx(): SuiteContext {
  return {};
}

async function shot(page: Page, nn: string, label: string) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage: true,
  });
}

// Records any JS dialog (alert/confirm/prompt) opened by the page.
function watchDialogs(page: Page): { opened: string[] } {
  const state = { opened: [] as string[] };
  page.on("dialog", (dialog) => {
    state.opened.push(dialog.message());
    void dialog.dismiss();
  });
  return state;
}

async function expectNoServerError(page: Page) {
  expect(await page.content()).not.toMatch(SERVER_ERROR_RE);
}

async function expectLessonDisabled(pom: TrueFalsePom) {
  await expect(pom.lessonInput).toBeDisabled();
  await expect(pom.lessonInput).toHaveAttribute("placeholder", "Tidak tersedia");
}

// ---------- shared end-to-end flow (Admin / Fasilitator / Instruktur) ----------

async function autoCompleteEndToEnd(
  page: Page,
  pom: TrueFalsePom,
  data: { course: string; courseKeyword: string; lesson: string; lessonKeyword: string },
  nn: string,
) {
  await pom.visit();

  await pom.typeCourse(data.courseKeyword);
  const filtered = await pom.courseOptionNames();
  expect(filtered).toContain(data.course);
  for (const name of filtered) expect(name.toLowerCase()).toContain(data.courseKeyword.toLowerCase());
  await shot(page, `${nn}a`, "course-autocomplete-filtered");

  await pom.pickCourse(data.course);
  await expect(pom.courseInput).toHaveValue(data.course);
  await expect(pom.lessonInput).toBeEnabled();

  await pom.typeLesson(data.lessonKeyword);
  const lessons = await pom.lessonOptionNames();
  expect(lessons).toContain(data.lesson);
  await shot(page, `${nn}b`, "lesson-autocomplete-filtered");

  await pom.pickLesson(data.lessonKeyword, data.lesson);
  await expect(pom.lessonInput).toHaveValue(data.lesson);
  expect(page.url()).toMatch(COURSE_ID_RE);
  expect(page.url()).toMatch(LESSON_ID_RE);
  await expect(pom.emptyHint).toBeHidden();
  await expect(pom.categorySelect).toBeEnabled();
  await expect(pom.searchInput).toBeEnabled();
  await shot(page, `${nn}c`, "data-after-lesson-selected");
}

// ---------- Positive ----------

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await expect(pom.courseInput).toHaveAttribute("role", "combobox");
  await expect(pom.courseInput).toBeEditable();
  await pom.openCourseList();
  const listed = await pom.courseOptionNames();
  const all = await pom.allCourseNames();
  expect(listed.length).toBeGreaterThan(0);
  expect([...listed].sort()).toEqual([...all].sort());
  await expect(pom.courseList.getByRole("option", { name: "Pilih Pelatihan" })).toBeVisible();
  await shot(args.page, "01", "course-list-opened");
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse(ADMIN_DATA.courseKeyword);
  const names = await pom.courseOptionNames();
  expect(names).toContain(ADMIN_DATA.course);
  for (const name of names) expect(name.toLowerCase()).toContain(ADMIN_DATA.courseKeyword.toLowerCase());
  await shot(args.page, "02", "course-filtered");
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(ADMIN_DATA.course);
  expect(args.page.url()).toMatch(COURSE_ID_RE);
  await expect(pom.courseInput).toHaveValue(ADMIN_DATA.course);
  await expect(pom.lessonInput).toBeEnabled();
  await shot(args.page, "03", "course-selected-lesson-enabled");
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(ADMIN_DATA.course);
  await pom.typeLesson(ADMIN_DATA.lessonKeyword);
  const lessons = await pom.lessonOptionNames();
  expect(lessons).toContain(ADMIN_DATA.lesson);
  for (const name of lessons) expect(name.toLowerCase()).toContain(ADMIN_DATA.lessonKeyword);
  await pom.pickLesson(ADMIN_DATA.lessonKeyword, ADMIN_DATA.lesson);
  await expect(pom.lessonInput).toHaveValue(ADMIN_DATA.lesson);
  expect(args.page.url()).toMatch(LESSON_ID_RE);
  await expect(pom.categorySelect).toBeEnabled();
  await expect(pom.searchInput).toBeEnabled();
  await expect(pom.emptyHint).toBeHidden();
  await shot(args.page, "04", "lesson-selected-data-shown");
}

export async function runTC05P(args: { page: Page; ctx?: SuiteContext }) {
  await autoCompleteEndToEnd(args.page, new MonitoringTrueFalsePage(args.page), FASIL_DATA, "05");
}

export async function runTC06P(args: { page: Page; ctx?: SuiteContext }) {
  await autoCompleteEndToEnd(args.page, new InstrukturMonitoringTrueFalsePage(args.page), INSTRUKTUR_DATA, "06");
}

// Opens the page as each role in its own context (storageState) and compares the course options.
export async function runTC07P(args: { page: Page; ctx?: SuiteContext }) {
  const browser = args.page.context().browser();
  if (!browser) throw new Error("Browser instance is not available");

  async function inspect(role: Role, makePom: (p: Page) => TrueFalsePom) {
    const context = await browser!.newContext({ storageState: authStatePath(role), ignoreHTTPSErrors: true });
    try {
      const page = await context.newPage();
      const pom = makePom(page);
      await pom.visit();
      const all = await pom.allCourseNames();
      await pom.typeCourse("Coba Ulasan");
      const matches = await pom.courseOptionNames();
      await pom.typeCourse("");
      const listed = await pom.courseOptionNames();
      return { all, matches, listed };
    } finally {
      await context.close();
    }
  }

  const admin = await inspect("admin", (p) => new MonitoringTrueFalsePage(p));
  const fasil = await inspect("fasilitator", (p) => new MonitoringTrueFalsePage(p));
  const instruktur = await inspect("instruktur", (p) => new InstrukturMonitoringTrueFalsePage(p));

  expect(admin.matches).toContain(ADMIN_ONLY_COURSE);
  expect(fasil.matches).toHaveLength(0);
  expect(instruktur.matches).toHaveLength(0);
  expect(fasil.all).not.toContain(ADMIN_ONLY_COURSE);
  expect(instruktur.all).not.toContain(ADMIN_ONLY_COURSE);
  // The autocomplete list must expose exactly what the role is allowed to pick.
  for (const r of [admin, fasil, instruktur]) expect([...r.listed].sort()).toEqual([...r.all].sort());
  expect(admin.all.length).toBeGreaterThanOrEqual(fasil.all.length);
  expect(admin.all.length).toBeGreaterThanOrEqual(instruktur.all.length);
  await shot(args.page, "07", "role-access-compared");
}

export async function runTC08P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse(ADMIN_DATA.courseKeyword);
  // The first ArrowDown may land on the "Pilih Pelatihan" reset row, so move until a course row is active.
  for (let i = 0; i < 3; i++) {
    await pom.courseInput.press("ArrowDown");
    const active = (await pom.courseInput.getAttribute("aria-activedescendant")) ?? "";
    if (active && !active.endsWith("-none")) break;
  }
  await expect(pom.courseInput).not.toHaveAttribute("aria-activedescendant", /-none$/);
  await shot(args.page, "08a", "keyboard-option-active");
  await Promise.all([args.page.waitForURL(COURSE_ID_RE), pom.courseInput.press("Enter")]);
  await expect(pom.courseInput).toHaveValue(ADMIN_DATA.course);
  await expect(pom.lessonInput).toBeEnabled();
  await shot(args.page, "08b", "keyboard-selected");
}

export async function runTC09P(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(ADMIN_DATA.course);
  await expect(pom.clearCourseButton).toBeVisible();
  await pom.clearCourse();
  await expect(pom.courseInput).toHaveValue("");
  await expectLessonDisabled(pom);
  await expect(pom.emptyHint).toBeVisible();
  await shot(args.page, "09", "course-reset");
}

// ---------- Negative ----------

export async function runTC10N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse("zzzxxq");
  expect(await pom.courseOptionNames()).toHaveLength(0);
  await expect(pom.courseNoResult).toBeVisible();
  expect(args.page.url()).not.toMatch(COURSE_ID_RE);
  await expectNoServerError(args.page);
}

export async function runTC11N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(ADMIN_DATA.course);
  await pom.typeLesson("zzzxxq");
  expect(await pom.lessonOptionNames()).toHaveLength(0);
  await expect(pom.lessonNoResult).toBeVisible();
  expect(args.page.url()).not.toMatch(LESSON_ID_RE);
  await expectNoServerError(args.page);
}

export async function runTC12N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await expectLessonDisabled(pom);
  await expect(pom.categorySelect).toBeDisabled();
  await expect(pom.searchInput).toBeDisabled();
  await expect(pom.emptyHint).toBeVisible();
}

export async function runTC13N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(FASIL_DATA.courseWithoutLesson);
  await expect(pom.courseInput).toHaveValue(FASIL_DATA.courseWithoutLesson);
  await expectLessonDisabled(pom);
  await expect(pom.lessonSelect.locator("option:not([value=''])")).toHaveCount(0);
}

export async function runTC14N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  const response = await args.page.goto(pom.urlFor({ course_id: COURSE_ID_OUTSIDE_FASILITATOR }), {
    waitUntil: "domcontentloaded",
  });
  const status = response?.status() ?? 0;
  // Never a server error, and the course must never be exposed as selected.
  expect(status).toBeLessThan(500);
  if (status === 403 || status === 404) {
    // Access denied (observed: 404 "Not Found"): no monitoring form, no course data.
    await expect(pom.courseInput).toHaveCount(0);
    await expect(args.page.getByText(ADMIN_DATA.course)).toHaveCount(0);
  } else {
    await expect(pom.courseInput).toBeVisible();
    expect(await pom.selectedCourseText()).not.toContain(ADMIN_DATA.course);
    await expect(pom.courseInput).not.toHaveValue(ADMIN_DATA.course);
    await expectLessonDisabled(pom);
  }
  await expectNoServerError(args.page);
}

export async function runTC15N(args: { page: Page; ctx?: SuiteContext }) {
  const dialogs = watchDialogs(args.page);
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse(XSS_PAYLOAD);
  expect(await pom.courseOptionNames()).toHaveLength(0);
  await expect(pom.courseInput).toHaveValue(XSS_PAYLOAD);

  await pom.pickCourse(ADMIN_DATA.course);
  await pom.typeLesson(XSS_PAYLOAD);
  expect(await pom.lessonOptionNames()).toHaveLength(0);
  await expect(pom.lessonInput).toHaveValue(XSS_PAYLOAD);

  expect(dialogs.opened).toEqual([]);
  await expectNoServerError(args.page);
}

export async function runTC16N(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse(SQLI_PAYLOAD);
  expect(await pom.courseOptionNames()).toHaveLength(0);
  await expect(pom.courseNoResult).toBeVisible();

  await pom.pickCourse(ADMIN_DATA.course);
  await pom.typeLesson(SQLI_PAYLOAD);
  expect(await pom.lessonOptionNames()).toHaveLength(0);
  await expect(pom.lessonNoResult).toBeVisible();
  await expectNoServerError(args.page);
}

// ---------- Edge Case ----------

export async function runTC17E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse("FASIL 4");
  const upper = await pom.courseOptionNames();
  await pom.typeCourse("fasil 4");
  const lower = await pom.courseOptionNames();
  await pom.typeCourse("FaSiL 4");
  const mixed = await pom.courseOptionNames();
  expect(upper).toContain("Kursus Baru Fasil 4");
  expect(lower).toEqual(upper);
  expect(mixed).toEqual(upper);
}

export async function runTC18E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.typeCourse(`  ${ADMIN_DATA.courseKeyword}  `);
  // Leading/trailing spaces must not hide the matching course.
  expect(await pom.courseOptionNames()).toContain(ADMIN_DATA.course);
  await expectNoServerError(args.page);
}

export async function runTC19E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  const viewportWidth = args.page.viewportSize()?.width ?? 1280;

  await pom.typeCourse("🔥💀");
  expect(await pom.courseOptionNames()).toHaveLength(0);
  await expect(pom.courseNoResult).toBeVisible();

  await pom.typeCourse("A".repeat(500));
  expect(await pom.courseOptionNames()).toHaveLength(0);
  await expect(pom.courseNoResult).toBeVisible();
  await expect(pom.courseInput).toBeVisible();
  const box = await pom.courseInput.boundingBox();
  expect(box).not.toBeNull();
  expect(box!.x + box!.width).toBeLessThanOrEqual(viewportWidth);
  await expectNoServerError(args.page);
}

export async function runTC20E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();

  await pom.typeCourse("DASMEN");
  await expect(pom.courseList).toBeVisible();
  await pom.courseInput.press("Escape");
  await expect(pom.courseList).toBeHidden();

  await pom.typeCourse("DASMEN");
  await expect(pom.courseList).toBeVisible();
  // Click a static heading: outside the combobox but not a link/button.
  await args.page.getByRole("heading").first().click();
  await expect(pom.courseList).toBeHidden();

  expect(args.page.url()).not.toMatch(COURSE_ID_RE);
  await expectLessonDisabled(pom);
}

export async function runTC21E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(FASIL_DATA.course);
  await pom.pickLesson(FASIL_DATA.lessonKeyword, FASIL_DATA.lesson);
  expect(args.page.url()).toMatch(LESSON_ID_RE);

  await pom.pickCourse(FASIL_DATA.courseWithoutLesson);
  await expect(pom.courseInput).toHaveValue(FASIL_DATA.courseWithoutLesson);
  expect(args.page.url()).not.toMatch(LESSON_ID_RE);
  await expectLessonDisabled(pom);
  await expect(pom.lessonInput).not.toHaveValue(FASIL_DATA.lesson);
}

export async function runTC22E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  await pom.visit();
  await pom.pickCourse(ADMIN_DATA.course);
  await pom.pickLesson(ADMIN_DATA.lessonKeyword, ADMIN_DATA.lesson);
  const deepLink = args.page.url();

  await args.page.goto(deepLink, { waitUntil: "domcontentloaded" });
  await expect(pom.courseInput).toHaveValue(ADMIN_DATA.course);
  await expect(pom.lessonInput).toHaveValue(ADMIN_DATA.lesson);
  expect(await pom.selectedCourseText()).toBe(ADMIN_DATA.course);
  expect(await pom.selectedLessonText()).toBe(ADMIN_DATA.lesson);
  await expect(pom.emptyHint).toBeHidden();
}

export async function runTC23E(args: { page: Page; ctx?: SuiteContext }) {
  const pom = new MonitoringTrueFalsePage(args.page);
  const duplicate = `${FASIL_DATA.course} (Duplikasi)`;
  await pom.visit();

  await pom.typeCourse(FASIL_DATA.course);
  const both = await pom.courseOptionNames();
  expect(both).toContain(FASIL_DATA.course);
  expect(both).toContain(duplicate);

  await pom.pickCourse(duplicate);
  await expect(pom.courseInput).toHaveValue(duplicate);
  expect(await pom.selectedCourseText()).toBe(duplicate);

  await pom.typeCourse("Duplikasi");
  expect(await pom.courseOptionNames()).toEqual([duplicate]);
}
