import {
    appState
} from "./state.js";


// ========================================
// Elements
// ========================================

const board =
    document.getElementById("board");
const MAX_EXPORT_DIMENSION = 8192;
const DESKTOP_MAX_EXPORT_PIXELS = 40_000_000;
const MOBILE_MAX_EXPORT_PIXELS = 20_000_000;

const EXPORT_QUALITY_SETTINGS = {
    high: { scaleMultiplier: 1, minimumScale: 2, encodingQuality: 0.95 },
    balanced: { scaleMultiplier: 0.75, minimumScale: 1.5, encodingQuality: 0.84 },
    compact: { scaleMultiplier: 0.5, minimumScale: 1, encodingQuality: 0.7 }
};

export function getExportQualitySettings(quality = "high") {
    return EXPORT_QUALITY_SETTINGS[quality] || EXPORT_QUALITY_SETTINGS.high;
}

function getExportScale(boardWidth, boardHeight, boxes, quality = "high") {
    let sourceScale = Infinity;

    for (const box of boxes) {
        const img = box.querySelector("img");

        if (!img || !img.complete || !img.naturalWidth || !img.naturalHeight) {
            continue;
        }

        const rect = box.getBoundingClientRect();
        if (!rect.width || !rect.height) {
            continue;
        }

        const imageRatio = img.naturalWidth / img.naturalHeight;
        const boxRatio = rect.width / rect.height;
        const drawWidth = imageRatio > boxRatio
            ? rect.height * imageRatio
            : rect.width;
        const drawHeight = imageRatio > boxRatio
            ? rect.height
            : rect.width / imageRatio;

        sourceScale = Math.min(
            sourceScale,
            img.naturalWidth / drawWidth,
            img.naturalHeight / drawHeight
        );
    }

    // High preserves source detail; smaller presets trade resolution for file size.
    const qualitySettings = getExportQualitySettings(quality);
    const sourceBasedScale = Math.max(
        2,
        Number.isFinite(sourceScale) ? sourceScale : 2
    );
    const desiredScale = Math.max(
        qualitySettings.minimumScale,
        sourceBasedScale * qualitySettings.scaleMultiplier
    );
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    const pixelBudget = isMobile
        ? MOBILE_MAX_EXPORT_PIXELS
        : DESKTOP_MAX_EXPORT_PIXELS;
    const pixelLimitedScale = Math.sqrt(
        pixelBudget / (boardWidth * boardHeight)
    );
    const dimensionLimitedScale = Math.min(
        MAX_EXPORT_DIMENSION / boardWidth,
        MAX_EXPORT_DIMENSION / boardHeight
    );

    return Math.min(
        desiredScale,
        pixelLimitedScale,
        dimensionLimitedScale
    );
}



// ========================================
// Download Board
// ========================================

