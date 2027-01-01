/** Preserve the original Shiki hues while adjusting only tokens below WCAG AA contrast. */
const rgb = (hex) =>
  [0, 2, 4].map((i) => parseInt(hex.slice(1 + i, 3 + i), 16));
function luminance(values) {
  const linear = values.map((v) => {
    const c = v / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
function ratio(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
/** Adjust a token toward white or black in minimum one-percent steps. */
export function ensureContrast(hex, background) {
  const color = rgb(hex),
    bg = rgb(background);
  if (ratio(color, bg) >= 4.5) return hex;
  const target = luminance(bg) < 0.179 ? 255 : 0;
  for (let i = 1; i <= 100; i++) {
    const mixed = color.map((v) => Math.round(v + ((target - v) * i) / 100));
    if (ratio(mixed, bg) >= 4.6)
      return "#" + mixed.map((v) => v.toString(16).padStart(2, "0")).join("");
  }
  return target === 255 ? "#ffffff" : "#000000";
}
/** The reader uses fixed code-block backgrounds in each mode. */
export function readerContrastTransformer() {
  return {
    name: "reader-AA-contrast",
    span(node) {
      if (typeof node.properties.style !== "string") return;
      node.properties.style = node.properties.style.replace(
        /(--shiki-(light|dark):\s*)(#[0-9a-f]{6})(?=;|$)/gi,
        (_, prefix, mode, color) =>
          prefix +
          ensureContrast(
            color,
            mode.toLowerCase() === "light" ? "#f4f5f6" : "#292b30",
          ),
      );
    },
  };
}
