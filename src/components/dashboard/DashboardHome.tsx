"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  BrainCircuit,
  CalendarDays,
  CheckCheck,
  CircleCheck,
  Clock3,
  Flame,
  NotebookPen,
  Plus,
  Sparkles,
  Target,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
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
type StudyDay = { date: string; minutes: number; label: string };

function useGreeting() {
  return useMemo(() => {
    const hour = Number(new Intl.DateTimeFormat("pt-BR", {
      hour: "2-digit",
      hourCycle: "h23",
      timeZone: "America/Fortaleza",
    }).format(new Date()));
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  }, []);
}

export default function DashboardHome() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [studyDays, setStudyDays] = useState<StudyDay[]>([]);
  const [name, setName] = useState("estudante");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const greeting = useGreeting();

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [result, hours, profile] = await Promise.all([
          api<{ data: Summary }>("/dashboard/summary"),
          api<{ data: { date: string; minutes: number }[] }>("/dashboard/study-hours"),
          supabase?.auth.getUser(),
        ]);
        if (!active) return;
        setSummary(result.data);
        setName(profile?.data.user?.user_metadata.full_name ?? "estudante");
        setStudyDays(hours.data.slice(-7).map((day) => ({
          ...day,
          label: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short", timeZone: "UTC" })
            .format(new Date(`${day.date}T12:00:00Z`)).replace(".", ""),
        })));
      } catch (reason) {
        if (active) setError(reason instanceof Error ? reason.message : "Não foi possível carregar os dados.");
      } finally {
        if (active) setLoading(false);
      }
    }
    void load();
    return () => { active = false; };
  }, []);

  const weeklyProgress = summary && summary.weekly_goal_minutes > 0
    ? Math.min(100, Math.round(summary.weekly_minutes / summary.weekly_goal_minutes * 100))
    : 0;
  const stats = summary ? [
    { label: "Tempo de foco", value: `${(summary.weekly_minutes / 60).toFixed(1)}h`, detail: "estudadas nesta semana", icon: Clock3, tone: "cyan" },
    { label: "Matérias", value: String(summary.subject_count), detail: "no seu espaço", icon: BookOpen, tone: "violet" },
    { label: "Em aberto", value: String(summary.pending_tasks), detail: "tarefas para avançar", icon: NotebookPen, tone: "blue" },
    { label: "Concluídas", value: String(summary.completed_tasks), detail: "tarefas realizadas", icon: CheckCheck, tone: "amber" },
  ] as const : [];

  return (
    <div className="mx-auto max-w-[1240px]">
      <section className="study-tech-grid relative mb-6 overflow-hidden rounded-[26px] bg-[linear-gradient(112deg,#111426_0%,#28234f_58%,#172c47_100%)] px-5 py-7 text-white shadow-[0_22px_60px_rgba(45,40,115,.2)] sm:px-8 sm:py-9 lg:px-10">
        <div className="pointer-events-none absolute -right-10 -top-20 size-64 rounded-full border border-[#8b81ff]/20 sm:right-12 sm:top-[-105px] sm:size-[370px]">
          <span className="absolute inset-7 rounded-full border border-[#60dff2]/15" />
          <span className="study-glow absolute bottom-[18%] left-[12%] size-3 rounded-full bg-[#63e3f5]" />
        </div>
        <div className="pointer-events-none absolute bottom-[-80px] right-[21%] size-48 rounded-full bg-[#6f64ef]/[.2] blur-3xl" />
        <div className="study-tech-orbit pointer-events-none absolute right-[10%] top-[-33%] hidden size-[410px] rounded-full border border-dashed border-white/[.08] lg:block"><span className="absolute left-[13%] top-[25%] size-2 rounded-full bg-[#63e3f5] shadow-[0_0_16px_4px_rgba(99,227,245,.4)]" /></div>
        <div className="relative z-10 max-w-2xl">
          <span className="study-glass-pill inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.17em] text-[#8deeff]">
            <Sparkles size={13} /> Seu espaço inteligente de estudos
          </span>
          <h2 className="mt-4 text-[26px] font-semibold leading-tight tracking-[-.05em] sm:text-[34px]">
            {greeting}, {name.split(" ")[0]}.<br className="hidden sm:block" /> Transforme foco em progresso.
          </h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-white/65">Seu ambiente está pronto. Organize a próxima etapa e acompanhe sua evolução, sessão após sessão.</p>
          <div className="mt-6 flex flex-wrap gap-2.5">
            <Link href="/dashboard/sessoes" className="study-action inline-flex items-center gap-2 rounded-xl bg-[#63e3f5] px-4 py-2.5 text-sm font-semibold text-[#151a34] shadow-[0_6px_25px_rgba(99,227,245,.2)]">
              <Flame size={16} /> Iniciar sessão
            </Link>
            <Link href="/dashboard/tarefas" className="study-glass-pill inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-white/90 transition-colors hover:bg-white/[.13]">
              Ver minhas tarefas <ArrowRight size={15} />
            </Link>
          </div>
        </div>
        <div className="study-orbit pointer-events-none absolute bottom-7 right-[17%] hidden size-24 items-center justify-center rounded-[28px] border border-[#a9a0ff]/25 bg-[#8d81ff]/10 text-[#92edfb] shadow-[0_20px_45px_rgba(0,0,0,.2)] backdrop-blur-md lg:flex">
          <BrainCircuit size={34} strokeWidth={1.35} />
        </div>
      </section>

      {error && <div role="alert" className="mb-5 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>}

      <section aria-label="Resumo dos estudos" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {loading ? Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="study-panel h-[138px] animate-pulse bg-white/70 p-5"><div className="h-3 w-24 rounded bg-[#edf0e9]" /><div className="mt-5 h-8 w-16 rounded-lg bg-[#edf0e9]" /><div className="mt-3 h-3 w-32 rounded bg-[#f1f3ee]" /></div>
        )) : stats.map(({ label, value, detail, icon: Icon, tone }, index) => (
          <article key={label} className="study-panel group p-5" style={{ animationDelay: `${index * 65}ms` }}>
            <div className="flex items-start justify-between gap-3">
              <div><p className="text-[11px] font-semibold uppercase tracking-[.12em] text-[#89938b]">{label}</p><p className="mt-3 text-[30px] font-semibold leading-none tracking-[-.055em] text-[#20372b]">{value}</p></div>
              <span className={`grid size-10 place-items-center rounded-[14px] transition-transform group-hover:rotate-[-5deg] group-hover:scale-105 ${tone === "cyan" ? "bg-[#e6f9fc] text-[#279bb2]" : tone === "violet" ? "bg-[#efedff] text-[#7065ed]" : tone === "blue" ? "bg-[#eaf0ff] text-[#5b73d4]" : "bg-[#fff2e4] text-[#c18a48]"}`}><Icon size={18} strokeWidth={1.8} /></span>
            </div>
            <p className="mt-2 text-xs text-[#8a948c]">{detail}</p>
          </article>
        ))}
      </section>

      <section className="mt-4 grid gap-4 xl:grid-cols-[1.42fr_.8fr]">
        <article className="study-panel min-h-[310px] p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#819087]">Seu ritmo</p><h3 className="mt-1 text-lg font-semibold tracking-[-.035em] text-[#20372b]">Tempo de estudo</h3><p className="mt-1 text-xs text-[#89938b]">Minutos registrados por dia</p></div>
            <span className="rounded-full border border-[#e7e5f7] bg-[#f7f6ff] px-3 py-1.5 text-[10px] font-semibold text-[#7167c5]">Últimos dias com registro</span>
          </div>
          {loading ? <div className="mt-7 h-[205px] animate-pulse rounded-2xl bg-[#f4f6f1]" /> : studyDays.length ? (
            <div className="mt-5 h-[205px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={studyDays} margin={{ top: 8, right: 4, left: -20, bottom: 0 }}>
                  <defs><linearGradient id="studyFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7b70ef" stopOpacity={0.25} /><stop offset="95%" stopColor="#7b70ef" stopOpacity={0.015} /></linearGradient></defs>
                  <CartesianGrid stroke="#343a56" strokeDasharray="3 5" vertical={false} />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fill: "#89938b", fontSize: 11 }} dy={9} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: "#89938b", fontSize: 10 }} />
                  <Tooltip cursor={{ stroke: "#a39bf2", strokeDasharray: "4 4" }} contentStyle={{ backgroundColor: "#11182a", border: "1px solid rgba(192,201,239,.18)", color: "#f0f2ff", borderRadius: 13, boxShadow: "0 8px 24px rgba(0,0,0,.28)", fontSize: 12 }} formatter={(value) => [`${value} min`, "Estudo"]} />
                  <Area type="monotone" dataKey="minutes" stroke="#9e94ff" strokeWidth={2.5} fill="url(#studyFill)" activeDot={{ r: 5, fill: "#61dced", stroke: "#11182a", strokeWidth: 3 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : <div className="mt-5 grid h-[205px] place-items-center rounded-2xl bg-[#f7f8f4] px-5 text-center"><div><span className="mx-auto grid size-11 place-items-center rounded-2xl bg-white text-[#739178] shadow-sm"><Clock3 size={20} /></span><p className="mt-3 text-sm font-medium text-[#526258]">Seu primeiro registro começa uma história.</p><p className="mt-1 text-xs text-[#8a948c]">Inicie uma sessão para acompanhar sua evolução aqui.</p></div></div>}
        </article>

        <article className="study-panel relative overflow-hidden p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#819087]">Consistência</p><h3 className="mt-1 text-lg font-semibold tracking-[-.035em] text-[#20372b]">Meta da semana</h3></div>
            <span className="grid size-9 place-items-center rounded-xl bg-[#efedff] text-[#7065ed]"><Target size={17} /></span>
          </div>
          {summary && summary.weekly_goal_minutes > 0 ? (
            <>
              <div className="mt-7 flex items-end gap-2"><span className="text-[42px] font-semibold leading-none tracking-[-.06em] text-[#20372b]">{weeklyProgress}%</span><span className="pb-1 text-xs text-[#89938b]">da sua meta</span></div>
              <div className="mt-5 h-2.5 overflow-hidden rounded-full bg-[#efedf8]"><div className="h-full rounded-full bg-[linear-gradient(90deg,#7669e8,#59d8ed)] transition-[width] duration-700 ease-out" style={{ width: `${weeklyProgress}%` }} /></div>
              <p className="mt-3 text-xs leading-5 text-[#78827b]"><strong className="font-semibold text-[#3d5945]">{summary.weekly_minutes} min</strong> estudados de {summary.weekly_goal_minutes} min planejados.</p>
            </>
          ) : (
            <div className="mt-6 rounded-2xl bg-[#f7f8f4] p-4">
              <p className="text-sm font-medium text-[#526258]">Toda jornada precisa de um primeiro passo.</p>
              <p className="mt-1.5 text-xs leading-5 text-[#89938b]">Defina metas nas suas matérias ou crie um plano de estudos para acompanhar seu progresso.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Link href="/dashboard/planos" className="inline-flex items-center gap-1.5 rounded-lg bg-[#2e6c55] px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#245943]"><Plus size={13} /> Criar plano</Link>
                <Link href="/dashboard/materias" className="inline-flex items-center gap-1.5 rounded-lg border border-[#dfe6dc] bg-white px-3 py-2 text-xs font-semibold text-[#526258] transition-colors hover:bg-[#f5f7f2]"><BookOpen size={13} /> Matérias</Link>
              </div>
            </div>
          )}
          <div className="mt-5 flex items-center gap-2 border-t border-[#edf0ea] pt-4 text-[11px] text-[#89938b]"><CircleCheck size={14} className="text-[#749378]" /> Pequenos avanços também contam.</div>
        </article>
      </section>

      <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <article className="study-panel p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#819087]">Seu histórico</p><h3 className="mt-1 text-lg font-semibold tracking-[-.035em] text-[#20372b]">Sessões recentes</h3></div><Link href="/dashboard/sessoes" className="inline-flex items-center gap-1 text-xs font-semibold text-[#52785d] hover:text-[#2e6c55]">Ver todas <ArrowRight size={13} /></Link></div>
          {loading ? <div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-12 animate-pulse rounded-xl bg-[#f4f6f1]" />)}</div> : summary?.latest_sessions.length ? (
            <ul className="divide-y divide-[#edf0ea]">{summary.latest_sessions.map((session, index) => <li key={`${session.studied_at}-${index}`} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-0"><span className="flex min-w-0 items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#edf3e9] text-[#648269]"><Clock3 size={16} /></span><span className="min-w-0"><span className="block truncate text-sm font-medium text-[#34483b]">{session.title}</span><span className="mt-0.5 block text-[10px] text-[#929b94]">{new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "America/Fortaleza" }).format(new Date(session.studied_at))}</span></span></span><span className="shrink-0 rounded-full bg-[#f3f5ef] px-2.5 py-1 text-[11px] font-semibold text-[#687c6d]">{session.duration_minutes} min</span></li>)}</ul>
          ) : <div className="rounded-2xl bg-[#f7f8f4] px-4 py-5 text-center"><p className="text-sm font-medium text-[#526258]">Nenhuma sessão por enquanto</p><p className="mt-1 text-xs text-[#89938b]">Seu histórico vai aparecer aqui depois de estudar.</p></div>}
        </article>

        <article className="study-panel p-5 sm:p-6">
          <div className="mb-4"><p className="text-[10px] font-semibold uppercase tracking-[.17em] text-[#819087]">Um espaço organizado</p><h3 className="mt-1 text-lg font-semibold tracking-[-.035em] text-[#20372b]">Continue de onde quiser</h3></div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              { href: "/dashboard/materias", label: "Organizar matérias", detail: "Monte sua base de estudos", icon: BookOpen, tone: "bg-[#e7f0df] text-[#477657]" },
              { href: "/dashboard/tarefas", label: "Ver tarefas", detail: "Escolha seu próximo passo", icon: NotebookPen, tone: "bg-[#fbede2] text-[#b8794e]" },
              { href: "/dashboard/cronograma", label: "Planejar a semana", detail: "Reserve tempo para você", icon: CalendarDays, tone: "bg-[#ecebf5] text-[#77739d]" },
              { href: "/dashboard/desempenho", label: "Ver meu progresso", detail: "Perceba sua evolução", icon: Target, tone: "bg-[#f5f0d9] text-[#978343]" },
            ].map(({ href, label, detail, icon: Icon, tone }) => <Link key={href} href={href} className="group flex items-center gap-3 rounded-2xl border border-[#edf0ea] p-3 transition-all hover:-translate-y-0.5 hover:border-[#d7e2d3] hover:bg-[#fbfcf9]"><span className={`grid size-10 shrink-0 place-items-center rounded-[14px] transition-transform group-hover:rotate-[-5deg] ${tone}`}><Icon size={18} /></span><span className="min-w-0"><span className="block text-xs font-semibold text-[#405447]">{label}</span><span className="mt-1 block truncate text-[10px] text-[#909a92]">{detail}</span></span><ArrowRight size={14} className="ml-auto shrink-0 text-[#9aa49c] transition-transform group-hover:translate-x-1 group-hover:text-[#52785d]" /></Link>)}
          </div>
        </article>
      </section>
    </div>
  );
}
