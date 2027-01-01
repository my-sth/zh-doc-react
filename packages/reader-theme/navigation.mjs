/**
 * Static documentation navigation model. Page links and submenu presentation are independent.
 * By default, top-level sections open a panel and nested chapters expand in place; configuration can override this.
 */

/**
 * @typedef {{label?: string, slug?: string, link?: string, mode?: 'panel'|'inline', items?: NavigationItem[]}} NavigationItem
 * @typedef {{id:string,label:string,href:string|null,external:boolean,current:boolean,active:boolean,mode:'panel'|'inline'|'leaf',children:NavigationNode[],category:string}} NavigationNode
 */

/** Normalize configuration once, before static rendering. */
export function navigationModel(items, titles, current, base) {
  /** @type {{id:string,parent:string|null,title:string,nodes:NavigationNode[]}[]} */
  const panels = [];
  let selected = "root";

  /** Build children in source order, carrying the real group rather than guessing from URLs. */
  function normalize(entries, path, depth, category, panelId) {
    return entries.map((item, index) => {
      const id = path + "-" + index;
      const label = item.label ?? titles[item.slug] ?? item.slug;
      const href = item.link ?? (item.slug ? base + (item.slug === "index" ? "" : item.slug + "/") : null);
      const isCurrent = item.slug === current;
      const group = category || (item.items?.length ? label : "文档");
      const mode = item.items?.length ? item.mode ?? (depth === 0 ? "panel" : "inline") : "leaf";
      const nextPanel = mode === "panel" ? id : panelId;
      const children = normalize(item.items ?? [], id, depth + 1, group, nextPanel);
      const active = isCurrent || children.some(child => child.active);
      const node = { id, label, href, external: !!item.link, current: isCurrent, active, mode, children, category: group };
      if (mode === "panel") {
        const landing = href ? [{ ...node, id: id + "-landing", mode: "leaf", children: [] }] : [];
        panels.push({ id, parent: panelId, title: label, nodes: [...landing, ...children] });
        if (isCurrent) selected = id;
      } else if (isCurrent) {
        selected = panelId;
      }
      return node;
    });
  }
  const roots = normalize(items, "nav", 0, "", "root");

  return { panels: [{ id: "root", parent: null, title: "目录", nodes: roots }, ...panels], selected };
}
