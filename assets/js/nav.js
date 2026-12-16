(() => {
  const header = document.querySelector(".site-header");
  if (header && "ResizeObserver" in window) {
    new ResizeObserver(() => {
      document.documentElement.style.setProperty("--header-height", `${header.getBoundingClientRect().height}px`);
    }).observe(header);
  }
  for (const button of document.querySelectorAll("button[popovertarget]")) {
    const menu = document.getElementById(button.getAttribute("popovertarget") || "");
    if (!menu || typeof menu.hidePopover !== "function") continue;
    button.setAttribute("aria-expanded", "false");
    menu.addEventListener("toggle", (event) => {
      button.setAttribute("aria-expanded", String(event.newState === "open"));
    });
    const closeWhenFocusLeaves = (event) => {
      const next = event.relatedTarget;
      if (!(next instanceof Node) || menu.contains(next) || button.contains(next)) return;
      if (menu.matches(":popover-open")) menu.hidePopover();
    };
    menu.addEventListener("focusout", closeWhenFocusLeaves);
    button.addEventListener("focusout", closeWhenFocusLeaves);
  }
})();
