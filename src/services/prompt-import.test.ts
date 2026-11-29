import { describe, expect, it } from "vitest";
import { planPromptFileImport, titleFromFileName } from "@/services/prompt-import";

function file(name: string, text: string, size = text.length) {
  return { name, size, text };
}

describe("importação de prompts por arquivo", () => {
  it("usa o nome do arquivo sem extensão como título e o texto como conteúdo", () => {
    const plan = planPromptFileImport([file("revisao-semanal.md", "Revise comigo."), file("Código.TXT", "Corrija.")]);

    expect(plan.errors).toEqual([]);
    expect(plan.ready).toEqual([
      { fileName: "revisao-semanal.md", title: "revisao-semanal", content: "Revise comigo." },
      { fileName: "Código.TXT", title: "Código", content: "Corrija." },
    ]);
  });

  it("recusa arquivo acima de 100 KB, vazio ou com outra extensão, com mensagens em português", () => {
    const plan = planPromptFileImport([
      file("grande.md", "", 100 * 1024 + 1),
      file("vazio.txt", "  \n "),
      file("imagem.png", "x"),
      file("ok.md", "Texto"),
    ]);

    expect(plan.ready.map((item) => item.fileName)).toEqual(["ok.md"]);
    expect(plan.errors).toEqual([
      { fileName: "grande.md", message: "O arquivo passa de 100 KB." },
      { fileName: "vazio.txt", message: "O arquivo está vazio." },
      { fileName: "imagem.png", message: "Só são aceitos arquivos .md ou .txt." },
    ]);
  });

  it("aceita exatamente 100 KB e recusa conteúdo acima de 20.000 caracteres", () => {
    expect(planPromptFileImport([file("limite.md", "a", 100 * 1024)]).ready).toHaveLength(1);
    expect(planPromptFileImport([file("longo.md", "a".repeat(20_001))]).errors[0].message).toBe(
      "O conteúdo passa de 20.000 caracteres.",
    );
  });

  it("corta títulos longos em 120 caracteres", () => {
    expect(titleFromFileName("a".repeat(130) + ".md")).toHaveLength(120);
  });
});
