import { expect, open, ready, test } from "./fixtures";

// The browser's own clock is set, so streaks and dates never depend on the day the test runs.
const NOON = new Date(2026, 2, 11, 12, 0, 0); // Wednesday 11 March 2026, local time

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(NOON);
});

const habit = (page: import("@playwright/test").Page, name: string) =>
  page.getByRole("checkbox", { name: `Done today: ${name}` });

test("tick a habit today: progress moves, and it stays after reload", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Today");
  await expect(page.getByText(/Wednesday,? 11 March/)).toBeVisible();
  await expect(page.getByText("0 of 3", { exact: true })).toBeVisible();
  await habit(page, "Move for 20 min").check({ force: true });
  await expect(page.getByText("1 of 3", { exact: true })).toBeVisible();
  await expect(page.getByRole("progressbar", { name: "Done today" })).toHaveAttribute(
    "aria-valuenow",
    "33",
  );
  await page.reload();
  await ready(page);
  await expect(habit(page, "Move for 20 min")).toBeChecked();
  await habit(page, "Move for 20 min").uncheck({ force: true });
  await expect(page.getByText("0 of 3", { exact: true })).toBeVisible();
  for (const name of ["Move for 20 min", "Read before bed", "One deep-work block"])
    await habit(page, name).check({ force: true });
  await expect(page.getByText("All done", { exact: true })).toBeVisible();
});

test("sample history shows streaks and the 14-day grid, and Clear sample takes only it out", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: "Try with sample history" }).click();
  await expect(page.getByText("5-day streak")).toBeVisible();
  await expect(page.getByText("3-day streak")).toBeVisible();
  await page.getByRole("button", { name: /^Last 14 days/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Last 14 days");
  // A past day the sample left open: ticking it joins the runs on both sides.
  const past = page.getByRole("button", { name: /Move for 20 min, Thursday,? 5 March$/ });
  await expect(past).toHaveAttribute("aria-pressed", "false");
  await past.click();
  await expect(past).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("10-day streak")).toBeVisible();
  const day = page.getByRole("button", { name: /Move for 20 min, Wednesday,? 11 March, today/ });
  await expect(day).toHaveAttribute("aria-pressed", "false");
  await day.click();
  await expect(day).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("11-day streak")).toBeVisible();
  await page.reload();
  await ready(page);
  await page.getByRole("button", { name: /^Last 14 days/ }).click();
  await expect(
    page.getByRole("button", { name: /Move for 20 min, Wednesday,? 11 March, today/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(past).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Clear sample" }).click();
  await expect(page.getByText("11-day streak")).toHaveCount(0);
  await expect(page.getByText("1-day streak")).toBeVisible(); // today's own tick stays
  await expect(past).toHaveAttribute("aria-pressed", "true"); // and so does the past day's
});

/** Reaches a control the way a keyboard user does: Tab until it has focus. */
async function tabTo(page: import("@playwright/test").Page, control: import("@playwright/test").Locator) {
  for (let presses = 0; presses < 60; presses += 1) {
    if (await control.evaluate((element) => element === document.activeElement)) return;
    await page.keyboard.press("Tab");
  }
  await expect(control).toBeFocused();
}

test("keyboard only: add, a repeated name is refused, rename keeps check-ins, Escape cancels", async ({
  page,
}) => {
  await open(page);
  await tabTo(page, habit(page, "Move for 20 min"));
  await page.keyboard.press("Space");
  await expect(habit(page, "Move for 20 min")).toBeChecked();
  await tabTo(page, page.getByRole("button", { name: "New habit" }));
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Habit", { exact: true })).toBeFocused();
  await page.keyboard.type("move for 20 MIN");
  await expect(page.getByText("You already track “move for 20 MIN”.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
  await page.getByLabel("Habit", { exact: true }).fill("Drink water");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Drink water" })).toBeVisible();

  const rename = page.getByRole("button", { name: "Rename Move for 20 min" });
  await tabTo(page, rename);
  await page.keyboard.press("Enter");
  const field = page.getByLabel("New name for Move for 20 min");
  await expect(field).toBeFocused();
  await field.fill("Walk");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("heading", { name: "Move for 20 min" })).toBeVisible();
  await expect(rename).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByLabel("New name for Move for 20 min").fill("Drink water");
  await expect(page.getByText("You already track “Drink water”.")).toBeVisible();
  await page.getByLabel("New name for Move for 20 min").fill("Walk");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Walk" })).toBeVisible();
  await expect(habit(page, "Walk")).toBeChecked();
  await page.reload();
  await ready(page);
  await expect(habit(page, "Walk")).toBeChecked();
});

test("remove and Undo bring a habit back with its check-ins, in place", async ({ page }) => {
  await open(page);
  await habit(page, "Read before bed").check({ force: true });
  await page.getByRole("button", { name: "Remove Read before bed" }).click();
  await expect(page.getByRole("heading", { name: "Read before bed" })).toHaveCount(0);
  await page.getByRole("button", { name: "Remove Move for 20 min" }).click();
  const undo = page.getByRole("group", { name: "Undo remove" });
  await expect(undo).toContainText("Removed 2 habits");
  await undo.getByRole("button", { name: /Undo remove/ }).click();
  const names = page
    .getByRole("list", { name: "Today's habits" })
    .getByRole("heading", { level: 3 });
  await expect(names).toHaveText(["Move for 20 min", "Read before bed", "One deep-work block"]);
  await expect(habit(page, "Read before bed")).toBeChecked();
});

test("a page left open past midnight records the new day", async ({ page }) => {
  await page.clock.install({ time: new Date(2026, 2, 11, 23, 59, 0) });
  await open(page);
  await expect(page.getByText(/Wednesday,? 11 March/)).toBeVisible();
  await page.clock.fastForward("02:00");
  await expect(page.getByText(/Thursday,? 12 March/)).toBeVisible();
  await habit(page, "Move for 20 min").check({ force: true });
  await page.getByRole("button", { name: /^Last 14 days/ }).click();
  await expect(
    page.getByRole("button", { name: /Move for 20 min, Thursday,? 12 March, today/ }),
  ).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("button", { name: /Move for 20 min, Wednesday,? 11 March$/ }),
  ).toHaveAttribute("aria-pressed", "false");
});

test("damaged saved data falls back to the starter habits; full storage is said, not hidden", async ({
  page,
}) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("seeded")) {
      sessionStorage.setItem("seeded", "1");
      localStorage.setItem("habit-tracker-v2", "{broken");
    }
  });
  await open(page);
  await expect(page.getByRole("heading", { name: "Move for 20 min" })).toBeVisible();

  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException("full", "QuotaExceededError");
    };
  });
  await habit(page, "Move for 20 min").check({ force: true });
  await expect(page.getByRole("alert").filter({ hasText: "Could not save" })).toBeVisible();
});

