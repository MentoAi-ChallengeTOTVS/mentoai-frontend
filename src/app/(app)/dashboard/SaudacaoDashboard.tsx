"use client";

import { useSyncExternalStore } from "react";
import { useAuth } from "@/lib/auth";

/**
 * Saudação do Dashboard com o primeiro nome e o mês corrente.
 *
 * É o único pedaço da tela que não é render puro de dado do serviço — depende
 * da sessão (`useAuth`, que só existe no client) e do relógio do usuário. Por
 * isso fica isolado num Client Component pequeno em vez de transformar a
 * página inteira em client, mesmo padrão de `SugestoesEstrategicas` no Perfil
 * do Cliente.
 *
 * O relógio só é lido depois da hidratação: o horário de quem renderiza no
 * servidor (ou, como esta rota é estática, o horário do build) e o de quem
 * abre a página podem cair em faixas diferentes, e renderizar isso direto
 * daria erro de hidratação. `useSyncExternalStore` é a forma de saber "já
 * montei no cliente?" sem `setState` dentro de `useEffect` (que o lint do
 * projeto barra, com razão — causa render em cascata).
 */
const assinarNada = () => () => {};
const montadoNoCliente = () => true;
const aindaNoServidor = () => false;

function saudacaoPara(hora: number) {
  if (hora < 12) return "Bom dia";
  if (hora < 18) return "Boa tarde";
  return "Boa noite";
}

export function SaudacaoDashboard() {
  const { usuario } = useAuth();
  const montado = useSyncExternalStore(assinarNada, montadoNoCliente, aindaNoServidor);

  const primeiroNome = usuario?.nome.split(" ")[0] ?? "";
  const agora = montado ? new Date() : null;

  return (
    <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
      <p className="min-w-0 text-corpo font-medium text-white/90">
        {agora ? `${saudacaoPara(agora.getHours())}, ${primeiroNome}` : `Olá, ${primeiroNome}`}
      </p>
      {/* `first-letter:uppercase` porque o pt-BR devolve o mês em minúscula ("agosto 2026"). */}
      <p className="text-legenda font-medium text-[#b9d4d9] first-letter:uppercase">
        {agora
          ? agora.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }).replace(" de ", " ")
          : ""}
      </p>
    </div>
  );
}
