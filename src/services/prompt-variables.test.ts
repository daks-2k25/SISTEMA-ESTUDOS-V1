import { describe, expect, it } from "vitest";
import { extractPromptVariables, fillPromptVariables } from "@/services/prompt-variables";

describe("variáveis do prompt", () => {
  it("encontra cada marcador uma vez, na ordem em que aparece, aceitando espaços", () => {
    const content = "Aula {{AULA}}.\n{{ RESUMO_DE_RETOMADA }}\nDe novo {{AULA}}.";

    expect(extractPromptVariables(content)).toEqual(["AULA", "RESUMO_DE_RETOMADA"]);
  });

  it("ignora texto sem marcador ou com chaves incompletas", () => {
    expect(extractPromptVariables("Sem variáveis {AULA} {{}} {{com espaço}}")).toEqual([]);
  });

  it("substitui todas as ocorrências e mantém o marcador quando o valor fica vazio", () => {
    const content = "Aula {{AULA}} e {{ AULA }}. Resumo: {{RESUMO}}";

    expect(fillPromptVariables(content, { AULA: "7", RESUMO: "" })).toBe("Aula 7 e 7. Resumo: {{RESUMO}}");
  });

  it("não interpreta símbolos especiais do valor", () => {
    expect(fillPromptVariables("Código: {{CODIGO}}", { CODIGO: "$& e $1" })).toBe("Código: $& e $1");
  });
});