export async function downloadBoard(format, quality = null) {

    const selectedQuality = quality || (() => {
        try {
            return localStorage.getItem("gridGeneratorExportQuality") || "high";
        } catch {
            return "high";
        }
    })();

    const qualitySettings = getExportQualitySettings(selectedQuality);

    const boxes =
        Array.from(
            board.querySelectorAll(".image")
        );


    if (boxes.length === 0) {
        return;
    }


    // ========================================
    // Get Board Dimensions
    // ========================================

    const boardRect =
        board.getBoundingClientRect();


    // ========================================
    // Export Resolution
    // ========================================

    const scale = getExportScale(
        boardRect.width,
        boardRect.height,
        boxes,
        selectedQuality
    );


    const canvas =
        document.createElement(
            "canvas"
        );


    canvas.width =
        Math.round(
            boardRect.width * scale
        );


    canvas.height =
        Math.round(
            boardRect.height * scale
        );


    const ctx =
        canvas.getContext("2d");


    if (!ctx) {
        return;
    }


    // ========================================
    // Background
    // ========================================

    ctx.fillStyle =
        getComputedStyle(
            board
        ).backgroundColor;


    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // ========================================
    // Work In Board Coordinates
    // ========================================

    ctx.scale(
        scale,
        scale
    );


    // ========================================
    // Board Position
    // ========================================

    const boardLeft =
        boardRect.left;

    const boardTop =
        boardRect.top;


    // ========================================
    // Border Settings
    // ========================================

    const borderSize =
        Number(
            appState.borderSize
        ) || 0;


    const borderColor =
        appState.borderColor ||
        "#9ca3af";


    const bordersEnabled =
        appState.borderEnabled !== false;


    // ========================================
    // Draw Each Box
    // ========================================

    for (
        let index = 0;
        index < boxes.length;
        index++
    ) {

        const box =
            boxes[index];


        const img =
            box.querySelector("img");


        const boxRect =
            box.getBoundingClientRect();


        const x =
            boxRect.left -
            boardLeft;


        const y =
            boxRect.top -
            boardTop;


        const width =
            boxRect.width;


        const height =
            boxRect.height;


        // ========================================
        // Determine Border Visibility
        // ========================================

        const isImageBox =
            !!img;


        /*
         * Empty boxes always have borders.
         *
         * Image boxes only have borders when
         * Borders are enabled.
         *
         * A border size of 0 disables all borders.
         */

        const shouldDrawBorder =
            borderSize > 0 &&
            (
                !isImageBox ||
                bordersEnabled
            );


        // ========================================
        // Empty Box
        // ========================================

        if (!img) {

            if (shouldDrawBorder) {

                ctx.save();

                ctx.strokeStyle =
                    borderColor;

                ctx.lineWidth =
                    borderSize;

                ctx.strokeRect(
                    x +
                    borderSize / 2,

                    y +
                    borderSize / 2,

                    width -
                    borderSize,

                    height -
                    borderSize
                );

                ctx.restore();
            }

            continue;
        }


        // ========================================
        // Get Saved Image Data
        // ========================================

        const imageData =
            appState.savedImages[index];


        if (
            !imageData ||
            typeof imageData !== "object"
        ) {
            continue;
        }


        // ========================================
        // Make Sure Image Is Loaded
        // ========================================

        if (
            !img.complete ||
            !img.naturalWidth ||
            !img.naturalHeight
        ) {
            continue;
        }


        const imageWidth =
            img.naturalWidth;


        const imageHeight =
            img.naturalHeight;


        // ========================================
        // Save Canvas State
        // ========================================

        ctx.save();


        // ========================================
        // Clip To Image Box
        // ========================================

        ctx.beginPath();

        ctx.rect(
            x,
            y,
            width,
            height
        );

        ctx.clip();


        // ========================================
        // Apply Saved Filters
        // ========================================

        const brightness =
            imageData.brightness ??
            100;

        const contrast =
            imageData.contrast ??
            100;

        const saturation =
            imageData.saturation ??
            100;

        const blur =
            imageData.blur ??
            0;

        const grayscale =
            imageData.grayscale ??
            0;

        const sepia =
            imageData.sepia ??
            0;

        const hueRotate =
            imageData.hueRotate ??
            0;


        ctx.filter =
            `
                brightness(${brightness}%)
                contrast(${contrast}%)
                saturate(${saturation}%)
                blur(${blur}px)
                grayscale(${grayscale}%)
                sepia(${sepia}%)
                hue-rotate(${hueRotate}deg)
            `
            .replace(/\s+/g, " ")
            .trim();


        // ========================================
        // Calculate Cover Crop
        // ========================================

        const imageRatio =
            imageWidth /
            imageHeight;


        const boxRatio =
            width /
            height;


        let drawWidth =
            width;

        let drawHeight =
            height;


        if (
            imageRatio >
            boxRatio
        ) {

            // Image is wider than the box

            drawHeight =
                height;

            drawWidth =
                height *
                imageRatio;

        } else {

            // Image is taller than the box

            drawWidth =
                width;

            drawHeight =
                width /
                imageRatio;
        }


        // ========================================
        // Center Image In Box
        // ========================================

        const drawX =
            x +
            (
                width -
                drawWidth
            ) / 2;


        const drawY =
            y +
            (
                height -
                drawHeight
            ) / 2;


        // ========================================
        // Draw Final Saved Image
        // ========================================

        ctx.drawImage(

            img,

            0,
            0,
            imageWidth,
            imageHeight,

            drawX,
            drawY,
            drawWidth,
            drawHeight

        );


        // ========================================
        // Restore Canvas State
        // ========================================

        ctx.restore();


        // ========================================
        // Draw Border On Top Of Image
        // ========================================

        if (shouldDrawBorder) {

            ctx.save();

            ctx.strokeStyle =
                borderColor;

            ctx.lineWidth =
                borderSize;

            ctx.strokeRect(
                x +
                borderSize / 2,

                y +
                borderSize / 2,

                width -
                borderSize,

                height -
                borderSize
            );

            ctx.restore();
        }

    }


    // ========================================
    // Determine Format
    // ========================================

    let mimeType;

    let extension;


    switch (format) {

        case "png":

            mimeType =
                "image/png";

            extension =
                "png";

            break;


        case "jpg":

            mimeType =
                "image/jpeg";

            extension =
                "jpg";

            break;


        case "webp":

            mimeType =
                "image/webp";

            extension =
                "webp";

            break;


        default:

            console.error(
                "Unsupported download format:",
                format
            );

            return;
    }


    // ========================================
    // Convert Canvas
    // ========================================

    const image =
        canvas.toDataURL(
            mimeType,
            qualitySettings.encodingQuality
        );


    // ========================================
    // Download
    // ========================================

    const link =
        document.createElement(
            "a"
        );


    link.download =
        `grid-board.${extension}`;


    link.href =
        image;


    link.click();
}