/** From now on storage refuses the given keys (all of them when none is named), as a full one does. */
const refuse = (page: import("@playwright/test").Page, keys: string[] = []) =>
  page.evaluate((refused) => {
    const write = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key: string, value: string) {
      if (!refused.length || refused.includes(key))
        throw new DOMException("full", "QuotaExceededError");
      write.call(this, key, value);
    };
  }, keys);

for (const [what, key] of [
  ["marks", "habit-tracker-sample-v1"],
  ["ticks", "habit-tracker-v2"],
]) {
  test(`storage that fills up on the sample's ${what} leaves no sample behind and says so`, async ({
    page,
  }) => {
    await open(page);
    await refuse(page, [key]);
    await page.getByRole("button", { name: "Try with sample history" }).click();
    const warning = page.getByRole("alert").filter({ hasText: "Could not add the sample" });
    await expect(warning).toBeInViewport();
    await expect(page.getByText("5-day streak")).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Clear sample" })).toHaveCount(0);
    await page.reload();
    await ready(page);
    await expect(page.getByText("No streak yet")).toHaveCount(3);
    await expect(page.getByRole("button", { name: "Try with sample history" })).toBeVisible();
  });
}

test("a clear that cannot be saved keeps Clear sample for after a reload", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Try with sample history" }).click();
  await refuse(page, ["habit-tracker-v2"]);
  await page.getByRole("button", { name: "Clear sample" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Could not save" })).toBeVisible();
  await page.reload();
  await ready(page);
  await expect(page.getByText("5-day streak")).toBeVisible();
  await expect(page.getByRole("button", { name: "Clear sample" })).toBeVisible();
});

test("the save warning is on screen far down the history grid, and covers no control for good", async ({
  page,
}) => {
  await open(page);
  await page.getByRole("button", { name: /^Last 14 days/ }).click();
  await refuse(page);
  const day = page.getByRole("button", {
    name: /One deep-work block, Wednesday,? 11 March, today/,
  });
  await day.scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollBy(0, 100));
  expect(await page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await day.click();
  const warning = page.getByRole("alert").filter({ hasText: "Could not save" });
  await expect(warning).toBeInViewport({ ratio: 1 });
  // The tick just made is still in sight, not under the warning.
  const clear = async () => {
    const [tick, box] = [(await day.boundingBox())!, (await warning.boundingBox())!];
    return tick.y + tick.height <= box.y || tick.y >= box.y + box.height;
  };
  await expect.poll(clear).toBe(true);
  // At the end of the page the reserved space keeps the last link above the warning.
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const link = (await page.getByRole("contentinfo").getByRole("link").last().boundingBox())!;
  expect(link.y + link.height).toBeLessThanOrEqual((await warning.boundingBox())!.y);
  await warning.getByRole("button", { name: "Dismiss" }).click();
  await expect(warning).toHaveCount(0);
});

test("the MCP endpoint answers and rejects a bad call; headers and a real 404 page", async ({
  request,
}) => {
  const ok = await request.post("/api/mcp", {
    data: { jsonrpc: "2.0", id: 1, method: "tools/call", params: { name: "get_starter_lanes" } },
  });
  expect(ok.status()).toBe(200);
  expect(await ok.text()).toContain("Move for 20 min");
  const bad = await request.post("/api/mcp", {
    data: { jsonrpc: "2.0", id: 2, method: "tools/call", params: { name: "nope" } },
  });
  expect(await bad.text()).toContain("Unknown tool");
  const home = await request.get("/");
  expect(home.headers()).toMatchObject({
    "x-content-type-options": "nosniff",
    "referrer-policy": "strict-origin-when-cross-origin",
  });
  expect(home.headers()["content-security-policy"]).toBe(
    "frame-ancestors 'self' https://bookchaowalit.com https://*.bookchaowalit.com",
  );
  const missing = await request.get("/no-such-page");
  expect(missing.status()).toBe(404);
  expect(await missing.text()).toContain("Page not found");
});
