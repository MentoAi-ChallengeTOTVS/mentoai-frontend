import clsx from "clsx";
import {
  Clock,
  Check,
  AlertTriangle,
  Sparkle,
  Sparkles,
  CloudLightning,
  Minus,
  TrendingUp,
  Compass,
} from "lucide-react";
import type {
  StatusProcessamento,
  TipoSinalComercial,
  PrioridadeAlerta,
  TipoInsight,
  Severidade,
} from "@/types/domain";


const STATUS_CONFIG: Record<
  StatusProcessamento,
  { label: string; className: string; icon: React.ReactNode }
> = {
  PENDENTE: {
    label: "Pendente",
    className: "bg-neutro-border text-neutro-dark",
    icon: <Minus className="size-[14px]" />,
  },
  PROCESSANDO: {
    label: "Processando",
    className: "bg-menta-suave text-menta-ink",
    icon: <Clock className="size-[14px]" />,
  },
  PROCESSADA: {
    label: "Processada",
    className: "bg-menta-strong text-white",
    icon: <Check className="size-[14px]" />,
  },
  ERRO: {
    label: "Erro",
    className: "bg-sinal-risco-churn/10 text-sinal-risco-churn-ink",
    icon: <AlertTriangle className="size-[14px]" />,
  },
};

export function BadgeStatus({
  status,
  className,
}: {
  status: StatusProcessamento;
  className?: string;
}) {
  const cfg = STATUS_CONFIG[status];
  return (
    <div
      className={clsx(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5",
        cfg.className,
        className
      )}
      data-node-id="93:61"
      data-name="Badge/Status"
    >
      {cfg.icon}
      <span className="text-corpo leading-corpo whitespace-nowrap">{cfg.label}</span>
    </div>
  );
}

// ---------- Badge/Sinal-* (SinalComercial) ----------
// 6 tipos sem cor fixa usam o Badge Neutro com ícone único (adendo item 5,
// decisão consciente do time); Concorrência/Oportunidade/Risco-Churn usam
// cor + ícone próprios.

const SINAL_NEUTRO_LABEL: Record<string, string> = {
  NECESSIDADE: "Necessidade",
  DOR: "Dor",
  OBJECAO: "Objeção",
  ORCAMENTO: "Orçamento",
  PRAZO: "Prazo",
  MOMENTO_CLIENTE: "Momento",
};

const SINAL_COLORIDO_CONFIG: Record<
  "CONCORRENCIA" | "OPORTUNIDADE" | "RISCO_CHURN",
  { label: string; className: string; icon: React.ReactNode }
> = {
  CONCORRENCIA: {
    label: "Concorrência",
    className: "bg-sinal-concorrencia/10 text-sinal-concorrencia-ink",
    icon: <CloudLightning className="size-3" />,
  },
  OPORTUNIDADE: {
    label: "Oportunidade",
    className: "bg-sinal-oportunidade/10 text-sinal-oportunidade-ink",
    icon: <Sparkles className="size-3" />,
  },
  RISCO_CHURN: {
    label: "Risco / Churn",
    className: "bg-sinal-risco-churn/10 text-sinal-risco-churn-ink",
    icon: <AlertTriangle className="size-3" />,
  },
};

export function BadgeSinalComercial({
  tipo,
  className,
}: {
  tipo: TipoSinalComercial;
  className?: string;
}) {
  if (tipo in SINAL_COLORIDO_CONFIG) {
    const cfg = SINAL_COLORIDO_CONFIG[tipo as keyof typeof SINAL_COLORIDO_CONFIG];
    return (
      <div
        className={clsx(
          "inline-flex h-6 items-center gap-1.5 rounded-xl px-2 py-1",
          cfg.className,
          className
        )}
        data-name={`Badge/Sinal-${tipo}`}
      >
        {cfg.icon}
        <span className="text-caption leading-caption whitespace-nowrap">{cfg.label}</span>
      </div>
    );
  }

  // 6 tipos neutros — ícone único (bullet), mesma cor pra todos.
  return (
    <div
      className={clsx(
        "inline-flex h-6 items-center gap-1.5 rounded-xl bg-neutro-background px-2 py-1",
        className
      )}
      data-node-id="93:808"
      data-name="Badge/Sinal-Neutro"
    >
      <span className="flex size-3 items-center justify-center">
        <span className="size-1.5 rounded-full bg-neutro-dark" />
      </span>
      <span className="text-caption leading-caption whitespace-nowrap text-neutro-dark">
        {SINAL_NEUTRO_LABEL[tipo] ?? tipo}
      </span>
    </div>
  );
}

// ---------- Badge/Prioridade (Alerta) — sem ícone, só cor (adendo item 4) ----------

const PRIORIDADE_CONFIG: Record<PrioridadeAlerta, { label: string; className: string }> = {
  BAIXA: { label: "Baixa", className: "bg-surface-muted text-neutro-muted" },
  MEDIA: { label: "Média", className: "bg-sinal-alerta/10 text-sinal-alerta-ink" },
  ALTA: { label: "Alta", className: "bg-sinal-risco-churn/10 text-sinal-risco-churn-ink" },
};

