/**
 * Reader layout state is pure and shared by the pre-paint bootstrap and runtime.
 * Keep the calculation self-contained so its function source can be serialized.
 */
export function calculateLayout(
  saved,
  hasOutline,
  viewportWidth,
  availableWidth,
) {
  const defaults = { left: true, right: true, leftWidth: 264, rightWidth: 216 };
  const min = { left: 180, right: 160 };
  const max = { left: 440, right: 360 };
  const clamp = (value, low, high) =>
    Math.min(Math.max(value, low), Math.max(low, high));
  const prefs = { ...defaults };
  for (const side of ["left", "right"]) {
    if (typeof saved?.[side] === "boolean") prefs[side] = saved[side];
    const key = side + "Width";
    if (Number.isFinite(saved?.[key]))
      prefs[key] = clamp(saved[key], min[side], max[side]);
  }
  const desktop = { left: viewportWidth >= 900, right: viewportWidth >= 1200 };
  const open = {
    left: desktop.left && prefs.left,
    right: hasOutline && desktop.right && prefs.right,
  };
  const budget = availableWidth - 580;
  const left = clamp(
    prefs.leftWidth,
    min.left,
    Math.min(max.left, budget - (open.right ? min.right : 0)),
  );
  const right = clamp(
    prefs.rightWidth,
    min.right,
    Math.min(max.right, budget - (open.left ? left : 0)),
  );
  const limits = {
    left: Math.max(
      min.left,
      Math.min(max.left, budget - (open.right ? right : 0)),
    ),
    right: Math.max(
      min.right,
      Math.min(max.right, budget - (open.left ? left : 0)),
    ),
  };
  return {
    prefs,
    open,
    desktop,
    width: { left, right },
    limits,
    min,
    max,
    defaults,
  };
}

/** Execute synchronously before visible reader markup is parsed. */
export function bootstrapReader(calculate) {
  const reader = document.currentScript.parentElement;
  let saved = {};
  try {
    saved = JSON.parse(
      localStorage.getItem("pure-reader:" + document.body.dataset.base) || "{}",
    );
  } catch {}
  const layout = calculate(
    saved,
    reader.dataset.hasOutline === "true",
    innerWidth,
    reader.clientWidth,
  );
  for (const side of ["left", "right"]) {
    reader.style.setProperty("--" + side, layout.width[side] + "px");
    reader.dataset[side] = layout.open[side] ? "open" : "closed";
  }
}
