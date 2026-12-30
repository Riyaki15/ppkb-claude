import type { Page } from "@playwright/test";
import { expect } from "../fixtures";
import { createLessonApi, ID_RE, postForm } from "./course-content-api";
import { PREFIX, STAMP } from "./kompetensi-data";

// Test courses of spec 0021 (prepared by the tester). Their built-in content is never touched:
// only sections whose title starts with QA21 are removed.
export const K_DASMEN = "/moderation/all-courses/55c7ea40-bc5a-41df-a3e7-9ed95a09b8d4";
export const K_SEMUA = "/moderation/all-courses/69d7bcbf-329e-4a16-9670-4e6e6965540b";
export const K_FASIL = "/fasilitator/courses/f9e788e0-9814-41cc-8210-10d25b6a5317";
// Another spec's course with a started class. READ ONLY.
export const K_STARTED = "/moderation/all-courses/e1d2d033-b551-43fd-9f08-fe8a338cf78f";

export interface SectionInfo {
  id: string;
  title: string;
}

export interface SectionItem {
  kind: "materi" | "lesson";
  title: string;
  type: string;
  id: string;
}

export async function openSections(page: Page, base: string): Promise<void> {
  await page.goto(`${base}/sections/`, { waitUntil: "networkidle" });
  await page.getByTestId("courses-fasilitator-sections-input-title").waitFor();
}

export async function listSections(page: Page): Promise<SectionInfo[]> {
  return page.locator('[id^="section-"]').evaluateAll((els) =>
    els
      .filter((el) => /^section-[0-9a-f-]{36}$/.test(el.id))
      .map((el) => ({
        id: el.id.replace("section-", ""),
        title: (el.querySelector('input[name="title"]') as HTMLInputElement | null)?.value ?? "",
      })),
  );
}

export async function sectionsOf(page: Page, base: string): Promise<SectionInfo[]> {
  await openSections(page, base);
  return listSections(page);
}

export async function findSection(page: Page, base: string, title: string): Promise<SectionInfo | undefined> {
  return (await sectionsOf(page, base)).find((s) => s.title === title);
}

// Materi and lessons of one section in document order (the sections page must be open).
export async function sectionItems(page: Page, sectionId: string): Promise<SectionItem[]> {
  return page.locator(`#section-${sectionId}`).evaluate((section) => {
    const nodes = Array.from(section.querySelectorAll('[data-testid="fasilitator-materi-input-title"], [data-lesson-item]'));
    return nodes.map((node) => {
      if (node.matches("[data-lesson-item]")) {
        const spans = Array.from(node.querySelectorAll(":scope > div:first-child > span:not([aria-hidden])")).map(
          (s) => (s.textContent ?? "").trim(),
        );
        return { kind: "lesson" as const, title: spans[0] ?? "", type: spans[1] ?? "", id: node.id.replace("lesson-", "") };
      }
      const input = node as HTMLInputElement;
      return { kind: "materi" as const, title: input.value, type: "", id: input.id.replace("materi-title-", "") };
    });
  });
}

export async function deleteSection(page: Page, base: string, sectionId: string): Promise<number> {
  return (await postForm(page, `${base}/hx/section/${sectionId}/delete/`)).status();
}

export async function clearQaSections(page: Page, base: string): Promise<void> {
  for (const section of await sectionsOf(page, base)) {
    if (section.title.startsWith(PREFIX)) await deleteSection(page, base, section.id);
  }
}

export async function createSection(page: Page, base: string, title: string): Promise<string> {
  await openSections(page, base);
  await page.getByTestId("courses-fasilitator-sections-input-title").fill(title);
  await page.getByTestId("courses-fasilitator-sections-btn-submit").click();
  await expect.poll(async () => (await listSections(page)).some((s) => s.title === title)).toBe(true);
  return (await listSections(page)).find((s) => s.title === title)!.id;
}

// A QA section with one initialised quiz lesson; returns the lesson editor path.
export async function createQuiz(page: Page, base: string, label: string): Promise<string> {
  const title = `${PREFIX} Kuis ${label} ${STAMP}`;
  const sectionId = (await findSection(page, base, title))?.id ?? (await createSection(page, base, title));
  const courseId = new RegExp(ID_RE).exec(base)![0];
  await openSections(page, base);
  const existing = (await sectionItems(page, sectionId)).find((i) => i.kind === "lesson");
  const lessonId = existing?.id ?? (await createLessonApi(page, "admin", courseId, sectionId, title, "quiz")).id;
  expect(lessonId, "lesson kuis QA dibuat").toBeTruthy();
  const editor = `${base}/lesson/${lessonId}/edit/`;
  await page.goto(editor, { waitUntil: "networkidle" });
  const init = page.getByTestId("courses-fasilitator-lesson-edit-btn-quiz-init");
  if (await init.count()) {
    await init.click();
    await init.waitFor({ state: "detached" });
    await page.waitForLoadState("networkidle");
  }
  return editor;
}
