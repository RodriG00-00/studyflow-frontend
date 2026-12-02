"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import { BookOpen, NotebookPen, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { getSubjectColorPalette } from "@/lib/subject-colors";

type Field = { key: string; label: string; kind?: "text" | "number" | "date" | "time" | "datetime-local" | "color" | "select"; required?: boolean; options?: { value: string; label: string }[]; initial?: string; reference?: "subjects" | "study-plans" };
type Config = { title: string; singular: string; endpoint: string; fields: Field[]; columns: { key: string; label: string }[]; filters?: Field[] };
type Row = Record<string, unknown> & { id: string };
type ReferenceOption = { value: string; label: string };
type SubjectColorStyle = CSSProperties & {
  "--subject-soft": string;
  "--subject-border": string;
  "--subject-glow": string;
  "--subject-light": string;
};

const displayValues: Record<string, string> = {
  easy: "Fácil",
  medium: "Média",
  hard: "Difícil",
  pending: "Pendente",
  in_progress: "Em andamento",
  completed: "Concluída",
  low: "Baixa",
  high: "Alta",
  active: "Ativo",
  archived: "Arquivado",
};

const weekDays = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

function inputValue(field: Field, value: unknown) {
  if (value === null || value === undefined) return "";
  if (field.kind === "color") return getSubjectColorPalette(value)?.color ?? "#4f46e5";
  if (field.kind === "datetime-local") {
    const date = new Date(String(value));
    const offset = date.getTimezoneOffset() * 60000;
    return new Date(date.getTime() - offset).toISOString().slice(0, 16);
  }
  return String(value);
}

function displayValue(key: string, value: unknown) {
  if (value === null || value === undefined || value === "") return "—";
  if (key === "color") return "Cor definida";
  if (key === "day_of_week") return weekDays[Number(value)] ?? String(value);
  if (key === "studied_at") return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short" }).format(new Date(String(value)));
  if (key === "start_time" || key === "end_time") return String(value).slice(0, 5);
  return displayValues[String(value)] ?? String(value);
}

function SubjectColorChip({ value }: { value: unknown }) {
  const palette = getSubjectColorPalette(value);
  if (!palette) return <span className="subject-color-invalid" role="img" aria-label="Cor inválida">Sem cor</span>;

  const style: SubjectColorStyle = {
    "--subject-soft": palette.soft,
    "--subject-border": palette.border,
    "--subject-glow": palette.glow,
    "--subject-light": palette.light,
  };

  return (
    <span className="subject-color-chip" role="img" aria-label="Cor da matéria" title="Cor da matéria" style={style}>
      <span className="subject-color-chip__swatch" />
    </span>
  );
}

