import ManagementPage from "@/components/ManagementPage";

export default function SubjectsPage() {
  return <ManagementPage config={{
    title: "Matérias", singular: "Matéria", endpoint: "/subjects",
    fields: [
      { key: "name", label: "Nome", required: true },
      { key: "description", label: "Descrição" },
      { key: "color", label: "Cor", kind: "color", required: true, initial: "#4F46E5" },
      { key: "difficulty", label: "Dificuldade", kind: "select", required: true, initial: "medium", options: [{ value: "easy", label: "Fácil" }, { value: "medium", label: "Média" }, { value: "hard", label: "Difícil" }] },
      { key: "weekly_goal_minutes", label: "Meta semanal (minutos)", kind: "number", required: true, initial: "0" },
    ],
    filters: [
      { key: "difficulty", label: "Dificuldade", options: [{ value: "easy", label: "Fácil" }, { value: "medium", label: "Média" }, { value: "hard", label: "Difícil" }] },
    ],
    columns: [{ key: "name", label: "Matéria" }, { key: "difficulty", label: "Dificuldade" }, { key: "weekly_goal_minutes", label: "Meta semanal (min)" }, { key: "color", label: "Cor" }],
  }} />;
}
