// The guard of the layers `logic`, `process` and `daemon` against a pane or a
// pty (scripts/layers.mjs): their projects resolve `node-pty` to this module,
// so a case of any of them that starts a pty, or starts a daemon that starts
// a pane, throws. Each start it refused is kept for the setup file of those
// projects, `pty-guard-setup.ts`, which fails the case at its end where the
// case's code or the daemon caught the throw. The cases stand in
// `apps/desktop/test/layers.test.ts` (issue #1020).

/**
 * Where the sentences of the starts the guard refused stand for the process,
 * so the module the alias loads and the setup file read one list wherever
 * vitest gives each its own instance of this module.
 */
const STARTS = Symbol.for("owlery.pty-guard");

/** The sentences of the starts the guard refused in this process that no case's end has taken yet. */
export function refusedStarts(): string[] {
  const holder = globalThis as { [STARTS]?: string[] };
  return (holder[STARTS] ??= []);
}

export function spawn(): never {
  const sentence = `A case of a \`${process.env.OWLERY_TEST_LAYER}\` file started a pty. A file whose cases start a pane or a pty opens with \`// layer: pty\`.`;
  refusedStarts().push(sentence);
  throw new Error(sentence);
}
