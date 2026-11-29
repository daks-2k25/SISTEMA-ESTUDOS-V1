import type { ErrorNote, ErrorNoteFilter, NewErrorNote } from "@/domain/error-note";

export interface ErrorNoteRepository {
  findAll(): Promise<ErrorNote[]>;
  findMany(filter: ErrorNoteFilter): Promise<ErrorNote[]>;
  findById(id: string): Promise<ErrorNote | null>;
  create(data: NewErrorNote): Promise<ErrorNote>;
  incrementRepeated(id: string): Promise<ErrorNote>;
  linkFlashcard(id: string, flashcardId: string): Promise<void>;
}
