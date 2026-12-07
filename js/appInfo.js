// Update this value and the changelog when preparing a user-facing app release.
export const APP_VERSION = "1.3.1";

export const CHANGELOG = [
    {
        version: "1.3.1",
        changes: [
            "Improve update handling for installed and previously cached app versions."
        ]
    },
    {
        version: "1.3.0",
        changes: [
            "Add a versioned What's New history to the About dialog."
        ]
    },
    {
        version: "1.2.0",
        changes: [
            "Preserve original image resolution when saving crops.",
            "Export at a resolution that uses source image detail while respecting device limits.",
            "Add High quality, Balanced, and Smaller file export settings.",
            "Keep the mobile Download menu compact with expandable export-quality settings."
        ]
    },
    {
        version: "1.1.0",
        changes: [
            "Keep undo history associated with images when grid tiles are reordered.",
            "Improve rotated-image fitting so the full image remains visible in the crop editor.",
            "Switch between image action menus with a single tap.",
            "Improve the mobile crop editor layout and keep its controls accessible.",
            "Add more precise crop-positioning controls.",
            "Add configurable outer padding around the entire grid."
        ]
    }
];
