"use client";

import { cloneElement, useEffect, useId, useRef, useState, type ReactElement } from "react";
import { createPortal } from "react-dom";

export function SidebarTooltip({ label, enabled, children }: {
  label: string;
  enabled: boolean;
  children: ReactElement<{ "aria-describedby"?: string }>;
}) {
  const tooltipId = useId();
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  function show() {
    if (!enabled || !window.matchMedia("(min-width: 1024px)").matches) return;
    const bounds = anchorRef.current?.getBoundingClientRect();
    if (bounds) setPosition({ top: bounds.top + bounds.height / 2, left: bounds.right + 12 });
  }

  useEffect(() => {
    if (!position) return;
    const close = () => setPosition(null);
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    window.addEventListener("resize", close);
    document.addEventListener("scroll", close, true);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", close);
      document.removeEventListener("scroll", close, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [position]);

  const visible = enabled && position !== null;
  return (
    <span ref={anchorRef} className="block w-full" onMouseEnter={show} onMouseLeave={() => setPosition(null)} onFocus={show} onBlur={() => setPosition(null)} onClick={() => setPosition(null)}>
      {cloneElement(children, { "aria-describedby": visible ? tooltipId : undefined })}
      {visible && createPortal(
        <span id={tooltipId} role="tooltip" className="pointer-events-none fixed z-[80] max-w-64 -translate-y-1/2 rounded-xl border border-neutro-border bg-surface px-3 py-2 text-legenda font-medium break-words text-heading shadow-lg" style={position}>
          {label}
        </span>, document.body
      )}
    </span>
  );
}
