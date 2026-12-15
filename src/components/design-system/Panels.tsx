"use client";

import { useState } from "react";
import type { InputHTMLAttributes, SelectHTMLAttributes } from "react";
import Image from "next/image";
import clsx from "clsx";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Clock,
  FileText,
  Minus,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { ButtonPrimary } from "./Button";
import { RowBuscaCliente, RowBuscaReuniao } from "./Rows";
import type { Cliente, PerfilUsuario, Reuniao, StatusProcessamento, Usuario } from "@/types/domain";

/**
 * Panels do Design System — os 5 `Panel/*` do Figma, todos encontrados como
 * instâncias dentro das telas (não têm um frame próprio tipo CARDS):
 * Cadastro-Cliente (15:233, tela Clientes), Status-Envio (19:133, tela Nova
 * Reunião), Boas-Vindas-Login (67:508, metade esquerda da tela Login),
 * Editar-Usuario (91:1167, tela Usuários), Busca-Global (127:1340, aberto
 * pelo item "Buscar" da Sidebar).
 */

// ---------- Sub-componentes internos compartilhados (Cadastro-Cliente / Editar-Usuario) ----------

function PanelHeader({ titulo, onClose, disabled = false }: { titulo: string; onClose?: () => void; disabled?: boolean }) {
  return (
    <div className="flex w-full items-center justify-between">
      <p className="text-subtitulo font-medium text-heading">{titulo}</p>
      <button
        type="button"
        onClick={onClose}
        aria-label="Fechar"
        disabled={disabled}
        className="action-button header-control inline-flex size-11"
      >
        <X className="size-3.5 text-neutro-dark" />
      </button>
    </div>
  );
}

function CampoTexto({
  label,
  className,
  ...props
}: { label: string; className?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex w-full flex-col items-start gap-2">
      <span className="text-[12px] leading-4 text-heading">{label}</span>
      <input
        {...props}
        className={clsx(
          "h-10 w-full rounded-md border border-neutro-border px-3 text-corpo text-neutro-dark placeholder:text-sidebar-muted-2 focus:outline-none focus:ring-2 focus:ring-menta-clara",
          className
        )}
      />
    </label>
  );
}

function CampoSelect({
  label,
  options,
  className,
  ...props
}: {
  label: string;
  options: { value: string; label: string }[];
  className?: string;
} & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <label className="flex w-full flex-col items-start gap-2">
      <span className="text-[12px] leading-4 text-heading">{label}</span>
      <div className="relative w-full">
        <select
          {...props}
          className={clsx(
            "h-10 w-full appearance-none rounded-md border border-neutro-border bg-surface px-3 text-corpo text-heading focus:outline-none focus:ring-2 focus:ring-menta-clara",
            className
          )}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutro-muted" />
      </div>
    </label>
  );
}

function BotaoCancelar({ onClick, className, disabled = false }: { onClick?: () => void; className?: string; disabled?: boolean }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "flex h-10 flex-1 items-center justify-center rounded-md border border-neutro-border text-corpo text-sidebar-muted-2",
        className
      )}
    >
      Cancelar
    </button>
  );
}

// ---------- Panel/Cadastro-Cliente (380px de referência, drawer à direita) ----------
// Domínio: `Cliente.porte` hoje é `string` livre (não é um enum documentado no
// diagrama de classes), mas o Figma mostra 3 opções fixas (Pequeno/Médio/
// Grande) — mantidas aqui como default configurável em vez de virar um enum
// novo no domínio sem validação do time de backend.

export interface NovoClienteInput {
  nome: string;
  segmento: string;
  porte: string;
}

/** Mesmo formato de `NovoClienteInput`, com `id` quando é uma edição. */
export type ClienteFormInput = NovoClienteInput & { id?: number };

