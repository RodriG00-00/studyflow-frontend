"use client";

import { FormEvent, useState } from "react";
import AuthCard, { Field } from "@/components/auth/AuthCard";
import { supabase } from "@/lib/supabase";

export default function ResetPasswordPage() {
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    const form = new FormData(event.currentTarget);
    const password = String(form.get("password"));
    if (password !== String(form.get("confirmPassword"))) { setError("As senhas não coincidem."); return; }
    if (!supabase) { setError("Configure as variáveis do Supabase antes de continuar."); return; }
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) setError(updateError.message);
    else { setMessage("Senha atualizada. Você já pode entrar com a nova senha."); await supabase.auth.signOut(); }
  }
  return <AuthCard title="Defina uma nova senha" subtitle="O link de redefinição precisa estar válido e dentro do prazo."><form onSubmit={submit} className="space-y-4"><Field label="Nova senha (mínimo 8 caracteres)" name="password" type="password" required /><Field label="Confirme a nova senha" name="confirmPassword" type="password" required />{error && <p role="alert" className="text-sm text-red-600">{error}</p>}{message && <p role="status" className="text-sm text-green-700">{message}</p>}<button disabled={busy} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60">{busy ? "Salvando..." : "Atualizar senha"}</button></form></AuthCard>;
}
