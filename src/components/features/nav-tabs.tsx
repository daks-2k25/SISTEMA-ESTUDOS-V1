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
import { AiChatButton } from "@/components/features/ai-chat-button";
import { MoreMenu, type MoreMenuItem } from "@/components/features/more-menu";
import { Tabs, type TabItem } from "@/components/ui/tabs";
import { cn } from "@/lib/cn";
import { useFittingTabs } from "@/lib/use-fitting-tabs";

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

  const { containerRef, measureRef, reservedRef, count } = useFittingTabs();
  const visibleCount = count ?? items.length;

  return (
    <div ref={containerRef} className="relative flex items-start gap-2">
      <div ref={measureRef} aria-hidden inert className="invisible absolute inset-x-0 top-0 h-0 overflow-hidden">
        <div className="w-max">
          <Tabs items={items} ariaLabel="Medição da navegação" />
        </div>
      </div>
      <div className={cn("min-w-0 flex-1", count === null && "invisible overflow-hidden")}>
        <Tabs items={items.slice(0, visibleCount)} ariaLabel="Navegação principal" />
      </div>
      <div ref={reservedRef} className="flex shrink-0 gap-2">
        <AiChatButton />
        <MoreMenu items={[...items.slice(visibleCount), ...MORE_ITEMS]} />
      </div>
    </div>
  );
}
