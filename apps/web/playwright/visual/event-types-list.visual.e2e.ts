import { expect } from "@playwright/test";

import { test } from "../lib/fixtures";
import { dynamicContentMasks, freezeTime, waitForStablePage } from "./visual-utils";

test.describe.configure({ mode: "parallel" });

test.describe("Event types list visual regression", () => {
  test.afterEach(async ({ users }) => {
    await users.deleteAll();
  });

  test("event types list", async ({ page, users }) => {
    const user = await users.create({
      name: "Visual Tester",
      overrideDefaultEventTypes: true,
      eventTypes: [
        { title: "15 min intro", slug: "15-min-intro", length: 15 },
        { title: "30 min meeting", slug: "30-min-meeting", length: 30 },
        { title: "Opt in", slug: "opt-in", length: 60, requiresConfirmation: true },
      ],
    });
    await freezeTime(page);
    await user.apiLogin();

    await page.goto("/event-types");
    await expect(page.locator('[data-testid="event-types"] > li')).toHaveCount(3);
    await waitForStablePage(page);

    // Slugs are prefixed with the generated username (e.g. /user-1-1700000000000/15-min-intro).
    const masks = dynamicContentMasks(page, [page.locator('[data-testid^="event-type-slug-"]')]);
    await expect(page).toHaveScreenshot("event-types-list.png", { mask: masks });
  });
});
