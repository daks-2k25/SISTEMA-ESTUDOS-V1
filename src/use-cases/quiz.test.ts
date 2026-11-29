import { describe, expect, it } from "vitest";
import { InvalidInputError } from "@/domain/errors";
import { InMemoryStudyDayRepository, buildStudyDay } from "@/repositories/in-memory-study-day-repository";
import { QUIZ_IMPORT_EXAMPLE } from "@/services/quiz-import";
import { getQuizDay, importQuizzes, listQuizzes, planQuizImport, recordQuizScore } from "@/use-cases/quiz";

function createRepository() {
  return new InMemoryStudyDayRepository([
    buildStudyDay({ dayNumber: 7, courseLesson: 7, difficulties: "closures" }),
    buildStudyDay({ dayNumber: 8, courseLesson: null }),
  ]);
}

describe("quiz", () => {
  it("planeja a importação ligando o quiz ao dia da aula", async () => {
    const plan = await planQuizImport(createRepository(), QUIZ_IMPORT_EXAMPLE);

    expect(plan.errors).toEqual([]);
    expect(plan.ready[0]).toMatchObject({ dayNumber: 7, questionCount: 1, replacesExisting: false });
  });

  it("aponta aula sem dia correspondente", async () => {
    const text = QUIZ_IMPORT_EXAMPLE.replace('"courseLesson": 7', '"courseLesson": 80');
    const plan = await planQuizImport(createRepository(), text);

    expect(plan.ready).toEqual([]);
    expect(plan.errors).toEqual([{ position: 1, message: "não existe dia com a aula 80" }]);
  });

  it("importa, lista e abre o quiz do dia", async () => {
    const repository = createRepository();

    expect(await importQuizzes(repository, QUIZ_IMPORT_EXAMPLE)).toBe(1);
    expect(await listQuizzes(repository)).toEqual([
      { dayNumber: 7, courseLesson: 7, title: "Arrow functions e closures", questionCount: 1, quizScore: null },
    ]);
    expect((await getQuizDay(repository, 7))?.quiz.title).toBe("Arrow functions e closures");
    expect(await getQuizDay(repository, 8)).toBeNull();
  });

  it("não importa quando nada é válido", async () => {
    await expect(importQuizzes(createRepository(), "[]")).rejects.toBeInstanceOf(InvalidInputError);
  });

  it("grava a nota sem apagar as dificuldades e recusa notas fora de 0 a 100", async () => {
    const repository = createRepository();

    await recordQuizScore(repository, { studyDayId: "dia-7", score: 75 });
    const day = await repository.findById("dia-7");

    expect(day).toMatchObject({ quizScore: 75, difficulties: "closures" });
    await expect(recordQuizScore(repository, { studyDayId: "dia-7", score: 101 })).rejects.toBeInstanceOf(InvalidInputError);
  });
});
