"use client";

import { useEffect, useMemo, useState } from "react";
import { Pause, Play, RotateCcw, Save, Sparkles } from "lucide-react";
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

  return (
    <section className="study-panel relative mb-7 overflow-hidden bg-[linear-gradient(125deg,#fff_15%,#f5f3ff_100%)] p-5 sm:p-7">
      <div className="pointer-events-none absolute -right-12 -top-20 size-56 rounded-full border border-[#dedaf7] sm:right-6 sm:top-[-130px] sm:size-[330px]"><span className="absolute inset-5 rounded-full border border-[#e7e4f8]" /></div>
      <div className="relative z-10 flex flex-wrap items-start justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e1def9] bg-[#f2f0ff] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[.14em] text-[#6a5fd8]"><Sparkles size={12} /> Seu momento</span>
          <h2 className="mt-3 text-2xl font-semibold tracking-[-.045em] text-[#20213b]">Cronômetro de estudos</h2>
          <p className="mt-1.5 max-w-lg text-sm leading-6 text-[#777d91]">Acomode-se, escolha uma matéria e dedique um tempo para você. Seu cronômetro acompanha o ritmo mesmo quando troca de aba.</p>
        </div>
        <div className={`grid size-[104px] place-items-center rounded-full border-[5px] bg-white/80 font-mono text-[20px] font-medium tabular-nums tracking-[-.04em] shadow-[0_8px_24px_rgba(54,48,125,.09)] transition-colors sm:size-[120px] sm:text-[22px] ${timerState === "running" ? "border-[#74ddeb] text-[#6558d5] shadow-[0_0_30px_rgba(91,212,230,.2)]" : "border-[#e5e3f2] text-[#343651]"}`}>
          <span>{time}</span>
        </div>
      </div>
      <div className="relative z-10 mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#e7e6f1] pt-5">
        <select aria-label="Matéria da sessão" value={subjectId} onChange={(event) => setSubjectId(event.target.value)} disabled={timerState !== "idle"} className="min-w-[220px] flex-1 rounded-xl border border-[#e1e1ef] bg-white px-3.5 py-2.5 text-sm text-[#555b72] shadow-[0_2px_8px_rgba(52,47,105,.035)] transition focus:border-[#8c81ee] focus:outline-none focus:ring-4 focus:ring-[#efedff] sm:flex-none">
          <option value="">Selecione uma matéria</option>{subjects.map((subject) => <option value={subject.id} key={subject.id}>{subject.name}</option>)}
        </select>
        {timerState !== "running" ? (
          <button onClick={start} className="study-action inline-flex items-center gap-2 rounded-xl bg-[#7065ed] px-4 py-2.5 text-sm font-semibold text-white shadow-[0_7px_18px_rgba(112,101,237,.22)] hover:bg-[#5b52cb]"><Play size={15} />{timerState === "paused" ? "Continuar" : "Iniciar sessão"}</button>
        ) : (
          <button onClick={pause} className="inline-flex items-center gap-2 rounded-xl border border-[#e1e1ef] bg-white px-4 py-2.5 text-sm font-semibold text-[#555b72] transition-colors hover:bg-[#f5f4ff]"><Pause size={15} />Pausar</button>
        )}
        {timerState !== "idle" && <><button onClick={() => void save()} className="study-action inline-flex items-center gap-2 rounded-xl border border-[#c7f0f5] bg-[#e9fbfd] px-4 py-2.5 text-sm font-semibold text-[#287d8e] transition-colors hover:bg-[#daf7fa]"><Save size={15} />Finalizar e salvar</button><button onClick={reset} className="rounded-xl border border-[#e5e5f0] bg-white p-2.5 text-[#858aa1] transition-colors hover:bg-[#fbede9] hover:text-[#ad5a4a]" aria-label="Zerar cronômetro"><RotateCcw size={16} /></button></>}
      </div>
    </section>
  );
}
