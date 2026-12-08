// The guard of the layers `logic`, `process` and `daemon` against a pane or a
// pty (scripts/layers.mjs): their projects resolve `node-pty` to this module,
// so a case of any of them that starts a pty throws, and they load it as a
// setup file too (`vitest.config.mts`). A start whose throw the case's code
// or the daemon it started caught fails the case all the same once it ends,
// as the daemon catches the throw of a setup pane's start and records a
// failed setup (`src/daemon/daemon-panes.ts#PanesSubject.startSetup`). The
// cases stand in `apps/desktop/test/layers.test.ts` (issue #1020).
import { afterEach } from "vitest";

/**
 * Where the sentences of the starts the guard refused stand for the process,
 * so the module the alias loads and the module the setup loads read one list
 * wherever vitest gives each its own instance.
 */
const STARTS = Symbol.for("owlery.pty-guard");
const holder = globalThis as { [STARTS]?: string[] };
const refused = (holder[STARTS] ??= []);

export function spawn(): never {
  const sentence = `A case of a \`${process.env.OWLERY_TEST_LAYER}\` file started a pty. A file whose cases start a pane or a pty opens with \`// layer: pty\`.`;
  refused.push(sentence);
  throw new Error(sentence);
}

// A start whose throw was caught fails the case at its end, with each sentence its failure does not already hold, once.
afterEach(({ task }) => {
  const shown = new Set((task.result?.errors ?? []).map(({ message }) => message));
  const unseen = [...new Set(refused.splice(0))].filter((sentence) => !shown.has(sentence));
  if (unseen.length > 0) throw new Error(unseen.join("\n"));
});
