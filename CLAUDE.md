# DevJr 120

App pessoal para organizar uma trilha de estudos de 120 dias (de estagiário a dev júnior). Interface 100% em português do Brasil.

Estas regras valem para TODAS as fases e devem ser seguidas sempre.

## Stack

- Next.js (versão estável mais recente, App Router)
- TypeScript em modo strict
- Tailwind CSS
- Lucide Icons (lucide-react)
- Prisma ORM em versão ESTÁVEL (não usar release candidate/rc/beta) com PostgreSQL (Neon)
- Zod para validação
- Server Actions para mutações

## Arquitetura

Clean Architecture, DRY e SOLID.

- src/domain: tipos, entidades e regras puras (sem React, sem Prisma).
- src/repositories: único lugar que fala com o Prisma. Interfaces + implementações.
- src/use-cases: regras de aplicação, recebem repositórios por parâmetro.
- src/services: lógica pura reutilizável (ex.: algoritmo SM-2, datas, streak).
- src/actions: Server Actions finas, validam com Zod e chamam use-cases.
- src/components: UI reutilizável, separada em ui/ (genéricos) e features/.
- src/app: apenas rotas, layouts e composição.
- src/lib: prisma client singleton, utilitários.

## Regras de código

- NUNCA escrever comentários no código (nenhum //, /* */ ou JSX {/* */}). Nomes claros substituem comentários.
- Sem `any`. Tipos explícitos nas fronteiras. Funções pequenas com uma responsabilidade.
- Nada de lógica de negócio dentro de componentes.
- Campos JSON ficam como string (texto) no banco; converta com funções de mapeamento no repositório (parse/serialize), nunca espalhe JSON.parse pela UI.

## Visual

- Fundo da aplicação #0B0F19.
- Cards glassmorphism: bg-white/5, backdrop-blur, borda border-white/10, cantos arredondados grandes.
- Gradientes violeta → índigo em destaques e botões principais.
- Botões grandes, visíveis, com ícone Lucide, estados hover/focus/disabled claros.
- Responsivo (mobile first), foco visível para acessibilidade.

## Qualidade

Ao final de cada fase rode `npm run build` e `npx tsc --noEmit`, corrija tudo e só então diga que terminou. Resuma o que foi feito em no máximo 8 linhas e diga como testar.

## Chat com IA e quiz de reforço (combinado com o usuário)

Chat com assistentes configuráveis (Gemini) já existe em `/chat`. A meta de acerto do quiz é 60% (nota 6,0); a avaliação de módulo continua com mínimo 70.

### Fluxo do quiz gerado por IA (implementado; passos 1 a 8 abaixo já existem)

1. Usuário informa o tema da aula ao assistente "Gerador de quiz"; o quiz é gerado sem repetir perguntas antigas e importado após prévia (pergunta adicional "quiz extra", sem substituir o quiz da trilha).
2. Opção para escolher só múltipla escolha ou misto (múltipla escolha, "o que este código imprime?", completar lacuna).
3. O app guarda acerto e erro por pergunta (tabela nova).
4. Cada erro vira card no Kanban em "Para estudar", com rótulo "Adicionado por Gemini" (também no botão "Adicionar ao Kanban" do chat). O card traz a explicação de por que a alternativa certa é a certa.
5. Painel no topo do Kanban: "X de Y estudados". O quiz de reforço (só perguntas novas sobre os pontos errados) só é liberado quando todos os cards daquele quiz estiverem em FEITO. Card apagado deixa de contar. A regra de bloqueio fica no app, não na IA.
6. Mapa de pontos fracos (temas com mais erros e ciclos de reforço) e histórico simples de ciclos (nota original, erros, nota do reforço).
7. Flashcards a partir dos erros (implementado): ao mover o card do erro para FEITO, a IA sugere um flashcard e o usuário aprova, edita ou dispensa. O reforço só libera com todos os cards em FEITO e cada flashcard acertado uma vez (ou dispensado).
8. O quiz extra só altera a nota do dia se a nota nova for maior. Resultado por pergunta só é guardado para quizzes gerados (não para o quiz original do dia).

### Sugestões adiadas (voltar a propor ao usuário)

- Aviso de revisão: dias depois de passar no reforço, sugerir um mini-quiz do mesmo tema (combina com a repetição espaçada).
- Dificuldade que se ajusta ao histórico do tema no quiz de reforço.

## Checklist para rodar em outro computador (ex.: PC de casa)

O `.env` não vai para o git. O resto sim.

1. `git pull` na pasta do projeto.
2. `npm install` (também gera o cliente do Prisma).
3. No `.env` (já existente no PC de casa), acrescentar só `GEMINI_API_KEY="..."` (chave de https://aistudio.google.com/apikey). `GEMINI_MODEL` é opcional (padrão `gemini-3.5-flash-lite`; o `gemini-3.5-flash` é mais capaz, mas bem mais lento e dá 503 com frequência).
4. Aplicar as migrations novas no banco do `.env`: `npx prisma migrate deploy`. Esse comando só cria tabelas novas e não apaga dados. Se o `.env` aponta para o banco de produção, a Vercel também roda isso sozinha no próximo deploy (script `vercel-build`).
5. `npm run dev` e abrir `/chat/assistentes`; clicar em "Restaurar assistentes padrão" para criar Professor do curso, Tira-dúvidas e Gerador de quiz (ou rodar `npm run seed:chat`).
6. Na Vercel: adicionar `GEMINI_API_KEY` em Settings > Environment Variables (Production e Preview) e fazer um novo deploy.

Nunca colar a chave no chat, no código nem no git. Não rodar `db:reset` nem `prisma migrate dev` contra o banco de produção.
