(() => {
  if (window.__imageRotatorLoaded) return;
  window.__imageRotatorLoaded = true;

  let hoveredImage = null;
  let lastContextTarget = null;
  let autoFitScale = true;

  if (chrome.storage?.local) {
    chrome.storage.local.get({ autoFitScale: true }, (res) => {
      autoFitScale = Boolean(res.autoFitScale);
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "local" && changes.autoFitScale) {
        autoFitScale = Boolean(changes.autoFitScale.newValue);
      }
    });
  }

  function findImageElement(target) {
    if (!target || !(target instanceof Element)) return null;
    if (target.tagName === "IMG") return target;
    return target.closest("img");
  }

  function isEditableTarget(target) {
    if (!target || !(target instanceof Element)) return false;
    const tag = target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return true;
    return target.isContentEditable;
  }

  document.addEventListener("mouseover", (e) => {
    const img = findImageElement(e.target);
    if (img) hoveredImage = img;
  });

  document.addEventListener("mouseout", (e) => {
    if (e.target === hoveredImage) {
      hoveredImage = null;
    }
  });

  document.addEventListener(
    "contextmenu",
    (e) => {
      const img = findImageElement(e.target);
      if (img) {
        lastContextTarget = img;
      }
    },
    true
  );

  function resolveSingleImage(srcUrl) {
    if (lastContextTarget && lastContextTarget.isConnected) {
      if (!srcUrl || lastContextTarget.src === srcUrl || lastContextTarget.currentSrc === srcUrl) {
        return lastContextTarget;
      }
    }
    if (srcUrl) {
      const imgs = document.querySelectorAll("img");
      for (const img of imgs) {
        if (img.src === srcUrl || img.currentSrc === srcUrl) {
          return img;
        }
      }
    }
    if (hoveredImage && hoveredImage.isConnected) {
      return hoveredImage;
    }
    return null;
  }

  function rotateElement(img, delta = 90) {
    if (!img) return;

    if (img.dataset.imageRotatorOrigTransform === undefined) {
      img.dataset.imageRotatorOrigTransform = img.style.transform || "";
      img.dataset.imageRotatorOrigTransition = img.style.transition || "";
    }

    const currentDeg = parseInt(img.dataset.imageRotatorDeg || "0", 10);
    const nextDeg = currentDeg + delta;
    img.dataset.imageRotatorDeg = String(nextDeg);

    const normalized = ((nextDeg % 360) + 360) % 360;
    let scale = 1;
    if (autoFitScale && normalized % 180 !== 0) {
      const w = img.offsetWidth;
      const h = img.offsetHeight;
      if (w && h) {
        scale = Math.min(w / h, h / w);
      }
    }

    const base = img.dataset.imageRotatorOrigTransform;
    const transformPart =
      scale !== 1 ? `rotate(${nextDeg}deg) scale(${scale})` : `rotate(${nextDeg}deg)`;
    img.style.transform = base ? `${base} ${transformPart}` : transformPart;
    img.style.transition = "transform 0.25s ease-in-out";
  }

  function resetElement(img) {
    if (!img || img.dataset.imageRotatorDeg === undefined) return;
    img.style.transform = img.dataset.imageRotatorOrigTransform || "";
    img.style.transition = img.dataset.imageRotatorOrigTransition || "";
    delete img.dataset.imageRotatorDeg;
    delete img.dataset.imageRotatorOrigTransform;
    delete img.dataset.imageRotatorOrigTransition;
  }

  function getStats() {
    return {
      ok: true,
      total: document.querySelectorAll("img").length,
      rotated: document.querySelectorAll("img[data-image-rotator-deg]").length
    };
  }

  chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (!request || !request.action) return;

    switch (request.action) {
      case "rotate_single": {
        const img = resolveSingleImage(request.srcUrl);
        if (img) rotateElement(img, request.delta ?? 90);
        sendResponse(getStats());
        break;
      }
      case "reset_single": {
        const img = resolveSingleImage(request.srcUrl);
        if (img) resetElement(img);
        sendResponse(getStats());
        break;
      }
      case "rotate_all": {
        const delta = request.delta ?? 90;
        const imgs = document.querySelectorAll("img");
        for (const img of imgs) {
          rotateElement(img, delta);
        }
        sendResponse(getStats());
        break;
      }
      case "reset_all": {
        const imgs = document.querySelectorAll("img[data-image-rotator-deg]");
        for (const img of imgs) {
          resetElement(img);
        }
        sendResponse(getStats());
        break;
      }
      case "get_stats": {
        sendResponse(getStats());
        break;
      }
    }
  });

  document.addEventListener("keydown", (e) => {
    if (!e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    if (!hoveredImage || !hoveredImage.isConnected) return;
    if (isEditableTarget(e.target)) return;

    // Use e.code so shortcuts work regardless of active keyboard layout (e.g. Farsi, Arabic)
    if (e.code === "KeyR") {
      e.preventDefault();
      e.stopPropagation();
      rotateElement(hoveredImage, 90);
    } else if (e.code === "KeyL") {
      e.preventDefault();
      e.stopPropagation();
      rotateElement(hoveredImage, -90);
    } else if (e.code === "KeyX") {
      e.preventDefault();
      e.stopPropagation();
      resetElement(hoveredImage);
    }
  });
})();
