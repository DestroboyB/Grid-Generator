import { test, expect } from "@playwright/test";

test("About dialog opens on a mobile-sized screen and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    const htmlResponse = await page.request.get("/");
    await expect(htmlResponse).toBeOK();
    expect(await htmlResponse.text()).toContain('<dd id="aboutVersion">1.3.1</dd>');

    await page.locator("#aboutButton").click();
    await expect(page.locator("#aboutModal")).toBeVisible();
    await expect(page.locator("#aboutVersion")).toHaveText("1.3.1");
    await expect(page.locator("#aboutModal")).toContainText("Browser-based web app");
    await expect(page.locator("#aboutModal")).toContainText("Stored locally in this browser");
    await expect(page.locator("#aboutChangelog li")).toHaveCount(10);
    await expect(page.locator("#aboutChangelog")).toContainText("1.3.1");
    await expect(page.locator("#aboutChangelog")).toContainText("1.1.0");
    await expect(page.locator("#aboutChangelog")).toContainText("Preserve original image resolution when saving crops.");


    await page.keyboard.press("Escape");
    await expect(page.locator("#aboutModal")).toBeHidden();
});

test("export quality preference is remembered after reload", async ({ page }) => {
    await page.goto("/");

    await page.locator("#downloadButton").click();
    await page.locator("#exportQualityToggle").click();
    await page.locator("#exportQualitySelect").selectOption("compact");

    await page.reload({ waitUntil: "domcontentloaded" });

    await page.locator("#downloadButton").click();
    await page.locator("#exportQualityToggle").click();
    await expect(page.locator("#exportQualitySelect")).toHaveValue("compact");
});


test("mobile download menu keeps export quality collapsed until requested", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/");

    await page.locator("#downloadButton").click();
    await expect(page.locator("#downloadMenu")).toBeVisible();
    await expect(page.locator("#exportQualityPanel")).toBeHidden();

    await page.locator("#exportQualityToggle").click();
    await expect(page.locator("#exportQualityPanel")).toBeVisible();
    await page.locator("#exportQualitySelect").selectOption("balanced");
    await expect(page.locator("#exportQualitySelect")).toHaveValue("balanced");
});