function SeletorPorte({
  value,
  onChange,
  opcoes,
}: {
  value: string;
  onChange: (v: string) => void;
  opcoes: string[];
}) {
  return (
    <div className="flex w-full items-start gap-3">
      {opcoes.map((opt) => {
        const selecionado = opt === value;
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={clsx(
              "flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md border px-2",
              selecionado
                ? "border-menta bg-menta-suave text-menta-ink"
                : "border-neutro-border bg-surface text-sidebar-muted-2"
            )}
          >
            <span className={clsx("size-2 rounded-full", selecionado ? "bg-menta-strong" : "bg-sidebar-muted-2")} />
            <span className="whitespace-nowrap text-caption leading-caption">{opt}</span>
          </button>
        );
      })}
    </div>
  );
}

export function PanelCadastroCliente({
  /**
   * Quando presente, o painel abre em modo de edição (pré-preenchido, título
   * "Editar cliente"). Reaproveitado pela tela de Clientes (issue #64) pra
   * cobrir "cadastro/edição" enquanto a tela de detalhes dedicada (issue
   * #65) não existe — ver decisão registrada em
   * `claude/decisoes_tecnicas_stack.md`.
   */
  cliente,
  segmentoOpcoes = [
    "Construção Civil",
    "Tecnologia",
    "Logística",
    "Indústria",
    "Varejo",
    "Saúde",
    "Serviços",
  ],
  porteOpcoes = ["Pequeno", "Médio", "Grande"],
  onClose,
  onCancel,
  onSubmit,
  loading = false,
  erro = null,
  className,
}: {
  cliente?: Cliente;
  segmentoOpcoes?: string[];
  porteOpcoes?: string[];
  onClose?: () => void;
  onCancel?: () => void;
  onSubmit?: (data: ClienteFormInput) => void | Promise<void>;
  loading?: boolean;
  erro?: string | null;
  className?: string;
}) {
  const [nome, setNome] = useState(cliente?.nome ?? "");
  const [segmento, setSegmento] = useState(cliente?.segmento ?? segmentoOpcoes[0] ?? "");
  const [porte, setPorte] = useState(cliente?.porte ?? porteOpcoes[1] ?? porteOpcoes[0] ?? "");

  return (
    <div
      className={clsx(
        "panel-surface flex h-full w-full flex-col items-start gap-6 overflow-y-auto overscroll-contain p-6",
        className
      )}
      data-node-id="15:233"
      data-name="Panel/Cadastro-Cliente"
    >
      <PanelHeader titulo={cliente ? "Editar cliente" : "Cadastrar novo cliente"} onClose={onClose} />
      <fieldset disabled={loading} className="flex w-full min-w-0 flex-col items-start gap-4">
        <CampoTexto
          label="Nome / Razão Social"
          placeholder="Ex: Empresa Exemplo Ltda"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
        />
        <CampoSelect
          label="Segmento"
          value={segmento}
          onChange={(e) => setSegmento(e.target.value)}
          options={segmentoOpcoes.map((s) => ({ value: s, label: s }))}
        />
        <div className="flex w-full flex-col items-start gap-2">
          <span className="text-[12px] leading-4 text-heading">Porte da Empresa</span>
          <SeletorPorte value={porte} onChange={setPorte} opcoes={porteOpcoes} />
        </div>
      </fieldset>
      {erro && <p role="alert" className="text-caption text-sinal-risco-churn-ink">{erro}</p>}
      <div className="flex w-full items-start gap-3 pt-3">
        <BotaoCancelar onClick={onCancel} disabled={loading} />
        <ButtonPrimary
          className="flex-1 justify-center"
          disabled={loading}
          onClick={() => void onSubmit?.({ id: cliente?.id, nome, segmento, porte })}
        >
          {loading ? "Salvando..." : "Salvar"}
        </ButtonPrimary>
      </div>
    </div>
  );
}

// ---------- Panel/Status-Envio (380px de referência) ----------
// Reaproveita a mesma semântica de cor por `StatusProcessamento` já adotada
// em `Badge/Status` (ver claude/adendo_identidade_visual.md item 1), só que
// no formato de chip com borda usado neste painel específico.

const STATUS_ENVIO_CONFIG: Record<
  StatusProcessamento,
  { label: string; className: string; icon: React.ReactNode }
