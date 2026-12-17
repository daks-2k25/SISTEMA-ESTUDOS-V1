"use client";

import { useState, useTransition, type ReactNode } from "react";
import { BookX, Layers, ListChecks, Save, Sparkles, SquareKanban, type LucideIcon } from "lucide-react";
import { analyzeLessonAction, saveLessonAction } from "@/actions/lesson-digest-actions";
import { Button } from "@/components/ui/button";
import { ModalDialog } from "@/components/ui/modal-dialog";
import { CARD_TITLE_MAX_LENGTH } from "@/domain/kanban";
import type { KnownError, LessonAnalysis } from "@/domain/lesson-digest";
import {
  countSelected,
  createLessonDraft,
  describeSaveResult,
  toSaveLessonInput,
  type LessonDraft,
} from "@/services/lesson-selection";

interface LessonDialogProps {
  open: boolean;
  material: string;
  dayNumber: number | null;
  onClose: () => void;
  onSaved: (message: string) => void;
}

const FIELD_CLASS = "w-full min-w-0 rounded-md border border-line bg-surface px-2.5 py-2 text-sm text-ink";
const ITEM_CLASS = "space-y-2 rounded-md border border-line bg-surface-2 p-3 transition has-[input[type=checkbox]:not(:checked)]:opacity-50";

function Section({ icon: Icon, title, count, children }: { icon: LucideIcon; title: string; count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <section className="space-y-2">
      <h3 className="flex items-center gap-2 text-sm font-extrabold text-ink">
        <Icon aria-hidden className="size-4 text-accent-ink" />
        {title} <span className="text-ink-faint">({count})</span>
      </h3>
      {children}
    </section>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <input
      type="checkbox"
      aria-label={label}
      checked={checked}
      onChange={(event) => onChange(event.target.checked)}
      className="mt-2.5 size-4 shrink-0 accent-[#7c3aed]"
    />
  );
}

function patchAt<Item>(items: Item[], index: number, patch: Partial<Item>): Item[] {
  return items.map((item, position) => (position === index ? { ...item, ...patch } : item));
}

function RepeatNotice({ known, onSeparate }: { known: KnownError; onSeparate: () => void }) {
  return (
    <div className="flex flex-wrap items-center gap-2 rounded-sm border border-warning/40 bg-warning/10 px-2 py-1.5 text-xs font-semibold text-warning">
      <span>Você já errou isso: &quot;{known.title}&quot;. Ao salvar, soma mais uma vez nele.</span>
      <button type="button" onClick={onSeparate} className="underline">
        É outro erro
      </button>
    </div>
  );
}

interface EditorProps {
  analysis: LessonAnalysis;
  draft: LessonDraft;
  onChange: (draft: LessonDraft) => void;
}

