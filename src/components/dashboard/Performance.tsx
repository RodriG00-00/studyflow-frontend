"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";

type DataPoint = { date: string; minutes: number };
type SubjectPoint = { subject: string; color: string; minutes: number };
type TaskStats = { pending: number; in_progress: number; completed: number };

export default function Performance() {
  const [hours, setHours] = useState<DataPoint[]>([]);
  const [subjects, setSubjects] = useState<SubjectPoint[]>([]);
  const [tasks, setTasks] = useState<TaskStats>({ pending: 0, in_progress: 0, completed: 0 });
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([
      api<{ data: DataPoint[] }>("/dashboard/study-hours"),
      api<{ data: SubjectPoint[] }>("/dashboard/subject-performance"),
      api<{ data: TaskStats }>("/dashboard/task-statistics"),
    ]).then(([hourResult, subjectResult, taskResult]) => {
      setHours(hourResult.data.slice(-14).map((item) => ({ ...item, date: new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" }).format(new Date(`${item.date}T12:00:00`)) })));
      setSubjects(subjectResult.data);
      setTasks(taskResult.data);
    }).catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Não foi possível carregar os indicadores."));
  }, []);

  return <section className="mx-auto max-w-[1240px]"><header className="mb-6"><p className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#858aa1]">Seus dados, em perspectiva</p><h2 className="mt-2 text-[28px] font-semibold tracking-[-.05em] text-[#20213b]">Desempenho</h2><p className="mt-1.5 text-sm text-[#777d91]">Indicadores calculados a partir das suas sessões e tarefas.</p></header>
    {error && <p role="alert" className="mb-4 rounded-2xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    <div className="grid gap-4 lg:grid-cols-2"><article className="study-panel p-5 sm:p-6"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#858aa1]">Ritmo diário</p><h3 className="mt-1 text-lg font-semibold text-[#20213b]">Minutos estudados</h3>{hours.length ? <div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={hours}><CartesianGrid stroke="#343a56" strokeDasharray="3 5" vertical={false} /><XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: "#aeb6cd", fontSize: 11 }} /><YAxis axisLine={false} tickLine={false} tick={{ fill: "#aeb6cd", fontSize: 10 }} /><Tooltip contentStyle={{ backgroundColor: "#11182a", border: "1px solid rgba(192,201,239,.18)", color: "#f0f2ff", borderRadius: 13, fontSize: 12 }} /><Bar dataKey="minutes" name="Minutos" fill="#9e94ff" radius={[6, 6, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-[#858aa1]">Registre sessões para visualizar sua evolução.</p>}</article>
      <article className="study-panel p-5 sm:p-6"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#819087]">Onde seu tempo floresce</p><h3 className="mt-1 text-lg font-semibold text-[#20372b]">Tempo por matéria</h3>{subjects.length ? <ul className="mt-5 space-y-1">{subjects.toSorted((a, b) => b.minutes - a.minutes).map((item) => <li key={item.subject} className="flex items-center justify-between gap-4 rounded-xl px-2 py-3 text-sm transition-colors hover:bg-[#f7f9f5]"><span className="flex min-w-0 items-center gap-2.5"><span className="size-3 shrink-0 rounded-full ring-4 ring-black/[.025]" style={{ backgroundColor: item.color }} /><span className="truncate text-[#536258]">{item.subject}</span></span><strong className="rounded-full bg-[#f1f5ed] px-2.5 py-1 text-xs font-semibold text-[#55765c]">{(item.minutes / 60).toFixed(1)} h</strong></li>)}</ul> : <p className="py-16 text-center text-sm text-[#89938b]">Ainda não há sessões registradas.</p>}</article>
      <article className="study-panel p-5 sm:p-6 lg:col-span-2"><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#819087]">No seu tempo</p><h3 className="mt-1 text-lg font-semibold text-[#20372b]">Status das tarefas</h3><div className="mt-5 grid gap-3 sm:grid-cols-3">{Object.entries({ "Pendentes": tasks.pending, "Em andamento": tasks.in_progress, "Concluídas": tasks.completed }).map(([label, count], index) => <div key={label} className="rounded-2xl border border-[#edf0ea] bg-[#fafbf8] p-4"><p className="text-xs font-medium text-[#89938b]">{label}</p><p className={`mt-2 text-2xl font-semibold tracking-[-.04em] ${index === 2 ? "text-[#52785d]" : "text-[#34483b]"}`}>{count}</p></div>)}</div></article>
    </div></section>;
}
