"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import { MAX_SECTION_NUMBER, MAX_WORK_GRADE } from "@/domain/section-work";
import { sectionWorkRepository } from "@/lib/repositories";
import { optionalHttpUrlSchema } from "@/lib/validation";
import { saveSectionWorkProgress } from "@/use-cases/section-work";

const sectionWorkSchema = z.object({
  sectionNumber: z.number().int().min(1).max(MAX_SECTION_NUMBER),
  repoUrl: optionalHttpUrlSchema,
  grade: z.number().int().min(0).max(MAX_WORK_GRADE).nullable(),
  delivered: z.boolean(),
});

export async function saveSectionWork(input: unknown): Promise<ActionResult<null>> {
  return runAction({
    schema: sectionWorkSchema,
    input,
    handler: async ({ sectionNumber, ...progress }) => {
      await saveSectionWorkProgress(sectionWorkRepository, sectionNumber, progress);
      return null;
    },
  });
}