export function BadgePrioridade({
  nivel,
  className,
}: {
  nivel: PrioridadeAlerta;
  className?: string;
}) {
  const cfg = PRIORIDADE_CONFIG[nivel];
  return (
    <div
      className={clsx(
        "inline-flex items-center justify-center rounded-xl px-2 py-[3px]",
        cfg.className,
        className
      )}
      data-node-id="97:781"
      data-name="Badge/Prioridade"
    >
      <span className="text-[11px] leading-none whitespace-nowrap">
        {cfg.label}
      </span>
    </div>
  );
}

// ---------- Badge/Severidade (Insight.severidade) ----------
// Mesmos 3 valores/labels/cores de Badge/Prioridade (BAIXA/MEDIA/ALTA) — o
// Manual de Identidade Visual não define uma paleta própria pra severidade
// de insight, então reaproveitamos a semântica de urgência já usada em
// Alertas em vez de inventar uma cor nova pro mesmo significado.

export function BadgeSeveridade({
  nivel,
  className,
}: {
  nivel: Severidade;
  className?: string;
}) {
  const cfg = PRIORIDADE_CONFIG[nivel];
  return (
    <div
      className={clsx(
        "inline-flex items-center justify-center rounded-xl px-2 py-[3px]",
        cfg.className,
        className
      )}
      data-name="Badge/Severidade"
    >
      <span className="text-[11px] leading-none whitespace-nowrap">
        {cfg.label}
      </span>
    </div>
  );
}

// ---------- Badge/Tipo-Insight (Insight.tipo) — Card/Insights (Detalhe da Reunião) ----------
// Sem frame no Figma pra este badge (a seção Insights não existia na tela
// antes de 13/09/2026, ver nota em `reunioes/[id]/page.tsx`) — cores
// escolhidas seguindo o mesmo vocabulário semântico já usado nos outros
// badges de sinal: risco em vermelho, oportunidade em verde. Tendência e
// Estratégico não têm cor de sinal fixa documentada no manual; usamos
// alerta (âmbar) e navy respectivamente, sempre com ícone + texto.

const INSIGHT_CONFIG: Record<
  TipoInsight,
  { label: string; className: string; icon: React.ReactNode }
> = {
  RISCO: {
    label: "Risco",
    className: "bg-sinal-risco-churn/10 text-sinal-risco-churn-ink",
    icon: <AlertTriangle className="size-3" />,
  },
  OPORTUNIDADE: {
    label: "Oportunidade",
    className: "bg-sinal-oportunidade/10 text-sinal-oportunidade-ink",
    icon: <Sparkles className="size-3" />,
  },
  TENDENCIA: {
    label: "Tendência",
    className: "bg-sinal-alerta/10 text-sinal-alerta-ink",
    icon: <TrendingUp className="size-3" />,
  },
  ESTRATEGICO: {
    label: "Estratégico",
    className: "bg-navy text-white",
    icon: <Compass className="size-3" />,
  },
};

export function BadgeTipoInsight({
  tipo,
  className,
}: {
  tipo: TipoInsight;
  className?: string;
}) {
  const cfg = INSIGHT_CONFIG[tipo];
  return (
    <div
      className={clsx(
        "inline-flex h-6 items-center gap-1.5 rounded-xl px-2 py-1",
        cfg.className,
        className
      )}
      data-name={`Badge/Insight-${tipo}`}
    >
      {cfg.icon}
      <span className="text-caption leading-caption whitespace-nowrap">{cfg.label}</span>
    </div>
  );
}

// ---------- Badge/Gerado-por-IA — exclusivo pra conteúdo gerado por IA ----------

export function BadgeGeradoPorIA({ className }: { className?: string }) {
  return (
    <div
      className={clsx(
        "inline-flex items-center gap-1 rounded-full bg-gerado-ia/10 px-2 py-1",
        className
      )}
      data-node-id="36:222"
      data-name="Badge/Gerado-por-IA"
    >
      <Sparkle className="size-3 text-gerado-ia-ink" />
      <span className="text-caption leading-caption whitespace-nowrap text-gerado-ia-ink">
        Gerado por IA
      </span>
    </div>
  );
}

// ---------- Badge/Status-Acesso-{Ativo,Inativo} — Usuario.ativo ----------

export function BadgeStatusAcesso({
  ativo,
  className,
}: {
  ativo: boolean;
  className?: string;
}) {
  return (
    <div
      className={clsx(
        "inline-flex h-6 items-center gap-1.5 rounded-xl border px-2 py-1",
        ativo
          ? "border-sinal-oportunidade bg-sinal-oportunidade/[0.08] text-sinal-oportunidade-ink"
          : "border-sinal-risco-churn bg-sinal-risco-churn/[0.08] text-sinal-risco-churn-ink",
        className
      )}
      data-node-id={ativo ? "67:583" : "67:584"}
      data-name={ativo ? "Badge/Status-Acesso-Ativo" : "Badge/Status-Acesso-Inativo"}
    >
      <span className={clsx("size-1.5 rounded-full", ativo ? "bg-sinal-oportunidade" : "bg-sinal-risco-churn")} />
      <span className="text-caption leading-caption whitespace-nowrap">
        {ativo ? "Ativo" : "Inativo"}
      </span>
    </div>
  );
}