function renderColumnValue(row: Row, column: Config["columns"][number]) {
  if (column.key === "color") return <SubjectColorChip value={row.color} />;
  const value = displayValue(column.key, row[column.key]);
  if (column.key === "name" && row.color !== undefined) {
    return <span className="inline-flex min-w-0 items-center gap-2"><SubjectColorChip value={row.color} /><span className="truncate">{value}</span></span>;
  }
  return value;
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

  return (
    <section className="mx-auto max-w-[1240px]">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-7">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[.18em] text-[#819087]"><span className="size-1.5 rounded-full bg-[#86a77d]" /> Planeje com intenção</p>
          <h2 className="mt-2 text-[27px] font-semibold tracking-[-.05em] text-[#20372b] sm:text-[32px]">{config.title}</h2>
          <p className="mt-1 text-sm text-[#849087]">Pequenos passos, grandes aprendizados.</p>
        </div>
        <button onClick={startCreate} className="study-action inline-flex items-center gap-2 rounded-xl bg-[#2e6c55] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#245943]"><Plus size={17} /> Adicionar {config.singular.toLowerCase()}</button>
      </header>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex min-w-[220px] flex-1 items-center gap-2 rounded-xl border border-[#e4e9e2] bg-white/80 px-3.5 py-2.5 text-[#89938b] shadow-[0_2px_8px_rgba(27,52,36,.025)] sm:max-w-sm">
          <Search size={16} />
          <input className="w-full bg-transparent text-sm text-[#34483b] outline-none placeholder:text-[#a0a9a1]" placeholder={`Buscar ${config.title.toLowerCase()}...`} value={search} onChange={(event) => setSearch(event.target.value)} />
        </label>
        {config.filters?.map((field) => (
          <label key={field.key} className="flex items-center gap-2 text-xs font-medium text-[#78827b]">
            {field.label}
            <select value={filters[field.key] ?? ""} onChange={(event) => setFilters((current) => ({ ...current, [field.key]: event.target.value }))} className="rounded-xl border border-[#e4e9e2] bg-white px-3 py-2.5 text-xs text-[#526258] shadow-[0_2px_8px_rgba(27,52,36,.025)]">
              <option value="">Todos</option>
              {(field.reference ? references[field.reference] : field.options)?.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
            </select>
          </label>
        ))}
      </div>

      {open && (
        <form key={formKey} onSubmit={submit} className="study-content study-panel mb-5 p-5 sm:p-6">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div><p className="text-[10px] font-semibold uppercase tracking-[.16em] text-[#819087]">{editing ? "Atualize os detalhes" : "Um novo começo"}</p><h3 className="mt-1 text-lg font-semibold tracking-[-.03em] text-[#20372b]">{editing ? `Editar ${config.singular.toLowerCase()}` : `Nova ${config.singular.toLowerCase()}`}</h3></div>
            <span className="grid size-9 place-items-center rounded-xl bg-[#e8f0df] text-[#52785d]"><NotebookPen size={17} /></span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {config.fields.map((field) => (
              <label key={field.key} className="block text-xs font-semibold text-[#65736a]">{field.label}
                {field.reference || field.options ? (
                  <select required={field.required} name={field.key} defaultValue={inputValue(field, editing?.[field.key] ?? field.initial)} className="mt-1.5 w-full rounded-xl border border-[#e1e7df] bg-white px-3 py-2.5 text-sm font-normal text-[#34483b] transition focus:border-[#81a286] focus:outline-none focus:ring-4 focus:ring-[#e7f0e2]">
                    <option value="">Selecione</option>{(field.reference ? references[field.reference] : field.options)?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
                  </select>
                ) : (
                  <input required={field.required} name={field.key} type={field.kind ?? "text"} min={field.kind === "number" ? "0" : undefined} step={field.kind === "number" ? "1" : undefined} defaultValue={inputValue(field, editing?.[field.key] ?? field.initial)} className="mt-1.5 w-full rounded-xl border border-[#e1e7df] bg-white px-3 py-2.5 text-sm font-normal text-[#34483b] transition focus:border-[#81a286] focus:outline-none focus:ring-4 focus:ring-[#e7f0e2]" />
                )}
              </label>
            ))}
          </div>
          <div className="mt-5 flex justify-end gap-2 border-t border-[#edf0ea] pt-4">
            <button type="button" onClick={() => setOpen(false)} className="rounded-xl px-4 py-2.5 text-sm font-medium text-[#748078] transition-colors hover:bg-[#f3f5f0]">Cancelar</button>
            <button disabled={busy} className="study-action rounded-xl bg-[#2e6c55] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-60">{busy ? "Salvando..." : "Salvar"}</button>
          </div>
        </form>
      )}

      <div className="study-panel overflow-hidden">
        {loading ? (
          <div className="space-y-3 p-5">{[1, 2, 3].map((item) => <div key={item} className="h-14 animate-pulse rounded-xl bg-[#f4f6f1]" />)}</div>
        ) : rows.length === 0 ? (
          <div className="grid min-h-[300px] place-items-center px-6 py-10 text-center">
            <div><span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#e9f0e3] text-[#618269]"><BookOpen size={22} /></span><h3 className="mt-4 font-semibold text-[#34483b]">{search || Object.values(filters).some(Boolean) ? "Nenhum resultado por aqui" : "Seu espaço começa aqui"}</h3><p className="mx-auto mt-1.5 max-w-sm text-sm leading-6 text-[#89938b]">{search || Object.values(filters).some(Boolean) ? "Tente mudar a busca ou os filtros para encontrar o que procura." : `Adicione sua primeira ${config.singular.toLowerCase()} e comece a organizar seus estudos.`}</p>{!search && !Object.values(filters).some(Boolean) && <button onClick={startCreate} className="study-action mt-4 inline-flex items-center gap-2 rounded-xl bg-[#2e6c55] px-4 py-2.5 text-sm font-semibold text-white"><Plus size={16} /> Adicionar agora</button>}</div>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#edf0ea] sm:hidden">
              {rows.map((row) => (
                <article key={row.id} className="study-table-row p-4">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">{config.columns.slice(0, 2).map((column, index) => <p key={column.key} className={index === 0 ? "truncate text-sm font-semibold text-[#34483b]" : "mt-1 truncate text-xs text-[#849087]"}>{renderColumnValue(row, column)}</p>)}</div>
                    <div className="flex shrink-0 gap-1"><button aria-label={`Editar ${config.singular}`} onClick={() => startEdit(row)} className="rounded-lg p-2 text-[#748078] hover:bg-[#edf3e9] hover:text-[#426e4e]"><Pencil size={16} /></button><button aria-label={`Excluir ${config.singular}`} onClick={() => void remove(row)} className="rounded-lg p-2 text-[#9b7771] hover:bg-[#fbede9] hover:text-[#ad5a4a]"><Trash2 size={16} /></button></div>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">{config.columns.slice(2).map((column) => <span key={column.key} className="inline-flex items-center gap-1 text-[11px] text-[#7d8980]"><span className="font-medium text-[#9aa39c]">{column.label}: </span>{renderColumnValue(row, column)}</span>)}</div>
                </article>
              ))}
            </div>
            <div className="hidden overflow-x-auto sm:block">
              <table className="w-full min-w-[640px] text-left text-sm">
                <thead className="border-b border-[#edf0ea] bg-[#f8f9f6] text-[10px] uppercase tracking-[.12em] text-[#89938b]"><tr>{config.columns.map((column) => <th className="px-5 py-3.5 font-semibold" key={column.key}>{column.label}</th>)}<th className="px-5 py-3.5 text-right">Ações</th></tr></thead>
                <tbody className="divide-y divide-[#edf0ea]">{rows.map((row) => <tr key={row.id} className="study-table-row">
                  {config.columns.map((column) => <td className="max-w-[260px] truncate px-5 py-4 text-[#536258]" key={column.key}>{renderColumnValue(row, column)}</td>)}
                  <td className="px-5 py-3.5"><div className="flex justify-end gap-1"><button aria-label={`Editar ${config.singular}`} onClick={() => startEdit(row)} className="rounded-lg p-2 text-[#748078] transition-colors hover:bg-[#edf3e9] hover:text-[#426e4e]"><Pencil size={16} /></button><button aria-label={`Excluir ${config.singular}`} onClick={() => void remove(row)} className="rounded-lg p-2 text-[#9b7771] transition-colors hover:bg-[#fbede9] hover:text-[#ad5a4a]"><Trash2 size={16} /></button></div></td>
                </tr>)}</tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
