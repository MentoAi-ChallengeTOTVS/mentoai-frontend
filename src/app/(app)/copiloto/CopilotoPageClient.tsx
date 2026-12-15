"use client";

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import clsx from "clsx";
import { ArrowLeft, Download, MessagesSquare, Paperclip, PlusCircle, Search, Send } from "lucide-react";
import { ItemConversa, BubblePergunta, BubbleRespostaIa } from "@/components/design-system/Chat";
import { buscarConversa, criarConversa, enviarPergunta } from "@/services/chat.service";
import type { DetalheChat } from "@/services/chat.service";
import type { Chat, PerguntaChat } from "@/types/domain";

function formatDataConversa(iso: string) {
  return new Date(iso)
    .toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })
    .replace(".", "");
}

const SEM_PERGUNTAS: PerguntaChat[] = [];

/**
 * No desktop a lista de conversas e o chat ficam lado a lado. Em telas
 * estreitas, o usuário alterna entre a lista e a conversa ativa.
 *
 * Limitações conhecidas (mesmas gaps já documentados nas outras telas):
 * - Sem estado global entre rotas: a conversa criada e as perguntas enviadas
 *   vivem só no state local e não sobrevivem a um F5.
 * - O clipe de anexo do frame é decorativo por enquanto — não há endpoint de
 *   upload no Copiloto (o upload de transcrição é outro fluxo, em Nova
 *   Reunião).
 */
