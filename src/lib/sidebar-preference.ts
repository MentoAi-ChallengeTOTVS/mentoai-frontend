"use client";

import { useSyncExternalStore } from "react";

export const SIDEBAR_STORAGE_KEY = "mentoai-sidebar-collapsed";
const SIDEBAR_CHANGED_EVENT = "mentoai-sidebar-changed";
let temporaryPreference: boolean | null = null;

function getSnapshot() {
  if (temporaryPreference !== null) return temporaryPreference;
  try {
    return localStorage.getItem(SIDEBAR_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

function getServerSnapshot() {
  return false;
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SIDEBAR_STORAGE_KEY || event.key === null) {
      temporaryPreference = null;
      onChange();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(SIDEBAR_CHANGED_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SIDEBAR_CHANGED_EVENT, onChange);
  };
}

export function useSidebarPreference() {
  const collapsed = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  function toggleCollapsed() {
    const next = !getSnapshot();
    temporaryPreference = next;
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      temporaryPreference = null;
    } catch {}
    window.dispatchEvent(new Event(SIDEBAR_CHANGED_EVENT));
  }
  return { collapsed, toggleCollapsed };
}
