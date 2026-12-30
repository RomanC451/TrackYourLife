import type { MouseEvent } from "react";

const interactiveSelector =
  "a, button, input, textarea, select, [role='menuitem'], [data-no-row-click]";

export function activateTableRowLink(event: MouseEvent<HTMLElement>) {
  const target = event.target as HTMLElement | null;
  if (target?.closest(interactiveSelector)) {
    return;
  }

  const link = event.currentTarget.querySelector<HTMLElement>("a[href]");
  if (!link) {
    return;
  }

  if (event.metaKey || event.ctrlKey) {
    const href = link.getAttribute("href");
    if (href) {
      window.open(href, "_blank", "noopener,noreferrer");
    }
    return;
  }

  link.click();
}
