"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Save } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

type Subject = { id: string; name: string };
type TimerState = "idle" | "running" | "paused";

export default function StudyTimer() {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectId, setSubjectId] = useState("");
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [sessionStartedAt, setSessionStartedAt] = useState<number | null>(null);
  const [elapsedBeforeStart, setElapsedBeforeStart] = useState(0);
  const [now, setNow] = useState(0);
  const elapsed = useMemo(() => elapsedBeforeStart + (timerState === "running" && startedAt ? now - startedAt : 0), [elapsedBeforeStart, now, startedAt, timerState]);

  useEffect(() => {
    let active = true;
    api<{ data: Subject[] }>("/subjects?limit=100").then((result) => { if (active) setSubjects(result.data); }).catch((error: unknown) => {
      if (active) toast.error(error instanceof Error ? error.message : "Não foi possível carregar matérias.");
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (timerState !== "running") return;
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [timerState]);

  const seconds = Math.floor(elapsed / 1000);
  const time = `${String(Math.floor(seconds / 3600)).padStart(2, "0")}:${String(Math.floor((seconds % 3600) / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  function start() {
    if (!subjectId) { toast.error("Selecione uma matéria antes de iniciar."); return; }
    const timestamp = Date.now();
    if (timerState === "idle") setSessionStartedAt(timestamp);
    setNow(timestamp);
    setStartedAt(timestamp);
    setTimerState("running");
  }
  function pause() {
    if (startedAt) setElapsedBeforeStart((elapsedBeforeStart) => elapsedBeforeStart + Date.now() - startedAt);
    setStartedAt(null);
    setTimerState("paused");
  }
  function reset() { setElapsedBeforeStart(0); setStartedAt(null); setSessionStartedAt(null); setTimerState("idle"); setNow(0); }
  async function save() {
    const duration = Math.floor(elapsed / 60000);
    if (!subjectId) { toast.error("Selecione uma matéria para salvar a sessão."); return; }
    if (!duration) { toast.error("A sessão precisa ter ao menos um minuto."); return; }
    const subject = subjects.find((item) => item.id === subjectId);
    try {
      await api("/study-sessions", { method: "POST", body: JSON.stringify({
        subject_id: subjectId, title: subject ? `Estudo de ${subject.name}` : "Sessão de estudo",
        duration_minutes: duration, studied_at: new Date(sessionStartedAt ?? Date.now()).toISOString(),
      }) });
      toast.success("Sessão registrada com sucesso.");
      reset();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível registrar a sessão."); }
  }

  return <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
    <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-medium text-indigo-600">Foco</p><h1 className="mt-1 text-2xl font-bold">Cronômetro de estudos</h1><p className="mt-1 text-sm text-slate-500">O tempo é calculado com base em timestamps, mesmo ao trocar de aba.</p></div><div className="font-mono text-4xl font-semibold tabular-nums text-slate-900">{time}</div></div>
    <div className="mt-5 flex flex-wrap items-center gap-3"><select aria-label="Matéria da sessão" value={subjectId} onChange={(event) => setSubjectId(event.target.value)} disabled={timerState !== "idle"} className="min-w-52 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm"><option value="">Selecione uma matéria</option>{subjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.name}</option>)}</select>{timerState !== "running" ? <button onClick={start} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"><Play size={16} />{timerState === "paused" ? "Continuar" : "Iniciar"}</button> : <button onClick={pause} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold"><Pause size={16} />Pausar</button>}{timerState !== "idle" && <><button onClick={() => void save()} className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-semibold text-white"><Save size={16} />Finalizar e salvar</button><button onClick={reset} className="rounded-xl p-2.5 text-slate-500 hover:bg-slate-50" aria-label="Zerar cronômetro"><RotateCcw size={17} /></button></>}</div>
  </section>;
}
