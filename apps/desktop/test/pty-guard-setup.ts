// The end of each case under the guard of `pty-guard.ts`, which the
// configuration loads as a setup file of the projects `logic`, `process` and
// `daemon` (`vitest.config.mts`). A pty's start the guard refused fails the
// case at its end where the case's code or the daemon it started caught the
// throw, as the daemon catches the throw of a setup pane's start and records
// a failed setup (`src/daemon/daemon-panes.ts#PanesSubject.startSetup`). The
// cases stand in `apps/desktop/test/layers.test.ts` (issue #1020).
import { afterEach } from "vitest";
import { refusedStarts } from "./pty-guard";

// Each sentence the case's failure does not already hold, once.
afterEach(({ task }) => {
  const shown = new Set((task.result?.errors ?? []).map(({ message }) => message));
  const unseen = [...new Set(refusedStarts().splice(0))].filter((sentence) => !shown.has(sentence));
  if (unseen.length > 0) throw new Error(unseen.join("\n"));
});
