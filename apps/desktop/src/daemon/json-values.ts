// The two reads of `gh`'s JSON that `github.ts` and `pull-request-checks.ts` share.

/** Whether a value is a record of keys. */
export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null;

/** A value of JSON, or undefined where the text is none. */
export function json(text: string): unknown {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    return undefined;
  }
}
