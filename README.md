# StudyFlow — frontend

Interface web do StudyFlow, criada com Next.js App Router, React, TypeScript e Tailwind CSS.

## Requisitos

- Node.js 20.9 ou superior.
- Projeto Supabase configurado (Auth e migrations do backend).
- API StudyFlow em execução.

## Instalação e execução

```powershell
Copy-Item .env.example .env.local
# Preencha as variáveis do Supabase e da API em .env.local
npm install
npm run dev
```

Abra `http://localhost:3000`. Verificações locais: `npm run typecheck`, `npm run lint` e `npm run build`.

## Variáveis

| Variável | Descrição |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL do Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Chave pública (anon/publishable), nunca service role |
| `NEXT_PUBLIC_API_URL` | URL base da API, sem `/api/v1` |

O frontend usa Supabase Auth para cadastro, login, logout e recuperação de senha. Dados de estudo são consultados exclusivamente pela API, com token Bearer da sessão.

## Páginas

- `/login`, `/cadastro`, `/recuperar-senha`, `/redefinir-senha`
- `/dashboard`, `/dashboard/materias`, `/dashboard/tarefas`, `/dashboard/planos`
- `/dashboard/cronograma`, `/dashboard/sessoes`, `/dashboard/desempenho`

## Supabase Auth

Em **Authentication → URL Configuration**, defina `Site URL` com o endereço frontend (local ou Vercel) e adicione como Redirect URLs:

- `http://localhost:3000/auth/callback`
- `http://localhost:3000/redefinir-senha`
- O equivalente HTTPS do domínio de produção.

O link de redefinição é emitido pelo `resetPasswordForEmail` oficial do Supabase; o envio só funciona após habilitar e configurar SMTP no projeto. Configure o template de recuperação em português e verifique seu domínio/remetente antes de produção.

## Deploy na Vercel

Importe este repositório separadamente e configure as três variáveis acima. Defina `NEXT_PUBLIC_API_URL` para a URL real do backend, publique e adicione o domínio Vercel nas URLs permitidas do Supabase e na variável `FRONTEND_URL` do backend.
