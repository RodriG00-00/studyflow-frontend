import Link from "next/link";
import type { ReactNode } from "react";

export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <main className="study-auth-bg flex min-h-screen items-center justify-center p-3 sm:p-6 lg:p-10">
      <div className="study-auth-card grid w-full max-w-[1120px] overflow-hidden rounded-[30px] border border-white/80 bg-white shadow-[0_30px_90px_rgba(27,52,36,.12)] lg:min-h-[690px] lg:grid-cols-[.94fr_1.06fr]">
        <aside className="study-auth-art relative flex min-h-[245px] flex-col overflow-hidden p-6 text-white sm:p-9 lg:min-h-full lg:p-12">
          <Link href="/login" className="relative z-10 flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-[14px] bg-[#d7ed9b] text-[#1b4033]"><BookOpenMark /></span>
            <span className="text-[17px] font-bold tracking-[-.04em]">studyflow<span className="text-[#d7ed9b]">.</span></span>
          </Link>
          <div className="relative z-10 mt-9 max-w-md sm:mt-12 lg:mt-auto lg:pb-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[.07] px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[.16em] text-[#d7ed9b]"><SparkleMark /> Seu ritmo importa</span>
            <h2 className="mt-5 text-3xl font-semibold leading-[1.13] tracking-[-.05em] sm:text-4xl">Um espaço calmo para <span className="text-[#d7ed9b]">chegar mais longe.</span></h2>
            <p className="mt-4 max-w-sm text-sm leading-6 text-white/60">Organize suas matérias, encontre seu foco e perceba o quanto você já evoluiu.</p>
            <div className="mt-7 hidden items-center gap-3 border-t border-white/10 pt-5 text-xs text-white/55 sm:flex">
              <span className="flex -space-x-2">{["bg-[#d7ed9b]", "bg-[#f2b27f]", "bg-[#a9c7ab]"].map((color, index) => <span key={index} className={`grid size-7 place-items-center rounded-full border-2 border-[#20382d] ${color} text-[9px] font-bold text-[#20382d]`}>{["F", "O", "C"][index]}</span>)}</span>
              <span>Foco no processo, um dia de cada vez.</span>
            </div>
          </div>
          <div className="study-orbit pointer-events-none absolute -right-7 top-16 hidden size-48 rounded-full border border-[#d7ed9b]/20 sm:block lg:right-[-30px] lg:top-[23%] lg:size-64">
            <span className="absolute inset-5 rounded-full border border-[#d7ed9b]/15" />
            <span className="absolute left-[18%] top-[20%] size-3 rounded-full bg-[#f2b27f] shadow-[0_0_24px_rgba(242,178,127,.7)]" />
            <span className="study-glow absolute bottom-[18%] right-[22%] size-2 rounded-full bg-[#d7ed9b]" />
          </div>
          <span className="pointer-events-none absolute -bottom-28 -right-28 hidden size-80 rounded-full bg-[#d7ed9b]/[.055] blur-2xl lg:block" />
        </aside>
        <section className="flex items-center justify-center px-6 py-9 sm:px-12 sm:py-12 lg:px-14">
          <div className="w-full max-w-[390px]">
            <Link href="/login" className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-[#89938b] transition-colors hover:text-[#2e6c55] lg:hidden"><span className="grid size-7 place-items-center rounded-lg bg-[#e8f0df] font-bold text-[#2e6c55]">S</span> StudyFlow</Link>
            <span className="text-[10px] font-semibold uppercase tracking-[.18em] text-[#719178]">Bem-vindo ao seu cantinho</span>
            <h1 className="mt-2 text-[28px] font-semibold tracking-[-.055em] text-[#20372b] sm:text-[32px]">{title}</h1>
            <p className="mb-7 mt-2 text-sm leading-6 text-[#78827b]">{subtitle}</p>
            {children}
          </div>
        </section>
      </div>
    </main>
  );
}

export function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal focus:border-indigo-500 focus:outline-none" name={name} type={type} required={required} minLength={type === "password" ? 8 : undefined} /></label>;
}

function BookOpenMark() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 7.5c-2.2-2-5.3-2.1-8-1.2v12c2.8-.9 5.8-.7 8 1.2m0-12c2.2-2 5.3-2.1 8-1.2v12c-2.8-.9-5.8-.7-8 1.2m0-12v12" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function SparkleMark() {
  return <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="m8 1 1.6 5.4L15 8l-5.4 1.6L8 15l-1.6-5.4L1 8l5.4-1.6L8 1Z" fill="currentColor" /></svg>;
}
