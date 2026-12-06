const MENU_ITEMS = [
  {
    id: "rotate-image-cw",
    title: "Rotate Image 90° CW",
    contexts: ["image"]
  },
  {
    id: "rotate-image-ccw",
    title: "Rotate Image 90° CCW",
    contexts: ["image"]
  },
  {
    id: "rotate-image-180",
    title: "Rotate Image 180°",
    contexts: ["image"]
  },
  {
    id: "reset-image",
    title: "Reset Image Rotation",
    contexts: ["image"]
  },
  {
    id: "rotate-all-cw",
    title: "Rotate All Images 90° CW",
    contexts: ["page", "selection"]
  },
  {
    id: "rotate-all-ccw",
    title: "Rotate All Images 90° CCW",
    contexts: ["page", "selection"]
  },
  {
    id: "reset-all",
    title: "Reset All Images",
    contexts: ["page", "selection"]
  }
];

chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.removeAll(() => {
    for (const item of MENU_ITEMS) {
      chrome.contextMenus.create(item);
    }
  });
});

async function sendToTab(tabId, message, frameId = null) {
  const options = frameId != null ? { frameId } : undefined;
  try {
    return await chrome.tabs.sendMessage(tabId, message, options);
  } catch (err) {
    // Tab may have been open before extension install/reload; inject content.js and retry
    try {
      const target = frameId != null ? { tabId, frameIds: [frameId] } : { tabId, allFrames: true };
      await chrome.scripting.executeScript({
        target,
        files: ["content.js"]
      });
      return await chrome.tabs.sendMessage(tabId, message, options);
    } catch (injectErr) {
      // Restricted pages (chrome://, edge://, Chrome Web Store, etc.) cannot be scripted
      return null;
    }
  }
}

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (!tab || !tab.id) return;

  const frameId = typeof info.frameId === "number" ? info.frameId : null;

  switch (info.menuItemId) {
    case "rotate-image-cw":
      sendToTab(tab.id, { action: "rotate_single", delta: 90, srcUrl: info.srcUrl }, frameId);
      break;
    case "rotate-image-ccw":
      sendToTab(tab.id, { action: "rotate_single", delta: -90, srcUrl: info.srcUrl }, frameId);
      break;
    case "rotate-image-180":
      sendToTab(tab.id, { action: "rotate_single", delta: 180, srcUrl: info.srcUrl }, frameId);
      break;
    case "reset-image":
      sendToTab(tab.id, { action: "reset_single", srcUrl: info.srcUrl }, frameId);
      break;
    case "rotate-all-cw":
      sendToTab(tab.id, { action: "rotate_all", delta: 90 });
      break;
    case "rotate-all-ccw":
      sendToTab(tab.id, { action: "rotate_all", delta: -90 });
      break;
    case "reset-all":
      sendToTab(tab.id, { action: "reset_all" });
      break;
  }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request && request.type === "popup_command" && request.tabId) {
    sendToTab(request.tabId, request.payload).then((res) => {
      sendResponse(res || { ok: false });
    });
    return true;
  }
});
