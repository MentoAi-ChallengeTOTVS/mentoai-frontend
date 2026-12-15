"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CardLoginForm } from "@/components/design-system/Cards";
import { PanelBoasVindasLogin } from "@/components/design-system/Panels";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/design-system/ThemeToggle";

/**
 * Tela Login (Figma: frame "login-mentoai", 65:501) — feature F01, issue
 * #60. Reaproveita `Card/Login-Form` e `Panel/Boas-Vindas-Login`, já
 * portados no design system, direto — essa página só monta o layout de
 * duas colunas e conecta ao `useAuth()` (ver `src/lib/auth.tsx`).
 *
 * Os dois blobs decorativos do painel navy no Figma (`decor-light-bg`) não
 * foram reproduzidos — são puramente decorativos e os assets exportados
 * não puderam ser baixados neste ambiente (mesma limitação de rede
 * documentada no README pra logo/avatar/ícones).
 */
export default function LoginPage() {
  const { usuario, carregando, login } = useAuth();
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!carregando && usuario) router.replace("/dashboard");
  }, [carregando, usuario, router]);

  async function handleSubmit({ email, senha }: { email: string; senha: string }) {
    setErro(null);
    setEnviando(true);
    const resultado = await login(email, senha);
    setEnviando(false);
    if (resultado.ok) {
      router.replace("/dashboard");
    } else {
      setErro(resultado.erro);
    }
  }

  // Evita mostrar o formulário de login por um instante antes do redirect,
  // tanto na checagem inicial de sessão quanto quando já está autenticado.
  if (carregando || usuario) return null;

  return (
    <div
      className="relative flex min-h-screen w-full flex-col items-stretch lg:flex-row"
      data-node-id="65:501"
      data-name="login-mentoai"
    >
      <ThemeToggle className="absolute right-4 top-4 z-10 sm:right-6 sm:top-6" />
      <div className="auth-decoration flex flex-1 flex-col items-start justify-center gap-6 bg-navy p-6 pt-20 sm:p-10 sm:pt-20 lg:gap-10 lg:p-20">
        <PanelBoasVindasLogin />
      </div>
      <div className="page-enter flex flex-1 flex-col items-center justify-center gap-4 bg-neutro-background p-6 py-10 sm:p-10">
        <CardLoginForm onSubmit={handleSubmit} loading={enviando} className="w-full max-w-[420px]" />
        {erro && <p className="text-caption leading-caption text-sinal-risco-churn-ink">{erro}</p>}
      </div>
    </div>
  );
}
