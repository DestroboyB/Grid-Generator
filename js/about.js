import { APP_VERSION, CHANGELOG } from "./appInfo.js";

const aboutModal = document.getElementById("aboutModal");
const aboutButton = document.getElementById("aboutButton");
const aboutCloseButton = document.getElementById("aboutCloseButton");
const aboutDoneButton = document.getElementById("aboutDoneButton");
const aboutVersion = document.getElementById("aboutVersion");
const aboutChangelogToggle = document.getElementById("aboutChangelogToggle");
const aboutChangelogPanel = document.getElementById("aboutChangelogPanel");
const aboutChangelog = document.getElementById("aboutChangelog");

if (aboutModal && aboutButton) {
    if (aboutVersion) {
        aboutVersion.textContent = APP_VERSION;
    }

    if (aboutChangelog && aboutChangelogToggle && aboutChangelogPanel) {
        for (const release of CHANGELOG) {
            const item = document.createElement("li");
            const version = document.createElement("span");
            const changes = document.createElement("ul");

            item.className = "about-changelog-release";
            version.className = "about-changelog-version";
            version.textContent = release.version;
            changes.className = "about-changelog-changes";

            for (const change of release.changes) {
                const changeItem = document.createElement("li");
                changeItem.textContent = change;
                changes.append(changeItem);
            }

            item.append(version, changes);
            aboutChangelog.append(item);
        }

        aboutChangelogToggle.addEventListener("click", () => {
            const isExpanded = aboutChangelogToggle.getAttribute("aria-expanded") === "true";
            aboutChangelogToggle.setAttribute("aria-expanded", String(!isExpanded));
            aboutChangelogPanel.hidden = isExpanded;
            aboutChangelogToggle.textContent = isExpanded ? "Show changelog" : "Hide changelog";
        });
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
