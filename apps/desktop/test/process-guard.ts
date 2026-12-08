// The guard of the `logic` layer (scripts/layers.mjs), the project's setup
// file: it makes each starter of `node:child_process` throw, before the test
// file is imported. It replaces the built-in module's own exports, which
// `require` gives, and which an import of the module takes as it is first
// imported in the worker, after this file. So a starter throws whether the
// code reached it through vitest's import, `require`, or a package vitest
// leaves to Node to load. A start it refused during a case fails the case at
// its end where the case's code caught the throw, as `pty-guard-setup.ts` ends a case for
// the guard of a pty (`test/layers.test.ts`, issue #1043).
import { createRequire } from "node:module";
import { afterEach, beforeEach } from "vitest";

const STARTERS = ["spawn", "spawnSync", "exec", "execSync", "execFile", "execFileSync", "fork"] as const;

/**
 * Where the sentences of the starts the guard refused stand for the process,
 * so the starters an import took from an earlier file of the worker and the
 * end of a case of this file read one list.
 */
const STARTS = Symbol.for("owlery.process-guard");

/** The sentences of the starts the guard refused in this process that no case's end has taken yet. */
function refusedStarts(): string[] {
  const holder = globalThis as { [STARTS]?: string[] };
  return (holder[STARTS] ??= []);
}

const childProcess = createRequire(import.meta.url)("node:child_process") as Record<(typeof STARTERS)[number], unknown>;
for (const name of STARTERS) {
  childProcess[name] = () => {
    const sentence = `A case of a \`logic\` file started a process with ${name}. A file whose cases start git or another process opens with \`// layer: process\`.`;
    refusedStarts().push(sentence);
    throw new Error(sentence);
  };
}

// A start refused before the case, in a group's setup whose throw left that
// group's cases unrun, is no start of the case. This hook runs before each
// hook of the test file's own, so a start the case's own setup refused is
// one of the case's.
beforeEach(() => {
  refusedStarts().splice(0);
});

// Each sentence the case's failure does not already hold, once.
afterEach(({ task }) => {
  const shown = new Set((task.result?.errors ?? []).map(({ message }) => message));
  const unseen = [...new Set(refusedStarts().splice(0))].filter((sentence) => !shown.has(sentence));
  if (unseen.length > 0) throw new Error(unseen.join("\n"));
});
