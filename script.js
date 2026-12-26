const colorInput = document.getElementById("color-input");
const previewBox = document.getElementById("preview-box");
const hexOutput = document.getElementById("hex-value");
const rgbOutput = document.getElementById("rgb-value");
const hslOutput = document.getElementById("hsl-value");
const addColorBtn = document.getElementById("add-color-btn");
const savedColorsContainer = document.getElementById("saved-colors");
const message = document.getElementById("palette-message");

function hexToRgb(hex) {
const cleanHex = hex.replace("#", "");
const r = parseInt(cleanHex.slice(0, 2), 16);
const g = parseInt(cleanHex.slice(2, 4), 16);
const b = parseInt(cleanHex.slice(4, 6), 16);
return { r, g, b };
}

function rgbToHsl(r, g, b) {
r /= 255;
g /= 255;
b /= 255;
const max = Math.max(r, g, b);
const min = Math.min(r, g, b);
let h = 0;
let s = 0;
const l = (max + min) / 2;
if (max !== min) {
const delta = max - min;
s = delta / (1 - Math.abs(2 * l - 1));
switch (max) {
case r:
h = (g - b) / delta + (g < b ? 6 : 0);
break;
case g:
h = (b - r) / delta + 2;
break;
case b:
h = (r - g) / delta + 4;
break;
}
h *= 60;
}
return {
h: Math.round(h),
s: Math.round(s * 100),
l: Math.round(l * 100)
};
}

function updateColorDisplay() {
const hex = colorInput.value.toUpperCase();
const { r, g, b } = hexToRgb(hex);
const { h, s, l } = rgbToHsl(r, g, b);
previewBox.style.backgroundColor = hex;
hexOutput.textContent = hex;
rgbOutput.textContent = `rgb(${r}, ${g}, ${b})`;
hslOutput.textContent = `hsl(${h}, ${s}%, ${l}%)`;
}
colorInput.addEventListener("input", updateColorDisplay);

async function copyText(text) {
try {
await navigator.clipboard.writeText(text);
message.textContent = `${text} copied!`;
} catch (error) {
message.textContent = "Unable to copy. Check clipboard permissions.";
}
}

document.querySelectorAll(".copy-btn").forEach(button => {
button.addEventListener("click", () => {
const format = button.dataset.copy;
const values = {
hex: hexOutput.textContent,
rgb: rgbOutput.textContent,
hsl: hslOutput.textContent
};
copyText(values[format]);
});
});

const STORAGE_KEY = "colorToolkitPalette";
function loadColors() {
try {
const storedColors = JSON.parse(
localStorage.getItem(STORAGE_KEY) || "[]"
);
if (!Array.isArray(storedColors)) {
return [];
}
return storedColors
.filter(color =>
typeof color === "string" &&
/^#[0-9A-Fa-f]{6}$/.test(color)
)
.map(color => color.toUpperCase());
} catch (error) {
return [];
}
}
let savedColors = loadColors();
function saveColors() {
try {
localStorage.setItem(
STORAGE_KEY,
JSON.stringify(savedColors)
);
return true;
} catch (error) {
message.textContent = "Unable to save your palette.";
return false;
}
}

function renderSavedColors() {
savedColorsContainer.replaceChildren();
if (savedColors.length === 0) {
const emptyMessage = document.createElement("p");
emptyMessage.textContent = "No colors added yet.";
savedColorsContainer.appendChild(emptyMessage);
return;
}
savedColors.forEach((color, index) => {
const card = document.createElement("div");
card.className = "saved-color";
const swatch = document.createElement("div");
swatch.className = "saved-color-swatch";
swatch.style.backgroundColor = color;
const colorCode = document.createElement("span");
colorCode.textContent = color;
const copyButton = document.createElement("button");
copyButton.type = "button";
copyButton.textContent = "Copy";
copyButton.addEventListener("click", () => copyText(color));
const removeButton = document.createElement("button");
removeButton.type = "button";
removeButton.textContent = "Remove";
removeButton.addEventListener("click", () => {
const removedColor = savedColors.splice(index, 1)[0];
if (!saveColors()) {
savedColors.splice(index, 0, removedColor);
renderSavedColors();
return;
}
renderSavedColors();
message.textContent = "Color removed.";
});
card.append(swatch, colorCode, copyButton, removeButton);
savedColorsContainer.appendChild(card);
});
}

addColorBtn.addEventListener("click", () => {
const selectedColor = colorInput.value.toUpperCase();
if (savedColors.includes(selectedColor)) {
message.textContent = "This color is already saved.";
return;
}
savedColors.push(selectedColor);
if (!saveColors()) {
savedColors.pop();
return;
}
renderSavedColors();
message.textContent = "Color added successfully!";
});

updateColorDisplay();
renderSavedColors();