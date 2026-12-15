"use client";

import clsx from "clsx";
import type { ButtonHTMLAttributes, ReactNode } from "react";


export function ButtonPrimary({
  children,
  icon,
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      className={clsx(
        "action-button primary-button flex min-h-11 items-center gap-2 rounded-md px-4 py-2 text-corpo font-semibold text-white disabled:cursor-not-allowed",
        className
      )}
      data-node-id="15:230"
      data-name="Button/Primary"
      {...props}
    >
      {icon && <span className="flex size-4 shrink-0 items-center justify-center">{icon}</span>}
      <span className="min-w-0">{children}</span>
    </button>
  );
}
