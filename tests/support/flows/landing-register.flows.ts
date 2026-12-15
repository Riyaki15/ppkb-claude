// PURE MODULE — no test() registration. Safe to import from specs and suites.
import type { Page } from "@playwright/test";
import { expect } from "../fixtures";
import type { SuiteContext } from "../suite-context";

const TEST_NAME = "0003-landing-hapus-daftar-test";
const SIGNUP_PATH = "/accounts/signup/";
const LOGIN_PATH = "/accounts/login/";
const SERVER_ERROR_RE = /OperationalError|ProgrammingError|Traceback|Server Error \(500\)/i;

const VIEWPORTS = {
  desktop: { width: 1280, height: 720 },
  tablet: { width: 768, height: 1024 },
  mobile: { width: 390, height: 844 },
} as const;

export function createCtx(): SuiteContext {
  return {};
}

async function shot(page: Page, nn: string, label: string, fullPage = true) {
  await page.screenshot({
    path: `./results/tests/${TEST_NAME}/screenshots/positive-${nn}-${label}.png`,
    fullPage,
  });
}

// Opens the landing page and waits until the footer (last section) is rendered.
async function openLanding(page: Page, viewport: keyof typeof VIEWPORTS) {
  await page.setViewportSize(VIEWPORTS[viewport]);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("footer")).toBeAttached();
  await page.locator("footer").scrollIntoViewIfNeeded();
}

// The mobile navbar hides its links behind a hamburger button.
async function openMobileMenuIfPresent(page: Page) {
  const menuButton = page.getByTestId("navbar-btn-menu");
  if (await menuButton.isVisible()) {
    await menuButton.click();
  }
}

// Asserts no "Daftar" link/button text and no href pointing to the registration route.
async function expectNoRegisterEntry(page: Page) {
  await expect(page.getByRole("link", { name: /^\s*daftar\s*$/i })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /^\s*daftar\s*$/i })).toHaveCount(0);
  await expect(page.locator('a[href*="/accounts/signup"]')).toHaveCount(0);
}

export async function runTC01P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await openLanding(page, "desktop");
  await expectNoRegisterEntry(page);
  await shot(page, "01", "landing-desktop-no-daftar");
}

export async function runTC02P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await openLanding(page, "desktop");
  const login = page.getByTestId("navbar-link-account-login");
  await expect(login).toBeVisible();
  await expect(login).toHaveAttribute("href", /\/accounts\/login\//);
  await shot(page, "02", "navbar-login-visible", false);
}

export async function runTC03P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await openLanding(page, "mobile");
  await openMobileMenuIfPresent(page);
  await expectNoRegisterEntry(page);
  await shot(page, "03", "landing-mobile-no-daftar");
}

export async function runTC04P(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await openLanding(page, "desktop");
  await page.getByTestId("navbar-link-account-login").click();
  await expect(page).toHaveURL(new RegExp(LOGIN_PATH));
  const siaga = page.getByTestId("account-login-link-siaga");
  await expect(siaga).toBeVisible();
  await expect(siaga).toHaveAttribute("href", /\/accounts\/siaga\/login\//);
  await shot(page, "04", "login-siaga-link", false);
  const response = await page.request.get((await siaga.getAttribute("href")) as string, {
    maxRedirects: 0,
  });
  // SSO entry must redirect to the identity provider (3xx), not fail with a server error.
  expect(response.status(), "SSO SIAGA entry should not error").toBeLessThan(400);
}

export async function runTC05N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  const response = await page.goto(SIGNUP_PATH, { waitUntil: "domcontentloaded" });
  expect(response?.status() ?? 0, "signup route must not be a server error").toBeLessThan(500);
  // No registration form fields may be rendered.
  await expect(page.locator("form input[type=password]")).toHaveCount(0);
  await expect(page.locator('input[name="email"], input[name="username"]')).toHaveCount(0);
  const body = (await page.locator("body").innerText()) ?? "";
  expect(body).not.toMatch(SERVER_ERROR_RE);
  // Either closed notice stays on the route, or the app redirected away.
  if (new URL(page.url()).pathname.startsWith(SIGNUP_PATH)) {
    await expect(page.getByRole("heading", { name: /pendaftaran ditutup/i })).toBeVisible();
  }
}

export async function runTC06N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  for (const path of ["/register/", "/daftar/"]) {
    const response = await page.request.get(path, { maxRedirects: 0 });
    expect(response.status(), `${path} should be 404`).toBe(404);
  }
}

export async function runTC07N(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await page.goto(LOGIN_PATH, { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("account-login-form-account-login")).toBeVisible();
  await expectNoRegisterEntry(page);
}

export async function runTC08E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  await openLanding(page, "tablet");
  await openMobileMenuIfPresent(page);
  await expectNoRegisterEntry(page);
}

export async function runTC09E(args: { page: Page; ctx?: SuiteContext }) {
  const { page } = args;
  for (const path of ["/courses/", "/tentang/"]) {
    await page.goto(path, { waitUntil: "domcontentloaded" });
    await expect(page.locator("footer")).toBeAttached();
    await expect(
      page.locator('a[href*="/accounts/signup"]'),
      `${path} must not link to registration`,
    ).toHaveCount(0);
  }
}
