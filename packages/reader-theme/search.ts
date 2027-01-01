/** Search dialog: native search field, focusable result links, modal focus cycle and cancellable queries. */
export function setupSearch(options: {
  beforeOpen: () => HTMLElement | null;
  openFallback: () => HTMLElement | null;
}) {
  const dialog = document.querySelector<HTMLDialogElement>("#reader-ui-search")!;
  const input = document.querySelector<HTMLInputElement>("#reader-ui-query")!;
  const clear = document.querySelector<HTMLButtonElement>(".search-clear")!;
  const results = document.querySelector<HTMLElement>("#reader-ui-search-results")!;
  const more = document.querySelector<HTMLButtonElement>("#reader-ui-search-more")!;
  const status = document.querySelector<HTMLElement>("#reader-ui-search-status")!;
  const body = dialog.querySelector<HTMLElement>(".search-body")!;
  const docIcon =
    document.querySelector<HTMLTemplateElement>("#reader-ui-search-doc-icon")!;
  const headingIcon = document.querySelector<HTMLTemplateElement>(
    "#reader-ui-search-heading-icon",
  )!;
  const base = document.body.dataset.base!;
  type ResultData = {
    url: string;
    meta: { title?: string };
    excerpt?: string;
    sub_results?: Array<{ url: string; title?: string; excerpt?: string }>;
  };
  type ResultHandle = { data: () => Promise<ResultData> };
  type SearchIndex = {
    options: (args: { baseUrl: string }) => Promise<void>;
    init: () => Promise<void>;
    search: (q: string) => Promise<{ results: ResultHandle[] }>;
  };
  let index: Promise<SearchIndex> | undefined;
  let handles: ResultHandle[] = [],
    rows: HTMLAnchorElement[] = [];
  let shown = 0,
    selected = -1,
    generation = 0,
    timer = 0;
  let composing = false,
    loading = false,
    returnFocus: HTMLElement | null = null;
  let groups = new Map<string, HTMLElement>();
  const categories = new Map(
    Array.from(
      document.querySelectorAll<HTMLAnchorElement>(
        "#reader-ui-document-navigation a[data-category]",
      ),
      (a) => [new URL(a.href).pathname.replace(/\/$/, ""), a.dataset.category!],
    ),
  );

  /** Use a single native dialog; callers close other overlays before opening. */
  function open() {
    if (dialog.open) {
      input.focus({ preventScroll: true });
      return;
    }
    returnFocus = options.beforeOpen();
    dialog.showModal();
    input.focus({ preventScroll: true });
    if (input.value.trim() && !rows.length) schedule();
  }

  /** Scope IME-sensitive key handling to the actual input, not its entire dialog. */
  function isComposition(event: KeyboardEvent) {
    return composing || event.isComposing || event.keyCode === 229;
  }

  dialog.addEventListener("cancel", (event) => {
    if (composing) event.preventDefault();
  });
  dialog
    .querySelector("[data-close]")!
    .addEventListener("click", () => dialog.close());
  let backdropDown = false;
  dialog.addEventListener("pointerdown", (event) => {
    backdropDown = event.target === dialog;
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog && backdropDown) dialog.close();
    else if ((event.target as Element).closest("#reader-ui-search-results a"))
      dialog.close();
    backdropDown = false;
  });
  dialog.addEventListener("close", () => {
    if (dialog.open) return;
    generation++;
    clearTimeout(timer);
    composing = false;
    loading = false;
    if (shown < handles.length) more.disabled = false;
    if (!document.querySelector("dialog[open]")) {
      const target =
        returnFocus?.isConnected &&
        returnFocus.getClientRects().length &&
        !returnFocus.closest("dialog:not([open]),[inert],[hidden]")
          ? returnFocus
          : options.openFallback();
      target?.focus({ preventScroll: true });
    }
    returnFocus = null;
  });

  document.querySelector("[data-search]")!.addEventListener("click", open);
  document.querySelector("[data-menu-search]")!.addEventListener("click", open);
  window.addEventListener("keydown", (event) => {
    if (
      (event.ctrlKey || event.metaKey) &&
      event.key.toLowerCase() === "k" &&
      !isComposition(event) &&
      !event.defaultPrevented
    ) {
      event.preventDefault();
      open();
    }
  });
  clear.addEventListener("click", () => {
    input.value = "";
    schedule();
    input.focus({ preventScroll: true });
  });

  /** Keep the visual preview in sync with the focused link without changing its native link semantics. */
  function selectRow(next: number, scroll = false) {
    if (!rows.length) {
      selected = -1;
      return;
    }
    selected = Math.min(Math.max(next, 0), rows.length - 1);
    rows.forEach((row, i) => row.toggleAttribute("data-active", i === selected));
    if (scroll) {
      const row = rows[selected].getBoundingClientRect(),
        view = body.getBoundingClientRect();
      if (row.top < view.top) body.scrollTop -= view.top - row.top;
      else if (row.bottom > view.bottom)
        body.scrollTop += row.bottom - view.bottom;
    }
  }

  /** Move actual DOM focus to a search result, preserving the scrollable results viewport. */
  function focusRow(next: number) {
    selectRow(next, true);
    rows[selected]?.focus({ preventScroll: true });
  }

  /** Traverse only visible, enabled controls in the modal, including native result links.
   * Explicit wrapping prevents Tab from escaping to the browser chrome at either boundary.
   */
  document.addEventListener("keydown", (event) => {
    if (!dialog.open || event.key !== "Tab" || isComposition(event)) return;
    const stops = Array.from(dialog.querySelectorAll<HTMLElement>("button,input,a[href]"))
      .filter((element) => element.tabIndex >= 0 &&
        !element.matches(":disabled") &&
        !element.closest("[hidden],[inert]") &&
        element.getClientRects().length > 0 &&
        getComputedStyle(element).visibility === "visible");
    if (!stops.length) return;
    event.preventDefault();
    const position = stops.indexOf(document.activeElement as HTMLElement);
    const next = position < 0
      ? (event.shiftKey ? stops.length - 1 : 0)
      : (position + (event.shiftKey ? -1 : 1) + stops.length) % stops.length;
    stops[next].focus();
  }, { capture: true });

  input.addEventListener("compositionstart", () => {
    composing = true;
    generation++;
    clearTimeout(timer);
    loading = false;
  });
  input.addEventListener("compositionend", () => {
    composing = false;
    schedule();
  });
  input.addEventListener("input", () => {
    clear.hidden = !input.value;
    if (!composing) schedule();
  });
  input.addEventListener("keydown", (event) => {
    if (isComposition(event)) return;
    if (event.key === "Escape") {
      event.preventDefault();
      dialog.close();
      return;
    }
    if (!rows.length) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      focusRow(event.key === "ArrowDown" ? Math.max(selected, 0) : rows.length - 1);
    } else if (event.key === "Enter" && selected >= 0) {
      event.preventDefault();
      rows[selected].click();
    }
  });

  /** Arrow keys and Home/End supplement the ordinary Tab order of result links. */
  results.addEventListener("keydown", (event) => {
    if (isComposition(event) || event.ctrlKey || event.metaKey || event.altKey) return;
    const link = (event.target as HTMLElement).closest<HTMLAnchorElement>(".search-row");
    if (!link) return;
    const current = rows.indexOf(link);
    if (current < 0) return;
    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      if (event.key === "ArrowUp" && current === 0) input.focus({ preventScroll: true });
      else focusRow(event.key === "Home" ? 0 : event.key === "End" ? rows.length - 1 :
        current + (event.key === "ArrowDown" ? 1 : -1));
    }
  });

  /** Only text and hit marks from the search index are rendered. */
  function appendExcerpt(node: HTMLElement, excerpt: string) {
    const parsed = new DOMParser().parseFromString(excerpt, "text/html");
    for (const child of parsed.body.childNodes) {
      if (child instanceof HTMLElement && child.tagName === "MARK") {
        const mark = document.createElement("mark");
        mark.textContent = child.textContent;
        node.append(mark);
      } else node.append(document.createTextNode(child.textContent ?? ""));
    }
  }

  function createResult(
    url: string,
    title: string,
    excerpt: string,
    child: boolean,
  ) {
    const a = document.createElement("a");
    a.href = url;
    a.className = "search-row" + (child ? " search-section" : "");
    const text = document.createElement("div");
    text.className = "search-row-content";
    const label = document.createElement("strong");
    label.textContent = title;
    text.append(label);
    if (excerpt) {
      const snippet = document.createElement("p");
      appendExcerpt(snippet, excerpt);
      text.append(snippet);
    }
    a.append((child ? headingIcon : docIcon).content.cloneNode(true), text);
    return a;
  }

  function reindex() {
    rows = Array.from(
      results.querySelectorAll<HTMLAnchorElement>(".search-row"),
    );
    rows.forEach((row, i) => {
      row.id = "reader-ui-search-option-" + i;
      row.onfocus = () => selectRow(i, true);
      row.onpointerenter = (event) => {
        if (event.pointerType === "mouse" && document.activeElement === input)
          selectRow(i);
      };
    });
    results.hidden = rows.length === 0;
  }

  function appendPage(page: ResultData) {
    const path = new URL(page.url, location.href).pathname.replace(/\/$/, "");
    const category = categories.get(path) ?? "文档";
    let group = groups.get(category);
    if (!group) {
      group = document.createElement("div");
      group.className = "search-group";
      group.setAttribute("role", "group");
      group.setAttribute("aria-label", category);
      const label = document.createElement("div");
      label.className = "search-group-title";
      label.setAttribute("aria-hidden", "true");
      label.textContent = category;
      group.append(label);
      groups.set(category, group);
      results.append(group);
    }
    const doc = document.createElement("div");
    doc.className = "search-document";
    doc.setAttribute("role", "presentation");
    const title = page.meta.title ?? "文档";
    doc.append(createResult(page.url, title, page.excerpt ?? "", false));
    for (const section of page.sub_results ?? []) {
      if (!section.url?.includes("#") || section.url.endsWith("#reader-ui-top")) continue;
      doc.append(
        createResult(
          section.url,
          section.title ?? title,
          section.excerpt ?? "",
          true,
        ),
      );
    }
    group.append(doc);
    return doc.querySelector<HTMLAnchorElement>("a")!;
  }

  async function loadBatch(id: number, moveFocus = false) {
    if (loading || id !== generation || !dialog.open) return;
    loading = true;
    more.disabled = true;
    try {
      const batch = await Promise.all(
        handles.slice(shown, shown + 12).map((item) => item.data()),
      );
      if (id !== generation || !dialog.open) return;
      const first = batch.map(appendPage)[0];
      shown += batch.length;
      reindex();
      status.textContent = handles.length
        ? "已展示 " + shown + " / 共 " + handles.length + " 个相关页面"
        : "没有找到相关内容";
      more.hidden = shown >= handles.length;
      if (moveFocus && first) {
        if (document.activeElement === more || !dialog.contains(document.activeElement)) focusRow(rows.indexOf(first));
        else if (selected < 0) selectRow(0);
      } else if (selected < 0) selectRow(0);
    } catch {
      if (id === generation) {
        status.textContent = "结果加载失败，请重试。";
        more.hidden = false;
      }
    } finally {
      if (id === generation) {
        loading = false;
        more.disabled = false;
      }
    }
  }
  more.addEventListener("click", () => {
    void loadBatch(generation, true);
  });

  /** Invalidate all preceding requests on each query; preserve only complete batches. */
  function schedule() {
    clear.hidden = !input.value;
    const id = ++generation,
      query = input.value.trim();
    clearTimeout(timer);
    loading = false;
    handles = [];
    shown = 0;
    groups = new Map();
    results.replaceChildren();
    rows = [];
    selected = -1;
    results.hidden = true;
    more.hidden = true;
    body.hidden = !query;
    body.scrollTop = 0;
    if (!query) {
      status.textContent = "";
      return;
    }
    status.textContent = "正在搜索…";
    timer = window.setTimeout(async () => {
      if (id !== generation || !dialog.open) return;
      try {
        index ??= import(/* @vite-ignore */ base + "pagefind/pagefind.js").then(
          async (mod) => {
            await mod.options({ baseUrl: base });
            await mod.init();
            return mod;
          },
        );
        const service = await index,
          found = await service.search(query);
        if (id !== generation || !dialog.open) return;
        handles = found.results;
        await loadBatch(id);
      } catch {
        if (id === generation) {
          status.textContent = "搜索索引加载失败，请重试。";
          index = undefined;
        }
      }
    }, 120);
  }

  return { open };
}
