"use client";

import { createContext, useContext, useSyncExternalStore, type ReactNode } from "react";
import { THEME_STORAGE_KEY } from "./theme-config";

type Theme = "light" | "dark";
type ThemeContextValue = { theme: Theme; toggleTheme: () => void };

const ThemeContext = createContext<ThemeContextValue | null>(null);
const THEME_CHANGED_EVENT = "mentoai-theme-changed";
let temporaryTheme: Theme | null = null;

function storedTheme(): Theme | null {
  if (temporaryTheme) return temporaryTheme;
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function subscribe(onChange: () => void) {
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  const sync = () => {
    document.documentElement.dataset.theme = storedTheme() ?? (media.matches ? "dark" : "light");
    onChange();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      temporaryTheme = null;
      sync();
    }
  };
  sync();
  media.addEventListener("change", sync);
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_CHANGED_EVENT, sync);
  return () => {
    media.removeEventListener("change", sync);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_CHANGED_EVENT, sync);
  };
}

function getSnapshot(): Theme {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function getServerSnapshot(): Theme {
  return "light";
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  function toggleTheme() {
    const next = getSnapshot() === "dark" ? "light" : "dark";
    temporaryTheme = next;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
      temporaryTheme = null;
    } catch {}
    document.documentElement.dataset.theme = next;
    window.dispatchEvent(new Event(THEME_CHANGED_EVENT));
  }
  return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme precisa ser usado dentro de <ThemeProvider>");
  return context;
}
