"use client";

import Link from "next/link";
import clsx from "clsx";
import { ChevronsUpDown, LogOut, Star, UserRound } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import type { PerfilUsuario } from "@/types/domain";
import { SidebarTooltip } from "./SidebarTooltip";

const PERFIL_LABEL: Record<PerfilUsuario, string> = {
  EXECUTIVO_COMERCIAL: "Executivo Comercial",
  DIRETOR_COMERCIAL: "Diretor Comercial",
};

interface AccountMenuProps {
  activeHref: string;
  perfil: PerfilUsuario;
  userName: string;
  placement: "sidebar" | "header";
  collapsed?: boolean;
  perfilHref?: string;
  onNavigate?: () => void;
  onOpenAvaliacao?: () => void;
  onLogout?: () => void;
}

export function AccountMenu({
  activeHref, perfil, userName, placement, collapsed, perfilHref = "/perfil",
  onNavigate, onOpenAvaliacao, onLogout,
}: AccountMenuProps) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const inHeader = placement === "header";
  const initials = userName.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("") || "M";

  useEffect(() => {
    if (!open) return;
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    function onOutside(event: PointerEvent) {
      if (event.target instanceof Node && !rootRef.current?.contains(event.target)) setOpen(false);
    }
    function onResize() { setOpen(false); }
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("resize", onResize);
    };
  }, [open]);

  function select(action?: () => void) {
    setOpen(false);
    buttonRef.current?.focus();
    onNavigate?.();
    action?.();
  }

  function handleMenuKey(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === "Escape" || event.key === "Tab") {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
      }
      setOpen(false);
      buttonRef.current?.focus();
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
    const index = items.indexOf(document.activeElement as HTMLElement);
    const step = event.key === "ArrowDown" ? 1 : -1;
    const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + step + items.length) % items.length;
    items[next]?.focus();
  }

  const trigger = (
    <button
      ref={buttonRef}
      type="button"
      aria-label={`Minha conta: ${userName}, ${PERFIL_LABEL[perfil]}`}
      aria-haspopup="menu"
      aria-expanded={open}
      aria-controls={open ? menuId : undefined}
      onClick={() => setOpen(value => !value)}
      onKeyDown={event => {
        if (!open && event.key === "ArrowDown") {
          event.preventDefault();
          setOpen(true);
        }
      }}
      className={inHeader ? "flex size-11 items-center justify-center rounded-xl border border-neutro-border bg-surface text-heading hover:bg-neutro-background aria-expanded:bg-neutro-background" : "sidebar-account-button"}
    >
      {inHeader ? <UserRound className="size-5" aria-hidden /> : (
        <>
          <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-menta-clara/15 text-corpo font-semibold text-menta-clara">{initials}</span>
          <span className="sidebar-label min-w-0 flex-1 text-left">
            <span className="block truncate text-legenda font-medium text-white" title={userName}>{userName}</span>
            <span className="block truncate text-caption text-sidebar-muted">{PERFIL_LABEL[perfil]}</span>
          </span>
          <ChevronsUpDown className="sidebar-label size-4 shrink-0 text-sidebar-muted" aria-hidden />
        </>
      )}
    </button>
  );

  return (
    <div
      ref={rootRef}
      className={inHeader ? "relative z-20 shrink-0 lg:hidden" : "sidebar-footer"}
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      {inHeader ? trigger : <SidebarTooltip label={`${userName} — Minha conta`} enabled={!!collapsed && !open}>{trigger}</SidebarTooltip>}
      {open && (
        <div ref={menuRef} id={menuId} role="menu" aria-label="Minha conta" className={clsx("account-menu", inHeader ? "header-account-menu" : "sidebar-account-menu")} onKeyDown={handleMenuKey}>
          <p aria-hidden="true" className="px-3 pb-2 pt-1 text-caption font-medium text-neutro-muted">Minha conta</p>
          <Link href={perfilHref} role="menuitem" tabIndex={-1} onClick={() => select()} aria-current={activeHref === perfilHref ? "page" : undefined} className="account-menu-action">
            <UserRound className="size-4 shrink-0" aria-hidden />Meu perfil
          </Link>
          {onOpenAvaliacao && <button type="button" role="menuitem" tabIndex={-1} onClick={() => select(onOpenAvaliacao)} className="account-menu-action"><Star className="size-4 shrink-0" aria-hidden />Avaliar o MentoAI</button>}
          {onLogout && <div role="presentation" className="mt-1 border-t border-neutro-border pt-1"><button type="button" role="menuitem" tabIndex={-1} onClick={() => select(onLogout)} className="account-menu-action text-sinal-risco-churn-ink"><LogOut className="size-4 shrink-0" aria-hidden />Sair</button></div>}
        </div>
      )}
    </div>
  );
}
