import type { APIResponse, Page } from "@playwright/test";

// Direct HTTP helpers for the course content (Kelola Konten) endpoints. They reuse the browser session of `page`
// (cookies) and send the Django CSRF token, so a 403 means "denied by authorization", not "missing CSRF".
export type Who = "admin" | "instruktur";

export const courseBase = (who: Who, courseId: string) =>
  who === "admin" ? `/moderation/all-courses/${courseId}` : `/instruktur/courses/${courseId}`;

export async function csrfToken(page: Page): Promise<string> {
  const cookies = await page.context().cookies();
  const token = cookies.find((c) => c.name === "csrftoken")?.value;
  if (!token) throw new Error("csrftoken cookie not found: open a site page with this session first");
  return token;
}

export async function postForm(page: Page, path: string, fields: Record<string, string> = {}): Promise<APIResponse> {
  const token = await csrfToken(page);
  const origin = new URL(page.url() === "about:blank" ? "https://ppkb-pai.internal.impstudio.id/" : page.url()).origin;
  return page.request.post(path, {
    form: { ...fields, csrfmiddlewaretoken: token },
    headers: { "X-CSRFToken": token, "HX-Request": "true", Referer: `${origin}${path}` },
    maxRedirects: 0,
    failOnStatusCode: false,
  });
}

export async function getPath(page: Page, path: string): Promise<APIResponse> {
  return page.request.get(path, { maxRedirects: 0, failOnStatusCode: false });
}

export const ID_RE = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

// Creates a lesson in a section; returns its id parsed from the HTMX fragment.
export async function createLessonApi(
  page: Page,
  who: Who,
  courseId: string,
  sectionId: string,
  title: string,
  lessonType: string,
): Promise<{ status: number; id: string | null }> {
  const resp = await postForm(page, `${courseBase(who, courseId)}/hx/section/${sectionId}/lesson/create/`, {
    title,
    lesson_type: lessonType,
  });
  const body = await resp.text();
  const m = new RegExp(`/lesson/(${ID_RE})/edit/`).exec(body);
  return { status: resp.status(), id: m ? m[1] : null };
}

export const isDenied = (status: number) => [301, 302, 303, 307, 308, 401, 403, 404, 405].includes(status);
