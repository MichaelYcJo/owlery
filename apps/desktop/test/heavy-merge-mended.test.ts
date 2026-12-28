// layer: daemon
// The rows of the table of `frame/design.md` S31 of #548's work item where the
// file as the commit holds it does not end the hold alone: a reversal, a step
// left, and what was not read in the worktree or at the head
// (`heavy-merge-walks.test.ts`, round 2).
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";
import { headApartSays, heavyUnreadSays, recordRefusedSays } from "../src/daemon/chain/says";
import { withReversal, withStepTaken } from "../src/daemon/decision-record-text";
import { commitRefusedSays } from "../src/daemon/merge-waits";
import { BROKEN, GOOD, UNREAD_1, beside, fence, hookOf, refusedIn, walked, TWO, headLink } from "./heavy-merge-cases";
import { standIn } from "./stand-ins";

describe("a delegated merge held on what a commit, a mended line or a step taken ends (#548, round 2)", () => {
  walked([
    { head: "the decision", state: "holds it reversed, in a repository whose hook refuses the commit", change: ({ record, folder }) => (standIn(hookOf(folder), "echo 'no commits today' >&2; exit 1"), writeFileSync(record, withReversal(GOOD, 1, "Keep them."))), holds: [() => commitRefusedSays({ what: "your reversal of 1 heavy decision", why: "no commits today", lapses: true })], ends: "lapsed" },
    { head: "a step left", state: "holds it taken, in a repository whose hook refuses the commit", change: ({ record, folder }) => (standIn(hookOf(folder), "echo 'no commits today' >&2; exit 1"), writeFileSync(record, withStepTaken(readFileSync(record, "utf8"), 1))), holds: [() => commitRefusedSays({ what: "your mark of 1 step as taken", why: "no commits today", lapses: false })], ends: "kept" },
    { head: "a step left", state: "is missing", change: ({ record }) => rmSync(record), holds: [(w) => headApartSays(beside(w, "gone"), { heavy: 0, steps: 1, refused: 0 }), () => heavyUnreadSays({ heavy: 0, steps: 1 })], ends: "kept" },
    { head: "the decision", state: "holds a second one with a wrong first line", change: ({ record }) => writeFileSync(record, TWO), holds: [() => `${UNREAD_1} ${refusedIn(TWO)}`], ends: "merged" },
    { head: "a line that was not read", state: "holds the same", change: () => undefined, holds: [(w) => `${refusedIn(BROKEN)} ${fence(w, "unread")}`], ends: "lapsed" },
    { head: "a line that was not read", state: "holds none of it, with no commit", change: ({ record }) => writeFileSync(record, "# Decisions\n"), holds: [(w) => fence(w, "read")], ends: "lapsed" },
    { head: "a line that was not read", state: "is missing", change: ({ record }) => rmSync(record), holds: [(w) => fence(w, "gone")], ends: "lapsed" },
    { head: "a link", state: "is the same link", change: () => undefined, holds: [(w) => `${recordRefusedSays([{ line: 1, why: "LINK" }])} ${headLink(w, "unread")}`], ends: "lapsed" },
    { head: "a link", state: "reads, with no commit", change: ({ record }) => (rmSync(record), writeFileSync(record, GOOD)), holds: [(w) => `${UNREAD_1} ${headLink(w, "read")}`], ends: "lapsed" },
    { head: "a link", state: "is missing", change: ({ record }) => rmSync(record), holds: [(w) => headLink(w, "gone")], ends: "lapsed" },
  ]);
});
