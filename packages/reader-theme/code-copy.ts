/** Copy controls with stable accessible names and one independent feedback timer per button. */
export function setupCodeCopy() {
  const status = document.querySelector<HTMLElement>("#reader-ui-copy-status")!;
  let announcementFrame = 0;

  function announce(message: string) {
    cancelAnimationFrame(announcementFrame);
    status.textContent = "";
    announcementFrame = requestAnimationFrame(() => {
      status.textContent = message;
    });
  }

  for (const code of document.querySelectorAll("article pre")) {
    const wrapper = document.createElement("div");
    wrapper.className = "code-wrap";
    code.before(wrapper);
    wrapper.append(code);
    const button = document.createElement("button");
    button.type = "button";
    button.className = "copy";
    button.textContent = "复制";
    button.setAttribute("aria-label", "复制代码");
    wrapper.append(button);
    let timer = 0,
      attempt = 0;
    button.addEventListener("click", async () => {
      const id = ++attempt;
      clearTimeout(timer);
      let message: string;
      try {
        await navigator.clipboard.writeText(
          code.querySelector("code")?.textContent ?? code.textContent ?? "",
        );
        message = "已复制";
      } catch {
        message = "复制失败";
      }
      if (id !== attempt) return;
      button.textContent = message;
      announce(
        message === "已复制"
          ? "代码已复制到剪贴板"
          : "复制失败，请手动选择代码复制",
      );
      timer = window.setTimeout(() => {
        button.textContent = "复制";
      }, 1600);
    });
  }
}
