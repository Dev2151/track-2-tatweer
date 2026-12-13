import { useEffect } from "react";
import { readSaved, saveText } from "./browserSave";

export type ThemeName = "neo" | "pixel" | "clay";

export const THEME_KEY = "shawarma.theme.v1";

const NAMES: ThemeName[] = ["neo", "pixel", "clay"];

export function isThemeName(v: string | null): v is ThemeName {
  return v === "neo" || v === "pixel" || v === "clay";
}

export function getTheme(): ThemeName {
  const saved = readSaved(THEME_KEY);
  return isThemeName(saved) ? saved : "clay";
}

export function hasThemeChoice(): boolean {
  return isThemeName(readSaved(THEME_KEY));
}

export function applyTheme(name: ThemeName) {
  document.documentElement.setAttribute("data-theme", name);
}

export function saveTheme(name: ThemeName) {
  saveText(THEME_KEY, name);
  applyTheme(name);
}

export function useThemeEffect() {
  useEffect(() => {
    const sync = () => {
      if (!isThemeName(readSaved(THEME_KEY))) return;
      applyTheme(getTheme());
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
}

export const THEME_NAMES = NAMES;
