import { DatabaseZap } from "lucide-react";

export interface Suggestion {
  text: string;
  useSystem: boolean;
}

export const SUGGESTION_SETS: Suggestion[][] = [
  [
    { text: "O que eu estudo hoje?", useSystem: true },
    { text: "O que está parado no meu Kanban?", useSystem: true },
    { text: "Me explica closures", useSystem: false },
  ],
  [
    { text: "Quais são meus pontos fracos?", useSystem: true },
    { text: "Resume a minha semana", useSystem: true },
    { text: "Me dá um desafio de 10 minutos", useSystem: false },
  ],
  [
    { text: "O que eu errei essa semana?", useSystem: true },
    { text: "Quais flashcards estão atrasados?", useSystem: true },
    { text: "Me explica promises com uma analogia", useSystem: false },
  ],
];

export function SuggestionChips({ suggestions, disabled, onPick }: { suggestions: Suggestion[]; disabled: boolean; onPick: (suggestion: Suggestion) => void }) {
  return (
    <div className="flex max-w-3xl flex-wrap justify-center gap-2">
      {suggestions.map((suggestion, index) => (
        <button key={suggestion.text} type="button" disabled={disabled} onClick={() => onPick(suggestion)} title={suggestion.useSystem ? "Envia consultando os seus dados no sistema" : undefined} style={{ animationDelay: 0.2 + index * 0.08 + "s" }} className="core-in inline-flex items-center gap-2 rounded-full border border-[#a78bfa]/25 bg-[#24164f]/70 px-4 py-2 text-xs font-semibold text-[#f5f2fc] backdrop-blur transition hover:-translate-y-0.5 hover:border-[#ff5a1f]/70 hover:bg-[#2f1f62] disabled:pointer-events-none disabled:opacity-50">
          {suggestion.text}
          {suggestion.useSystem ? <DatabaseZap aria-hidden className="size-3.5 text-[#fde047]" /> : null}
        </button>
      ))}
    </div>
  );
}
