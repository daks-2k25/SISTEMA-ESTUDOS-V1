<div align="center">

<img src="public/icon.svg" alt="Logo do DevJr 120" width="96" />

# DevJr 120

**120 dias para sair de estagiário e chegar a dev júnior, um dia de cada vez.**

![Next.js](https://img.shields.io/badge/Next.js_16-1f1147?style=for-the-badge&logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React_19-1f1147?style=for-the-badge&logo=react&logoColor=a78bfa)
![TypeScript](https://img.shields.io/badge/TypeScript-7c3aed?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_4-7c3aed?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma_7-ff5a1f?style=for-the-badge&logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-ff5a1f?style=for-the-badge&logo=postgresql&logoColor=white)

[Por quê](#-por-que-este-projeto-existe) ·
[O que faz](#-o-que-ele-faz) ·
[Método](#-o-método) ·
[Tecnologias](#-tecnologias) ·
[Como rodar](#-como-rodar) ·
[Deploy](#-publicar-na-vercel)

</div>

---

## 💡 Por que este projeto existe

Estudar programação sozinho tem um problema conhecido: você assiste à aula, acha que entendeu e uma semana depois não lembra. O material fica espalhado, ninguém cobra o que você errou e é fácil perder o ritmo.

O **DevJr 120** nasceu para resolver isso. Ele pega o curso *JavaScript ao Mercado* (83 aulas), organiza em uma trilha de 120 dias e responde todo dia às três perguntas que importam:

> 📍 **O que eu estudo hoje?**
> 🧠 **O que eu estou esquecendo?**
> 🎯 **O que eu ainda não entendi de verdade?**

É um app pessoal, feito para uso diário, e também um projeto de estudo: construir o próprio sistema faz parte do caminho de estagiário a dev júnior.

## ✨ O que ele faz

| | Tela | Para que serve |
|:-:|---|---|
| 📓 | **Estudar hoje** | Conteúdo do dia, checklist, notas, quiz, sessão de estudo de 60 minutos e a **pasta da aula**, com tudo que você guardou naquele dia |
| 🃏 | **Flashcards** | Revisão com repetição espaçada (algoritmo SM-2), importação e exportação para o Anki |
| 💻 | **Desafio do dia** | Exercício de código com editor dentro do app |
| 📅 | **Calendário 120 dias** | Visão da trilha inteira, com reagendamento quando você atrasa |
| 🗺️ | **Roadmap** | O currículo como mapa, com o progresso de cada seção |
| 📋 | **Kanban** | Para estudar, Estudando, Pesquisado e Feito, mais as colunas que você criar (ex.: *Integrações a fazer*). Os erros dos quizzes caem aqui sozinhos |
| ❓ | **Quiz** | Quiz do dia, quizzes extras gerados por IA e quizzes de reforço |
| 📕 | **Caderno de erros** | O que você já errou, com o código errado, o certo e quantas vezes repetiu |
| 📉 | **Pontos fracos** | Os temas em que você mais erra e o histórico dos reforços |
| 🤖 | **Chat com IA** | Assistentes configuráveis, que podem consultar os seus dados de estudo. O botão **Processar aula** transforma um resumo em cards, flashcards, erros e quiz |
| ☀️ | **Tema claro e escuro** | O app inteiro, inclusive os chats |

## 🧭 O método

A ideia central: **um erro não acaba quando o quiz acaba.** Ele só sai do caminho depois que você entendeu, lembrou e provou.

```mermaid
flowchart TD
    A([📝 Você faz um quiz]) --> B{Errou alguma?}
    B -- Não --> Z([🎉 Segue a trilha])
    B -- Sim --> C[📋 Cada erro vira um card<br/>no Kanban, com a explicação]
    C --> D[📖 Você estuda e move<br/>o card para Feito]
    D --> E[🤖 A IA sugere um flashcard<br/>e você aprova]
    E --> F[🃏 Você acerta o flashcard<br/>de cada erro]
    F --> G{Estudou tudo e<br/>acertou tudo?}
    G -- Ainda não --> D
    G -- Sim --> H([🔓 Quiz de reforço liberado])
```

| Etapa | O que ela garante |
|---|---|
| **Kanban** | que você **entendeu** o erro |
| **Flashcard** | que você **não esquece** (e ele continua voltando na revisão espaçada) |
| **Quiz de reforço** | que você **sabe aplicar**, com perguntas novas sobre os mesmos pontos |

## 🛠️ Tecnologias

| Camada | Ferramentas |
|---|---|
| **Framework** | [Next.js 16](https://nextjs.org) (App Router, Server Components e Server Actions) |
| **Interface** | [React 19](https://react.dev), [Tailwind CSS 4](https://tailwindcss.com), [Lucide](https://lucide.dev), [dnd-kit](https://dndkit.com), [CodeMirror](https://codemirror.net) |
| **Linguagem** | [TypeScript](https://www.typescriptlang.org) em modo strict |
| **Dados** | [PostgreSQL](https://www.postgresql.org) no [Neon](https://neon.tech), com [Prisma 7](https://www.prisma.io) |
| **Validação** | [Zod](https://zod.dev) |
| **IA** | [Google Gemini](https://ai.google.dev), com [OpenRouter](https://openrouter.ai) como reserva automática |
| **Testes** | [Vitest](https://vitest.dev) |
| **Hospedagem** | [Vercel](https://vercel.com) |

## 🏗️ Como está sendo feito

O código segue **Clean Architecture**: as regras do app não sabem que existe banco, tela ou provedor de IA. Foi isso que permitiu, por exemplo, adicionar o OpenRouter sem reescrever o chat.

```text
src/
├── app/            rotas e composição
├── components/     interface (ui/ genéricos, features/ por tela)
├── actions/        Server Actions finas, validadas com Zod
├── use-cases/      regras de aplicação, recebem repositórios por parâmetro
├── services/       regras puras (SM-2, datas, streak, liberação do reforço)
├── repositories/   único lugar que fala com o Prisma
├── adapters/       serviços externos (Gemini, OpenRouter, GitHub, Telegram)
├── domain/         tipos e entidades
└── lib/            utilitários e montagem das dependências
```

O desenvolvimento é feito em etapas pequenas, em auxílio com IA (Claude Code). Cada etapa só termina com **testes, lint, checagem de tipos e build passando**.

## 🚀 Como rodar

### Você vai precisar de

- [Node.js](https://nodejs.org) 20.12 ou superior
- Um banco PostgreSQL (o plano grátis do [Neon](https://neon.tech) atende)

### Passo a passo

**1. Instale as dependências**

```bash
npm install
```

**2. Crie o seu `.env`**

```bash
cp .env.example .env
```

Preencha pelo menos estas três:

| Variável | O que colocar |
|---|---|
| `DATABASE_URL` | connection string do Neon **com** pooler (o host contém `-pooler`) |
| `DIRECT_URL` | connection string do Neon **sem** pooler (usada pelas migrações) |
| `SESSION_SECRET` | texto aleatório com 32+ caracteres (o `.env.example` mostra como gerar) |

**3. Defina a sua senha de login**

```bash
npm run auth:hash
```

Cole o resultado em `passwordHash`, no arquivo `src/lib/auth-config.ts`.

**4. Prepare o banco e suba o app**

```bash
npm run db:setup
npm run dev
```

Abra **http://localhost:3000** e bons estudos 🎉

## 🎮 Como usar no dia a dia

1. Abra **Estudar hoje** e faça a aula do dia.
2. Marque o checklist, anote o que achou importante e faça o quiz.
3. Passe nos **Flashcards** pendentes.
4. Tem o resumo da aula? Cole no chat e clique em **Processar aula** (veja abaixo).
5. Quer mais prática? Peça um quiz ao assistente **Gerador de quiz**, no chat.
6. Errou algo? Vá ao **Kanban**: estude o card, mova para **Feito** e crie o flashcard.
7. Acertou os flashcards dos erros? O **quiz de reforço** libera.

<details>
<summary><b>✨ Como transformar um resumo de aula em material de estudo</b></summary>

<br />

1. Cole o resumo no chat com IA e clique em **Processar aula**, embaixo da resposta.
2. A IA separa o conteúdo em quatro grupos:

| O que ela encontra | Para onde vai |
|---|---|
| Dúvidas e exercícios | **Kanban**, com uma coluna sugerida para cada card |
| Conceitos para memorizar | **Flashcards** |
| O que você errou | **Caderno de erros**. Se o erro já existe, soma mais uma vez nele |
| Ideias de quiz e pegadinhas | **Quiz** extra |

3. Você vê tudo antes: desmarca, edita, troca a coluna e escolhe o dia. **Nada é salvo sem você confirmar.**
4. Depois é só abrir aquele dia: está tudo junto na **Pasta da aula**.

</details>

<details>
<summary><b>📋 Como organizar o Kanban do seu jeito</b></summary>

<br />

- **Nova coluna**, em cima do quadro, cria uma coluna com o nome que você quiser. O lápis renomeia ou exclui (os cards dela voltam para *Para estudar*).
- **Novo card**, ou o `+` de qualquer coluna, cria um card.
- O **link de referência** se preenche enquanto você digita o título: usa o link que achar no título ou na descrição e, se não houver, monta uma busca no Google. Você pode trocar quando quiser.

</details>

## 🔌 Integrações opcionais

O app funciona sem nenhuma delas. Configure só o que quiser usar, no `.env` e na Vercel.

| Recurso | Variáveis | Onde conseguir |
|---|---|---|
| 🤖 Chat e IA | `GEMINI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) |
| 🛟 Reserva da IA | `OPENROUTER_API_KEY` | [OpenRouter](https://openrouter.ai/keys) |
| 📅 Assinar o calendário | `CALENDAR_TOKEN`, `STUDY_START_HOUR` | gere igual ao `SESSION_SECRET` |
| 🐙 Atividade do GitHub | `GITHUB_USERNAME`, `GITHUB_TOKEN` | o token é opcional |
| 📲 Lembrete no Telegram | `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `CRON_SECRET` | [@BotFather](https://t.me/BotFather) |
| 📧 Lembrete por e-mail | `RESEND_API_KEY`, `EMAIL_TO` | [Resend](https://resend.com) |

> [!NOTE]
> Com o chat ligado, as mensagens (e o que a busca consultar no app) são enviadas ao Google ou, se ele falhar, ao OpenRouter. Não cole senhas, chaves ou dados pessoais.

<details>
<summary><b>📲 Como configurar o lembrete pelo Telegram</b></summary>

<br />

1. No Telegram, abra o **@BotFather**, envie `/newbot` e guarde o token em `TELEGRAM_BOT_TOKEN`.
2. Abra a conversa com o seu bot e mande qualquer mensagem.
3. Acesse `https://api.telegram.org/bot<SEU_TOKEN>/getUpdates` e procure `"chat":{"id": ...}`. Esse número é o `TELEGRAM_CHAT_ID`.
4. Crie um `CRON_SECRET` e cadastre as três variáveis na Vercel.
5. Faça um novo deploy.

O `vercel.json` agenda o envio para as 22:00 UTC (19:00 em Brasília), e ele só avisa se o dia ainda não foi concluído. Para testar na hora:

```bash
curl -H "Authorization: Bearer SEU_CRON_SECRET" https://SEU-APP.vercel.app/api/cron/lembrete
```

</details>

## ⌨️ Comandos

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run build` | build de produção |
| `npm test` | testes |
| `npm run lint` | ESLint |
| `npm run typecheck` | checagem de tipos |
| `npm run db:setup` | aplica as migrações e carrega a trilha |
| `npm run db:seed` | atualiza o conteúdo da trilha **sem apagar o progresso** |
| `npm run db:backup` | salva um backup em `backups/` |
| `npm run db:reset` | ⚠️ **apaga o banco inteiro** |

> [!CAUTION]
> `npm run db:reset` apaga todo o progresso do banco apontado pelo `.env`. Nunca rode contra o banco de produção.

<details>
<summary><b>📆 Como trocar a data de início da trilha</b></summary>

<br />

Se você só se atrasou, use o botão **Reagendar dias restantes**, no Calendário. Nada é apagado.

Para começar uma trilha nova do zero, edite `START_DATE` em `prisma/seed-data/config.ts` e rode `npm run db:reset` (isso apaga o progresso).

</details>

## ☁️ Publicar na Vercel

1. Importe o repositório na Vercel. O script `vercel-build` já aplica as migrações antes do build.
2. Em **Settings → Environment Variables**, cadastre `DATABASE_URL`, `DIRECT_URL`, `SESSION_SECRET` e as integrações que for usar.
3. Faça o deploy.
4. Se o banco for novo, carregue a trilha uma vez, da sua máquina: `npm run db:seed`.

## 🔒 Segurança

- O app é de um usuário só e exige login.
- A senha fica guardada apenas como hash, e 5 tentativas erradas bloqueiam o IP por 15 minutos.
- As chaves de API ficam só no servidor. O `.env` e a pasta `backups/` não vão para o Git.

---

<div align="center">

Feito com 💜 e bastante café, um dia de cada vez.
DevThiago

</div>
