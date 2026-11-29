import type { KanbanCard, KanbanCardFields, KanbanCardLink, KanbanColumnId } from "@/domain/kanban";
import type { KanbanCardRepository } from "@/repositories/kanban-card-repository";

export class InMemoryKanbanCardRepository implements KanbanCardRepository {
  private cards: KanbanCard[];
  private sequence = 0;

  constructor(
    initialCards: KanbanCard[] = [],
    private readonly dayNumbers: Record<string, number> = {},
  ) {
    this.cards = initialCards.map((card) => ({ ...card }));
  }

  async findAll(): Promise<KanbanCard[]> {
    return this.cards.map((card) => ({ ...card }));
  }

  async findById(id: string): Promise<KanbanCard | null> {
    const card = this.cards.find((item) => item.id === id);
    return card ? { ...card } : null;
  }

  async findByStudyDayId(studyDayId: string): Promise<KanbanCard[]> {
    return this.cards.filter((card) => card.origin?.studyDayId === studyDayId).map((card) => ({ ...card }));
  }

  async countInColumn(column: KanbanColumnId): Promise<number> {
    return this.cards.filter((card) => card.column === column).length;
  }

  async create(
    fields: KanbanCardFields,
    column: KanbanColumnId,
    position: number,
    link?: KanbanCardLink,
  ): Promise<KanbanCard> {
    this.sequence += 1;
    const origin = link ? { ...link, dayNumber: this.dayNumbers[link.studyDayId] ?? 0 } : null;
    const card = { ...fields, id: "card-novo-" + this.sequence, column, position, origin };
    this.cards.push(card);
    return { ...card };
  }

  async update(id: string, fields: KanbanCardFields): Promise<KanbanCard> {
    const card = this.require(id);
    Object.assign(card, fields);
    return { ...card };
  }

  async delete(id: string): Promise<void> {
    this.cards = this.cards.filter((card) => card.id !== id);
  }

  async placeInColumn(column: KanbanColumnId, orderedIds: string[]): Promise<void> {
    orderedIds.forEach((id, position) => Object.assign(this.require(id), { column, position }));
  }

  private require(id: string): KanbanCard {
    const card = this.cards.find((item) => item.id === id);
    if (!card) throw new Error("Card não encontrado: " + id);
    return card;
  }
}

export function buildKanbanCard(overrides: Partial<KanbanCard> = {}): KanbanCard {
  return {
    id: "card-1",
    title: "Card de teste",
    description: null,
    referenceUrl: null,
    sectionKey: null,
    label: null,
    labelColor: null,
    column: "PARA_ESTUDAR",
    position: 0,
    origin: null,
    ...overrides,
  };
}
