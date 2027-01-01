/** Reader interaction controller: native overlays, one movable navigation tree, shared layout state. */
import { calculateLayout } from "./layout-state.mjs";
import { setupSearch } from "./search";
import { setupCodeCopy } from "./code-copy";

type Side = "left" | "right";
type Theme = "light" | "dark";
const root = document.documentElement;
const reader = document.querySelector<HTMLElement>(".reader")!;
const toolbar = document.querySelector<HTMLElement>(".toolbar")!;
const chrome = document.querySelector<HTMLElement>(".reader-chrome")!;
const mobileOutline =
  document.querySelector<HTMLDetailsElement>("#reader-ui-mobile-outline");
const outlinePanel = document.querySelector<HTMLElement>(
  "#reader-ui-mobile-outline-panel",
);
const mobileActions =
  document.querySelector<HTMLDialogElement>("#reader-ui-mobile-actions")!;
const actionItems = document.querySelector<HTMLElement>("#reader-ui-action-items")!;
const actionPanel = document.querySelector<HTMLElement>(
  "#reader-ui-mobile-actions-panel",
)!;
const actionHome = document.querySelector<HTMLElement>(".tools.end")!;
const drawer = document.querySelector<HTMLDialogElement>("#reader-ui-drawer")!;
const search = document.querySelector<HTMLDialogElement>("#reader-ui-search")!;
const widthDialog = document.querySelector<HTMLDialogElement>("#reader-ui-width-dialog")!;
const range = document.querySelector<HTMLInputElement>("#reader-ui-width-range")!;
const value = document.querySelector<HTMLOutputElement>("#reader-ui-width-value")!;
const mobileTrigger = document.querySelector<HTMLButtonElement>(
  "#reader-ui-mobile-actions-trigger",
)!;
const searchTrigger =
  document.querySelector<HTMLButtonElement>("[data-search]")!;
const base = document.body.dataset.base!;
const hasOutline = reader.dataset.hasOutline === "true";
const sides: Side[] = hasOutline ? ["left", "right"] : ["left"];
const rails = Object.fromEntries(
  sides.map((side) => [
    side,
    document.querySelector<HTMLElement>("#reader-ui-" + side + "-rail")!,
  ]),
) as Record<Side, HTMLElement>;
const content = Object.fromEntries(
  sides.map((side) => [
    side,
    document.querySelector<HTMLElement>("#reader-ui-" + side + "-content")!,
  ]),
) as Record<Side, HTMLElement>;
const buttons = Object.fromEntries(
  sides.map((side) => [
    side,
    document.querySelector<HTMLButtonElement>("[data-toggle=" + side + "]")!,
  ]),
) as Record<Side, HTMLButtonElement>;
const handles = Object.fromEntries(
  sides.map((side) => [
    side,
    rails[side].querySelector<HTMLElement>(".resize")!,
  ]),
) as Record<Side, HTMLElement>;
const storageKey = "pure-reader:" + base;
let saved: unknown = {};
try {
  saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
} catch {}
let layout = calculateLayout(saved, hasOutline, innerWidth, reader.clientWidth);
let prefs = layout.prefs;
const desktop = (side: Side) => innerWidth >= (side === "left" ? 900 : 1200);
const navigation = document.querySelector<HTMLElement>("#reader-ui-document-navigation")!;
const drawerNavigation =
  document.querySelector<HTMLElement>("#reader-ui-drawer-navigation")!;
const navPanels = Array.from(
  navigation.querySelectorAll<HTMLElement>("[data-nav-panel]"),
);
const panelScroll = new Map<string, number>();
const currentPanel = () => navPanels.find((panel) => !panel.hidden)!;
let resizing: Side | null = null;
let widthSide: Side = "left";
let lastManagedFocus: HTMLElement | null = null;

function persist() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(prefs));
  } catch {}
}

