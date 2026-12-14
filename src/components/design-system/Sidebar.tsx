"use client";

import Link from "next/link";
import Image from "next/image";
import clsx from "clsx";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  Search, LayoutDashboard, Users, Calendar, Bell, Sparkles, Star,
  LogOut, X, Plus, ChevronLeft, ChevronRight, ChevronsUpDown, UserRound,
} from "lucide-react";
import type { PerfilUsuario } from "@/types/domain";
import { useSidebarPreference } from "@/lib/sidebar-preference";
import { SidebarTooltip } from "./SidebarTooltip";

type NavItem = {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/reunioes", label: "Reuniões", icon: Calendar },
  { href: "/alertas", label: "Alertas", icon: Bell },
  { href: "/copiloto", label: "Copiloto", icon: Sparkles },
];

const PERFIL_LABEL: Record<PerfilUsuario, string> = {
  EXECUTIVO_COMERCIAL: "Executivo Comercial",
  DIRETOR_COMERCIAL: "Diretor Comercial",
};

export interface SidebarProps {
  activeHref: string;
  perfil: PerfilUsuario;
  userName: string;
  onOpenSearch?: () => void;
  onOpenAvaliacao?: () => void;
  onLogout?: () => void;
  perfilHref?: string;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
  className?: string;
}

function subscribePlatform() { return () => {}; }
function isMac() { return /Mac|iPhone|iPad/.test(navigator.platform); }
function serverPlatform() { return false; }

function NavLink({ item, active, collapsed, onNavigate }: {
  item: NavItem;
  active: boolean;
  collapsed: boolean;
  onNavigate: () => void;
}) {
  const Icon = item.icon;
  return (
    <li>
      <SidebarTooltip label={item.label} enabled={collapsed}>
        <Link href={item.href} onClick={onNavigate} aria-label={item.label} aria-current={active ? "page" : undefined} className="sidebar-item sidebar-nav-link nav-link" data-figma-node={item.href}>
          <span aria-hidden="true"><Icon className="nav-icon size-5 shrink-0" /></span>
          <span className="sidebar-label truncate">{item.label}</span>
        </Link>
      </SidebarTooltip>
    </li>
  );
}

