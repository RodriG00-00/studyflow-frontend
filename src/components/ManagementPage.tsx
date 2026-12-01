"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";

type Field = { key: string; label: string; kind?: "text" | "number" | "date" | "time" | "datetime-local" | "color" | "select"; required?: boolean; options?: { value: string; label: string }[]; initial?: string; reference?: "subjects" | "study-plans" };
type Config = { title: string; singular: string; endpoint: string; fields: Field[]; columns: { key: string; label: string }[]; filters?: Field[] };
type Row = Record<string, unknown> & { id: string };
type ReferenceOption = { value: string; label: string };

function inputValue(field: Field, value: unknown) {
  if (value === null || value === undefined) return "";
  if (field.kind === "datetime-local") {
    const date = new Date(String(value));
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
  return String(value);
}

export default function ManagementPage({ config }: { config: Config }) {
  const [rows, setRows] = useState<Row[]>([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<Row | null>(null);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [filters, setFilters] = useState<Record<string, string>>({});
  const [references, setReferences] = useState<Record<string, ReferenceOption[]>>({});
  const referenceEndpoints = useMemo(
    () => [...new Set([...config.fields, ...(config.filters ?? [])].flatMap((field) => field.reference ? [field.reference] : []))].sort(),
    [config.fields, config.filters],
  );

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ limit: "100" });
      if (search) params.set("search", search);
      for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
      const result = await api<{ data: Row[] }>(`${config.endpoint}?${params.toString()}`);
      setRows(result.data);
    } catch (error) { toast.error(error instanceof Error ? error.message : "Erro ao carregar dados."); }
    finally { setLoading(false); }
  }, [config.endpoint, filters, search]);

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams({ limit: "100" });
    if (search) params.set("search", search);
    for (const [key, value] of Object.entries(filters)) if (value) params.set(key, value);
    const url = `${config.endpoint}?${params.toString()}`;
    api<{ data: Row[] }>(url)
      .then((result) => { if (active) setRows(result.data); })
      .catch((error: unknown) => { if (active) toast.error(error instanceof Error ? error.message : "Erro ao carregar dados."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [config.endpoint, filters, search]);

  useEffect(() => {
    let active = true;
    if (referenceEndpoints.length === 0) return;
    Promise.all(referenceEndpoints.map(async (endpoint) => {
      const { data } = await api<{ data: Row[] }>(`/${endpoint}?limit=100`);
      return [endpoint, data.map((row) => ({ value: row.id, label: String(row.name ?? row.title ?? row.id) }))] as const;
    })).then((entries) => {
      if (active) setReferences(Object.fromEntries(entries));
    }).catch((error: unknown) => {
      if (active) toast.error(error instanceof Error ? error.message : "Não foi possível carregar opções.");
    });
    return () => { active = false; };
  }, [referenceEndpoints]);

  function startCreate() { setEditing(null); setFormKey((key) => key + 1); setOpen(true); }
  function startEdit(row: Row) { setEditing(row); setFormKey((key) => key + 1); setOpen(true); }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true);
    const formData = new FormData(event.currentTarget);
    const payload: Record<string, unknown> = {};
    for (const field of config.fields) {
      const raw = String(formData.get(field.key) ?? "").trim();
      if (field.kind === "number" || field.key === "day_of_week") payload[field.key] = raw ? Number(raw) : 0;
      else if (field.key === "studied_at" && raw) payload[field.key] = new Date(raw).toISOString();
      else if (raw !== "") payload[field.key] = raw;
      else if (field.required) payload[field.key] = "";
      else payload[field.key] = null;
    }
    try {
      await api(`${config.endpoint}${editing ? `/${editing.id}` : ""}`, {
        method: editing ? "PUT" : "POST", body: JSON.stringify(payload),
      });
      toast.success(editing ? "Alterações salvas." : `${config.singular} adicionada.`);
      setOpen(false); await load();
    } catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível salvar."); }
    finally { setBusy(false); }
  }
  async function remove(row: Row) {
    if (!window.confirm(`Excluir este registro de ${config.singular.toLowerCase()}?`)) return;
    try { await api(`${config.endpoint}/${row.id}`, { method: "DELETE" }); toast.success("Registro excluído."); await load(); }
    catch (error) { toast.error(error instanceof Error ? error.message : "Não foi possível excluir."); }
  }

  return <section className="mx-auto max-w-6xl">
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><p className="text-sm font-medium text-indigo-600">Organização</p><h1 className="mt-1 text-3xl font-bold">{config.title}</h1></div><button onClick={startCreate} className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"><Plus size={17} /> Adicionar {config.singular.toLowerCase()}</button></header>
    <label className="mb-4 flex max-w-sm items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-slate-400"><Search size={17} /><input className="w-full bg-transparent text-sm text-slate-800 outline-none" placeholder={`Buscar ${config.title.toLowerCase()}...`} value={search} onChange={(event) => setSearch(event.target.value)} /></label>
    {config.filters && <div className="mb-4 flex flex-wrap gap-3">{config.filters.map((field) => <label key={field.key} className="text-sm text-slate-600">{field.label}<select value={filters[field.key] ?? ""} onChange={(event) => setFilters((current) => ({ ...current, [field.key]: event.target.value }))} className="ml-2 rounded-xl border border-slate-200 bg-white px-3 py-2"><option value="">Todos</option>{(field.reference ? references[field.reference] : field.options)?.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}</select></label>)}</div>}
    {open && <form key={formKey} onSubmit={submit} className="mb-5 rounded-2xl border border-indigo-100 bg-white p-5 shadow-sm"><h2 className="mb-4 font-bold">{editing ? `Editar ${config.singular.toLowerCase()}` : `Nova ${config.singular.toLowerCase()}`}</h2><div className="grid gap-4 sm:grid-cols-2">{config.fields.map((field) => <label key={field.key} className="block text-sm font-medium text-slate-700">{field.label}{field.reference || field.options ? <select required={field.required} name={field.key} defaultValue={inputValue(field, editing?.[field.key] ?? field.initial)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5"><option value="">Selecione</option>{(field.reference ? references[field.reference] : field.options)?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select> : <input required={field.required} name={field.key} type={field.kind ?? "text"} min={field.kind === "number" ? "0" : undefined} step={field.kind === "number" ? "1" : undefined} defaultValue={inputValue(field, editing?.[field.key] ?? field.initial)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5" />}</label>)}</div><div className="mt-5 flex justify-end gap-2"><button type="button" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2 text-sm text-slate-600 hover:bg-slate-50">Cancelar</button><button disabled={busy} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Salvando..." : "Salvar"}</button></div></form>}
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      {loading ? <div className="p-8 text-center text-sm text-slate-500">Carregando...</div> : rows.length === 0 ? <div className="p-10 text-center"><h2 className="font-semibold">Nenhum registro encontrado</h2><p className="mt-1 text-sm text-slate-500">Adicione seu primeiro item para começar a organizar seus estudos.</p></div> : <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-left text-sm"><thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{config.columns.map((column) => <th className="px-5 py-3 font-semibold" key={column.key}>{column.label}</th>)}<th className="px-5 py-3 text-right">Ações</th></tr></thead><tbody className="divide-y divide-slate-100">{rows.map((row) => <tr key={row.id} className="hover:bg-slate-50/60">{config.columns.map((column) => <td className="max-w-[260px] truncate px-5 py-4" key={column.key}>{column.key === "color" ? <span className="flex items-center gap-2"><span className="size-4 rounded-full border" style={{ backgroundColor: String(row[column.key]) }} />{String(row[column.key])}</span> : String(row[column.key] ?? "—")}</td>)}<td className="px-5 py-4"><div className="flex justify-end gap-2"><button aria-label={`Editar ${config.singular}`} onClick={() => startEdit(row)} className="rounded-lg p-2 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"><Pencil size={16} /></button><button aria-label={`Excluir ${config.singular}`} onClick={() => void remove(row)} className="rounded-lg p-2 text-slate-500 hover:bg-red-50 hover:text-red-600"><Trash2 size={16} /></button></div></td></tr>)}</tbody></table></div>}
    </div>
  </section>;
}
