import {
  CardClientesAtencao,
  CardKPI,
  CardTendenciaSinais,
} from "@/components/design-system/Cards";
import { buscarDashboard } from "@/services/dashboard.service";
import { SaudacaoDashboard } from "./SaudacaoDashboard";
import Link from "next/link";
import { ArrowUpRight, CalendarPlus, Sparkles, Users } from "lucide-react";

/**
 * Tela Dashboard Executivo (Figma: frame "dashboard-executivo-mentoai",
 * 74:590) — feature BL009, issue #90. É a rota inicial da Sidebar.
 *
 * Server Component puro: a tela não tem interatividade própria (sem filtro,
 * paginação ou formulário), então não força um Client Component vazio — só a
 * saudação do canto superior direito é client, porque depende da sessão e do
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
      <div className="flex w-full flex-col items-start gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex flex-col items-start gap-1">
          <h1 className="text-titulo leading-titulo font-medium text-heading">Dashboard Executivo</h1>
          <p className="text-legenda leading-legenda text-sidebar-muted-2">
            Visão consolidada do cenário comercial
          </p>
        </div>
        <SaudacaoDashboard />
      </div>

      <div className="dashboard-kpis grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <CardKPI
          titulo="Total de Clientes"
          valor={kpis.totalClientes}
          tendencia={{ direcao: "up", texto: `+${kpis.novosClientesNoMes} este mês` }}
        />
        <CardKPI
          titulo="Reuniões Analisadas"
          valor={kpis.reunioesAnalisadasNoMes}
          legenda="no mês atual"
        />
        <CardKPI
          titulo="Sinais de Risco"
          valor={kpis.clientesEmRisco}
          indicador="risco"
          legenda="clientes com risco de churn"
        />
        <CardKPI
          titulo="Oportunidades"
          valor={kpis.oportunidades}
          indicador="oportunidade"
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
      <section aria-labelledby="acoes-rapidas" className="flex w-full flex-col gap-3">
        <h2 id="acoes-rapidas" className="text-subtitulo font-medium text-heading">O que você quer fazer agora?</h2>
        <div className="grid gap-3 md:grid-cols-3">
          {[
            { href: "/clientes", label: "Explorar clientes", description: "Acompanhe sua carteira comercial", icon: Users },
            { href: "/reunioes/nova", label: "Analisar uma reunião", description: "Envie uma nova transcrição", icon: CalendarPlus },
            { href: "/copiloto", label: "Conversar com o Copiloto", description: "Transforme informações em próximos passos", icon: Sparkles },
          ].map(({ href, label, description, icon: Icon }) => (
            <Link key={href} href={href} className="quick-link flex items-center gap-3 rounded-lg border border-neutro-border bg-surface p-5 hover:border-menta-clara">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-menta-suave text-menta-ink"><Icon className="size-5" aria-hidden="true" /></span>
              <span className="min-w-0 flex-1"><span className="block text-corpo font-medium text-heading">{label}</span><span className="mt-1 block text-legenda text-neutro-muted">{description}</span></span>
              <ArrowUpRight className="size-4 shrink-0 text-menta-ink" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
