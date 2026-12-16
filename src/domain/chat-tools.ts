export interface ChatToolDeclaration {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
}

export interface ChatToolbox {
  declarations: ChatToolDeclaration[];
  execute(name: string, args: unknown): Promise<Record<string, unknown>>;
}
