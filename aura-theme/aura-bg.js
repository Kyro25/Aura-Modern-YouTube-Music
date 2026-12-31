(function () {
  const DEFAULTS = {
    ambient: true,
    blur: 32,
    accent: "#fa2d48",
    lyricsSize: 22
  };

  let lastThumbUrl = "";
  let ambientEnabled = true;

  function applySettings(data) {
    const s = { ...DEFAULTS, ...data };
    const root = document.documentElement;

    root.classList.toggle("aura-ambient-off", !s.ambient);

    root.style.setProperty("--aura-blur", `${s.blur}px`, "important");
    root.style.setProperty("--aura-accent", s.accent, "important");
    root.style.setProperty("--aura-lyrics-size", `${s.lyricsSize}px`, "important");

    ambientEnabled = s.ambient;
    if (ambientEnabled) {
      ensureLayers();
      updateAmbientArtwork();
    }
  }

  function ensureLayers() {
    if (!document.body) return;
    if (!document.getElementById("aura-ambient-bg")) {
      const bg = document.createElement("div");
      bg.id = "aura-ambient-bg";
      document.body.prepend(bg);
    }
    if (!document.getElementById("aura-ambient-overlay")) {
      const ov = document.createElement("div");
      ov.id = "aura-ambient-overlay";
      document.body.prepend(ov);
    }
  }

  function updateAmbientArtwork() {
    if (!ambientEnabled) return;
    const bg = document.getElementById("aura-ambient-bg");
    if (!bg) return;

    const thumb = document.querySelector("ytmusic-player-bar img.image");
    if (thumb && thumb.src && thumb.src !== lastThumbUrl) {
      lastThumbUrl = thumb.src;
      const cleanUrl = thumb.src.replace(/w\d+-h\d+/, "w544-h544");
      bg.style.backgroundImage = `url("${cleanUrl}")`;
    }
  }

  window.addEventListener(
    "wheel",
    (e) => {
      const menu = e.target.closest("ytmusic-menu-popup-renderer, ytd-menu-popup-renderer");
      if (menu && menu.scrollHeight > menu.clientHeight) {
        menu.scrollTop += e.deltaY;
        e.preventDefault();
        e.stopPropagation();
      }
    },
    { passive: false, capture: true }
  );

  chrome.storage.sync.get(Object.keys(DEFAULTS), applySettings);
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "sync") return;
    chrome.storage.sync.get(Object.keys(DEFAULTS), applySettings);
  });

  const observer = new MutationObserver(() => {
    ensureLayers();
    updateAmbientArtwork();
  });

  function start() {
    ensureLayers();
    updateAmbientArtwork();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["src"]
    });
  }

  if (document.body) {
    start();
  } else {
    document.addEventListener("DOMContentLoaded", start);
  }
})();