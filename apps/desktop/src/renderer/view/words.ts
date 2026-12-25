// The words several parts of the window say a value in: how long ago a time
// is, a commit in short, a count with its noun, a stage's failure as a
// sentence, and when the person was last here. The words a notice says too
// stand in `src/shared/words.ts`.
// Like every module of this folder, it draws nothing.

/**
 * How long ago a time is, `at` and `now` being times in milliseconds: in
 * minutes under an hour, in hours and minutes under a day, and in days from
 * then on. Nothing where there is no time, as for a pane with no state and
 * for a daemon of an earlier build, which sends none.
 */
export function ageOf(at: number | null | undefined, now: number): string {
  if (at == null) return "";
  const minutes = Math.floor((now - at) / 60_000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);
  if (minutes < 1) return "less than a minute";
  if (hours < 1) return `${minutes} min`;
  if (days < 1) return minutes % 60 === 0 ? `${hours} h` : `${hours} h ${minutes % 60} min`;
  return `${days} ${days === 1 ? "day" : "days"}`;
}

/** A commit as a place's words show it: its first seven characters. */
export function shortCommit(commit: string): string {
  return commit.slice(0, 7);
}

/** A count with its noun, one or many. */
export function counted(count: number, one: string, many: string): string {
  return `${count} ${count === 1 ? one : many}`;
}

/**
 * A failed stage's failure as the window says it under the places. The
 * daemon writes it as a clause with no capital and no full stop, which its
 * own sentence of the chain wraps, and a CLI's own error can be any text.
 * The first word gains a capital where it is letters alone, with or without
 * marks that end it before a space or the text's end, so a path, a file's
 * name, an address and a number stand as written, and the text gains a full
 * stop where it ends with none.
 */
export function asSentence(failure: string): string {
  const text = failure.trim();
  if (text === "") return text;
  const opened = /^\p{Ll}\p{L}*[,:;.!?]*(?=\s|$)/u.test(text) ? text.charAt(0).toUpperCase() + text.slice(1) : text;
  return /[.?!]$/u.test(opened) ? opened : `${opened}.`;
}

/** When the person was last here, in the words of an age. */
export function lastHere(at: number, now: number): string {
  return `You were last here ${ageOf(at, now)} ago.`;
}