/** Check visibility and modal ownership before transferring keyboard focus. */
function visible(
  element: HTMLElement | null | undefined,
): element is HTMLElement {
  if (
    !element ||
    !element.isConnected ||
    !element.getClientRects().length ||
    getComputedStyle(element).visibility === "hidden" ||
    element.closest("[hidden],[inert],dialog:not([open])")
  )
    return false;
  // Closed details may still expose stale client rects for its concealed descendants.
  for (
    let closed = element.closest("details:not([open])");
    closed;
    closed = closed.parentElement?.closest("details:not([open])") ?? null
  )
    if (!closed.querySelector(":scope > summary")?.contains(element))
      return false;
  return true;
}
function focus(element: HTMLElement | null | undefined) {
  if (visible(element)) element.focus({ preventScroll: true });
}
function activeElement() {
  return document.activeElement instanceof HTMLElement
    ? document.activeElement
    : null;
}
function currentOverlay() {
  return document.querySelector<HTMLDialogElement>("dialog[open]");
}
document.addEventListener("focusin", (event) => {
  if (event.target instanceof HTMLElement && event.target !== document.body)
    lastManagedFocus = event.target;
});
document.addEventListener(
  "pointerdown",
  (event) => {
    if (!(event.target as Element).closest("button,a,input,summary,[tabindex]"))
      lastManagedFocus = null;
  },
  true,
);

/** Synchronize geometry and DOM containers; preserve the focused element or transfer to its new trigger. */
function reflect() {
  const old = layout.desktop;
  const next = calculateLayout(
    prefs,
    hasOutline,
    innerWidth,
    reader.clientWidth,
  );
  const crossed =
    old.left !== next.desktop.left || old.right !== next.desktop.right;
  const current = activeElement();
  const previous =
    current === document.body && crossed ? lastManagedFocus : current;
  const inNav =
    !!previous &&
    (navigation.contains(previous) || rails.left.contains(previous));
  const inOutline =
    !!previous &&
    hasOutline &&
    (content.right.contains(previous) ||
      rails.right.contains(previous) ||
      !!mobileOutline?.contains(previous));
  const inActions =
    !!previous &&
    (actionItems.contains(previous) ||
      mobileActions.contains(previous) ||
      previous === mobileTrigger);
  layout = next;
  prefs = next.prefs;

  const menuHome = desktop("left")
    ? toolbar.querySelector(".tools")!
    : document.querySelector(".mobile-menu-slot")!;
  if (buttons.left.parentElement !== menuHome) menuHome.prepend(buttons.left);
  const actionTarget = desktop("left") ? actionHome : actionPanel;
  if (actionItems.parentElement !== actionTarget) {
    if (mobileActions.open) mobileActions.close();
    if (actionTarget === actionPanel)
      actionTarget.insertBefore(
        actionItems,
        actionPanel.querySelector(".theme-choices"),
      );
    else actionTarget.prepend(actionItems);
  }
  if (drawer.open && desktop("left")) {
    drawer.close();
    content.left.append(navigation);
  }
  if (hasOutline && mobileOutline && outlinePanel) {
    const target = desktop("right") ? rails.right : outlinePanel;
    if (content.right.parentElement !== target) {
      mobileOutline.open = false;
      target.prepend(content.right);
    }
  }

  if (!hasOutline) reader.dataset.right = "closed";
  for (const side of sides) {
    reader.style.setProperty("--" + side, layout.width[side] + "px");
    reader.dataset[side] = layout.open[side] ? "open" : "closed";
    rails[side].inert = !layout.open[side];
    buttons[side].setAttribute(
      "aria-expanded",
      String(layout.open[side] || (side === "left" && drawer.open)),
    );
    buttons[side].setAttribute(
      "aria-controls",
      desktop(side) ? "reader-ui-" + side + "-rail" : side === "left" ? "reader-ui-drawer" : "reader-ui-mobile-outline",
    );
    handles[side].setAttribute("aria-valuenow", String(layout.width[side]));
    handles[side].setAttribute("aria-valuemax", String(layout.limits[side]));
    handles[side].setAttribute("aria-valuetext", layout.width[side] + " 像素");
  }
  if (widthDialog.open) {
    if (!layout.open[widthSide]) widthDialog.close();
    else updateWidthDialog();
  }
  if (crossed && previous && !currentOverlay()) {
    if (visible(previous)) focus(previous);
    else if (inNav) focus(buttons.left);
    else if (inOutline)
      focus(
        desktop("right")
          ? buttons.right
          : mobileOutline?.querySelector<HTMLElement>("summary"),
      );
    else if (inActions)
      focus(
        desktop("left")
          ? document.querySelector<HTMLElement>("[data-theme-toggle]")
          : mobileTrigger,
      );
  }
}

