const URL_PATTERN = /https?:\/\/[^\s<>"']+/i;
const TRAILING_PUNCTUATION = /[.,;:!?)\]}]+$/;
const SEARCH_URL = "https://www.google.com/search?q=";

function findUrl(text: string): string | null {
  const match = text.match(URL_PATTERN);
  return match ? match[0].replace(TRAILING_PUNCTUATION, "") : null;
}

export function suggestReferenceLink(title: string, description: string): string {
  const found = findUrl(title) ?? findUrl(description);
  if (found) return found;
  const query = title.trim();
  return query === "" ? "" : SEARCH_URL + encodeURIComponent(query);
}
