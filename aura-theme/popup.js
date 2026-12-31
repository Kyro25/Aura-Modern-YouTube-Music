const DEFAULTS = {
  ambient: true,
  blur: 32,
  accent: "#fa2d48",
  lyricsSize: 22
};

const toggleAmbient = document.getElementById("toggle-ambient");
const blurSlider = document.getElementById("blur-slider");
const blurVal = document.getElementById("blur-val");
const accentHex = document.getElementById("accent-hex");
const swatches = document.querySelectorAll("#accent-swatches .swatch");
const hueSlider = document.getElementById("hue-slider");
const lyricsSizeSlider = document.getElementById("lyrics-size-slider");
const lyricsSizeVal = document.getElementById("lyrics-size-val");
const resetBtn = document.getElementById("reset-btn");

function hslToHex(h, s = 92, l = 58) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) =>
    l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  const toHex = (x) =>
    Math.round(255 * x)
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`;
}

function setAccentUI(color) {
  const normalized = color.toLowerCase();
  document.documentElement.style.setProperty("--accent", normalized);
  accentHex.textContent = normalized;
  swatches.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.color.toLowerCase() === normalized);
  });
}

function renderState(data) {
  const s = { ...DEFAULTS, ...data };
  toggleAmbient.checked = s.ambient;
  blurSlider.value = s.blur;
  blurVal.textContent = `${s.blur}px`;
  setAccentUI(s.accent);
  lyricsSizeSlider.value = s.lyricsSize;
  lyricsSizeVal.textContent = `${s.lyricsSize}px`;
}

chrome.storage.sync.get(Object.keys(DEFAULTS), renderState);

toggleAmbient.addEventListener("change", () => {
  chrome.storage.sync.set({ ambient: toggleAmbient.checked });
});

blurSlider.addEventListener("input", () => {
  const blur = Number(blurSlider.value);
  blurVal.textContent = `${blur}px`;
  chrome.storage.sync.set({ blur });
});

swatches.forEach((btn) => {
  btn.addEventListener("click", () => {
    const accent = btn.dataset.color;
    setAccentUI(accent);
    chrome.storage.sync.set({ accent });
  });
});

hueSlider.addEventListener("input", () => {
  const accent = hslToHex(Number(hueSlider.value));
  setAccentUI(accent);
  chrome.storage.sync.set({ accent });
});

lyricsSizeSlider.addEventListener("input", () => {
  const lyricsSize = Number(lyricsSizeSlider.value);
  lyricsSizeVal.textContent = `${lyricsSize}px`;
  chrome.storage.sync.set({ lyricsSize });
});

resetBtn.addEventListener("click", () => {
  hueSlider.value = 352;
  chrome.storage.sync.set(DEFAULTS, () => renderState(DEFAULTS));
});