// Small helpers for walking untrusted JSON without throwing.

export type Json = unknown;

export function isObj(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Read a nested path, returning undefined if any step is missing. */
export function dig(v: unknown, ...path: (string | number)[]): unknown {
  let cur: unknown = v;
  for (const key of path) {
    if (cur === null || typeof cur !== 'object') return undefined;
    cur = (cur as Record<string | number, unknown>)[key];
  }
  return cur;
}

export function str(v: unknown): string | undefined {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return undefined;
}

export function num(v: unknown): number | undefined {
  if (typeof v === 'number' && Number.isFinite(v)) return v;
  if (typeof v === 'string' && v.trim() !== '' && Number.isFinite(Number(v))) return Number(v);
  return undefined;
}

/**
 * Depth-first walk over every object in a JSON value, in document order.
 * The visitor returns true to stop descending into that object.
 */
export function walk(
  v: unknown,
  visit: (obj: Record<string, unknown>, key: string | undefined) => boolean | void,
): void {
  const stack: [unknown, string | undefined][] = [[v, undefined]];
  while (stack.length) {
    const [cur, key] = stack.pop()!;
    if (Array.isArray(cur)) {
      for (let i = cur.length - 1; i >= 0; i--) stack.push([cur[i], key]);
    } else if (isObj(cur)) {
      if (visit(cur, key) === true) continue;
      const entries = Object.entries(cur);
      for (let i = entries.length - 1; i >= 0; i--) stack.push([entries[i]![1], entries[i]![0]]);
    }
  }
}

/** Parse a response body, tolerating anti-JSON-hijacking prefixes like `for (;;);`. */
export function parseBody(text: string): unknown {
  const trimmed = text.replace(/^\s*(for\s*\(;;\);|while\s*\(1\);|\)\]\}'?,?)\s*/, '');
  try {
    return JSON.parse(trimmed);
  } catch {
    // Some endpoints stream several JSON documents separated by newlines.
    const docs: unknown[] = [];
    for (const line of trimmed.split('\n')) {
      const l = line.trim();
      if (!l) continue;
      try {
        docs.push(JSON.parse(l));
      } catch {
        return undefined;
      }
    }
    return docs.length ? docs : undefined;
  }
}
