import { z } from "zod";

export const FINAL_SECTION_KEY = "final";

const boxListSchema = z.array(z.string().trim().min(1)).min(1);

const roadmapSectionSchema = z.object({
  key: z.union([z.string().regex(/^[1-9]$/), z.literal(FINAL_SECTION_KEY)]),
  sectionNumber: z.number().int().min(1).max(9).nullable(),
  title: z.string().trim().min(1),
  leftKind: z.enum(["aulas", "extras"]),
  left: boxListSchema,
  right: boxListSchema,
});

export type RoadmapSection = z.infer<typeof roadmapSectionSchema>;

const ROADMAP_DATA = [
  {
    key: "1",
    sectionNumber: 1,
    title: "JavaScript",
    leftKind: "aulas",
    left: [
      "Ambiente e depuração (1–3)",
      "Funções e fluxo (4–6)",
      "Arrow e closures (7)",
      "Arrays, objetos e JSON (8–9)",
      "Erros, módulos, classes",
      "Async e fetch (13–14)",
    ],
    right: ["Trabalho: forca ou notas", "LeetCode fácil (opcional)"],
  },
  {
    key: "2",
    sectionNumber: 2,
    title: "HTML, CSS, DOM",
    leftKind: "aulas",
    left: ["HTML semântico e formulários", "CSS: box model, Flexbox, Grid", "DOM e eventos", "localStorage e ARIA"],
    right: ["Portfólio v1 (HTML/CSS/JS)", "Marco: checklist e cards", "Trabalho: landing page"],
  },
  {
    key: "3",
    sectionNumber: 3,
    title: "TypeScript",
    leftKind: "aulas",
    left: ["Tipos, interface e type", "Uniões e narrowing", "Genéricos e utility types"],
    right: ["Marco: tipar e SM-2", "Trabalho: biblioteca tipada"],
  },
  {
    key: "4",
    sectionNumber: 4,
    title: "React",
    leftKind: "aulas",
    left: ["Componentes, JSX e props", "useState e useEffect", "Listas, key e formulários", "Estado e busca de dados"],
    right: ["Marco: painel de estudos", "Trabalho: quadro Kanban"],
  },
  {
    key: "5",
    sectionNumber: 5,
    title: "Next.js",
    leftKind: "aulas",
    left: ["Rotas e layouts", "Server e Client Components", "Server Actions e handlers", "Formulários, erros e deploy"],
    right: ["Portfólio v2 em Next.js", "Marco: telas do sistema", "Trabalho: blog markdown"],
  },
  {
    key: "6",
    sectionNumber: 6,
    title: "Node e Express",
    leftKind: "aulas",
    left: ["HTTP e módulo fs", "Express: rotas GET e POST", "Middlewares"],
    right: ["Trabalho: API de livros"],
  },
  {
    key: "7",
    sectionNumber: 7,
    title: "Prisma",
    leftKind: "aulas",
    left: [
      "ORM e primeiro schema",
      "Tipos, atributos, relações",
      "CRUD com Prisma Client",
      "include, select e N+1",
      "Migrations, seed, transações",
    ],
    right: ["Marco: banco do sistema", "Trabalho: escola no Prisma"],
  },
  {
    key: "8",
    sectionNumber: 8,
    title: "NestJS",
    leftKind: "aulas",
    left: ["Módulos e controllers", "Providers e injeção (DI)", "DTOs, validação e Jest"],
    right: ["Usa o PrismaService", "Marco: API do sistema", "Trabalho: agendamentos"],
  },
  {
    key: "9",
    sectionNumber: 9,
    title: "Postgres + JWT",
    leftKind: "aulas",
    left: ["Modelagem relacional e UUID", "Row Level Security (RLS)", "Autenticação com JWT", "Nest + Postgres + Prisma"],
    right: ["Marco: sistema completo", "Trabalho: JWT + RLS"],
  },
  {
    key: FINAL_SECTION_KEY,
    sectionNumber: null,
    title: "Projetos finais",
    leftKind: "extras",
    left: ["Lacunas (opcional, ~10)", "Git, Docker e deploy", "Segurança web e testes"],
    right: ["Sistema de estudos", "Portfólio publicado", "Mini CRM (JWT + RLS)"],
  },
];

export const ROADMAP_SECTIONS: RoadmapSection[] = z.array(roadmapSectionSchema).parse(ROADMAP_DATA);
