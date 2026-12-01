import ManagementPage from "@/components/ManagementPage";

export default function SchedulePage() {
  return <ManagementPage config={{
    title: "Cronograma semanal", singular: "Horário", endpoint: "/schedule",
    fields: [
      { key: "study_plan_id", label: "Plano", required: true, reference: "study-plans" },
      { key: "subject_id", label: "Matéria", required: true, reference: "subjects" },
      { key: "day_of_week", label: "Dia da semana", kind: "select", required: true, options: [{ value: "0", label: "Domingo" }, { value: "1", label: "Segunda-feira" }, { value: "2", label: "Terça-feira" }, { value: "3", label: "Quarta-feira" }, { value: "4", label: "Quinta-feira" }, { value: "5", label: "Sexta-feira" }, { value: "6", label: "Sábado" }] },
      { key: "start_time", label: "Início", kind: "time", required: true },
      { key: "end_time", label: "Término", kind: "time", required: true },
      { key: "notes", label: "Observações" },
    ],
    columns: [{ key: "day_of_week", label: "Dia (0=dom.)" }, { key: "start_time", label: "Início" }, { key: "end_time", label: "Término" }, { key: "notes", label: "Observações" }],
  }} />;
}
