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
  return <main className="grid min-h-screen place-items-center p-6"><p role="status" className="text-center text-slate-600">{message}</p></main>;
}
