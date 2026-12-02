"use client";

import { usePathname } from "next/navigation";
import { CalendarDays, Leaf } from "lucide-react";

const titles: Record<string, string> = {
  "/dashboard": "Visão geral",
  "/dashboard/materias": "Matérias",
  "/dashboard/tarefas": "Tarefas",
  "/dashboard/planos": "Planos de estudo",
  "/dashboard/cronograma": "Cronograma",
  "/dashboard/sessoes": "Sessões de foco",
  "/dashboard/desempenho": "Seu desempenho",
};

export default function Header() {
  const pathname = usePathname();
  const date = new Intl.DateTimeFormat("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    timeZone: "America/Fortaleza",
  }).format(new Date());

  return (
    <header className="mb-7 flex min-h-12 flex-wrap items-center justify-between gap-3 border-b border-[#e4e9e2]/80 pb-4 sm:mb-9 sm:pb-5">
      <div>
        <p className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[.19em] text-[#89938b]">
          <Leaf size={12} className="text-[#62856a]" /> Meu espaço de estudos
        </p>
        <h1 className="mt-1 text-[18px] font-semibold tracking-[-.035em] text-[#20372b]">{titles[pathname] ?? "StudyFlow"}</h1>
      </div>
      <div className="flex items-center gap-2 rounded-full border border-[#e4e9e2] bg-white/70 px-3 py-2 text-xs font-medium text-[#68766d] shadow-[0_2px_8px_rgba(27,52,36,.03)]">
        <CalendarDays size={14} className="text-[#62856a]" />
        <span>{date}</span>
      </div>
    </header>
  );
}
