// The records of a work item's path, committed on its branch as the work
// goes on, for the cases and the views that draw the strip of it in the
// built app: ./path-strip.test.ts, ./path-strip-now.test.ts and the screenshot
// run's (./screenshots-app.ts, ./screenshots-path.ts). Each step stands
// in a commit of its own, through the forms the daemon reads.
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { routingText } from "../src/daemon/chain/routing";
import type { RouteAnswer } from "../src/daemon/chain/routing";
import { closedRecord, commitGateRun, commitVerdict } from "./chain-roles";
import { commitAll, head, TODAY, write } from "./chain-work-item";
import { planOf } from "./part-records";

/** A question of the frame that a person answers: its summary, and its answer or null while it is open. */
interface AskedInFrame {
  asks: string;
  answer: string | null;
}

/** The frame's table of questions with a row for each given. */
export const questionsText = (questions: readonly AskedInFrame[]): string =>
  ["# Questions", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", ...questions.map(({ asks, answer }, at) => `| Q${String(at + 1)} | ${asks} | ${asks} | a person | **On hover**: hides it. **Always**: it stands. | **Always**: as today. | ${answer === null ? "open" : `answered ${TODAY} by the owner: **${answer}**`} |`), ""].join("\n");

/** The acts that carry a work item's path on by a step each, in the worktree `folder` of its branch. */
export function pathScene(folder: string, given: { workItem: string; branch: string; base: string; route?: RouteAnswer }) {
  const directory = `agentory/threads/${given.workItem}`;
  const at = (path: string): string => `${directory}/${path}`;
  const code = (text: string): string => {
    write(folder, "path.txt", `${text}\n`);
    return commitAll(folder, `feat: ${text}`);
  };
  const statuses: string[] = [];
  return {
    /** The path of a record from the worktree's top. */
    at,
    /** The routing, then the plan of `phases` phases with the questions it left. */
    plan(phases: number, questions: readonly AskedInFrame[] = []): void {
      write(folder, at("routing.md"), routingText(given.workItem, given.branch, TODAY, null, given.route ?? null));
      commitAll(folder, "chore: declare the work item's routing");
      statuses.push(...Array.from({ length: phases }, () => ""));
      write(folder, at("frame/design.md"), "# Design: x\n\nFramed 2026-12-30 by framer, before the build.\n");
      write(folder, at("frame/plan.md"), planOf(...statuses));
      if (questions.length > 0) write(folder, at("frame/questions.md"), questionsText(questions));
      commitAll(folder, "docs: frame the work");
    },
    /** The build of phase `number`, and its record. */
    phase(number: number): void {
      statuses[number - 1] = code(`phase ${String(number)}`).slice(0, 9);
      write(folder, at("frame/plan.md"), planOf(...statuses));
      write(folder, at(`trail/phases/phase-${String(number)}.md`), `# Phase ${String(number)}: x\n\n## What this phase found\n\nNothing.\n`);
      commitAll(folder, `docs: record phase ${String(number)}`);
    },
    /** Review `number` with `problems` problems, each fixed after it. `open` leaves them open. */
    review(number: number, problems = 0, open = false): void {
      const target = `${head(folder)} against main`;
      const record = at(`trail/rounds/round-${String(number)}.md`);
      const found = (close: string | null): Record<number, string | null> => Object.fromEntries(Array.from({ length: problems }, (_, each) => [each + 1, close]));
      write(folder, record, closedRecord(number, target, found(null)));
      commitAll(folder, `docs: record review round ${String(number)}`);
      if (problems === 0 || open) return;
      const fix = code(`the fixes of review ${String(number)}`);
      write(folder, record, closedRecord(number, target, found(`fixed ${fix.slice(0, 9)}`)));
      commitAll(folder, `docs: close review round ${String(number)}`);
    },
    /** A run of all the tests that passed, and an inspection with the verdict given. It gives the commit each of the two read. */
    inspected(verdict = "cleared"): { gate: string; inspection: string } {
      return { gate: commitGateRun(folder, given), inspection: commitVerdict(folder, { workItem: given.workItem, verdict }) };
    },
    /** Writes a record as the text given and commits it. */
    record(path: string, text: string): void {
      write(folder, at(path), text);
      commitAll(folder, `docs: write ${path}`);
    },
    text: (path: string): string | null => (existsSync(join(folder, at(path))) ? readFileSync(join(folder, at(path)), "utf8") : null),
  };
}

/** The question of `longPath`, long enough to take two rows of the window's right column. */
export const LONG_ASKS = "Show the count of the comments on a line that nobody answered?";

/** A path of sixteen steps, its route left out of the count: a plan with a question, four phases, a withheld inspection after two reviews, and a cleared one after four. It gives the commits those two inspections, and the run of the tests before each, read. */
export function longPath(scene: ReturnType<typeof pathScene>, asks = LONG_ASKS, answer = "On hover"): ReturnType<ReturnType<typeof pathScene>["inspected"]>[] {
  scene.plan(4, [{ asks, answer }]);
  for (const number of [1, 2, 3, 4]) scene.phase(number);
  scene.review(1, 2);
  scene.review(2);
  const withheld = scene.inspected("withheld reason: The export drops the last row.");
  scene.review(3, 1);
  scene.review(4);
  return [withheld, scene.inspected()];
}
