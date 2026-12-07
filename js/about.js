import { APP_VERSION } from "./appInfo.js";

const aboutModal = document.getElementById("aboutModal");
const aboutButton = document.getElementById("aboutButton");
const aboutCloseButton = document.getElementById("aboutCloseButton");
const aboutDoneButton = document.getElementById("aboutDoneButton");
const aboutVersion = document.getElementById("aboutVersion");

if (aboutModal && aboutButton) {
    aboutVersion.textContent = APP_VERSION;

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
