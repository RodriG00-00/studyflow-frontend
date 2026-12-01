"use client";

import { ReactNode, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Toaster } from "sonner";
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

  if (!ready) return <div className="grid min-h-screen place-items-center text-sm text-slate-500">Carregando seu espaço...</div>;
  if (!supabase) return <div className="grid min-h-screen place-items-center p-6 text-center"><div><p className="font-semibold">Configure o Supabase para acessar sua conta.</p><p className="mt-2 text-sm text-slate-500">Adicione as variáveis públicas no arquivo <code>.env.local</code>.</p><a className="mt-4 inline-block text-indigo-600" href="/login">Ir para o login</a></div></div>;
  return <div className="min-h-screen lg:flex"><Sidebar /><main className="min-w-0 flex-1 p-4 sm:p-7 lg:p-9">{children}</main><Toaster richColors position="top-right" /></div>;
}
