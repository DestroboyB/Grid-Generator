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
        version: "1.3",
        changes: [
            "Add a versioned What's New history to the About dialog."
        ]
    },
    {
        version: "1.2",
        changes: [
            "Preserve original image resolution when saving crops.",
            "Export at a resolution that uses source image detail while respecting device limits.",
            "Add High quality, Balanced, and Smaller file export settings."
        ]
    },
    {
        version: "1.1.3",
        changes: [
            "Keep undo history associated with images when grid tiles are reordered.",
            "Improve reliability when saving and restoring image edits."
        ]
    },
    {
        version: "1.1.2",
        changes: [
            "Improve rotated-image fitting so the full image remains visible in the crop editor."
        ]
    },
    {
        version: "1.1.1",
        changes: [
            "Add more precise crop positioning controls.",
            "Improve mobile crop-editor layout and control accessibility."
        ]
    },
    {
        version: "1.1",
        changes: [
            "Add configurable outer padding around the entire grid.",
            "Improve image action menus and mobile editing workflows."
        ]
    },
    {
        version: "1.0.1",
        changes: [
            "Add installable app support and offline app-shell caching.",
            "Add project import and export."
        ]
    },
    {
        version: "1.0.0",
        changes: [
            "Redesign My Grids with category navigation and improved organization.",
            "Polish the core grid creation and editing experience."
        ]
    },
    {
        version: "0.9.1",
        changes: [
            "Improve mobile layouts, touch controls, and dark-mode support.",
            "Expand image search and anime-character lookup tools."
        ]
    },
    {
        version: "0.9.0",
        changes: [
            "Expand image editing with crop, rotate, flip, and filter controls.",
            "Improve saved-grid management and image handling."
        ]
    },
    {
        version: "0.8.3",
        changes: [
            "Improve core grid creation, image placement, and editing reliability."
        ]
    }
];
