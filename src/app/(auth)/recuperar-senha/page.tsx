"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import AuthCard, { Field } from "@/components/auth/AuthCard";
import { supabase } from "@/lib/supabase";

export default function RecoverPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (!supabase) { setError("Configure as variáveis do Supabase antes de continuar."); return; }
    setBusy(true);
    const email = String(new FormData(event.currentTarget).get("email"));
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}/redefinir-senha` });
    setBusy(false);
    if (resetError) setError(resetError.message);
    else setMessage("Se houver uma conta associada, você receberá um e-mail com as instruções.");
  }
  return <AuthCard title="Recuperar senha" subtitle="Informe seu e-mail para receber um link seguro de redefinição."><form onSubmit={submit} className="space-y-4"><Field label="E-mail" name="email" type="email" required />{error && <p role="alert" className="text-sm text-red-600">{error}</p>}{message && <p role="status" className="text-sm text-green-700">{message}</p>}<button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Enviando..." : "Enviar instruções"}</button></form><p className="mt-6 text-center text-sm"><Link href="/login" className="font-semibold text-indigo-600">Voltar para o login</Link></p></AuthCard>;
}