> = {
  PENDENTE: {
    label: "Pendente",
    className: "border-neutro-border bg-neutro-background text-neutro-dark",
    icon: <Minus className="size-3" />,
  },
  PROCESSANDO: {
    label: "Processando",
    className: "border-menta bg-menta-suave text-menta-ink",
    icon: <Clock className="size-3" />,
  },
  PROCESSADA: {
    label: "Processada",
    className: "border-sinal-oportunidade bg-sinal-oportunidade/10 text-sinal-oportunidade-ink",
    icon: <Check className="size-3" />,
  },
  ERRO: {
    label: "Erro",
    className: "border-sinal-risco-churn bg-sinal-risco-churn/10 text-sinal-risco-churn-ink",
    icon: <AlertTriangle className="size-3" />,
  },
};

function formatEnviadoEm(iso: string) {
  const d = new Date(iso);
  const data = d.toLocaleDateString("pt-BR");
  const hora = d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  return `${data} às ${hora}`;
}

export function PanelStatusEnvio({
  status,
  nomeArquivo,
  tamanhoArquivo,
  progresso,
  progressoLabel = "Transcrição convertida",
  enviadoEm,
  className,
}: {
  status: StatusProcessamento;
  nomeArquivo: string;
  tamanhoArquivo: string;
  /** 0-100 — omitido esconde a barra (ex.: status ainda PENDENTE). */
  progresso?: number;
  progressoLabel?: string;
  enviadoEm: string;
  className?: string;
}) {
  const cfg = STATUS_ENVIO_CONFIG[status];
  return (
    <div
      className={clsx(
        "flex w-full flex-col items-start gap-5 rounded-lg border border-neutro-border bg-surface p-6 shadow-[0px_4px_6px_rgba(0,0,0,0.03)]",
        className
      )}
      data-node-id="19:133"
      data-name="Panel/Status-Envio"
    >
      <div className="flex w-full items-center justify-between">
        <p className="text-subtitulo font-medium text-heading">Status de Envio</p>
        <div className={clsx("flex items-center gap-1.5 rounded border px-2 py-1", cfg.className)}>
          {cfg.icon}
          <span className="whitespace-nowrap text-caption leading-caption">{cfg.label}</span>
        </div>
      </div>

      <div className="flex w-full items-center gap-3 rounded-md bg-neutro-background p-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded border border-neutro-border bg-surface">
          <FileText className="size-4 text-neutro-dark" />
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-start gap-0.5">
          <p className="w-full truncate text-corpo text-heading">{nomeArquivo}</p>
          <p className="text-caption leading-caption text-neutro-muted">{tamanhoArquivo}</p>
        </div>
      </div>

      {progresso !== undefined && (
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full items-center justify-between text-caption leading-caption">
            <span className="text-neutro-muted">{progressoLabel}</span>
            <span className="text-menta-ink">{progresso}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-menta-suave">
            <div
              className="h-full rounded-full bg-menta-strong"
              style={{ width: `${Math.min(100, Math.max(0, progresso))}%` }}
            />
          </div>
        </div>
      )}

      <div className="h-px w-full bg-neutro-border" />

      <div className="flex w-full items-center gap-2">
        <Clock className="size-3.5 shrink-0 text-neutro-muted" />
        <p className="whitespace-nowrap text-caption leading-caption text-neutro-muted">
          Enviado em {formatEnviadoEm(enviadoEm)}
        </p>
      </div>
    </div>
  );
}

// ---------- Panel/Boas-Vindas-Login (420px de referência) ----------
// Vive sobre o fundo navy da metade esquerda da tela de Login — por isso o
// texto é branco/menta-clara direto, sem depender de um wrapper escuro
// próprio. Logo reaproveita o mesmo placeholder "M" da Sidebar (ver nota de
// assets no README) até a logo real ser exportada do Figma.

