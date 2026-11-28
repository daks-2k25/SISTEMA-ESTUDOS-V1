import type { SectionWorkContent } from "@/domain/section-work";

export const SECTION_WORKS: SectionWorkContent[] = [
  {
    sectionNumber: 1,
    title: "Jogo da forca ou sistema de notas de uma turma",
    summary: "Programa em JavaScript puro que usa classes e arrays para guardar o estado e mostrar o resultado no console.",
  },
  {
    sectionNumber: 2,
    title: "Landing page de restaurante",
    summary: "Página responsiva em HTML, CSS e JavaScript com cardápio, localização e formulário de reserva validado.",
  },
  {
    sectionNumber: 3,
    title: "Biblioteca virtual tipada",
    summary: "Cadastro de livros, autores e empréstimos em TypeScript com interfaces, uniões e genéricos.",
  },
  {
    sectionNumber: 4,
    title: "Quadro Kanban em React",
    summary: "Quadro com colunas e cards que podem ser criados, editados e movidos, com estado e componentes em React.",
  },
  {
    sectionNumber: 5,
    title: "Blog com posts em markdown",
    summary: "Blog em Next.js que lê arquivos markdown, gera a lista de posts e uma página para cada um.",
  },
  {
    sectionNumber: 6,
    title: "API de livros ou receitas com Express",
    summary: "API REST com rotas de listar, criar, editar e remover, validação e um middleware de log.",
  },
  {
    sectionNumber: 7,
    title: "Modelagem de uma escola no Prisma",
    summary: "Schema com alunos, turmas, professores e notas, com relações, migrations e um seed de exemplo.",
  },
  {
    sectionNumber: 8,
    title: "API de agendamentos em NestJS",
    summary: "API com módulos, DTOs validados e PrismaService para marcar, remarcar e cancelar horários.",
  },
  {
    sectionNumber: 9,
    title: "Sistema multiusuário com login JWT e RLS",
    summary: "Back-end com login por JWT em que cada usuário só enxerga os próprios dados graças ao RLS do Postgres.",
  },
];
