import { CopyableCode } from "@/components/ui/copyable-code";

const CSV_EXAMPLE =
  "courseLesson,dayNumber,question,answer,codeExample\n7,,O que é uma closure?,Função que lembra o escopo onde foi criada.,\n,8,Qual a nota mínima da avaliação?,70.,";

export function ImportExample({ example }: { example: string }) {
  return (
    <div className="space-y-3 text-sm text-ink-soft">
      <p>
        Cada card precisa de <code>question</code>, <code>answer</code> e de <strong>um</strong> destes:{" "}
        <code>courseLesson</code> (número da aula do curso) ou <code>dayNumber</code> (dia da trilha, para dias sem
        aula). <code>codeExample</code> é opcional.
      </p>
      <CopyableCode code={example} />
      <p>Em CSV, use o cabeçalho abaixo (as colunas que não usar podem ficar vazias):</p>
      <pre className="overflow-x-auto rounded-md border border-line bg-code p-4 text-xs text-ink">{CSV_EXAMPLE}</pre>
    </div>
  );
}
