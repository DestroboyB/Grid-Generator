import { test, expect } from "@playwright/test";

test("About dialog opens on a mobile-sized screen and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.locator("#aboutButton").click();
    await expect(page.locator("#aboutModal")).toBeVisible();
    await expect(page.locator("#aboutVersion")).toHaveText("1.1.0");
    await expect(page.locator("#aboutModal")).toContainText("Browser-based web app");
    await expect(page.locator("#aboutModal")).toContainText("Stored locally in this browser");

    await page.keyboard.press("Escape");
    await expect(page.locator("#aboutModal")).toBeHidden();
});

test("export quality preference is remembered after reload", async ({ page }) => {
    await page.goto("/");

    await page.locator("#exportQualitySelect").selectOption("compact");
    await page.reload({ waitUntil: "domcontentloaded" });

    await expect(page.locator("#exportQualitySelect")).toHaveValue("compact");
});
