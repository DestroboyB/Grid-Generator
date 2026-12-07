import { APP_VERSION, CHANGELOG } from "./appInfo.js";

const aboutModal = document.getElementById("aboutModal");
const aboutButton = document.getElementById("aboutButton");
const aboutCloseButton = document.getElementById("aboutCloseButton");
const aboutDoneButton = document.getElementById("aboutDoneButton");
const aboutVersion = document.getElementById("aboutVersion");
const aboutChangelog = document.getElementById("aboutChangelog");

if (aboutModal && aboutButton) {
    aboutVersion.textContent = APP_VERSION;

    if (aboutChangelog) {
        const entries = CHANGELOG.flatMap(release =>
            release.changes.map(change => ({ version: release.version, change }))
        ).slice(0, 10);

        for (const entry of entries) {
            const item = document.createElement("li");
            const version = document.createElement("span");
            const description = document.createElement("p");

            version.className = "about-changelog-version";
            version.textContent = entry.version;
            description.textContent = entry.change;
            item.append(version, description);
            aboutChangelog.append(item);
        }
    }

    const closeAbout = () => {
        aboutModal.hidden = true;
        aboutButton.focus();
    };

    aboutButton.addEventListener("click", () => {
        aboutModal.hidden = false;
        aboutCloseButton.focus();
    });

    aboutCloseButton.addEventListener("click", closeAbout);
    aboutDoneButton.addEventListener("click", closeAbout);

    aboutModal.addEventListener("click", event => {
        if (event.target === aboutModal) {
            closeAbout();
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && !aboutModal.hidden) {
            closeAbout();
        }
    });
}
