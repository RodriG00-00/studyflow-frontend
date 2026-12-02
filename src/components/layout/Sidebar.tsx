"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  ChartNoAxesCombined,
  CircleCheckBig,
  Clock3,
  LayoutDashboard,
  LogOut,
  NotebookTabs,
  Sparkles,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";

const links = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/dashboard/materias", label: "Matérias", icon: BookOpen },
  { href: "/dashboard/tarefas", label: "Tarefas", icon: CircleCheckBig },
  { href: "/dashboard/planos", label: "Planos de estudo", icon: NotebookTabs },
  { href: "/dashboard/cronograma", label: "Cronograma", icon: CalendarDays },
  { href: "/dashboard/sessoes", label: "Sessões de foco", icon: Clock3 },
  { href: "/dashboard/desempenho", label: "Desempenho", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function signOut() {
    const { error } = await supabase!.auth.signOut();
    if (error) { toast.error(error.message); return; }
    router.replace("/login");
  }

  return (
    <aside className="study-sidebar z-20 flex w-full shrink-0 flex-col px-4 pb-3 pt-4 shadow-[0_8px_24px_rgba(20,40,29,.08)] lg:sticky lg:top-0 lg:h-screen lg:w-[264px] lg:px-5 lg:pb-5 lg:pt-7 lg:shadow-[8px_0_30px_rgba(20,40,29,.04)]">
      <Link href="/dashboard" className="mb-3 flex items-center gap-3 px-2 py-2 lg:mb-10">
        <span className="grid size-10 place-items-center rounded-[14px] bg-[#d7ed9b] text-[#1b4033] shadow-[0_5px_18px_rgba(215,237,155,.16)]">
          <BookOpen size={20} strokeWidth={2.2} />
        </span>
        <span>
          <span className="block text-[17px] font-bold tracking-[-.04em] text-white">studyflow<span className="text-[#d7ed9b]">.</span></span>
          <span className="block text-[10px] font-semibold uppercase tracking-[.19em] text-white/45">seu espaço de foco</span>
        </span>
      </Link>

      <p className="mb-2 hidden px-3 text-[10px] font-semibold uppercase tracking-[.18em] text-white/35 lg:block">Seu ambiente</p>
      <nav aria-label="Navegação principal" className="flex gap-1 overflow-x-auto pb-1 lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
        {links.map(({ href, label, icon: Icon }) => {
          const current = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={current ? "page" : undefined}
              className={`study-nav-link flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium ${
                current ? "text-[#e0f0b2]" : "text-white/65 hover:bg-white/[.07] hover:text-white"
              }`}
            >
              <Icon size={17} strokeWidth={1.8} />
              {label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/dashboard/sessoes"
        className="group mt-5 hidden overflow-hidden rounded-2xl border border-white/10 bg-white/[.055] p-4 transition-colors hover:bg-white/[.09] lg:block"
      >
        <span className="mb-3 flex items-center justify-between">
          <span className="grid size-8 place-items-center rounded-xl bg-[#d7ed9b]/15 text-[#d7ed9b]"><Sparkles size={16} /></span>
          <ArrowUpRight size={15} className="text-white/35 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#d7ed9b]" />
        </span>
        <span className="block text-sm font-semibold text-white">Hora de focar?</span>
        <span className="mt-1 block text-xs leading-5 text-white/50">Comece uma sessão e cuide do seu ritmo.</span>
      </Link>

      <button
        onClick={() => void signOut()}
        className="mt-2 flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium text-white/55 transition-colors hover:bg-white/[.07] hover:text-white lg:mt-4"
      >
        <LogOut size={17} strokeWidth={1.8} />
        Sair da conta
      </button>
    </aside>
  );
}
