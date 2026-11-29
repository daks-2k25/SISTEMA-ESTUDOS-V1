import type { RestorableBackup } from "@/domain/backup";

export interface BackupRestorer {
  restore(backup: RestorableBackup): Promise<void>;
}
