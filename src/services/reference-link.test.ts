import { describe, expect, it } from "vitest";
import { suggestReferenceLink } from "@/services/reference-link";

describe("suggestReferenceLink", () => {
  it.each([
    ["Closures em JS", "", "https://www.google.com/search?q=Closures%20em%20JS"],
    ["  C# & async  ", "", "https://www.google.com/search?q=C%23%20%26%20async"],
    ["Closures", "vi aqui: https://developer.mozilla.org/pt-BR/docs/Web.", "https://developer.mozilla.org/pt-BR/docs/Web"],
    ["ver https://react.dev/learn", "https://outro.dev", "https://react.dev/learn"],
    ["", "", ""],
    ["   ", "anotação sem link", ""],
  ])("título %j e descrição %j", (title, description, expected) => {
    expect(suggestReferenceLink(title, description)).toBe(expected);
  });
});
