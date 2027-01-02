// The time limit of a check's command: how long the command may work, beside
// the time it says it only waited for the machine. The command says so in the
// file its run's folder gives it (`gate-folder.ts#GATE_WAITS_VARIABLE`), as
// the launcher of this repository's suite does while it waits for its slots
// (`apps/desktop/scripts/suite-gate-wait.mjs`). Until issue #2224 the limit
// counted that wait, so a gate that waited long enough was stopped with
// nothing run. The daemon's gate (`daemon-gate.ts`) and the chain command's
// (`chain-command-stages.ts`) each start one limit with the command and end it
// with the command. This module starts no process and reads no file: it is
// handed the read (docs/architecture.md, "Code runs the order, the
// orchestrator judges").

/** How long a check's command may run, beside the time it only waited for the machine, before it is stopped, where the options name no time. */
export const GATE_LIMIT_MS = 60 * 60_000;

/** The longest time one line of the waits' file is taken for: three times the 10 s a program that waits writes at, for a Mac under load. A program that was suspended, or that did something else, writes a longer one once it goes on. */
const LONGEST_LINE_MS = 30_000;

/**
 * How many milliseconds the lines of `text` cover between `from` and `to`, in
 * milliseconds since 1970-01-01 UTC, each moment once. A line reads
 * `<from> <to>`, two such times in decimal digits with one space between, and
 * ends with a newline. A line that reads otherwise, whose end is not after its
 * beginning, or that spans more than `LONGEST_LINE_MS` covers nothing.
 */
export function waitedMs(text: string, from: number, to: number): number {
  const spans = text
    .split("\n")
    // What follows the last newline is a line the program has not ended.
    .slice(0, -1)
    .map((line) => /^([0-9]+) ([0-9]+)$/u.exec(line))
    .filter((read) => read !== null)
    .map((read) => ({ begins: Number(read[1]), ends: Number(read[2]) }))
    .filter(({ begins, ends }) => ends - begins <= LONGEST_LINE_MS)
    .sort((one, next) => one.begins - next.begins);
  let waited = 0;
  let until = from;
  for (const { begins, ends } of spans) {
    const end = Math.min(ends, to);
    const begin = Math.max(begins, until);
    if (end <= begin) continue;
    waited += end - begin;
    until = end;
  }
  return waited;
}

/**
 * Calls `stop` once the command, started at this call, has run `limitMs`
 * beside the time the text `waits` gives says it only waited
 * (`waitedMs`), and never after `end`. It asks for the text only when the
 * limit would come due, and then waits for as long as the command still has.
 * The time after the last line counts, so a command whose program writes no
 * more, as a suspended one, is stopped too. One whose lines go on is never
 * stopped here, however long it waits: a person stops it. The time of a wait
 * that no line tells of yet counts as well, so a limit that comes due right
 * after a wait began stops the command there.
 */
export function gateLimit(waits: () => string, stop: () => void, limitMs: number = GATE_LIMIT_MS): { end(): void } {
  // The lines hold the machine's clock, which can be set meanwhile, so how long the command ran is read on one that cannot.
  const startedAt = Date.now();
  const started = performance.now();
  let timer: NodeJS.Timeout;
  const due = (): void => {
    const left = limitMs - (performance.now() - started - waitedMs(waits(), startedAt, Date.now()));
    if (left <= 0) stop();
    else timer = setTimeout(due, Math.ceil(left));
  };
  timer = setTimeout(due, limitMs);
  return { end: () => clearTimeout(timer) };
}
