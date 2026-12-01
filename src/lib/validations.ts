import { z } from "zod";

export const credentialsSchema = z.object({
  email: z.string().email("Informe um e-mail válido."),
  password: z.string().min(8, "A senha deve ter ao menos 8 caracteres."),
});

export const signupSchema = credentialsSchema.extend({
  full_name: z.string().trim().min(1, "Informe seu nome.").max(120),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "As senhas não coincidem.",
});
