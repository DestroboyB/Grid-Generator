import { test, expect } from "@playwright/test";

test("board download exports the requested image format and filename", async ({ page }) => {
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();
        board.style.width = "240px";
        board.style.height = "160px";
        board.style.display = "block";

        const box = document.createElement("div");
        box.className = "image";
        box.style.width = "240px";
        box.style.height = "160px";
        board.append(box);

        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        const originalAnchorClick = HTMLAnchorElement.prototype.click;
        const exports = [];

        HTMLCanvasElement.prototype.toDataURL = function (mimeType, quality) {
            exports.push({ mimeType, quality, width: this.width, height: this.height });
            return `data:${mimeType};base64,dGVzdA==`;
        };

        HTMLAnchorElement.prototype.click = function () {
            exports[exports.length - 1].filename = this.download;
            exports[exports.length - 1].href = this.href;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?download-format-test=${Date.now()}`
            );

            for (const format of ["png", "jpg", "webp"]) {
                await downloadBoard(format);
            }
        } finally {
            HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
            HTMLAnchorElement.prototype.click = originalAnchorClick;
        }

        return exports;
    });

    expect(result).toHaveLength(3);
    expect(result.map(item => item.mimeType)).toEqual([
        "image/png",
        "image/jpeg",
        "image/webp"
    ]);
    expect(result.map(item => item.filename)).toEqual([
        "grid-board.png",
        "grid-board.jpg",
        "grid-board.webp"
    ]);
    expect(result.every(item => item.href.startsWith(`data:${item.mimeType};`))).toBe(true);
    expect(result.every(item => item.width === 480 && item.height === 320)).toBe(true);
    expect(result.every(item => item.quality === 0.95)).toBe(true);
});

test("high-resolution source images increase export resolution beyond 2x", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();
        board.style.width = "240px";
        board.style.height = "160px";
        board.style.display = "block";

        const box = document.createElement("div");
        box.className = "image";
        box.style.width = "240px";
        box.style.height = "160px";

        const source = document.createElement("canvas");
        source.width = 1200;
        source.height = 800;
        const image = document.createElement("img");
        image.src = source.toDataURL("image/png");
        await image.decode();
        box.append(image);
        board.append(box);

        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        let dimensions;
        HTMLCanvasElement.prototype.toDataURL = function (mimeType) {
            dimensions = { width: this.width, height: this.height };
            return `data:${mimeType};base64,dGVzdA==`;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?high-resolution-export-test=${Date.now()}`
            );
            await downloadBoard("png");
        } finally {
            HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
        }

        return dimensions;
    });

    expect(result.width).toBe(1200);
    expect(result.height).toBe(800);
});

test("mobile export stays within the 20-megapixel and dimension limits", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();
        board.style.width = "4000px";
        board.style.height = "4000px";
        board.style.display = "block";

        const box = document.createElement("div");
        box.className = "image";
        box.style.width = "4000px";
        box.style.height = "4000px";

        const source = document.createElement("canvas");
        source.width = 2048;
        source.height = 2048;
        const image = document.createElement("img");
        image.src = source.toDataURL("image/png");
        await image.decode();
        box.append(image);
        board.append(box);

        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        let dimensions;
        HTMLCanvasElement.prototype.toDataURL = function (mimeType) {
            dimensions = { width: this.width, height: this.height };
            return `data:${mimeType};base64,dGVzdA==`;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?mobile-export-limit-test=${Date.now()}`
            );
            await downloadBoard("png");
        } finally {
            HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
        }

        return dimensions;
    });

    expect(result.width * result.height).toBeLessThanOrEqual(20_000_000);
    expect(result.width).toBeLessThanOrEqual(8192);
    expect(result.height).toBeLessThanOrEqual(8192);
    expect(result.width).toBeGreaterThan(4000);
});

test("smaller export presets reduce dimensions and lossy format quality", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();
        board.style.width = "240px";
        board.style.height = "160px";
        board.style.display = "block";

        const box = document.createElement("div");
        box.className = "image";
        box.style.width = "240px";
        box.style.height = "160px";

        const source = document.createElement("canvas");
        source.width = 1200;
        source.height = 800;
        const image = document.createElement("img");
        image.src = source.toDataURL("image/png");
        await image.decode();
        box.append(image);
        board.append(box);

        const originalToDataURL = HTMLCanvasElement.prototype.toDataURL;
        const exports = [];
        HTMLCanvasElement.prototype.toDataURL = function (mimeType, quality) {
            exports.push({ mimeType, quality, width: this.width, height: this.height });
            return `data:${mimeType};base64,dGVzdA==`;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?export-quality-test=${Date.now()}`
            );
            await downloadBoard("webp", "high");
            await downloadBoard("webp", "balanced");
            await downloadBoard("webp", "compact");
        } finally {
            HTMLCanvasElement.prototype.toDataURL = originalToDataURL;
        }

        return exports;
    });

    expect(result).toHaveLength(3);
    expect(result[0].width).toBe(1200);
    expect(result[1].width).toBeLessThan(result[0].width);
    expect(result[2].width).toBeLessThan(result[1].width);
    expect(result.map(item => item.quality)).toEqual([0.95, 0.84, 0.7]);
});

test("unsupported download formats do not trigger a download", async ({ page }) => {
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();

        const box = document.createElement("div");
        box.className = "image";
        board.append(box);

        let clicked = false;
        const originalAnchorClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            clicked = true;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?download-invalid-format-test=${Date.now()}`
            );
            await downloadBoard("bmp");
        } finally {
            HTMLAnchorElement.prototype.click = originalAnchorClick;
        }

        return { clicked };
    });

    expect(result.clicked).toBe(false);
});

test("an empty board does not create a download", async ({ page }) => {
    await page.goto("/");

    const result = await page.evaluate(async () => {
        const board = document.getElementById("board");
        board.replaceChildren();

        let clicked = false;
        const originalAnchorClick = HTMLAnchorElement.prototype.click;
        HTMLAnchorElement.prototype.click = function () {
            clicked = true;
        };

        try {
            const { downloadBoard } = await import(
                `/js/download.js?download-empty-board-test=${Date.now()}`
            );
            await downloadBoard("png");
        } finally {
            HTMLAnchorElement.prototype.click = originalAnchorClick;
        }

        return { clicked };
    });

    expect(result.clicked).toBe(false);
});
