"use client";

import {
  BookX,
  CalendarDays,
  Code2,
  FileUp,
  Layers,
  ListChecks,
  Map as MapIcon,
  MessageCircle,
  MessageSquareText,
  NotebookPen,
  SquareKanban,
  Target,
  Upload,
} from "lucide-react";
import { MoreMenu, type MoreMenuItem } from "@/components/features/more-menu";
import { Tabs, type TabItem } from "@/components/ui/tabs";

interface NavTabsProps {
  dueFlashcards: number;
}

const MORE_ITEMS: MoreMenuItem[] = [
  { href: "/quiz", label: "Quiz", icon: ListChecks },
  { href: "/quiz/importar", label: "Importar quiz", icon: FileUp },
  { href: "/quiz/pontos-fracos", label: "Pontos fracos", icon: Target },
  { href: "/erros", label: "Caderno de erros", icon: BookX },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/prompts", label: "Prompts", icon: MessageSquareText },
  { href: "/flashcards/importar", label: "Importar flashcards", icon: Upload },
];

export function NavTabs({ dueFlashcards }: NavTabsProps) {
  const items: TabItem[] = [
    { href: "/", label: "Estudar Hoje", icon: NotebookPen },
    {
      href: "/flashcards",
      label: "Flashcards Pendentes",
      icon: Layers,
      badge: dueFlashcards,
    },
    { href: "/desafios", label: "Desafio do Dia", icon: Code2 },
    { href: "/calendario", label: "Calendário 120 Dias", icon: CalendarDays },
    { href: "/roadmap", label: "Roadmap", icon: MapIcon },
    { href: "/kanban", label: "Kanban", icon: SquareKanban },
  ];

  return (
    <div className="flex items-start gap-2">
      <div className="min-w-0 flex-1">
        <Tabs items={items} ariaLabel="Navegação principal" />
      </div>
      <MoreMenu items={MORE_ITEMS} />
    </div>
  );
}
