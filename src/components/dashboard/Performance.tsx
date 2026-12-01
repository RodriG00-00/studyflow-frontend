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

  return <section className="mx-auto max-w-6xl"><header className="mb-6"><p className="text-sm font-medium text-indigo-600">Sua evolução</p><h1 className="mt-1 text-3xl font-bold">Desempenho</h1><p className="mt-2 text-slate-500">Indicadores calculados a partir das suas sessões e tarefas.</p></header>
    {error && <p role="alert" className="mb-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
    <div className="grid gap-5 lg:grid-cols-2"><article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Minutos estudados por dia</h2>{hours.length ? <div className="mt-5 h-72"><ResponsiveContainer width="100%" height="100%"><BarChart data={hours}><CartesianGrid strokeDasharray="3 3" vertical={false} /><XAxis dataKey="date" /><YAxis /><Tooltip /><Bar dataKey="minutes" fill="#4f46e5" radius={[5, 5, 0, 0]} /></BarChart></ResponsiveContainer></div> : <p className="py-16 text-center text-sm text-slate-500">Registre sessões para visualizar sua evolução.</p>}</article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="font-bold">Tempo por matéria</h2>{subjects.length ? <ul className="mt-5 space-y-4">{subjects.sort((a, b) => b.minutes - a.minutes).map((item) => <li key={item.subject} className="flex items-center justify-between gap-4 text-sm"><span className="flex min-w-0 items-center gap-2"><span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: item.color }} /><span className="truncate">{item.subject}</span></span><strong>{(item.minutes / 60).toFixed(1)} h</strong></li>)}</ul> : <p className="py-16 text-center text-sm text-slate-500">Ainda não há sessões registradas.</p>}</article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2"><h2 className="font-bold">Status das tarefas</h2><div className="mt-5 grid gap-3 sm:grid-cols-3">{Object.entries({ "Pendentes": tasks.pending, "Em andamento": tasks.in_progress, "Concluídas": tasks.completed }).map(([label, count]) => <div key={label} className="rounded-xl bg-slate-50 p-4"><p className="text-sm text-slate-500">{label}</p><p className="mt-1 text-2xl font-bold">{count}</p></div>)}</div></article>
    </div></section>;
}
