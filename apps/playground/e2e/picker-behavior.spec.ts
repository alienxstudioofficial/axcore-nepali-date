import { expect, test, type Page } from "@playwright/test";

async function open(page: Page, locale = "en") {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await expect(page.locator('main[data-ready="true"]')).toBeAttached();
  await page.getByLabel("Locale").selectOption(locale);
  return errors;
}

async function expectInsideViewport(page: Page) {
  const box = (await page.getByRole("dialog").boundingBox())!;
  const viewport = page.viewportSize()!;
  expect(box.x).toBeGreaterThanOrEqual(0);
  expect(box.y).toBeGreaterThanOrEqual(0);
  expect(box.x + box.width).toBeLessThanOrEqual(viewport.width);
  expect(box.y + box.height).toBeLessThanOrEqual(viewport.height);
}

test("keeps the popover on screen wherever the trigger is", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 620 });
  const errors = await open(page);
  const trigger = page.locator("#range").getByRole("button", { name: "Select a date range" });
  for (const block of ["start", "center", "end"] as const) {
    await trigger.evaluate(
      (element, position) => element.scrollIntoView({ block: position, behavior: "instant" }),
      block,
    );
    await trigger.click();
    await expectInsideViewport(page);
    await expect(page.getByRole("dialog").getByRole("button", { name: "Clear" })).toBeInViewport();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
  }
  expect(errors).toEqual([]);
});

test("keeps its size while browsing and moves focus across months", async ({ page }) => {
  await open(page);
  const card = page.locator("#picker .example-card").first();
  await card.getByRole("button", { name: "Select date" }).click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("button", { name: /\b2 Poush 2083/ })).toBeFocused();
  await page.waitForTimeout(250);
  const size = async () =>
    Object.values((await dialog.boundingBox())!).map((value) => Math.round(value));
  const before = await size();
  for (let index = 0; index < 8; index += 1) {
    await dialog.getByRole("button", { name: "Previous month" }).click();
    expect(await size()).toEqual(before);
  }
  await dialog.getByRole("button", { name: /choose month/ }).click();
  expect(await size()).toEqual(before);
  await dialog.getByRole("button", { name: "Baishakh" }).click();
  await page.keyboard.press("ArrowUp");
  await expect(dialog.getByRole("button", { name: /\d\d Chaitra 2082$/ }).first()).toBeVisible();
  await expect(page.locator(":focus")).toHaveAccessibleName(/\d\d Chaitra 2082$/);
});

test("uses a dismissible bottom sheet on phones", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  const errors = await open(page, "ne");
  await page.locator("#range").getByRole("button", { name: "मिति अवधि छान्नुहोस्" }).click();
  const dialog = page.getByRole("dialog");
  await page.waitForTimeout(250);
  await expectInsideViewport(page);
  const box = (await dialog.boundingBox())!;
  expect(Math.round(box.y + box.height)).toBe(740);
  expect(box.width).toBe(375);
  await page.mouse.click(180, 20);
  await expect(dialog).toBeHidden();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
  expect(errors).toEqual([]);
});

test("Escape still works after pressing navigation buttons", async ({ page }) => {
  await open(page);
  const trigger = page
    .locator("#picker .example-card")
    .first()
    .getByRole("button", { name: "Select date" });
  const dialog = page.getByRole("dialog");
  await trigger.click();
  await dialog.getByRole("button", { name: "Previous month" }).click();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();

  // Reaching the last supported month disables the button that is being used.
  await trigger.click();
  await dialog.getByRole("button", { name: "Next year" }).focus();
  for (let index = 0; index < 8; index += 1) await page.keyboard.press("Enter");
  await expect(dialog.getByText("Chaitra 2090")).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Next month" })).toBeDisabled();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