function CardItems({ analysis, draft, onChange }: EditorProps) {
  return draft.cards.map((card, index) => {
    const update = (patch: Partial<typeof card>) => onChange({ ...draft, cards: patchAt(draft.cards, index, patch) });
    return (
      <div key={index} className={ITEM_CLASS}>
        <div className="flex items-start gap-2">
          <Check label={"Salvar card " + card.title} checked={card.selected} onChange={(selected) => update({ selected })} />
          <div className="min-w-0 flex-1 space-y-2">
            <input aria-label="Título do card" value={card.title} maxLength={CARD_TITLE_MAX_LENGTH} onChange={(event) => update({ title: event.target.value })} className={FIELD_CLASS} />
            {card.description ? <p className="text-xs text-ink-soft">{card.description}</p> : null}
            <label className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
              Coluna
              <select value={card.column} onChange={(event) => update({ column: event.target.value })} className={FIELD_CLASS}>
                {analysis.columns.map((column) => (
                  <option key={column.id} value={column.id}>{column.label}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>
    );
  });
}

function FlashcardItems({ draft, onChange }: EditorProps) {
  return draft.flashcards.map((card, index) => {
    const update = (patch: Partial<typeof card>) => onChange({ ...draft, flashcards: patchAt(draft.flashcards, index, patch) });
    return (
      <div key={index} className={ITEM_CLASS}>
        <div className="flex items-start gap-2">
          <Check label={"Salvar flashcard " + card.question} checked={card.selected} onChange={(selected) => update({ selected })} />
          <div className="min-w-0 flex-1 space-y-2">
            <input aria-label="Pergunta do flashcard" value={card.question} maxLength={500} onChange={(event) => update({ question: event.target.value })} className={FIELD_CLASS} />
            <textarea aria-label="Resposta do flashcard" value={card.answer} maxLength={4000} rows={2} onChange={(event) => update({ answer: event.target.value })} className={FIELD_CLASS} />
          </div>
        </div>
      </div>
    );
  });
}

function ErrorItems({ analysis, draft, onChange }: EditorProps) {
  return draft.errors.map((error, index) => {
    const update = (patch: Partial<typeof error>) => onChange({ ...draft, errors: patchAt(draft.errors, index, patch) });
    const known = analysis.knownErrors.find((item) => item.id === error.repeatsErrorId);
    return (
      <div key={index} className={ITEM_CLASS}>
        <div className="flex items-start gap-2">
          <Check label={"Salvar erro " + error.title} checked={error.selected} onChange={(selected) => update({ selected })} />
          <div className="min-w-0 flex-1 space-y-2">
            {known ? <RepeatNotice known={known} onSeparate={() => update({ repeatsErrorId: null })} /> : null}
            <input aria-label="Título do erro" value={error.title} maxLength={160} onChange={(event) => update({ title: event.target.value })} className={FIELD_CLASS} />
            <p className="text-xs text-ink-soft">{error.description}</p>
            {error.codeWrong ? <pre className="overflow-x-auto rounded-sm border border-danger/30 p-2 text-xs">{error.codeWrong}</pre> : null}
            {error.codeRight ? <pre className="overflow-x-auto rounded-sm border border-success/30 p-2 text-xs">{error.codeRight}</pre> : null}
          </div>
        </div>
      </div>
    );
  });
}

function QuestionItems({ draft, onChange }: EditorProps) {
  return draft.questions.map((question, index) => (
    <div key={question.id} className={ITEM_CLASS}>
      <div className="flex items-start gap-2">
        <Check label={"Salvar pergunta " + question.prompt} checked={question.selected} onChange={(selected) => onChange({ ...draft, questions: patchAt(draft.questions, index, { selected }) })} />
        <div className="min-w-0 flex-1 space-y-2">
          <p className="pt-1.5 text-sm font-semibold text-ink">{question.prompt}</p>
          {question.code ? <pre className="overflow-x-auto rounded-sm border border-line bg-surface p-2 text-xs">{question.code}</pre> : null}
          <ul className="space-y-1 text-xs text-ink-soft">
            {question.options.map((option) => (
              <li key={option.id} className={option.id === question.correctOptionId ? "font-bold text-success" : undefined}>
                {option.id}) {option.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  ));
}

function Preview({ analysis, onClose, onSaved }: { analysis: LessonAnalysis } & Pick<LessonDialogProps, "onClose" | "onSaved">) {
  const [draft, setDraft] = useState(() => createLessonDraft(analysis));
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const editor = { analysis, draft, onChange: setDraft };
  const selected = countSelected(draft);

  function save() {
    startTransition(async () => {
      const result = await saveLessonAction(toSaveLessonInput(draft, analysis.digest.quiz?.title ?? "Quiz da aula"));
      if (!result.ok) {
        setError(result.error);
        return;
      }
      onSaved(describeSaveResult(result.data));
      onClose();
    });
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-ink-soft">Desmarque o que não quer e edite o que quiser. Nada é salvo antes de você confirmar.</p>
      <label className="block space-y-1.5">
        <span className="text-sm font-semibold text-ink">Dia da trilha</span>
        <select
          value={draft.dayNumber ?? ""}
          onChange={(event) => setDraft({ ...draft, dayNumber: event.target.value === "" ? null : Number(event.target.value) })}
          className={FIELD_CLASS}
        >
          <option value="">Escolha o dia</option>
          {analysis.days.map((day) => (
            <option key={day.dayNumber} value={day.dayNumber}>Dia {day.dayNumber} · {day.topic}</option>
          ))}
        </select>
      </label>
      <Section icon={SquareKanban} title="Kanban" count={draft.cards.length}><CardItems {...editor} /></Section>
      <Section icon={Layers} title="Flashcards" count={draft.flashcards.length}><FlashcardItems {...editor} /></Section>
      <Section icon={BookX} title="Caderno de erros" count={draft.errors.length}><ErrorItems {...editor} /></Section>
      <Section icon={ListChecks} title="Quiz" count={draft.questions.length}><QuestionItems {...editor} /></Section>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button size="md" icon={Save} loading={isPending} disabled={selected === 0} onClick={save}>
          Salvar selecionados ({selected})
        </Button>
      </div>
    </div>
  );
}

function LessonBody({ material, dayNumber, onClose, onSaved }: Omit<LessonDialogProps, "open">) {
  const [analysis, setAnalysis] = useState<LessonAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function analyze() {
    setError(null);
    startTransition(async () => {
      const result = await analyzeLessonAction({ material, dayNumber });
      if (result.ok) setAnalysis(result.data);
      else setError(result.error);
    });
  }

  if (analysis) return <Preview analysis={analysis} onClose={onClose} onSaved={onSaved} />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-ink-soft">
        A IA lê esta conversa e separa o que vai para o Kanban, os flashcards, o Caderno de erros e um quiz. Usa 1 mensagem do seu limite diário e leva alguns segundos.
      </p>
      {error ? <p role="alert" className="text-sm font-semibold text-danger">{error}</p> : null}
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button variant="secondary" size="md" onClick={onClose}>Cancelar</Button>
        <Button size="md" icon={Sparkles} loading={isPending} onClick={analyze}>
          {error ? "Tentar de novo" : "Separar a aula"}
        </Button>
      </div>
    </div>
  );
}

export function LessonDialog(props: LessonDialogProps) {
  return (
    <ModalDialog open={props.open} title="Processar aula" onClose={props.onClose} className="max-h-[90dvh] w-[min(94vw,48rem)] overflow-y-auto">
      <LessonBody {...props} />
    </ModalDialog>
  );
}
