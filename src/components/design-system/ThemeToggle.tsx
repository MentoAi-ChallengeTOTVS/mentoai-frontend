"use client";

import { Moon, Sun } from "lucide-react";
import clsx from "clsx";
import { useTheme } from "@/lib/theme";

export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const label = theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      className={clsx("theme-toggle inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-neutro-border bg-surface text-heading shadow-sm", className)}
    >
      <Sun className="theme-sun size-5" aria-hidden="true" />
      <Moon className="theme-moon size-5" aria-hidden="true" />
    </button>
  );
}
