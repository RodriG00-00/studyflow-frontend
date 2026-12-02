"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Toaster } from "sonner";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { supabase } from "@/lib/supabase";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [ready, setReady] = useState(() => !supabase);
  useEffect(() => {
    let active = true;
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;
      if (!data.session) router.replace("/login");
      else setReady(true);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) router.replace("/login");
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, pathname]);

  if (!ready) return <div className="study-auth-bg grid min-h-screen place-items-center text-sm text-[#70758d]"><span className="study-glow grid size-12 place-items-center rounded-2xl bg-[#1a1b37] font-semibold text-[#62e2f5]">S</span></div>;
  if (!supabase) return <main className="study-auth-bg grid min-h-screen place-items-center p-6"><section className="study-panel w-full max-w-lg p-8 text-center sm:p-10"><div className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#eeedff] font-bold text-[#6558d5]">S</div><h1 className="mt-5 text-2xl font-semibold tracking-tight text-[#20213b]">Seu espaço está quase pronto</h1><p className="mt-3 text-sm leading-6 text-[#777d91]">Configure as variáveis públicas do Supabase no arquivo <code className="rounded bg-[#f0effb] px-1.5 py-0.5 text-[#5b53a7]">frontend/.env.local</code> para acessar seu ambiente de estudos.</p><a className="study-action mt-6 inline-flex rounded-xl bg-[#7065ed] px-5 py-3 text-sm font-semibold text-white" href="/login">Ir para o login</a></section></main>;
  return <div className="min-h-screen lg:flex"><Sidebar /><main className="study-workspace study-content min-w-0 flex-1 px-4 pb-8 pt-5 sm:px-7 sm:pb-10 sm:pt-7 lg:px-10 lg:pb-12 lg:pt-8"><div className="mx-auto max-w-[1440px]"><Header />{children}</div></main><Toaster richColors position="top-right" theme="dark" /></div>;
}
