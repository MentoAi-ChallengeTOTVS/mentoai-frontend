"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Menu } from "lucide-react";
import { AccountMenu } from "@/components/design-system/AccountMenu";
import { AppBreadcrumbs } from "@/components/design-system/AppBreadcrumbs";
import { ThemeToggle } from "@/components/design-system/ThemeToggle";
import { Sidebar } from "@/components/design-system/Sidebar";
import { BuscaGlobalOverlay } from "@/components/design-system/BuscaGlobalOverlay";
import { AvaliacaoOverlay } from "@/components/design-system/AvaliacaoOverlay";
import { useAuth } from "@/lib/auth";

/**
 * Shell compartilhado pelas telas autenticadas (Clientes, Dashboard,
 * Reuniões, Alertas, Copiloto, Usuários) — Sidebar fixa à esquerda +
 * wrapper de conteúdo com o padding/gap do frame "main-content" do Figma.
 *
 * Desde a issue #60 (Login/Estado de sessão), esse layout é o ponto que
 * protege as rotas autenticadas: sem usuário na sessão (`useAuth()`),
 * redireciona pra `/login`. `perfil`/`userName` agora vêm da sessão real
 * (mockada, ver `src/lib/auth.tsx`) em vez do usuário fixo de exemplo do
 * Figma usado antes de #60 existir.
 *
 * Responsivo (25/08/2026): abaixo de `lg` (1024px) a Sidebar vira um
 * painel off-canvas (ver `Sidebar.tsx`) — esse layout guarda o estado de
 * aberto/fechado (`menuAberto`) e renderiza o header mobile com o botão de
 * hambúrguer que abre o painel (some em `lg:hidden`, já que em telas
 * grandes a Sidebar fica sempre visível como antes).
 *
 * Os dois overlays da Sidebar moram aqui pelo mesmo motivo — nenhum dos dois
 * é rota, e os dois podem abrir de qualquer tela autenticada:
 * - Busca Global (26/08/2026, issue #92): `BuscaGlobalOverlay.tsx`.
 * - Avaliar o MentoAI (item extra, fora do backlog): `AvaliacaoOverlay.tsx`.
 * Em ambos os casos a Sidebar já esperava a prop (`onOpenSearch`,
 * `onOpenAvaliacao`) desde o port do design system, sem ninguém passando —
 * os dois itens eram cliques mortos até serem ligados aqui.
 */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { usuario, carregando, logout } = useAuth();
  const [menuAberto, setMenuAberto] = useState(false);
  const [buscaAberta, setBuscaAberta] = useState(false);
  const [avaliacaoAberta, setAvaliacaoAberta] = useState(false);
  const closeMenu = useCallback(() => setMenuAberto(false), []);

  useEffect(() => {
    if (!carregando && !usuario) router.replace("/login");
  }, [carregando, usuario, router]);

  useEffect(() => {
    if (!usuario || carregando) return;
    const onSearchShortcut = (event: KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "k" || event.altKey || event.shiftKey) return;
      event.preventDefault();
      if (event.repeat || avaliacaoAberta) return;
      setMenuAberto(false);
      setBuscaAberta(true);
    };
    window.addEventListener("keydown", onSearchShortcut);
    return () => window.removeEventListener("keydown", onSearchShortcut);
  }, [usuario, carregando, avaliacaoAberta]);

  // Evita mostrar a tela protegida por um instante antes do redirect.
  if (carregando || !usuario) return null;

  function handleLogout() {
    logout();
    router.replace("/login");
  }

  function openAvaliacao() {
    setMenuAberto(false);
    setAvaliacaoAberta(true);
  }

  return (
    <div className="flex min-h-dvh w-full items-stretch bg-neutro-background lg:h-dvh lg:overflow-hidden">
      <Sidebar
        activeHref={pathname}
        perfil={usuario.role}
        userName={usuario.nome}
        onLogout={handleLogout}
        onOpenSearch={() => {
          // Fecha o menu mobile junto: no celular a Sidebar cobre a tela
          // inteira e o painel de busca abriria atrás dela.
          setMenuAberto(false);
          setBuscaAberta(true);
        }}
        onOpenAvaliacao={openAvaliacao}
        mobileOpen={menuAberto}
        onMobileClose={closeMenu}
      />
      <div className="flex min-h-dvh min-w-0 flex-1 flex-col items-stretch lg:min-h-0">
        <a href="#conteudo-principal" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-surface focus:p-4 focus:text-heading">Pular para o conteúdo</a>
        <header className="flex shrink-0 items-center gap-2 border-b border-neutro-border bg-surface px-4 py-3 sm:gap-3 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMenuAberto(true)}
            aria-label="Abrir menu"
            aria-expanded={menuAberto}
            aria-controls="menu-principal"
            className="flex size-11 shrink-0 items-center justify-center rounded-md text-neutro-dark hover:bg-neutro-background lg:hidden"
          >
            <Menu className="size-5" aria-hidden />
          </button>
          <AppBreadcrumbs pathname={pathname} />
          <ThemeToggle />
          <AccountMenu
            key={pathname}
            activeHref={pathname}
            perfil={usuario.role}
            userName={usuario.nome}
            placement="header"
            onOpenAvaliacao={openAvaliacao}
            onLogout={handleLogout}
          />
        </header>
        <main key={pathname} id="conteudo-principal" tabIndex={-1} className="page-enter flex min-h-0 min-w-0 flex-1 flex-col items-start gap-6 p-4 wrap-anywhere sm:p-6 lg:overflow-y-auto lg:p-8">{children}</main>
      </div>
      {buscaAberta && <BuscaGlobalOverlay onClose={() => setBuscaAberta(false)} />}
      {avaliacaoAberta && <AvaliacaoOverlay onClose={() => setAvaliacaoAberta(false)} />}
    </div>
  );
}