export function PanelBoasVindasLogin({
  tagline = "Inteligência comercial que transforma reuniões em resultados.",
  caption = "Copiloto comercial inteligente • by TOTVS",
  className,
}: {
  tagline?: string;
  caption?: string;
  className?: string;
}) {
  return (
    <div
      className={clsx("flex w-full max-w-[420px] flex-col items-start gap-6", className)}
      data-node-id="67:508"
      data-name="Panel/Boas-Vindas-Login"
    >
      <div className="flex w-full items-center gap-4">
        <Image src="/logo-mentoai.png" alt="" width={48} height={48} className="size-12 shrink-0" priority />
        <p className="whitespace-nowrap text-[32px] leading-[40px] font-semibold text-white">
          Mento<span className="text-menta-clara">AI</span>
        </p>
      </div>
      <p className="w-full text-[22px] leading-[32px] text-white">{tagline}</p>
      {/* Responsivo (25/08/2026): nowrap solto causava overflow horizontal em
          telas bem estreitas (<360px) — deixa quebrar linha por padrão, só
          trava numa linha só a partir de sm onde já cabe. */}
      <p className="w-full text-[12px] leading-4 font-medium uppercase tracking-[0.12px] text-menta-clara sm:whitespace-nowrap">
        {caption}
      </p>
    </div>
  );
}

// ---------- Panel/Editar-Usuario (420px de referência, drawer à direita) ----------
// O recorte do Figma capturado por `get_design_context` termina no campo
// Status, sem mostrar ações de rodapé — adicionei Cancelar/Salvar mesmo
// assim (mesmo padrão do Panel/Cadastro-Cliente) porque um painel de edição
// real precisa de uma ação de salvar; se a área abaixo do fold do Figma
// tiver algo diferente, ajustar aqui depois de conferir no arquivo.

export interface EditarUsuarioInput {
  id?: number;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  /** Obrigatória para criar ou atualizar dados; status é salvo separadamente. */
  senha?: string;
  ativo: boolean;
}

const PERFIL_OPCOES: { value: PerfilUsuario; label: string }[] = [
  { value: "EXECUTIVO_COMERCIAL", label: "Executivo Comercial" },
  { value: "DIRETOR_COMERCIAL", label: "Diretor Comercial" },
];

function ToggleAtivo({ checked, onChange }: { checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={clsx(
        "flex h-[22px] w-10 shrink-0 items-center rounded-full p-0.5 transition-colors",
        checked ? "bg-menta-strong" : "bg-neutro-border"
      )}
    >
      <span className={clsx("size-[18px] rounded-full bg-white shadow transition-transform", checked ? "translate-x-[18px]" : "translate-x-0")} />
    </button>
  );
}

function StatusDotLabel({ ativo }: { ativo: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={clsx("size-1.5 rounded-full", ativo ? "bg-sinal-oportunidade" : "bg-sinal-risco-churn")} />
      <span
        className={clsx(
          "text-[12px] font-medium leading-4",
          ativo ? "text-sinal-oportunidade-ink" : "text-sinal-risco-churn-ink"
        )}
      >
        {ativo ? "Ativo" : "Inativo"}
      </span>
    </div>
  );
}