/** Render the selected static panel and return to the exact parent disclosure. */
function showPanel(id: string, returningFrom?: string) {
  const previous = currentPanel(),
    next = navPanels.find((panel) => panel.dataset.navPanel === id);
  if (!next || previous === next) return;
  panelScroll.set(
    previous.dataset.navPanel!,
    previous.querySelector(".nav-panel-scroll")!.scrollTop,
  );
  previous.hidden = true;
  next.hidden = false;
  navigation.dataset.navCurrent = id;
  const scroll = next.querySelector<HTMLElement>(".nav-panel-scroll")!;
  scroll.scrollTop = panelScroll.get(id) ?? 0;
  const target = returningFrom
    ? next.querySelector<HTMLElement>(
        '[data-nav-enter="' + returningFrom + '"]',
      )
    : next.querySelector<HTMLElement>("[data-nav-back]");
  focus(target);
}
navigation.addEventListener("click", (event) => {
  const control = (event.target as Element).closest<HTMLButtonElement>(
    "button",
  );
  if (!control) return;
  if (control.dataset.navEnter) showPanel(control.dataset.navEnter);
  else if (control.dataset.navBack)
    showPanel(control.dataset.navBack, currentPanel().dataset.navPanel);
  else if (control.hasAttribute("data-nav-expand")) {
    const target = document.getElementById(
      control.getAttribute("aria-controls")!,
    );
    if (!target) return;
    const expanded = control.getAttribute("aria-expanded") === "true";
    control.setAttribute("aria-expanded", String(!expanded));
    target.hidden = expanded;
  }
});
function revealNavCurrent() {
  const scroll =
    currentPanel().querySelector<HTMLElement>(".nav-panel-scroll")!;
  const link = scroll.querySelector<HTMLElement>('[aria-current="page"]');
  if (!link || !scroll.clientHeight || !visible(link)) return;
  const item = link.getBoundingClientRect(),
    bounds = scroll.getBoundingClientRect();
  if (item.top < bounds.top || item.bottom > bounds.bottom)
    scroll.scrollTop += item.top - bounds.top - scroll.clientHeight / 3;
}
function showDrawer() {
  if (drawer.open) return;
  if (mobileOutline) mobileOutline.open = false;
  drawerNavigation.append(navigation);
  drawer.showModal();
  revealNavCurrent();
  reflect();
}
drawer
  .querySelector("[data-close]")!
  .addEventListener("click", () => drawer.close());
drawer.addEventListener("close", () => {
  if (drawer.open) return;
  content.left.append(navigation);
  reflect();
  if (!currentOverlay() && !desktop("left")) focus(buttons.left);
});
let drawerBackdrop = false;
drawer.addEventListener("pointerdown", (event) => {
  drawerBackdrop = event.target === drawer;
});
drawer.addEventListener("click", (event) => {
  if (
    (event.target === drawer && drawerBackdrop) ||
    (event.target as Element).closest("#reader-ui-document-navigation a")
  )
    drawer.close();
  drawerBackdrop = false;
});

