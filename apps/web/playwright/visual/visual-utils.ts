import type { Locator, Page } from "@playwright/test";

// Mid-month Monday, far enough in the future to always have bookable slots.
export const VISUAL_FROZEN_TIME: Date = new Date("2030-07-15T09:00:00Z");

export async function freezeTime(page: Page): Promise<void> {
  // setFixedTime fixes Date/Date.now() but keeps timers running, so the app's debounces and polling still work.
  await page.clock.setFixedTime(VISUAL_FROZEN_TIME);
}

export async function waitForStablePage(page: Page): Promise<void> {
  await page.waitForLoadState("networkidle");
  await page.evaluate(() => document.fonts.ready);
}

/** Elements whose content differs between runs: avatars, timezone labels and the shuffled sidebar tips. */
export function dynamicContentMasks(page: Page, extra: Locator[] = []): Locator[] {
  return [
    page.locator('img[alt*="avatar" i], [data-testid*="avatar"], [data-testid="user-avatar"]'),
    page.locator('[data-testid="timezone-select"]'),
    page.locator("div.overflow-hidden > div.lg\\:grid"),
    ...extra,
  ];
}
