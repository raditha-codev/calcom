import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect } from "@playwright/test";

import { test } from "./lib/fixtures";

const WCAG_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function waitForPageSettled(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.waitForLoadState("domcontentloaded");
  await page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
  // Wait briefly for any CSS transitions or React hydration to settle
  await page.waitForTimeout(500);
}

async function runAxeScan(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_TAGS).analyze();
  const formatted = results.violations.map((v) => ({
    id: v.id,
    impact: v.impact,
    help: v.help,
    nodes: v.nodes.map((n) => ({
      target: n.target,
      html: n.html.slice(0, 200),
      failureSummary: n.failureSummary,
    })),
  }));
  expect(formatted, `Axe WCAG violations found:\n${JSON.stringify(formatted, null, 2)}`).toEqual([]);
}

async function checkReflowAt320px(page: Page, path: string) {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto(path);
  await waitForPageSettled(page);
  const { scrollWidth, innerWidth } = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
  }));
  expect(
    scrollWidth,
    `Horizontal overflow on ${path} at 320px: scrollWidth=${scrollWidth} > innerWidth=${innerWidth}`
  ).toBeLessThanOrEqual(innerWidth + 1);
}

test.describe("Accessibility (WCAG 2.1 AA + 320px Reflow)", () => {
  test.describe("Public routes", () => {
    test("/auth/login has no axe violations", async ({ page }) => {
      await page.goto("/auth/login");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/pro public profile has no axe violations", async ({ page }) => {
      await page.goto("/pro");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/pro/30min public booker has no axe violations", async ({ page }) => {
      await page.goto("/pro/30min");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/auth/login has no horizontal overflow at 320px", async ({ page }) => {
      await checkReflowAt320px(page, "/auth/login");
    });

    test("/pro has no horizontal overflow at 320px", async ({ page }) => {
      await checkReflowAt320px(page, "/pro");
    });
  });

  test.describe("Authenticated routes", () => {
    test.beforeEach(async ({ users }) => {
      const user = await users.create();
      await user.apiLogin();
    });

    test("/event-types has no axe violations", async ({ page }) => {
      await page.goto("/event-types");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/bookings/upcoming has no axe violations", async ({ page }) => {
      await page.goto("/bookings/upcoming");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/availability has no axe violations", async ({ page }) => {
      await page.goto("/availability");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/settings/my-account/profile has no axe violations", async ({ page }) => {
      await page.goto("/settings/my-account/profile");
      await waitForPageSettled(page);
      await runAxeScan(page);
    });

    test("/event-types has no horizontal overflow at 320px", async ({ page }) => {
      await checkReflowAt320px(page, "/event-types");
    });
  });
});