export function CopilotoPageClient({
  conversasIniciais,
  conversaAbertaInicial,
}: {
  conversasIniciais: Chat[];
  conversaAbertaInicial: DetalheChat | null;
}) {
  const [conversas, setConversas] = useState(conversasIniciais);
  const [chatAtivo, setChatAtivo] = useState<Chat | null>(conversaAbertaInicial?.chat ?? null);
  const [historicos, setHistoricos] = useState<Record<number, PerguntaChat[]>>(() =>
    conversaAbertaInicial ? { [conversaAbertaInicial.chat.id]: conversaAbertaInicial.perguntas } : {},
  );
  const [busca, setBusca] = useState("");
  const [texto, setTexto] = useState("");
  const [chatEnviando, setChatEnviando] = useState<number | null>(null);
  const [listaAberta, setListaAberta] = useState(false);
  const historicoRef = useRef<HTMLDivElement>(null);
  const abrirListaRef = useRef<HTMLButtonElement>(null);
  const voltarAoChatRef = useRef<HTMLButtonElement>(null);
  const moverFoco = useRef(false);
  const seguirUltimaMensagem = useRef(true);
  const perguntas = (chatAtivo && historicos[chatAtivo.id]) || SEM_PERGUNTAS;
  const analisando = chatAtivo !== null && chatAtivo.id === chatEnviando;
  const enviando = chatEnviando !== null;

  const conversasFiltradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    if (!q) return conversas;
    return conversas.filter((c) => c.titulo.toLowerCase().includes(q));
  }, [conversas, busca]);

  useLayoutEffect(() => {
    const historico = historicoRef.current;
    if (historico?.clientHeight && seguirUltimaMensagem.current) {
      historico.scrollTop = historico.scrollHeight;
    }
  }, [chatAtivo, perguntas, analisando, listaAberta]);

  useLayoutEffect(() => {
    if (!moverFoco.current) return;
    moverFoco.current = false;
    (listaAberta ? voltarAoChatRef : abrirListaRef).current?.focus({ preventScroll: true });
  }, [listaAberta]);

  function alternarLista(aberta: boolean) {
    if (aberta === listaAberta) return;
    moverFoco.current = true;
    setListaAberta(aberta);
  }

  async function abrirConversa(chat: Chat) {
    alternarLista(false);
    if (chat.id === chatAtivo?.id) return;
    seguirUltimaMensagem.current = true;
    setChatAtivo(chat);
    if (historicos[chat.id]) return;
    const detalhe = await buscarConversa(chat.id);
    const carregadas = detalhe?.perguntas ?? SEM_PERGUNTAS;
    const idsCarregados = new Set(carregadas.map(pergunta => pergunta.id));
    setHistoricos(prev => {
      const novas = prev[chat.id]?.filter(pergunta => !idsCarregados.has(pergunta.id)) ?? SEM_PERGUNTAS;
      return { ...prev, [chat.id]: [...carregadas, ...novas] };
    });
  }

  async function handleNovaConversa() {
    const nova = await criarConversa("Nova conversa");
    setConversas((prev) => [nova, ...prev]);
    setHistoricos(prev => ({ ...prev, [nova.id]: SEM_PERGUNTAS }));
    seguirUltimaMensagem.current = true;
    setChatAtivo(nova);
    alternarLista(false);
  }

  async function handleEnviar() {
    if (!chatAtivo || !texto.trim() || enviando) return;
    const pergunta = texto.trim();
    const chatId = chatAtivo.id;
    seguirUltimaMensagem.current = true;
    setTexto("");
    setChatEnviando(chatId);
    try {
      const nova = await enviarPergunta(chatId, pergunta);
      setHistoricos(prev => ({ ...prev, [chatId]: [...(prev[chatId] ?? SEM_PERGUNTAS), nova] }));
    } finally {
      setChatEnviando(null);
    }
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col self-stretch bg-neutro-background lg:flex-row lg:gap-4">
      {/* ---------- Coluna de conversas ---------- */}
      <aside id="copiloto-conversas" aria-label="Conversas do Copiloto" className={clsx(
        "min-h-0 w-full flex-1 flex-col gap-3 bg-surface p-4 lg:flex lg:w-70 lg:flex-none lg:p-5",
        listaAberta ? "flex" : "hidden",
      )}>
        <div className="flex w-full shrink-0 items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2">
            <button ref={voltarAoChatRef} type="button" onClick={() => alternarLista(false)} aria-label="Voltar à conversa" className="action-button header-control inline-flex size-11 lg:hidden">
              <ArrowLeft className="size-5" aria-hidden />
            </button>
            <p className="text-subtitulo font-medium text-heading">Conversas</p>
          </div>
          <button
            type="button"
            onClick={handleNovaConversa}
            aria-label="Nova conversa"
            className="action-button header-control inline-flex size-11"
          >
            <PlusCircle className="size-5" />
          </button>
        </div>

        <div className="flex h-11 w-full shrink-0 items-center gap-2 rounded-md border border-neutro-border bg-surface px-3 focus-within:ring-2 focus-within:ring-menta-clara">
          <Search className="size-4 shrink-0 text-sidebar-muted-2" aria-hidden />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar conversas..."
            aria-label="Buscar conversas"
            className="min-w-0 flex-1 text-base text-heading placeholder:text-sidebar-muted-2 focus:outline-none lg:text-corpo"
          />
        </div>

        <div className="flex min-h-0 w-full flex-1 flex-col items-start gap-1 overflow-y-auto overscroll-contain">
          {conversasFiltradas.length === 0 ? (
            <p className="w-full py-6 text-center text-legenda text-neutro-muted">
              Nenhuma conversa encontrada.
            </p>
          ) : (
            conversasFiltradas.map((chat) => (
              <ItemConversa
                key={chat.id}
                chat={chat}
                ativo={chat.id === chatAtivo?.id}
                onClick={() => abrirConversa(chat)}
              />
            ))
          )}
        </div>
      </aside>

      {/* ---------- Conversa ---------- */}
      <section aria-label="Conversa atual" className={clsx(
        "min-h-0 min-w-0 flex-1 flex-col border-neutro-border bg-surface lg:flex lg:border-l",
        listaAberta ? "hidden" : "flex",
      )}>
        <header className="flex w-full shrink-0 items-center gap-3 border-b border-neutro-border px-4 py-2.5 sm:px-6 lg:justify-between lg:py-5">
          <button ref={abrirListaRef} type="button" onClick={() => alternarLista(true)} aria-label="Abrir lista de conversas" aria-controls="copiloto-conversas" className="action-button header-control inline-flex size-11 lg:hidden">
            <MessagesSquare className="size-5" aria-hidden />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-subtitulo font-medium text-heading lg:text-titulo">{chatAtivo?.titulo ?? "Copiloto comercial"}</h1>
            {chatAtivo && <p className="hidden text-legenda text-neutro-muted lg:block">Conversa iniciada em {formatDataConversa(chatAtivo.criacao)}</p>}
          </div>
          {chatAtivo && <button type="button" disabled title="Exportação ainda não disponível — depende do backend" className="hidden h-9 shrink-0 items-center gap-2 rounded-md border border-neutro-border bg-surface px-3 text-legenda font-medium text-heading disabled:opacity-50 lg:flex">
            <Download className="size-4 text-neutro-muted" aria-hidden />
            Exportar Histórico
          </button>}
        </header>
        {chatAtivo ? (
          <>
            <div
              ref={historicoRef}
              role="region"
              aria-label="Histórico de mensagens"
              tabIndex={0}
              onScroll={event => {
                const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
                if (clientHeight) seguirUltimaMensagem.current = scrollHeight - scrollTop - clientHeight <= 40;
              }}
              className="flex min-h-0 w-full flex-1 flex-col items-start gap-6 overflow-y-auto overscroll-contain px-4 py-5 focus-visible:outline-offset-[-3px] sm:px-6 [&>*]:shrink-0"
            >
              {perguntas.length === 0 && !analisando && (
                <p className="w-full py-10 text-center text-corpo text-neutro-muted">
                  Nenhuma pergunta nesta conversa ainda. Comece perguntando algo sobre o cliente ou
                  a reunião.
                </p>
              )}

              {perguntas.map((p) => (
                <div key={p.id} className="flex w-full flex-col items-start gap-4">
                  <BubblePergunta pergunta={p.pergunta} className="self-end" />
                  <BubbleRespostaIa resposta={p.resposta} />
                </div>
              ))}

              {analisando && (
                <div role="status" className="flex w-full items-center gap-2 text-legenda text-neutro-muted">
                  <span className="size-2 animate-pulse rounded-full bg-gerado-ia" />
                  O Copiloto está analisando...
                </div>
              )}
            </div>

            <div className="flex w-full shrink-0 flex-col items-start gap-2 border-t border-neutro-border px-4 pt-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-6 lg:py-4">
              <div className="flex w-full items-center gap-3 rounded-lg border border-neutro-border bg-neutro-background/60 px-3 focus-within:ring-2 focus-within:ring-menta-clara lg:py-2">
                <Paperclip className="size-4 shrink-0 text-neutro-muted" aria-hidden="true" />
                <input
                  type="text"
                  value={texto}
                  onChange={(e) => setTexto(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleEnviar();
                    }
                  }}
                  disabled={enviando}
                  placeholder="Pergunte algo sobre este cliente ou reunião..."
                  aria-label="Pergunta para o Copiloto"
                  className="min-h-11 min-w-0 flex-1 bg-transparent text-base text-heading placeholder:text-neutro-muted focus:outline-none disabled:opacity-60 lg:min-h-8 lg:text-corpo"
                />
                {/* O frame só documenta o envio por Enter; o botão existe pra
                    quem estiver no celular, onde não há tecla Enter à mão. */}
                <button
                  type="button"
                  onClick={handleEnviar}
                  disabled={enviando || !texto.trim()}
                  aria-label="Enviar pergunta"
                  className="action-button inline-flex size-11 shrink-0 items-center justify-center rounded-md text-menta-ink hover:bg-menta-suave disabled:opacity-40 lg:hidden"
                >
                  <Send className="size-4" />
                </button>
              </div>
              <div className="flex w-full flex-col items-start gap-1 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-legenda leading-legenda text-neutro-muted">
                  <span className="hidden lg:inline">Pressione Enter para enviar. </span>MentoAI pode apresentar informações imprecisas.
                </p>
                <div className="hidden shrink-0 items-center gap-1.5 lg:flex">
                  <span className="size-1.5 shrink-0 rounded-full bg-menta-strong" aria-hidden="true" />
                  <p className="text-legenda leading-legenda text-neutro-muted">
                    Histórico salvo automaticamente
                  </p>
                </div>
              </div>
            </div>
          </>
        ) : (
          <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-3 overflow-y-auto px-6 py-8 text-center">
            <p className="text-subtitulo font-medium text-heading">Nenhuma conversa aberta</p>
            <p className="max-w-100 text-corpo text-neutro-muted">
              Crie uma conversa nova para perguntar ao Copiloto sobre um cliente ou uma reunião.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
