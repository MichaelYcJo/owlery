// The work of a fake session that a case ends itself. A session that works
// for a span of time can have finished before a loaded machine lets the case
// read it at work, so a case that reads something while a session works holds
// the session there until it has read.

/** The work of one session: `work` for the option of that name of the fake adapter (`src/daemon/adapters/fake.ts`), and `ends`, after which the session answers and finishes. */
export function heldWork(): { work: () => Promise<void>; ends: () => void } {
  let ends = (): void => {};
  const held = new Promise<void>((resolve) => (ends = resolve));
  return { work: () => held, ends };
}
