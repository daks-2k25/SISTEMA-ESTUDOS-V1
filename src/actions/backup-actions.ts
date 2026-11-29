"use server";

import { z } from "zod";
import type { ActionResult } from "@/actions/action-result";
import { runAction } from "@/actions/run-action";
import { RESTORE_CONFIRMATION_WORD, type BackupPreview } from "@/domain/backup";
import { backupRestorer } from "@/lib/repositories";
import { restoreBackup } from "@/use-cases/restore-backup";

const MAX_BACKUP_CHARACTERS = 4_000_000;

const restoreSchema = z.object({
  content: z.string().min(2).max(MAX_BACKUP_CHARACTERS),
  confirmation: z.literal(RESTORE_CONFIRMATION_WORD),
});

export async function restoreBackupAction(input: unknown): Promise<ActionResult<BackupPreview>> {
  return runAction({
    schema: restoreSchema,
    input,
    handler: (data) => restoreBackup(backupRestorer, data.content),
  });
}
