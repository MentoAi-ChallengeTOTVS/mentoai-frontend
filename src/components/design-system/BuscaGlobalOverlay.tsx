"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { PanelBuscaGlobal } from "./Panels";
import { listarClientes } from "@/services/clientes.service";
import { listarReunioesComStatus } from "@/services/reunioes.service";
import type { Cliente, Reuniao } from "@/types/domain";

const MAX_RESULTADOS = 4;

export function BuscaGlobalOverlay({ onClose, returnFocusTo }: { onClose: () => void; returnFocusTo?: HTMLElement | null }) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [reunioes, setReunioes] = useState<Reuniao[]>([]);

  useEffect(() => {
    let ativo = true;
    listarClientes().then((lista) => ativo && setClientes(lista));
    listarReunioesComStatus().then(
      (itens) => ativo && setReunioes(itens.map((i) => i.reuniao))
    );
    return () => {
      ativo = false;
    };
  }, []);

  // Foco no campo assim que abre — é um painel de busca, digitar é a primeira
  // coisa que se quer fazer.
  useEffect(() => {
    const previousFocus = returnFocusTo ?? document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [returnFocusTo]);

  // Esc fecha, como qualquer overlay.
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const { clientesFiltrados, reunioesFiltradas } = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      // Sem busca digitada, o painel mostra os itens mais recentes — evita
      // abrir num estado vazio sem nada pra ver.
      return {
        clientesFiltrados: [...clientes].sort(
          (a, b) => new Date(b.criacao).getTime() - new Date(a.criacao).getTime()
        ),
        reunioesFiltradas: [...reunioes].sort(
          (a, b) => new Date(b.dataReuniao).getTime() - new Date(a.dataReuniao).getTime()
        ),
      };
    }
    return {
      clientesFiltrados: clientes.filter(
        (c) =>
          c.nome.toLowerCase().includes(q) ||
          c.segmento.toLowerCase().includes(q)
      ),
      reunioesFiltradas: reunioes.filter((r) => r.cliente.nome.toLowerCase().includes(q)),
    };
  }, [clientes, reunioes, query]);

  function irPara(href: string) {
    onClose();
    router.push(href);
  }

  return (
    // O painel fica centrado na viewport e perto do topo, como no frame — não
    // centrado no conteúdo à direita da Sidebar.
    <div
      className="overlay-backdrop fixed inset-0 z-[60] flex items-start justify-center px-4 pb-6 pt-16 sm:pt-24"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="overlay-panel flex max-h-full w-full max-w-[480px] flex-col"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Busca global"
        onKeyDown={event => {
          if (event.key !== "Tab") return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), input");
          const first = controls[0];
          const last = controls[controls.length - 1];
          if (document.activeElement === (event.shiftKey ? first : last)) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
      >
        <PanelBuscaGlobal
          className="min-h-0"
          query={query}
          onQueryChange={setQuery}
          onClose={onClose}
          onClear={() => {
            setQuery("");
            inputRef.current?.focus();
          }}
          inputRef={inputRef}
          clientes={clientesFiltrados.slice(0, MAX_RESULTADOS)}
          reunioes={reunioesFiltradas.slice(0, MAX_RESULTADOS)}
          totalClientes={clientesFiltrados.length}
          totalReunioes={reunioesFiltradas.length}
          onSelecionarCliente={(cliente) => irPara(`/clientes/${cliente.id}`)}
          onSelecionarReuniao={(reuniao) => irPara(`/reunioes/${reuniao.id}`)}
          onVerTodosClientes={() => irPara("/clientes")}
          onVerTodasReunioes={() => irPara("/reunioes")}
        />
      </div>
    </div>
  );
}