/** Width adjustment supports pointer drag, keyboard steps, and clicking a range track. */
function setWidth(side: Side, width: number, save = true) {
  const key = side === "left" ? "leftWidth" : "rightWidth";
  prefs = {
    ...prefs,
    [key]: Math.min(Math.max(width, layout.min[side]), layout.limits[side]),
  };
  reflect();
  if (save) persist();
}
function updateWidthDialog() {
  range.min = String(layout.min[widthSide]);
  range.max = String(layout.limits[widthSide]);
  range.value = String(layout.width[widthSide]);
  value.value = range.value + " px";
}
function openWidthDialog(side: Side) {
  widthSide = side;
  document.querySelector("#reader-ui-width-title")!.textContent =
    side === "left" ? "调整目录宽度" : "调整大纲宽度";
  updateWidthDialog();
  widthDialog.showModal();
  focus(range);
}
range.addEventListener("input", () =>
  setWidth(widthSide, Number(range.value), false),
);
range.addEventListener("change", persist);
widthDialog
  .querySelector("[data-width-reset]")!
  .addEventListener("click", () =>
    setWidth(
      widthSide,
      widthSide === "left"
        ? layout.defaults.leftWidth
        : layout.defaults.rightWidth,
    ),
  );
for (const control of widthDialog.querySelectorAll(
  "[data-width-close],[data-width-done]",
))
  control.addEventListener("click", () => widthDialog.close());
widthDialog.addEventListener("close", () => {
  persist();
  if (!currentOverlay())
    focus(layout.open[widthSide] ? handles[widthSide] : buttons[widthSide]);
});

for (const side of sides) {
  buttons[side].addEventListener("click", () => {
    if (!desktop(side)) {
      if (side === "left") showDrawer();
      return;
    }
    prefs = { ...prefs, [side]: !prefs[side] };
    reflect();
    persist();
  });
  const handle = handles[side];
  let suppressClick = 0;
  handle.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !event.isPrimary || resizing) return;
    event.preventDefault();
    handle.focus({ preventScroll: true });
    handle.setPointerCapture(event.pointerId);
    const pointer = event.pointerId,
      start = event.clientX,
      initial = layout.width[side],
      initialPrefs = { ...prefs };
    let moved = false,
      pending = initial,
      frame = 0,
      finished = false;
    const flush = () => {
      frame = 0;
      setWidth(side, pending, false);
    };
    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointer) return;
      if (!moved && Math.abs(ev.clientX - start) < 3) return;
      if (!moved) {
        moved = true;
        resizing = side;
        reader.dataset.resizing = side;
      }
      pending = initial + (ev.clientX - start) * (side === "left" ? 1 : -1);
      if (!frame) frame = requestAnimationFrame(flush);
    };
    const finish = (commit: boolean) => {
      if (finished) return;
      finished = true;
      if (frame) {
        cancelAnimationFrame(frame);
        frame = 0;
      }
      if (moved) {
        if (commit) {
          setWidth(side, pending, false);
          persist();
        } else {
          prefs = initialPrefs;
          reflect();
        }
        suppressClick = performance.now() + 500;
      }
      resizing = null;
      delete reader.dataset.resizing;
      handle.removeEventListener("pointermove", move);
      handle.removeEventListener("pointerup", up);
      handle.removeEventListener("pointercancel", cancel);
      handle.removeEventListener("lostpointercapture", lost);
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId === pointer) finish(true);
    };
    const cancel = (ev: PointerEvent) => {
      if (ev.pointerId === pointer) finish(false);
    };
    const lost = (ev: PointerEvent) => {
      if (ev.pointerId === pointer) finish(false);
    };
    handle.addEventListener("pointermove", move);
    handle.addEventListener("pointerup", up);
    handle.addEventListener("pointercancel", cancel);
    handle.addEventListener("lostpointercapture", lost);
  });
  handle.addEventListener("click", () => {
    if (performance.now() >= suppressClick && !widthDialog.open)
      openWidthDialog(side);
  });
  handle.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openWidthDialog(side);
      return;
    }
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    setWidth(
      side,
      event.key === "Home"
        ? layout.min[side]
        : event.key === "End"
          ? layout.limits[side]
          : layout.width[side] +
            (event.key === "ArrowRight" ? 1 : -1) *
              (side === "left" ? 1 : -1) *
              16,
    );
  });
}

/** Outline active state and the scroll-linked toolbar; never hide keyboard focus. */
let lastY = Math.max(0, scrollY),
  offset = 0,
  queued = false,
  activeIndex = -2;
