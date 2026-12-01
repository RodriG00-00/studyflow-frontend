import ManagementPage from "@/components/ManagementPage";
import StudyTimer from "@/components/StudyTimer";

export default function SessionsPage() {
  return <div className="space-y-7"><StudyTimer /><ManagementPage config={{
    title: "Sessões de estudo", singular: "Sessão", endpoint: "/study-sessions",
    fields: [
      { key: "title", label: "O que você estudou?", required: true },
      { key: "subject_id", label: "Matéria", required: true, reference: "subjects" },
      { key: "study_plan_id", label: "Plano (opcional)", reference: "study-plans" },
      { key: "duration_minutes", label: "Duração (minutos)", kind: "number", required: true },
      { key: "studied_at", label: "Data e hora", kind: "datetime-local", required: true },
      { key: "notes", label: "Observações" },
    ],
    columns: [{ key: "title", label: "Sessão" }, { key: "duration_minutes", label: "Duração (min)" }, { key: "studied_at", label: "Data" }, { key: "notes", label: "Observações" }],
  }} /></div>;
}
