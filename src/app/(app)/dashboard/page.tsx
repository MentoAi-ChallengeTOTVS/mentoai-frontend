import {
  CardClientesAtencao,
  CardKPI,
  CardTendenciaSinais,
} from "@/components/design-system/Cards";
import { buscarDashboard } from "@/services/dashboard.service";
import { SaudacaoDashboard } from "./SaudacaoDashboard";
import Link from "next/link";
import { Activity, CalendarCheck, CalendarPlus, Sparkles, TrendingUp, Users } from "lucide-react";

/**
 * Tela Dashboard Executivo (Figma: frame "dashboard-executivo-mentoai",
 * 74:590) — feature BL009, issue #90. É a rota inicial da Sidebar.
 *
 * Server Component puro: a tela não tem interatividade própria (sem filtro,
 * paginação ou formulário), então não força um Client Component vazio — só a
 * saudação é client, porque depende da sessão e do
 * relógio do usuário (ver `SaudacaoDashboard.tsx`).
 *
 * Os 4 KPIs, os textos e a divisão em duas colunas seguem o frame. Os
 * *números* saem do dado mockado real e por isso não batem com os do Figma
 * (128 clientes / 47 reuniões / 8 riscos / 23 oportunidades): decisão de time
 * já registrada — dado real derivado prevalece, a diferença é documentada em
 * vez de o mock ser ajustado pra bater com o desenho. Ver
 * `dashboard.service.ts` pra como cada número é calculado.
 */
export default async function DashboardPage() {
  const { kpis, clientesAtencao, tendencia, resumo } = await buscarDashboard();

  return (
    <>
      <section aria-labelledby="dashboard-title" className="dashboard-hero relative isolate grid w-full shrink-0 gap-5 overflow-hidden rounded-xl p-5 sm:grid-cols-[minmax(0,1fr)_minmax(144px,30%)] sm:p-7 xl:p-9">
        <div className="relative z-10 flex min-w-0 flex-col items-start gap-4">
          <div className="flex min-w-0 flex-col gap-2">
            <h1 id="dashboard-title" className="text-[1.75rem] leading-tight font-semibold tracking-tight sm:text-4xl">Dashboard Executivo</h1>
            <SaudacaoDashboard />
          </div>
          <nav aria-label="Ações rápidas" className="flex w-full flex-wrap gap-2.5">
            <Link href="/reunioes/nova" className="action-button dashboard-action dashboard-action-primary">
              <CalendarPlus className="size-4 shrink-0" aria-hidden />
              Nova reunião
            </Link>
            <Link href="/copiloto" className="action-button dashboard-action dashboard-action-secondary">
              <Sparkles className="size-4 shrink-0" aria-hidden />
              Abrir Copiloto
            </Link>
            <Link href="/clientes" className="action-button dashboard-action dashboard-action-secondary">
              <Users className="size-4 shrink-0" aria-hidden />
              Ver clientes
            </Link>
          </nav>
        </div>

        <div className="dashboard-hero-art hidden sm:grid" aria-hidden="true">
          <div className="dashboard-hero-stack">
            <span className="dashboard-hero-tile dashboard-hero-tile-base" />
            <span className="dashboard-hero-tile dashboard-hero-tile-middle" />
            <span className="dashboard-hero-tile dashboard-hero-tile-top">
              <Activity className="size-[46%]" strokeWidth={1.6} />
            </span>
          </div>
        </div>
      </section>

      <div className="dashboard-kpis grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CardKPI
          titulo="Total de Clientes"
          valor={kpis.totalClientes}
          icone={<Users className="size-5" />}
          tendencia={{ direcao: "up", texto: `+${kpis.novosClientesNoMes} este mês` }}
        />
        <CardKPI
          titulo="Reuniões Analisadas"
          valor={kpis.reunioesAnalisadasNoMes}
          icone={<CalendarCheck className="size-5" />}
          legenda="no mês atual"
        />
        <CardKPI
          titulo="Sinais de Risco"
          valor={kpis.clientesEmRisco}
          indicador="risco"
          icone={<Activity className="size-5" />}
          legenda="clientes com risco de churn"
        />
        <CardKPI
          titulo="Oportunidades"
          valor={kpis.oportunidades}
          indicador="oportunidade"
          icone={<TrendingUp className="size-5" />}
          legenda="identificadas pela IA"
        />
      </div>

      {/* Duas colunas no frame: a tabela de clientes é ~1,4x mais larga que o
          gráfico (7/5 num grid de 12). Abaixo de xl os dois cards empilham. */}
      <div className="grid w-full grid-cols-1 gap-6 xl:grid-cols-12">
        <CardClientesAtencao clientes={clientesAtencao} className="dashboard-card xl:col-span-7" />
        <CardTendenciaSinais
          pontos={tendencia}
          resumo={resumo}
          periodoLabel="Últimos 6 meses"
          className="dashboard-card xl:col-span-5"
        />
      </div>
    </>
  );
}
