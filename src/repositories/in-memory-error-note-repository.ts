import type { ErrorNote, ErrorNoteFilter, NewErrorNote } from "@/domain/error-note";
import type { ErrorNoteRepository } from "@/repositories/error-note-repository";

function matches(note: ErrorNote, filter: ErrorNoteFilter): boolean {
  const search = filter.search.trim().toLowerCase();
  const inCategory = filter.category === null || note.category === filter.category;
  const inSearch = search === "" || (note.title + " " + note.description).toLowerCase().includes(search);
  return inCategory && inSearch;
}

export class InMemoryErrorNoteRepository implements ErrorNoteRepository {
  private notes: ErrorNote[];
  private sequence = 0;

  constructor(initialNotes: ErrorNote[] = [], private readonly now: () => Date = () => new Date()) {
    this.notes = initialNotes.map((note) => ({ ...note }));
  }

  async findAll(): Promise<ErrorNote[]> {
    return this.notes.map((note) => ({ ...note }));
  }

  async findMany(filter: ErrorNoteFilter): Promise<ErrorNote[]> {
    return this.notes.filter((note) => matches(note, filter)).map((note) => ({ ...note }));
  }

  async findById(id: string): Promise<ErrorNote | null> {
    const note = this.notes.find((item) => item.id === id);
    return note ? { ...note } : null;
  }

  async create(data: NewErrorNote): Promise<ErrorNote> {
    this.sequence += 1;
    const note: ErrorNote = {
      ...data,
      id: "erro-novo-" + this.sequence,
      dayNumber: null,
      timesRepeated: 1,
      flashcardId: null,
      createdAt: this.now(),
    };
    this.notes.push(note);
    return { ...note };
  }

  async incrementRepeated(id: string): Promise<ErrorNote> {
    const note = this.require(id);
    note.timesRepeated += 1;
    return { ...note };
  }

  async linkFlashcard(id: string, flashcardId: string): Promise<void> {
    this.require(id).flashcardId = flashcardId;
  }

  private require(id: string): ErrorNote {
    const note = this.notes.find((item) => item.id === id);
    if (!note) throw new Error("Erro não encontrado: " + id);
    return note;
  }
}

export function buildErrorNote(overrides: Partial<ErrorNote> = {}): ErrorNote {
  return {
    id: "erro-1",
    studyDayId: null,
    dayNumber: null,
    courseLesson: null,
    title: "Esqueci o return",
    description: "Arrow function com chaves precisa de return.",
    category: "SINTAXE",
    codeWrong: null,
    codeRight: null,
    timesRepeated: 1,
    flashcardId: null,
    createdAt: new Date("2026-11-20T12:00:00.000Z"),
    ...overrides,
  };
}