const links = [
  ...document.querySelectorAll<HTMLAnchorElement>("[data-outline-link]"),
];
const targets = links.map((link) =>
  document.getElementById(decodeURIComponent(link.hash.slice(1))),
);
function revealToolbar() {
  offset = 0;
  chrome.style.setProperty("--toolbar-offset", "0px");
}
function updateOutline() {
  if (!hasOutline || !mobileOutline) return;
  let current = -1;
  targets.forEach((target, i) => {
    if (
      target &&
      target.getBoundingClientRect().top <= (desktop("right") ? 80 : 126)
    )
      current = i;
  });
  if (
    scrollY > 0 &&
    scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  )
    current = links.length - 1;
  const label = mobileOutline.querySelector<HTMLElement>(
    "[data-outline-current]",
  )!;
  const title = current < 0 ? "大纲" : (links[current].textContent ?? "大纲");
  label.textContent = title;
  label.title = title;
  mobileOutline
    .querySelector("summary")!
    .setAttribute(
      "aria-label",
      current < 0 ? "大纲" : "大纲，当前章节：" + title,
    );
  links.forEach((link, i) => {
    if (i === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
  if (current !== activeIndex && current >= 0 && layout.open.right) {
    const link = links[current],
      scroller = content.right;
    const item = link.getBoundingClientRect(),
      bounds = scroller.getBoundingClientRect();
    const titleHeight =
      scroller.querySelector(".rail-title")?.getBoundingClientRect().height ??
      0;
    if (item.top < bounds.top + titleHeight)
      scroller.scrollTop -= bounds.top + titleHeight - item.top;
    else if (item.bottom > bounds.bottom)
      scroller.scrollTop += item.bottom - bounds.bottom;
  }
  activeIndex = current;
}
function onScroll() {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => {
    queued = false;
    const y = Math.max(0, scrollY);
    const focused = activeElement(),
      keyboardFocus =
        focused &&
        chrome.contains(focused) &&
        focused.matches(":focus-visible");
    offset =
      y === 0 || keyboardFocus || root.dataset.motion === "reduced"
        ? 0
        : Math.min(Math.max(offset + y - lastY, 0), toolbar.offsetHeight);
    lastY = y;
    chrome.style.setProperty("--toolbar-offset", offset + "px");
    chrome.classList.toggle("scrolled", y > 0);
    updateOutline();
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
// Keyboard focus should uncover hidden controls; pointer focus must not move
// an already-visible mobile control between pointerdown and click.
chrome.addEventListener("focusin", (event) => {
  if (event.target instanceof HTMLElement && event.target.matches(":focus-visible"))
    revealToolbar();
});
window.addEventListener("resize", () => {
  reflect();
  updateOutline();
});
outlinePanel?.addEventListener("click", (event) => {
  const link = (event.target as Element).closest<HTMLAnchorElement>(
    "a[data-outline-link]",
  );
  if (!link || !mobileOutline) return;
  if (
    event instanceof MouseEvent &&
    (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
  )
    return;
  const target = document.getElementById(
    decodeURIComponent(link.hash.slice(1)),
  );
  if (target) {
    if (!target.hasAttribute("tabindex")) {
      target.tabIndex = -1;
      target.addEventListener(
        "blur",
        () => target.removeAttribute("tabindex"),
        { once: true },
      );
    }
    requestAnimationFrame(() => target.focus({ preventScroll: true }));
  }
  mobileOutline.open = false;
});
document.addEventListener("pointerdown", (event) => {
  if (mobileOutline?.open && !mobileOutline.contains(event.target as Node))
    mobileOutline.open = false;
});
mobileOutline?.addEventListener("focusout", (event) => {
  if (
    mobileOutline.open &&
    event.relatedTarget instanceof Node &&
    !mobileOutline.contains(event.relatedTarget)
  )
    mobileOutline.open = false;
});
mobileOutline?.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && mobileOutline.open) {
    event.preventDefault();
    mobileOutline.open = false;
    focus(mobileOutline.querySelector<HTMLElement>("summary"));
  }
});

/** Explicit mobile menu, theme selection, and opt-in reduced motion. */
mobileTrigger.addEventListener("click", () => {
  if (mobileOutline) mobileOutline.open = false;
  mobileActions.showModal();
});
mobileActions
  .querySelector("[data-close]")!
  .addEventListener("click", () => mobileActions.close());
actionPanel.addEventListener("click", (event) => {
  if ((event.target as Element).closest("a")) mobileActions.close();
});
mobileActions.addEventListener("close", () => {
  if (!currentOverlay() && !desktop("left")) focus(mobileTrigger);
});
const themeToggle = document.querySelector<HTMLButtonElement>(
  "[data-theme-toggle]",
)!;
const themeChoices = [
  ...document.querySelectorAll<HTMLButtonElement>("[data-theme-choice]"),
];
const motionChoices = [
  ...document.querySelectorAll<HTMLInputElement>("[data-motion-choice]"),
];
const themeMedia = matchMedia("(prefers-color-scheme: dark)");
function storedTheme(): Theme | null {
  try {
    const saved = localStorage.getItem("reader:theme");
    return saved === "dark" || saved === "light" ? saved : null;
  } catch {
    return null;
  }
}
function reflectTheme() {
  const dark = root.dataset.theme === "dark";
  const label = dark ? "当前深色，切换至浅色" : "当前浅色，切换至深色";
  themeToggle.title = label;
  themeToggle.setAttribute("aria-label", label);
  for (const choice of themeChoices)
    choice.setAttribute(
      "aria-pressed",
      String(choice.dataset.themeChoice === (dark ? "dark" : "light")),
    );
  for (const choice of motionChoices)
    choice.checked = root.dataset.motion === "reduced";
}
function setTheme(theme: Theme) {
  root.dataset.theme = theme;
  reflectTheme();
  try {
    localStorage.setItem("reader:theme", theme);
  } catch {}
}
themeToggle.addEventListener("click", () =>
  setTheme(root.dataset.theme === "dark" ? "light" : "dark"),
);
for (const choice of themeChoices)
  choice.addEventListener("click", () =>
    setTheme(choice.dataset.themeChoice === "dark" ? "dark" : "light"),
  );
for (const choice of motionChoices)
  choice.addEventListener("change", () => {
    root.dataset.motion = choice.checked ? "reduced" : "normal";
    reflectTheme();
    if (choice.checked) revealToolbar();
    try {
      localStorage.setItem("reader:motion", root.dataset.motion);
    } catch {}
  });
themeMedia.addEventListener("change", () => {
  if (!storedTheme()) {
    root.dataset.theme = themeMedia.matches ? "dark" : "light";
    reflectTheme();
  }
});
window.addEventListener("storage", (event) => {
  if (event.key === "reader:theme" || event.key === null) {
    root.dataset.theme =
      storedTheme() ?? (themeMedia.matches ? "dark" : "light");
    reflectTheme();
  }
  if (event.key === "reader:motion" || event.key === null) {
    root.dataset.motion = event.newValue === "reduced" ? "reduced" : "normal";
    reflectTheme();
    if (root.dataset.motion === "reduced") revealToolbar();
  }
});
reflectTheme();

/** Switch from another overlay to search without stranding keyboard focus. */
setupSearch({
  beforeOpen: () => {
    const previous = activeElement();
    let target: HTMLElement | null = previous;
    if (drawer.open) {
      target = buttons.left;
      drawer.close();
    }
    if (mobileActions.open) {
      target = mobileTrigger;
      mobileActions.close();
    }
    if (widthDialog.open) {
      target = handles[widthSide];
      widthDialog.close();
    }
    if (mobileOutline) mobileOutline.open = false;
    return target === document.body ? searchTrigger : target;
  },
  openFallback: () => searchTrigger,
});
setupCodeCopy();
reflect();
revealNavCurrent();
updateOutline();
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    reader.dataset.ready = "true";
    root.dataset.readerScript = "ready";
  }),
);
