"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [message, setMessage] = useState("Confirmando seu acesso...");
  useEffect(() => {
    let active = true;
    async function confirm() {
      const code = new URLSearchParams(window.location.search).get("code");
      if (!supabase || !code) { setMessage("Link inválido ou expirado. Tente entrar novamente."); return; }
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!active) return;
      if (error) setMessage("Não foi possível confirmar o link. Solicite outro e-mail.");
      else { router.replace("/dashboard"); }
    }
    void confirm();
    return () => { active = false; };
  }, [router]);
  return <main className="study-auth-bg grid min-h-screen place-items-center p-6"><section className="study-panel study-content w-full max-w-md p-9 text-center"><span className="study-glow mx-auto grid size-12 place-items-center rounded-2xl bg-[#1b4033] font-bold text-[#d7ed9b]">S</span><p role="status" className="mt-5 text-sm leading-6 text-[#68766d]">{message}</p></section></main>;
}
