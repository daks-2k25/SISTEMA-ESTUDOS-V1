import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { COURSE_PROMPT_CONTENT, DOUBTS_PROMPT_CONTENT, defaultPrompts } from "@/domain/default-prompts";

function readPromptFile(fileName: string): string {
  return readFileSync(join(process.cwd(), "content", "prompts", fileName), "utf8");
}

describe("prompts padrão do curso", () => {
  it("tem o texto idêntico ao dos arquivos .md", () => {
    expect(COURSE_PROMPT_CONTENT).toBe(readPromptFile("curso-portatil.md"));
    expect(DOUBTS_PROMPT_CONTENT).toBe(readPromptFile("tira-duvidas.md"));
  });

  it("liga cada prompt ao seu arquivo, título e categoria", () => {
    expect(defaultPrompts.map((prompt) => [prompt.title, prompt.category])).toEqual([
      ["Professor do curso (portátil, qualquer IA)", "CURSO"],
      ["Tira-dúvidas (chat separado)", "TIRA_DUVIDAS"],
    ]);
    for (const prompt of defaultPrompts) {
      expect(prompt.content).toBe(readPromptFile(prompt.fileName));
    }
  });
});
