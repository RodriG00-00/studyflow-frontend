"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, BookOpen, CircleCheckBig, Clock3, Target } from "lucide-react";
import { api } from "@/lib/api";
import { supabase } from "@/lib/supabase";

type Summary = {
  subject_count: number;
  pending_tasks: number;
  completed_tasks: number;
  weekly_minutes: number;
  weekly_goal_minutes: number;
  latest_sessions: { title: string; duration_minutes: number; studied_at: string }[];
};

const cards = [
  { key: "weekly_minutes", label: "Estudado nesta semana", icon: Clock3, format: (value: number) => `${(value / 60).toFixed(1)} h` },
  { key: "subject_count", label: "Matérias", icon: BookOpen, format: (value: number) => String(value) },
  { key: "pending_tasks", label: "Tarefas pendentes", icon: CircleCheckBig, format: (value: number) => String(value) },
  { key: "completed_tasks", label: "Tarefas concluídas", icon: Target, format: (value: number) => String(value) },
] as const;

export default function DashboardHome() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [name, setName] = useState("estudante");
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [result, profile] = await Promise.all([
          api<{ data: Summary }>("/dashboard/summary"),
          supabase?.auth.getUser(),
        ]);
        if (active) { setSummary(result.data); setName(profile?.data.user?.user_metadata.full_name ?? "estudante"); }
      } catch (reason) { if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar os dados."); }
    }
    void load();
    return () => { active = false; };
  }, []);

  const today = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeZone: "America/Fortaleza" }).format(new Date());
  return <div className="mx-auto max-w-6xl">
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-indigo-600">{today}</p><h1 className="mt-2 text-3xl font-bold tracking-tight">Olá, {name.split(" ")[0]} 👋</h1><p className="mt-2 text-slate-500">Um passo de cada vez. Vamos organizar seus estudos?</p></div><Link href="/dashboard/sessoes" className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">Registrar sessão</Link></header>
    {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}
    {summary && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{cards.map(({ key, label, icon: Icon, format }) => <article key={key} className="rounded-2xl border border-slate-200 bg-white p-5"><div className="flex items-center justify-between"><p className="text-sm text-slate-500">{label}</p><span className="grid size-9 place-items-center rounded-xl bg-indigo-50 text-indigo-600"><Icon size={18} /></span></div><p className="mt-5 text-3xl font-bold">{format(summary[key])}</p></article>)}</div>}
    {summary && summary.weekly_goal_minutes > 0 && <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-5"><div className="flex justify-between text-sm"><span className="font-semibold">Meta semanal</span><span className="text-slate-500">{Math.round(summary.weekly_minutes / summary.weekly_goal_minutes * 100)}%</span></div><div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.min(100, summary.weekly_minutes / summary.weekly_goal_minutes * 100)}%` }} /></div><p className="mt-2 text-xs text-slate-500">{summary.weekly_minutes} de {summary.weekly_goal_minutes} minutos</p></section>}
    {summary && summary.subject_count === 0 && summary.pending_tasks === 0 && <section className="mt-6 rounded-2xl border border-dashed border-indigo-200 bg-indigo-50/60 p-8 text-center"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-white text-indigo-600"><BookOpen /></div><h2 className="mt-4 text-xl font-bold">Seu espaço começa aqui</h2><p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">Cadastre uma matéria e defina uma meta semanal. Depois, organize tarefas e registre suas sessões para acompanhar sua evolução.</p><Link href="/dashboard/materias" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white">Adicionar matéria <ArrowRight size={16} /></Link></section>}
    {summary && summary.latest_sessions.length > 0 && <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5"><div className="mb-4 flex items-center justify-between"><h2 className="font-bold">Sessões recentes</h2><Link href="/dashboard/sessoes" className="text-sm font-medium text-indigo-600">Ver histórico</Link></div><ul className="divide-y divide-slate-100">{summary.latest_sessions.map((session, index) => <li key={`${session.studied_at}-${index}`} className="flex justify-between py-3 text-sm"><span className="font-medium">{session.title}</span><span className="text-slate-500">{session.duration_minutes} min</span></li>)}</ul></section>}
  </div>;
}
