import ManagementPage from "@/components/ManagementPage";

export default function PlansPage() {
  return <ManagementPage config={{
    title: "Planos de estudo", singular: "Plano", endpoint: "/study-plans",
    fields: [
      { key: "title", label: "Nome do plano", required: true },
      { key: "description", label: "Descrição" },
      { key: "start_date", label: "Data inicial", kind: "date", required: true },
      { key: "end_date", label: "Data final", kind: "date", required: true },
      { key: "weekly_goal_minutes", label: "Meta semanal (minutos)", kind: "number", required: true, initial: "300" },
      { key: "status", label: "Status", kind: "select", initial: "active", options: [{ value: "active", label: "Ativo" }, { value: "completed", label: "Concluído" }, { value: "archived", label: "Arquivado" }] },
    ],
    columns: [{ key: "title", label: "Plano" }, { key: "start_date", label: "Início" }, { key: "end_date", label: "Fim" }, { key: "status", label: "Status" }],
  }} />;
}
