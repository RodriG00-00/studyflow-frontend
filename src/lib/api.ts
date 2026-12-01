import { supabase } from "@/lib/supabase";

const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");

export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  if (!baseUrl) throw new Error("Configure NEXT_PUBLIC_API_URL para conectar à API.");
  if (!supabase) throw new Error("Configure as variáveis públicas do Supabase.");
  const { data: { session } } = await supabase.auth.getSession();
  const response = await fetch(`${baseUrl}/api/v1${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
      ...init.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message ?? `A solicitação falhou (${response.status}).`);
  }
  if (response.status === 204) return undefined as T;
  return response.json() as Promise<T>;
}
