export const STREAM_ERROR_MARKER = "\u001eERRO:";

export interface DecodedStream {
  text: string;
  error: string | null;
}

export function encodeStreamError(message: string): string {
  return STREAM_ERROR_MARKER + message;
}

export function decodeStream(raw: string): DecodedStream {
  const index = raw.indexOf(STREAM_ERROR_MARKER);
  if (index === -1) return { text: raw, error: null };
  return { text: raw.slice(0, index), error: raw.slice(index + STREAM_ERROR_MARKER.length) };
}
