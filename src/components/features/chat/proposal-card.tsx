"use client";

import { useState, useTransition } from "react";
import { Ban, Check, CircleCheck, X } from "lucide-react";
import { resolveProposalAction } from "@/actions/chat-actions";
import { Button } from "@/components/ui/button";
import { PROPOSAL_TYPE_LABELS, type ChatProposal, type ProposalStatus } from "@/domain/chat-proposal";
import { errorCategoryLabel } from "@/domain/error-note";

interface ProposalCardProps {
  proposal: ChatProposal;
  threadId: string | null;
  disabled: boolean;
}

interface Field {
  label: string;
  value: string | null;
  isCode?: boolean;
}

function fieldsOf(proposal: ChatProposal): Field[] {
  switch (proposal.tipo) {
    case "kanban":
      return [
        { label: "Título", value: proposal.dados.titulo },
        { label: "Descrição", value: proposal.dados.descricao },
        { label: "Coluna", value: "Para estudar" },
      ];
    case "flashcard":
      return [
        { label: "Pergunta", value: proposal.dados.pergunta },
        { label: "Resposta", value: proposal.dados.resposta },
        { label: "Dia", value: proposal.dados.dia === null ? "Dia atual do plano" : String(proposal.dados.dia) },
      ];
    case "erro":
      return [
        { label: "Título", value: proposal.dados.titulo },
        { label: "Explicação", value: proposal.dados.descricao },
        { label: "Categoria", value: errorCategoryLabel(proposal.dados.categoria) },
        { label: "Aula", value: proposal.dados.aula === null ? null : String(proposal.dados.aula) },
        { label: "Código errado", value: proposal.dados.codigoErrado, isCode: true },
        { label: "Código certo", value: proposal.dados.codigoCerto, isCode: true },
      ];
  }
}

function FieldList({ fields }: { fields: Field[] }) {
  return (
    <dl className="max-h-64 space-y-2 overflow-y-auto">
      {fields.map((field) =>
        field.value ? (
          <div key={field.label}>
            <dt className="text-xs font-bold tracking-wider text-ink-soft uppercase">{field.label}</dt>
            <dd className={field.isCode ? "overflow-x-auto font-mono text-xs whitespace-pre" : "whitespace-pre-wrap break-words"}>
              {field.value}
            </dd>
          </div>
        ) : null,
      )}
    </dl>
  );
}

function ResolvedLabel({ status }: { status: Exclude<ProposalStatus, "pendente"> }) {
  const Icon = status === "criado" ? CircleCheck : Ban;
  return (
    <p role="status" className="flex items-center gap-2 text-xs font-semibold text-ink-soft">
      <Icon aria-hidden className="size-4" />
      {status === "criado" ? "Criado no sistema." : "Descartado."}
    </p>
  );
}

export function ProposalCard({ proposal, threadId, disabled }: ProposalCardProps) {
  const [status, setStatus] = useState<ProposalStatus>(proposal.status);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function resolve(decision: "confirmar" | "descartar") {
    startTransition(async () => {
      setError(null);
      const result = await resolveProposalAction({ threadId, proposalId: proposal.id, decision });
      if (result.ok) setStatus(decision === "confirmar" ? "criado" : "descartado");
      else setError(result.error);
    });
  }

  const isBlocked = disabled || isPending || threadId === null;

  return (
    <section aria-label={"Proposta: " + PROPOSAL_TYPE_LABELS[proposal.tipo]} className="mt-3 space-y-3 rounded-md border border-line bg-surface-2 p-3">
      <h3 className="text-xs font-bold tracking-wider text-accent-ink uppercase">{PROPOSAL_TYPE_LABELS[proposal.tipo]}</h3>
      <FieldList fields={fieldsOf(proposal)} />
      {status === "pendente" ? (
        <div className="flex flex-wrap gap-2">
          <Button size="md" icon={Check} disabled={isBlocked} onClick={() => resolve("confirmar")}>Confirmar</Button>
          <Button variant="secondary" size="md" icon={X} disabled={isBlocked} onClick={() => resolve("descartar")}>Descartar</Button>
        </div>
      ) : (
        <ResolvedLabel status={status} />
      )}
      {error ? <p role="alert" className="text-xs font-semibold text-danger">{error}</p> : null}
    </section>
  );
}