export function PanelEditarUsuario({
  usuario, onClose, onCancel, onSubmit, onSalvarStatus, salvando = false, erro = null, aviso = null, className,
}: {
  usuario?: Usuario;
  onClose?: () => void;
  onCancel?: () => void;
  onSubmit?: (data: EditarUsuarioInput) => void | Promise<void>;
  onSalvarStatus?: (ativo: boolean) => void | Promise<void>;
  salvando?: boolean;
  erro?: string | null;
  aviso?: string | null;
  className?: string;
}) {
  const [nome, setNome] = useState(usuario?.nome ?? "");
  const [email, setEmail] = useState(usuario?.email ?? "");
  const [perfil, setPerfil] = useState<PerfilUsuario>(usuario?.perfil ?? "EXECUTIVO_COMERCIAL");
  const [senha, setSenha] = useState("");
  const [ativo, setAtivo] = useState(usuario?.ativo ?? true);
  const [erroValidacao, setErroValidacao] = useState<string | null>(null);
  const criando = !usuario;

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (salvando) return;
    if (!nome.trim() || !email.trim() || !senha.trim()) {
      setErroValidacao("Nome, e-mail e senha são obrigatórios.");
      return;
    }
    setErroValidacao(null);
    void onSubmit?.({ id: usuario?.id, nome, email, perfil, senha, ativo });
  }

  return (
    <div className={clsx("panel-surface flex h-full w-full flex-col items-start gap-6 overflow-y-auto overscroll-contain p-6", className)}
      role="dialog" aria-modal="true" aria-label={criando ? "Novo usuário" : "Editar usuário"} data-node-id="91:1167" data-name="Panel/Editar-Usuario">
      <PanelHeader titulo={criando ? "Novo usuário" : "Editar usuário"} onClose={onClose} disabled={salvando} />
      {aviso && <p role="status" className="text-caption text-menta-ink">{aviso}</p>}
      <form onSubmit={enviar} className="flex w-full flex-col gap-4">
        <fieldset disabled={salvando} className="flex min-w-0 flex-col gap-4">
          <CampoTexto label="Nome" required value={nome} onChange={(e) => setNome(e.target.value)} />
          <CampoTexto label="E-mail" required type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <CampoSelect label="Perfil de Acesso" value={perfil} onChange={(e) => {
            const value = e.target.value;
            if (value === "DIRETOR_COMERCIAL" || value === "EXECUTIVO_COMERCIAL") setPerfil(value);
          }} options={PERFIL_OPCOES} />
          <CampoTexto label="Senha" type="password" autoComplete="new-password" required value={senha} onChange={(e) => setSenha(e.target.value)} />
          <p className="text-caption text-neutro-muted">Informe a senha que será definida para este usuário.</p>
        </fieldset>
        {(erro || erroValidacao) && <p role="alert" className="text-caption text-sinal-risco-churn-ink">{erro || erroValidacao}</p>}
        <div className="flex w-full gap-3 pt-3">
          <BotaoCancelar onClick={onCancel} disabled={salvando} />
          <ButtonPrimary type="submit" disabled={salvando || !onSubmit} className="flex-1 justify-center">{salvando ? "Salvando..." : criando ? "Criar usuário" : "Salvar dados"}</ButtonPrimary>
        </div>
      </form>
      {!criando && <fieldset disabled={salvando} className="flex w-full flex-col gap-3 border-t border-neutro-border pt-4">
        <legend className="text-legenda text-heading">Status do usuário</legend>
        <div className="flex items-center gap-3"><ToggleAtivo checked={ativo} onChange={setAtivo} /><StatusDotLabel ativo={ativo} /></div>
        <p className="text-caption text-neutro-muted">A alteração de status não exige senha.</p>
        <ButtonPrimary disabled={salvando || ativo === usuario.ativo || !onSalvarStatus} onClick={() => { setErroValidacao(null); void onSalvarStatus?.(ativo); }} className="justify-center">Salvar status</ButtonPrimary>
      </fieldset>}
    </div>
  );
}

// ---------- Panel/Busca-Global (480px de referência) ----------
// Reaproveita `RowBuscaCliente`/`RowBuscaReuniao` de `Rows.tsx` direto pras
// linhas de resultado, em vez de duplicar o markup.

