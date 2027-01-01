
async function toggleFullscreen() {
    try {
        if (!document.fullscreenElement) {
            await document.documentElement.requestFullscreen();
        } else {
            await document.exitFullscreen();
        }
    } catch (error) {
        console.error("Kunde inte ändra helskärmsläge:", error);
    }
}

function updateFullscreenButton() {
    const button = document.getElementById("fullscreen-button");

    button.textContent = document.fullscreenElement
        ? "Avsluta helskärm"
        : "Helskärm";
}

document.getElementById("fullscreen-button")
    .addEventListener("click", toggleFullscreen);

document.addEventListener(
    "fullscreenchange",
    updateFullscreenButton
);
