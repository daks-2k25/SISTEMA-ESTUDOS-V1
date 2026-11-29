const VARIABLE_PATTERN = /\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g;

export type PromptVariableValues = Record<string, string>;

export function extractPromptVariables(content: string): string[] {
  const names = [...content.matchAll(VARIABLE_PATTERN)].map((match) => match[1]);
  return [...new Set(names)];
}

export function fillPromptVariables(content: string, values: PromptVariableValues): string {
  return content.replace(VARIABLE_PATTERN, (marker, name: string) => {
    const value = values[name];
    return value === undefined || value === "" ? marker : value;
  });
}
