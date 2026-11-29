import type { IdeaCard, IdeaCardFields, IdeaColumn } from "@/domain/idea";
import type { IdeaCardRepository } from "@/repositories/idea-card-repository";

export class InMemoryIdeaCardRepository implements IdeaCardRepository {
  private cards: IdeaCard[];
  private sequence = 0;

  constructor(initialCards: IdeaCard[] = [], private readonly now: () => Date = () => new Date()) {
    this.cards = initialCards.map((card) => ({ ...card }));
  }

  async findAll(): Promise<IdeaCard[]> {
    return this.cards.map((card) => ({ ...card }));
  }

  async findById(id: string): Promise<IdeaCard | null> {
    const card = this.cards.find((item) => item.id === id);
    return card ? { ...card } : null;
  }

  async countInColumn(column: IdeaColumn): Promise<number> {
    return this.cards.filter((card) => card.column === column).length;
  }

  async create(fields: IdeaCardFields, column: IdeaColumn, position: number): Promise<IdeaCard> {
    this.sequence += 1;
    const card: IdeaCard = { ...fields, id: "ideia-nova-" + this.sequence, column, position, createdAt: this.now() };
    this.cards.push(card);
    return { ...card };
  }

  async update(id: string, fields: IdeaCardFields): Promise<IdeaCard> {
    return { ...Object.assign(this.require(id), fields) };
  }

  async move(id: string, column: IdeaColumn, position: number): Promise<IdeaCard> {
    return { ...Object.assign(this.require(id), { column, position }) };
  }

  async delete(id: string): Promise<void> {
    this.cards = this.cards.filter((card) => card.id !== id);
  }

  private require(id: string): IdeaCard {
    const card = this.cards.find((item) => item.id === id);
    if (!card) throw new Error("Ideia não encontrada: " + id);
    return card;
  }
}

export function buildIdeaCard(overrides: Partial<IdeaCard> = {}): IdeaCard {
  return {
    id: "ideia-1",
    title: "Lembrete no Telegram",
    detail: null,
    category: "AUTOMACAO",
    priority: "MEDIA",
    column: "IDEIAS",
    position: 0,
    createdAt: new Date("2026-11-20T12:00:00.000Z"),
    ...overrides,
  };
}
