import { expect, test } from "@playwright/test";

test("converts live and switches a selected calendar without losing the day", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('main[data-ready="true"]')).toBeAttached();
  await expect(page.getByRole("heading", { name: /natural in Nepali/i })).toBeVisible();
  await page.getByLabel("Bikram Sambat date").fill("2083-09-03");
  await expect(page.getByLabel("Gregorian date")).toHaveValue("2026-12-18");
  const dual = page.locator("#picker .example-card").first();
  await dual.getByRole("button", { name: "मिति छान्नुहोस्" }).click();
  await page.getByRole("button", { name: "ईस्वी", exact: true }).click();
  await expect(dual.getByRole("button", { name: "मिति छान्नुहोस्" })).toContainText("डिसेम्बर");
  await expect(dual.locator("output strong")).toHaveText("2026-12-17");
  await page.keyboard.press("Escape");
});

test("shows the complete component, state, custom renderer and hook gallery", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('main[data-ready="true"]')).toBeAttached();
  for (const name of [
    "DualDatePicker",
    "NepaliDatePicker",
    "EnglishDatePicker",
    "DatePicker",
    "DateInput",
  ]) {
    await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: "Calendar · custom renderers" })).toBeVisible();
  for (const label of [
    "useNepaliDate",
    "useGregorianDate",
    "useDateConversion",
    "useCalendar",
    "useDateRange",
    "useDateFormatter",
  ]) {
    await expect(page.getByText(label, { exact: true })).toBeVisible();
  }
  for (const state of [
    "Disabled",
    "Read only",
    "Loading",
    "Error",
    "Min / max bounds",
    "Custom disabled predicate",
  ]) {
    await expect(page.locator("#states").getByText(state, { exact: true })).toBeVisible();
  }

  const inputCard = page
    .locator(".example-card")
    .filter({ has: page.getByRole("heading", { name: "DateInput", exact: true }) });
  await inputCard.getByRole("textbox").fill("2083-09-03");
  await expect(inputCard.getByText("Native input · valid")).toBeVisible();
  await expect(inputCard.locator("output strong")).toHaveText("2083-09-03");

  await page.getByLabel("Locale").selectOption("en");
  await page.locator("#range").getByRole("button", { name: "Select a date range" }).click();
  for (const preset of [
    "Today",
    "Yesterday",
    "Last 7 days",
    "Last 30 days",
    "This month",
    "Last month",
    "This year",
    "Custom range",
  ]) {
    await expect(
      page.locator("#range .axnd-presets").getByRole("button", { name: preset, exact: true }),
    ).toBeVisible();
  }
  await page.keyboard.press("Escape");

  await page.getByLabel("Theme").selectOption("dark");
  await expect(page.locator("main")).toHaveAttribute("data-preview-theme", "dark");
  await expect(
    page.locator("#picker").getByRole("button", { name: "Select date" }).first(),
  ).toBeVisible();
});

test("submits, validates and resets the example form", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('main[data-ready="true"]')).toBeAttached();
  const form = page.locator("#forms");
  const result = form.getByLabel("Submitted form data").locator("pre");
  await form.getByRole("button", { name: "Submit" }).click();
  await expect(result).toHaveText("Submit the form to see its data.");
  await form.getByRole("button", { name: "Delivery date (required)" }).click();
  await page.getByRole("dialog").locator('[aria-current="date"]').click();
  await form.getByRole("button", { name: "Submit" }).click();
  await expect(result).toContainText(/"delivery": "\d{4}-\d{2}-\d{2}"/);
  await form.getByRole("button", { name: "Reset" }).click();
  await expect(result).toHaveText("Submit the form to see its data.");
});

test("themes the whole page and opens the headless and controlled pickers", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('main[data-ready="true"]')).toBeAttached();
  const background = () =>
    page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor);
  const light = await background();
  await page.getByLabel("Theme").selectOption("dark");
  expect(await background()).not.toBe(light);
  await page.getByRole("button", { name: "Schedule a visit" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await page
    .locator(".ticket-trigger")
    .evaluate((element) => element.scrollIntoView({ block: "end", behavior: "instant" }));
  await page.locator(".ticket-trigger").click();
  await expect(page.locator(".ticket-selected")).toBeInViewport();
  await page.getByRole("dialog").locator(".ticket-day").nth(4).click();
  await expect(page.locator(".ticket-trigger")).toContainText("5 Poush");
});
