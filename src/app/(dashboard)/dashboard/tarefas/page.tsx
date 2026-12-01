import ManagementPage from "@/components/ManagementPage";

export default function TasksPage() {
  return <ManagementPage config={{
    title: "Tarefas", singular: "Tarefa", endpoint: "/tasks",
    fields: [
      { key: "title", label: "Título", required: true },
      { key: "description", label: "Descrição" },
      { key: "subject_id", label: "Matéria (opcional)", reference: "subjects" },
      { key: "status", label: "Status", kind: "select", initial: "pending", options: [{ value: "pending", label: "Pendente" }, { value: "in_progress", label: "Em andamento" }, { value: "completed", label: "Concluída" }] },
      { key: "priority", label: "Prioridade", kind: "select", required: true, initial: "medium", options: [{ value: "low", label: "Baixa" }, { value: "medium", label: "Média" }, { value: "high", label: "Alta" }] },
      { key: "due_date", label: "Data de vencimento", kind: "date" },
    ],
    filters: [
      { key: "status", label: "Status", options: [{ value: "pending", label: "Pendente" }, { value: "in_progress", label: "Em andamento" }, { value: "completed", label: "Concluída" }] },
      { key: "priority", label: "Prioridade", options: [{ value: "low", label: "Baixa" }, { value: "medium", label: "Média" }, { value: "high", label: "Alta" }] },
      { key: "subject_id", label: "Matéria", reference: "subjects" },
    ],
    columns: [{ key: "title", label: "Tarefa" }, { key: "status", label: "Status" }, { key: "priority", label: "Prioridade" }, { key: "due_date", label: "Vencimento" }],
  }} />;
}
