import { OFFICIAL_THEMES, DEFAULT_THEME_ID } from "../themes";

export function applyTheme(id: string): void {
  document.querySelectorAll("[data-theme-id]").forEach((element) => element.remove());
  document.documentElement.dataset.theme = id;
  document.documentElement.classList.remove("light");
  if (id === DEFAULT_THEME_ID) return;

  const official = OFFICIAL_THEMES.find((theme) => theme.id === id);
  if (!official) return;

  if (official.path) {
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = official.path;
    link.dataset.themeId = id;
    document.head.appendChild(link);
  }
  document.documentElement.classList.toggle("light", !!official.isLight);
}
