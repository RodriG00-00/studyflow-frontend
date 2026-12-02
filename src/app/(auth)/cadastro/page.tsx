"use client";

import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import AuthCard from "@/components/auth/AuthCard";
import { supabase } from "@/lib/supabase";
import { signupSchema } from "@/lib/validations";

export default function SignupPage() {
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof signupSchema>>({ resolver: zodResolver(signupSchema) });
  async function submit(values: z.infer<typeof signupSchema>) {
    setError(""); setMessage("");
    console.log("Supabase disponível no navegador:", Boolean(supabase));
    if (!supabase) { setError("Configure as variáveis do Supabase antes de criar a conta."); return; }
    const { error: signupError } = await supabase.auth.signUp({
      email: values.email, password: values.password,
      options: { data: { full_name: values.full_name.trim() }, emailRedirectTo: `${location.origin}/auth/callback` },
    });
    if (signupError) setError(signupError.message);
    else setMessage("Conta criada. Verifique seu e-mail para confirmar o cadastro.");
  }
  return <AuthCard title="Crie sua conta" subtitle="Um espaço mais leve para organizar seus estudos.">
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">Nome completo<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" {...register("full_name")} />{errors.full_name && <span className="mt-1 block text-xs text-red-600">{errors.full_name.message}</span>}</label>
      <label className="block text-sm font-medium text-slate-700">E-mail<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" type="email" {...register("email")} />{errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}</label>
      <label className="block text-sm font-medium text-slate-700">Senha (mínimo 8 caracteres)<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" type="password" {...register("password")} />{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
      <label className="block text-sm font-medium text-slate-700">Confirme sua senha<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal" type="password" {...register("confirmPassword")} />{errors.confirmPassword && <span className="mt-1 block text-xs text-red-600">{errors.confirmPassword.message}</span>}</label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      {message && <p role="status" className="text-sm text-green-700">{message}</p>}
      <button disabled={isSubmitting} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white disabled:opacity-60">{isSubmitting ? "Criando conta..." : "Criar conta"}</button>
    </form><p className="mt-6 text-center text-sm text-slate-500">Já tem uma conta? <Link href="/login" className="font-semibold text-indigo-600">Entrar</Link></p>
  </AuthCard>;
}
