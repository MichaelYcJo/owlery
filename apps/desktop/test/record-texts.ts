// The texts the cases of a work item's record and of its routing build on:
// the folder of the pull request check's library, an `aicd` block, a record's
// head, and a block of each kind in each state, with the record they make.
import { join } from "node:path";
import { ownPath } from "./own-repository";

/** The folder of the check's library, which the test files that import this module put on Python's path: the check's folder is declared here for them. */
export const PR_CHECK_LIB = join(ownPath("pr-check", __filename), "lib");

export const F = "```";
/** An `aicd` block of those lines, with the blank line that follows a block. */
export const block = (...lines: string[]): string => [`${F}aicd`, ...lines, F, "", ""].join("\n");

export const HEAD = [
  "# Decisions and questions: 1-x",
  "",
  "Each `aicd` block below is one decision made for this work item without asking the person, one question of its batch or one it was parked with, one question a stage of its chain asked, one step left for the person, or the one block that says its batch held no question. A line outside a block is prose.",
  "",
  "",
].join("\n");

export const ROUTE = block(
  "decision: 1 route",
  "decided: The work item runs through the review chain, with no framer.",
  "grounds: `docs/roadmap.md` *Milestones* row 2 puts every pull request of a work item under the check.",
  "by: orchestrator",
  "state: decided",
);
export const PUSH = block(
  "question: 2",
  "asks: May the run push the branch to `origin`?",
  "grounds: No document of the repository grants it, and a session cannot grant itself a push.",
  "by: inspector",
  "option: `yes` The branch is pushed and the pull request opens.",
  "option: `no` The work item stays on this machine.",
  "default: `yes`",
  "state: open",
);
export const SCOPE = block(
  "decision: 3 scope",
  "decided: The dialog asks for no record language.",
  "grounds: `frame/questions.md` Q2 takes English for both.",
  "state: reversed",
  "reversal: Ask it: the team writes Korean.",
);
export const DEFAULT = block(
  "decision: 4 default",
  "decided: The check is called `inspection`.",
  "grounds: `frame/questions.md` Q1 names it as the default.",
  "by: orchestrator",
  "state: applied 0123abc",
  "reversal: Call it `owlery-inspection`.",
);
export const ANSWERED = block(
  "decision: 5 answered",
  "decided: The setup pushes nothing.",
  "grounds: `src/daemon/worktrees.ts` holds no push.",
  "state: carried issue #131",
  "reversal: Push where the branch tracks a remote.",
);
export const TOKEN = block("question: 6", "asks: Which token signs the release?", "grounds: No file of the repository holds one.", "state: answered", "answer: The one in the keychain item `owlery-release`.");
export const RECORD = `${HEAD}${ROUTE}Prose between two blocks.\n\n${PUSH}${SCOPE}${DEFAULT}${ANSWERED}${TOKEN}`;
/** What the person's look at a judged direct route does, as the step's `does:` line reads. */
export const LOOK_DOES = "Look at the work: the orchestrator judged that your eye decides it is done, so no review round, broad gate or inspection runs.";
export const LOOK_HOW = "Open `site/index.html` in a browser and read the hero's heading and its two lines.";
export const LOOK_GROUNDS = "Done is the person's eye: the hero's two lines change, and nothing another program reads.";
export const LOOK = block("step: 7", `does: ${LOOK_DOES}`, `how: ${LOOK_HOW}`, `grounds: ${LOOK_GROUNDS}`, "by: orchestrator", "state: left");
export const TAKEN = block("step: 8", "does: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.", "state: taken");

/** The 1-based line of the first line of the text that is exactly this one. */
export const lineOf = (text: string, line: string): number => text.split("\n").indexOf(line) + 1;
/** The 1-based line of the opener of the block whose first line is this one. */
export const openerOf = (text: string, first: string): number => lineOf(text, first) - 1;
