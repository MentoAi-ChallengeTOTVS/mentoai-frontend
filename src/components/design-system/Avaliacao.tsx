"use client";

import { useEffect, useRef, useState } from "react";
import clsx from "clsx";
import { Star, XCircle } from "lucide-react";
import { ButtonPrimary } from "./Button";

export function StarRating({
  value,
  onChange,
  max = 5,
  className,
}: {
  value: number;
  onChange?: (v: number) => void;
  max?: number;
  className?: string;
}) {
  const [hover, setHover] = useState<number | null>(null);
  const somenteLeitura = !onChange;
  const exibido = hover ?? value;

  return (
    <div className={clsx("flex items-center gap-3", className)} data-node-id="132:1477" data-name="Star-Rating">
      {Array.from({ length: max }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          disabled={somenteLeitura}
          onClick={() => onChange?.(n)}
          onMouseEnter={() => !somenteLeitura && setHover(n)}
          onMouseLeave={() => !somenteLeitura && setHover(null)}
          aria-label={`${n} ${n === 1 ? "estrela" : "estrelas"}`}
          className={clsx("flex size-[30px] items-center justify-center", !somenteLeitura && "cursor-pointer")}
        >
          <Star
            className={clsx(
              "size-full",
              n <= exibido ? "fill-menta text-menta-ink" : "fill-transparent text-neutro-border"
            )}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}

// ---------- Modal/Avaliar-Servico ----------

export function ModalAvaliarServico({
  aberto,
  nota,
  onNotaChange,
  comentario,
  onComentarioChange,
  emailCopy,
  onEmailCopyChange,
  onEnviar,
  onDispensar,
  onClose,
  enviando = false,
  erro = null,
  sucesso = false,
  returnFocusTo,
  className,
}: {
  aberto: boolean;
  nota: number;
  onNotaChange: (v: number) => void;
  comentario: string;
  onComentarioChange: (v: string) => void;
  emailCopy?: string;
  onEmailCopyChange?: (v: string) => void;
  onEnviar?: () => void;
  onDispensar?: () => void;
  onClose?: () => void;
  /**
   * Envio em andamento — desabilita o botão e troca o label. Igual ao
   * `loading` do `Card/Login-Form`: o frame do Figma só desenha o estado
   * parado, mas uma tela real precisa do estado de espera.
   */
  enviando?: boolean;
  /** Mensagem de erro do envio, exibida acima das ações. */
  erro?: string | null;
  sucesso?: boolean;
  returnFocusTo?: HTMLElement | null;
  className?: string;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    const previousFocus = returnFocusTo ?? document.activeElement;
    dialogRef.current?.focus();
    return () => {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [aberto, returnFocusTo]);

  if (!aberto) return null;

  return (
    <div
      className={clsx("overlay-backdrop fixed inset-0 z-50 flex items-center justify-center p-4", className)}
      data-node-id="132:1489"
      data-name="Modal/Avaliar-Servico"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        className="overlay-panel panel-surface relative flex max-h-full w-full max-w-[480px] flex-col items-start gap-6 overflow-y-auto overscroll-contain rounded-xl p-5 outline-none sm:p-8 [&>*]:shrink-0"
        role="dialog"
        aria-modal="true"
        aria-label="Avalie sua experiência com o MentoAI"
        onKeyDown={event => {
          if (event.key !== "Tab") return;
          const controls = event.currentTarget.querySelectorAll<HTMLElement>("button:not(:disabled), textarea:not(:disabled), input:not(:disabled)");
          const first = controls[0];
          const last = controls[controls.length - 1];
          const current = document.activeElement;
          const wrap = event.shiftKey ? current === first || current === event.currentTarget : current === last;
          if (!first || wrap) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
      >
        <button
          type="button"
          onClick={onClose}
          disabled={enviando}
          aria-label="Fechar"
          className="action-button header-control absolute right-4 top-4 inline-flex size-11 sm:right-6 sm:top-6"
        >
          <XCircle className="size-4 text-neutro-muted" />
        </button>

        {sucesso ? (
          <div className="flex w-full flex-col items-start gap-6">
            <div className="flex w-full flex-col items-start gap-2">
              <p className="w-full pr-9 text-subtitulo font-medium text-neutro-dark">Obrigado pelo seu feedback!</p>
              <p className="w-full text-corpo text-neutro-muted">
                Sua avaliação foi enviada e nos ajuda a melhorar o MentoAI.
              </p>
            </div>
            <ButtonPrimary className="w-full justify-center py-3.5" onClick={onClose}>
              Fechar
            </ButtonPrimary>
          </div>
        ) : (
          <>
            <div className="flex w-full flex-col items-start gap-2">
              <p className="w-full pr-9 text-subtitulo font-medium text-neutro-dark">
                Avalie sua experiência com o MentoAI
              </p>
              <p className="w-full text-corpo text-neutro-muted">
                Seu feedback ajuda a melhorar o copiloto comercial.
              </p>
            </div>

            <StarRating value={nota} onChange={enviando ? undefined : onNotaChange} className="w-full flex-wrap" />

            <textarea
              value={comentario}
              onChange={(e) => onComentarioChange(e.target.value)}
              maxLength={1000}
              disabled={enviando}
              placeholder="Conte um pouco mais (opcional)"
              className="h-[100px] w-full resize-none rounded-lg border border-neutro-border p-3 text-corpo text-neutro-dark placeholder:text-neutro-muted focus:outline-none focus:ring-2 focus:ring-menta-clara disabled:opacity-50"
            />

            {onEmailCopyChange && (
              <label className="flex w-full flex-col items-start gap-1.5">
                <span className="text-[12px] leading-4 font-medium text-neutro-muted">Seu e-mail (opcional)</span>
                <input
                  type="email"
                  value={emailCopy ?? ""}
                  onChange={(e) => onEmailCopyChange(e.target.value)}
                  disabled={enviando}
                  placeholder="seu@email.com"
                  className="h-11 w-full rounded-lg border border-neutro-border px-3 text-corpo text-neutro-dark placeholder:text-neutro-muted focus:outline-none focus:ring-2 focus:ring-menta-clara disabled:opacity-50"
                />
              </label>
            )}

            <div className="flex w-full flex-col items-center gap-4">
              {erro && (
                <p role="alert" className="w-full text-caption leading-caption text-sinal-risco-churn-ink">{erro}</p>
              )}
          {/* Sem nota escolhida não há o que enviar — o comentário sozinho não
              é uma avaliação. Enquanto isso o botão fica desabilitado. */}
          <ButtonPrimary
            className="w-full justify-center py-3.5"
            onClick={onEnviar}
            disabled={enviando || nota < 1 || !onEnviar}
          >
            {enviando ? "Enviando..." : "Enviar avaliação"}
          </ButtonPrimary>
          <button
            type="button"
            onClick={onDispensar}
            disabled={enviando}
            className="text-corpo text-neutro-muted disabled:opacity-50"
          >
            Agora não
          </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
