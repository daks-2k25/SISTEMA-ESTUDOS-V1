import type { BackupPreview } from "@/domain/backup";
import { InvalidInputError } from "@/domain/errors";
import type { BackupRestorer } from "@/repositories/backup-restorer";
import { parseBackup, previewBackup } from "@/services/backup-format";

export async function restoreBackup(restorer: BackupRestorer, content: string): Promise<BackupPreview> {
  const parsed = parseBackup(content);
  if (!parsed.ok) throw new InvalidInputError(parsed.error);

  await restorer.restore(parsed.backup);
  return previewBackup(parsed.backup);
}
