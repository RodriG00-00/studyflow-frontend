"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, ChartNoAxesCombined, CircleCheckBig, Clock3, LayoutDashboard, LogOut, NotebookTabs } from "lucide-react";
import { supabase } from "@/lib/supabase";

const links = [
  { href: "/dashboard", label: "Visão geral", icon: LayoutDashboard },
  { href: "/dashboard/materias", label: "Matérias", icon: BookOpen },
  { href: "/dashboard/tarefas", label: "Tarefas", icon: CircleCheckBig },
  { href: "/dashboard/planos", label: "Planos", icon: NotebookTabs },
  { href: "/dashboard/cronograma", label: "Cronograma", icon: CalendarDays },
  { href: "/dashboard/sessoes", label: "Sessões", icon: Clock3 },
  { href: "/dashboard/desempenho", label: "Desempenho", icon: ChartNoAxesCombined },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  return <aside className="flex w-full shrink-0 flex-col border-b border-slate-200 bg-white p-4 lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r lg:p-5">
    <Link href="/dashboard" className="mb-5 flex items-center gap-3 px-2 py-2 font-bold text-slate-900"><span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-lg text-white">S</span> StudyFlow</Link>
    <nav className="flex gap-1 overflow-x-auto lg:flex-1 lg:flex-col">
      {links.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${pathname === href ? "bg-indigo-50 text-indigo-700" : "text-slate-600 hover:bg-slate-50"}`}><Icon size={18} />{label}</Link>)}
    </nav>
    <button onClick={async () => { await supabase?.auth.signOut(); router.replace("/login"); }} className="mt-3 flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-50"><LogOut size={18} /> Sair da conta</button>
  </aside>;
}