export function PanelBuscaGlobal({
  query,
  onQueryChange,
  onClose,
  onClear,
  clientes,
  reunioes,
  totalClientes,
  totalReunioes,
  onSelecionarCliente,
  onSelecionarReuniao,
  onVerTodosClientes,
  onVerTodasReunioes,
  inputRef,
  className,
}: {
  query: string;
  onQueryChange?: (value: string) => void;
  onClose?: () => void;
  onClear?: () => void;
  /** Resultados a exibir — quem chama pode mandar uma fatia dos resultados. */
  clientes: Cliente[];
  reunioes: Reuniao[];
  /**
   * Total de resultados da busca, quando `clientes`/`reunioes` acima são só
   * as primeiras N linhas. Sem isso, o contador do cabeçalho usa o tamanho
   * da lista recebida (comportamento anterior).
   */
  totalClientes?: number;
  totalReunioes?: number;
  /** Sem handler, a linha continua sendo só visual (como no showcase). */
  onSelecionarCliente?: (cliente: Cliente) => void;
  onSelecionarReuniao?: (reuniao: Reuniao) => void;
  onVerTodosClientes?: () => void;
  onVerTodasReunioes?: () => void;
  /** Permite focar o campo de busca ao abrir o painel. */
  inputRef?: React.Ref<HTMLInputElement>;
  className?: string;
}) {
  const qtdClientes = totalClientes ?? clientes.length;
  const qtdReunioes = totalReunioes ?? reunioes.length;

  return (
    <div
      className={clsx(
        "panel-surface flex w-full flex-col items-start overflow-hidden rounded-xl",
        className
      )}
      data-node-id="127:1340"
      data-name="Panel/Busca-Global"
    >
      <div className="flex w-full shrink-0 flex-col items-start gap-2 bg-navy p-4">
        <div className="flex w-full items-center justify-between gap-2">
          <p className="text-corpo font-semibold text-white">Busca global</p>
          {onClose && <button type="button" onClick={onClose} aria-label="Fechar busca" className="action-button flex size-11 shrink-0 items-center justify-center rounded-md border border-white/25 text-white hover:bg-white/10"><X className="size-4" aria-hidden /></button>}
        </div>
        <div className="flex w-full items-center gap-3 rounded-md border border-white/25 bg-white/10 px-3 focus-within:ring-2 focus-within:ring-menta-clara">
          <Search className="size-4 shrink-0 text-white/70" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => onQueryChange?.(e.target.value)}
            aria-label="Buscar clientes ou reuniões"
            placeholder="Buscar clientes, reuniões..."
            className="min-h-11 min-w-0 flex-1 bg-transparent text-corpo text-white placeholder:text-white/75 focus:outline-none"
          />
          {query && (
            <button type="button" onClick={onClear} aria-label="Limpar busca" className="flex size-11 shrink-0 items-center justify-center rounded-md hover:bg-white/10">
              <XCircle className="size-4 text-white/85" aria-hidden />
            </button>
          )}
        </div>
      </div>

      {/* `min-h-0 overflow-y-auto`: com muitos resultados o painel para de
          crescer e a lista rola por dentro, em vez de vazar da viewport
          (quem usa o painel define a altura máxima). */}
      <div className="flex w-full min-h-0 flex-1 flex-col items-start gap-4 overflow-y-auto bg-surface p-4">
        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full items-center justify-between pb-1">
            <p className="text-[12px] font-semibold uppercase text-neutro-muted">
              Clientes ({qtdClientes})
            </p>
            {qtdClientes > 0 && (
              <button
                type="button"
                onClick={onVerTodosClientes}
                className="text-[11px] font-medium text-menta-ink"
              >
                Ver todos
              </button>
            )}
          </div>
          {clientes.length === 0 ? (
            <p className="text-legenda text-neutro-muted">Nenhum cliente encontrado.</p>
          ) : (
            <div className="flex w-full flex-col gap-2">
              {clientes.map((cliente) =>
                onSelecionarCliente ? (
                  <button
                    key={cliente.id}
                    type="button"
                    onClick={() => onSelecionarCliente(cliente)}
                    className="w-full text-left"
                  >
                    <RowBuscaCliente cliente={cliente} />
                  </button>
                ) : (
                  <RowBuscaCliente key={cliente.id} cliente={cliente} />
                )
              )}
            </div>
          )}
        </div>

        <div className="flex w-full flex-col items-start gap-2">
          <div className="flex w-full items-center justify-between pb-1">
            <p className="text-[12px] font-semibold uppercase text-neutro-muted">
              Reuniões ({qtdReunioes})
            </p>
            {qtdReunioes > 0 && (
              <button
                type="button"
                onClick={onVerTodasReunioes}
                className="text-[11px] font-medium text-menta-ink"
              >
                Ver todas
              </button>
            )}
          </div>
          {reunioes.length === 0 ? (
            <p className="text-legenda text-neutro-muted">Nenhuma reunião encontrada.</p>
          ) : (
            <div className="flex w-full flex-col gap-2">
              {reunioes.map((reuniao) =>
                onSelecionarReuniao ? (
                  <button
                    key={reuniao.id}
                    type="button"
                    onClick={() => onSelecionarReuniao(reuniao)}
                    className="w-full text-left"
                  >
                    <RowBuscaReuniao reuniao={reuniao} />
                  </button>
                ) : (
                  <RowBuscaReuniao key={reuniao.id} reuniao={reuniao} />
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
