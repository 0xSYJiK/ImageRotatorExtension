const statsEl = document.getElementById("stats");
const btnCw = document.getElementById("btn-cw");
const btnCcw = document.getElementById("btn-ccw");
const btnReset = document.getElementById("btn-reset");
const toggleAutoFit = document.getElementById("toggle-autofit");

let activeTabId = null;

function setButtonsDisabled(disabled) {
  btnCw.disabled = disabled;
  btnCcw.disabled = disabled;
  btnReset.disabled = disabled;
}

function updateStatsView(res) {
  if (!res || !res.ok) {
    statsEl.textContent = "Not available on this page";
    setButtonsDisabled(true);
    return;
  }
  setButtonsDisabled(false);
  statsEl.textContent = `${res.total} image${res.total === 1 ? "" : "s"} (${res.rotated} rotated)`;
}

function sendCommand(payload) {
  if (!activeTabId) return;
  chrome.runtime.sendMessage(
    { type: "popup_command", tabId: activeTabId, payload },
    (res) => {
      if (chrome.runtime.lastError) {
        updateStatsView(null);
        return;
      }
      updateStatsView(res);
    }
  );
}

chrome.storage.local.get({ autoFitScale: true }, (res) => {
  toggleAutoFit.checked = Boolean(res.autoFitScale);
});

toggleAutoFit.addEventListener("change", () => {
  chrome.storage.local.set({ autoFitScale: toggleAutoFit.checked });
});

btnCw.addEventListener("click", () => sendCommand({ action: "rotate_all", delta: 90 }));
btnCcw.addEventListener("click", () => sendCommand({ action: "rotate_all", delta: -90 }));
btnReset.addEventListener("click", () => sendCommand({ action: "reset_all" }));

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  if (tabs && tabs[0] && tabs[0].id) {
    activeTabId = tabs[0].id;
    sendCommand({ action: "get_stats" });
  } else {
    updateStatsView(null);
  }
});
