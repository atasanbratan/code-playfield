import "./register.js";

const panel = document.getElementById("install-panel");
const button = document.getElementById("install-app");
const help = document.getElementById("install-help");
const standalone = window.matchMedia("(display-mode: standalone)");
let pendingPrompt = null;

function installed() {
  return standalone.matches || navigator.standalone === true;
}

function updateInstalledState() {
  button.hidden = installed();
  if (installed()) {
    help.hidden = true;
  }
}

window.addEventListener("beforeinstallprompt", event => {
  event.preventDefault();
  pendingPrompt = event;
});

window.addEventListener("appinstalled", () => {
  pendingPrompt = null;
  button.hidden = true;
  help.textContent = "Code Playfield is installed. Open it from your home screen.";
  help.hidden = false;
});

standalone.addEventListener?.("change", updateInstalledState);

button.addEventListener("click", async () => {
  if (!help.hidden) {
    help.hidden = true;
    return;
  }
  if (pendingPrompt) {
    const prompt = pendingPrompt;
    pendingPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      help.hidden = false;
      help.textContent = choice.outcome === "accepted"
        ? "Installation requested. Look for Code Playfield on your home screen."
        : "You can install Code Playfield later.";
    } catch {
      showManualInstructions();
    }
    return;
  }
  showManualInstructions();
});

function showManualInstructions() {
  const appleMobile = /iPhone|iPad|iPod/.test(navigator.userAgent)
    || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const android = /Android/.test(navigator.userAgent);
  if (appleMobile) {
    help.textContent = "Open the Share menu, choose Add to Home Screen, then Add.";
  } else if (android) {
    help.textContent = "Open your browser menu and choose Install app or Add to Home screen.";
  } else {
    help.textContent = "If supported, use your browser's Install app command or address-bar install icon.";
  }
  help.hidden = false;
}

panel.hidden = false;
updateInstalledState();

document.addEventListener("click", event => {
  if (!panel.contains(event.target)) help.hidden = true;
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") help.hidden = true;
});
