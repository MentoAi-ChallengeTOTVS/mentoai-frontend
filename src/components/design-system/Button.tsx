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
        "action-button flex h-10 items-center gap-2 rounded-md bg-menta-strong px-4 text-corpo text-white hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      data-node-id="15:230"
      data-name="Button/Primary"
      {...props}
    >
      {icon && <span className="flex size-4 shrink-0 items-center justify-center">{icon}</span>}
      <span className="whitespace-nowrap">{children}</span>
    </button>
  );
}