export function Sidebar({
  activeHref, perfil, userName, onOpenSearch, onOpenAvaliacao, onLogout,
  perfilHref = "/perfil", mobileOpen = false, onMobileClose, className,
}: SidebarProps) {
  const { collapsed, toggleCollapsed } = useSidebarPreference();
  const mac = useSyncExternalStore(subscribePlatform, isMac, serverPlatform);
  const [accountOpen, setAccountOpen] = useState(false);
  const panelRef = useRef<HTMLElement>(null);
  const accountRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);
  const isDiretor = perfil === "DIRETOR_COMERCIAL";
  const initials = userName.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0]).join("") || "M";

  function navigate() {
    setAccountOpen(false);
    onMobileClose?.();
  }

  useEffect(() => {
    if (!mobileOpen || !window.matchMedia("(max-width: 1023px)").matches) return;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.querySelector<HTMLButtonElement>('button[aria-label="Fechar menu"]')?.focus();
    const handleKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if (event.key === "Escape") onMobileClose?.();
      if (event.key !== "Tab") return;
      const elements = Array.from(panelRef.current?.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)') ?? [])
        .filter(element => element.getClientRects().length > 0);
      const first = elements[0];
      const last = elements[elements.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKey);
    const media = window.matchMedia("(min-width: 1024px)");
    const onDesktop = () => { if (media.matches) onMobileClose?.(); };
    media.addEventListener("change", onDesktop);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKey);
      media.removeEventListener("change", onDesktop);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, [mobileOpen, onMobileClose]);

  useEffect(() => {
    if (!accountOpen) return;
    accountRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus();
    const onOutside = (event: PointerEvent) => {
      if (event.target instanceof Node && !accountRef.current?.contains(event.target)) setAccountOpen(false);
    };
    const onResize = () => setAccountOpen(false);
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("resize", onResize);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("resize", onResize);
    };
  }, [accountOpen]);

  return (
    <>
      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={navigate} aria-hidden="true" />}
      <aside ref={panelRef} id="menu-principal" aria-label="Menu principal" data-collapsed={collapsed} data-mobile-open={mobileOpen}
        className={clsx("sidebar-panel sidebar", mobileOpen ? "visible translate-x-0" : "invisible -translate-x-full", "lg:visible lg:translate-x-0", className)}
        data-node-id={isDiretor ? "105:939" : "15:229"} data-name={isDiretor ? "Sidebar/Admin" : "Sidebar/Main"}>
        <div className="sidebar-header">
          <div className="flex min-w-0 items-center justify-between gap-3">
            <Link href="/dashboard" onClick={navigate} aria-label="MentoAI — ir para o dashboard" className="sidebar-brand flex min-w-0 items-center gap-3 rounded-xl">
              <Image src="/logo-mentoai.png" alt="" width={36} height={36} className="size-9 shrink-0" priority />
              <span className="sidebar-label flex flex-col whitespace-nowrap">
                <span className="text-subtitulo font-semibold tracking-tight text-white">MentoAI</span>
                <span className="text-caption text-menta-clara">by TOTVS</span>
              </span>
            </Link>
            <button type="button" onClick={navigate} aria-label="Fechar menu" className="flex size-11 shrink-0 items-center justify-center rounded-xl text-sidebar-muted hover:bg-white/10 hover:text-white lg:hidden"><X className="size-5" aria-hidden /></button>
          </div>
          <button type="button" onClick={() => { setAccountOpen(false); toggleCollapsed(); }} aria-label={collapsed ? "Expandir menu" : "Recolher menu"} aria-expanded={!collapsed} aria-controls="sidebar-navigation" title={collapsed ? "Expandir menu" : "Recolher menu"} className="sidebar-collapse hidden lg:flex">
            {collapsed ? <ChevronRight className="size-4" aria-hidden /> : <ChevronLeft className="size-4" aria-hidden />}
          </button>
          <div className="mt-5 flex flex-col gap-2">
            <SidebarTooltip label={`Buscar (${mac ? "⌘" : "Ctrl"}+K)`} enabled={collapsed}>
              <button type="button" onClick={() => { setAccountOpen(false); onOpenSearch?.(); }} disabled={!onOpenSearch} aria-label="Buscar clientes e reuniões" aria-keyshortcuts={mac ? "Meta+k" : "Control+k"} className="sidebar-item sidebar-search">
                <Search className="size-5 shrink-0" aria-hidden />
                <span className="sidebar-label min-w-0 flex-1 truncate text-left">Buscar...</span>
                <kbd className="sidebar-label hidden rounded border border-white/15 px-1.5 py-0.5 text-[10px] text-sidebar-muted lg:inline">{mac ? "⌘ K" : "Ctrl K"}</kbd>
              </button>
            </SidebarTooltip>
            <SidebarTooltip label="Nova reunião" enabled={collapsed}>
              <Link href="/reunioes/nova" onClick={navigate} aria-label="Nova reunião" className="sidebar-item sidebar-primary"><Plus className="size-5 shrink-0" aria-hidden /><span className="sidebar-label">Nova reunião</span></Link>
            </SidebarTooltip>
          </div>
        </div>

        <nav id="sidebar-navigation" aria-label="Funcionalidades" className="sidebar-navigation">
          <p className="sidebar-label sidebar-section-label">Navegação</p>
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map(item => <NavLink key={item.href} item={item} active={activeHref === item.href || activeHref.startsWith(`${item.href}/`)} collapsed={collapsed} onNavigate={navigate} />)}
          </ul>
          {isDiretor && <div className="mt-5 border-t border-white/10 pt-4">
            <p className="sidebar-label sidebar-section-label">Administração</p>
            <ul><NavLink item={{ href: "/usuarios", label: "Usuários", icon: Users }} active={activeHref === "/usuarios" || activeHref.startsWith("/usuarios/")} collapsed={collapsed} onNavigate={navigate} /></ul>
          </div>}
        </nav>

        <div ref={accountRef} className="sidebar-footer" onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setAccountOpen(false);
        }}>
          {accountOpen && <div id="sidebar-account-menu" role="menu" aria-label="Minha conta" className="sidebar-account-menu" onKeyDown={event => {
            const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>('[role="menuitem"]'));
            const index = items.indexOf(document.activeElement as HTMLElement);
            if (event.key === "Escape") {
              event.preventDefault();
              event.stopPropagation();
              setAccountOpen(false);
              accountButtonRef.current?.focus();
            } else if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? items.length - 1 : (index + (event.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
              items[next]?.focus();
            } else if (event.key === "Tab") {
              setAccountOpen(false);
              accountButtonRef.current?.focus();
            }
          }}>
            <p className="px-3 pb-2 pt-1 text-caption font-medium text-neutro-muted">Minha conta</p>
            <Link href={perfilHref} role="menuitem" onClick={navigate} aria-current={activeHref === perfilHref ? "page" : undefined} className="sidebar-account-action"><UserRound className="size-4" aria-hidden />Meu perfil</Link>
            {onOpenAvaliacao && <button type="button" role="menuitem" onClick={() => { navigate(); onOpenAvaliacao(); }} className="sidebar-account-action"><Star className="size-4" aria-hidden />Avaliar o MentoAI</button>}
            {onLogout && <div className="mt-1 border-t border-neutro-border pt-1"><button type="button" role="menuitem" onClick={() => { navigate(); onLogout(); }} className="sidebar-account-action text-sinal-risco-churn-ink"><LogOut className="size-4" aria-hidden />Sair</button></div>}
          </div>}
          <SidebarTooltip label={`${userName} — Minha conta`} enabled={collapsed && !accountOpen}>
            <button ref={accountButtonRef} type="button" aria-label={`Minha conta: ${userName}, ${PERFIL_LABEL[perfil]}`} aria-haspopup="menu" aria-expanded={accountOpen} aria-controls={accountOpen ? "sidebar-account-menu" : undefined} onClick={() => setAccountOpen(open => !open)} className="sidebar-account-button">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-menta-clara/15 text-corpo font-semibold text-menta-clara">{initials}</span>
              <span className="sidebar-label min-w-0 flex-1 text-left"><span className="block truncate text-legenda font-medium text-white" title={userName}>{userName}</span><span className="block truncate text-caption text-sidebar-muted">{PERFIL_LABEL[perfil]}</span></span>
              <ChevronsUpDown className="sidebar-label size-4 shrink-0 text-sidebar-muted" aria-hidden />
            </button>
          </SidebarTooltip>
        </div>
      </aside>
    </>
  );
}
