"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { supabase } from "@/lib/supabase";
import { credentialsSchema } from "@/lib/validations";
import { z } from "zod";

export default function LoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<z.infer<typeof credentialsSchema>>({ resolver: zodResolver(credentialsSchema) });
  async function submit(values: z.infer<typeof credentialsSchema>) {
    setError("");
    if (!supabase) { setError("Configure as variáveis do Supabase antes de entrar."); return; }
    const { error: authError } = await supabase.auth.signInWithPassword({
      email: values.email, password: values.password,
    });
    if (authError) setError(authError.message);
    else router.replace("/dashboard");
  }
  return <AuthCard title="Bem-vindo de volta" subtitle="Entre para continuar sua rotina de estudos.">
    <form onSubmit={handleSubmit(submit)} className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">E-mail<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal focus:border-indigo-500 focus:outline-none" type="email" {...register("email")} />{errors.email && <span className="mt-1 block text-xs text-red-600">{errors.email.message}</span>}</label>
      <label className="block text-sm font-medium text-slate-700">Senha<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal focus:border-indigo-500 focus:outline-none" type="password" {...register("password")} />{errors.password && <span className="mt-1 block text-xs text-red-600">{errors.password.message}</span>}</label>
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <div className="text-right"><Link className="text-sm font-medium text-indigo-600 hover:underline" href="/recuperar-senha">Esqueci minha senha</Link></div>
      <button disabled={isSubmitting} className="w-full rounded-xl bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60">{isSubmitting ? "Entrando..." : "Entrar"}</button>
    </form>
    <p className="mt-6 text-center text-sm text-slate-500">Ainda não tem uma conta? <Link href="/cadastro" className="font-semibold text-indigo-600">Criar conta</Link></p>
  </AuthCard>;
}

export function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: React.ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center px-4 py-10"><section className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10"><Link href="/" className="mb-9 inline-flex items-center gap-2 font-bold text-slate-900"><span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-lg text-white">S</span> StudyFlow</Link><h1 className="text-2xl font-bold">{title}</h1><p className="mb-7 mt-2 text-sm text-slate-500">{subtitle}</p>{children}</section></main>;
}

export function Field({ label, name, type = "text", required = false }: { label: string; name: string; type?: string; required?: boolean }) {
  return <label className="block text-sm font-medium text-slate-700">{label}<input className="mt-2 w-full rounded-xl border border-slate-200 px-3 py-3 font-normal focus:border-indigo-500 focus:outline-none" name={name} type={type} required={required} minLength={type === "password" ? 8 : undefined} /></label>;
}
