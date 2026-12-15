"use client";

import Link from "next/link";
import { ChevronRight, House } from "lucide-react";

const labels: Record<string, string> = {
  dashboard: "Dashboard",
  clientes: "Clientes",
  reunioes: "Reuniões",
  nova: "Nova reunião",
  fila: "Fila de processamento",
  alertas: "Alertas",
  copiloto: "Copiloto",
  usuarios: "Usuários",
  perfil: "Meu perfil",
};

export function AppBreadcrumbs({ pathname }: { pathname: string }) {
  const segments = pathname.split("/").filter(Boolean);
  return (
    <nav aria-label="Navegação estrutural" className="min-w-0 flex-1">
      <ol className="flex min-w-0 flex-wrap items-center gap-2 text-legenda text-neutro-muted">
        <li className="hidden sm:block">
          <Link href="/dashboard" aria-label="Ir para o dashboard" className="flex size-8 items-center justify-center rounded-lg hover:bg-neutro-background hover:text-menta-ink">
            <House className="size-4" aria-hidden="true" />
          </Link>
        </li>
        {segments.map((segment, index) => {
          const current = index === segments.length - 1;
          const label = labels[segment] ?? "Detalhes";
          return (
            <li key={index} className={current ? "flex min-w-0 items-center gap-2" : "hidden items-center gap-2 sm:flex"}>
              <ChevronRight className="hidden size-3 shrink-0 sm:block" aria-hidden="true" />
              {current ? <span aria-current="page" className="truncate font-medium text-heading">{label}</span> : (
                <Link href={`/${segments.slice(0, index + 1).join("/")}`} className="rounded hover:text-menta-ink">{label}</Link>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
