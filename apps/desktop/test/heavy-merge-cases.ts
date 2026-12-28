// What the files on a delegated merge whose head holds a heavy decision share:
// the world of `watch-merge-cases.ts` with that decision committed, each state
// of the worktree's record beside it, what the hold says of it, and the walk of
// a person who does what the hold says.
import { execFileSync } from "node:child_process";
import { cpSync, existsSync, lstatSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { expect, it } from "vitest";
import { type HeadBeside, bodyRefusedSays, headApartSays, headUnreadSays, heavyUnreadSays, recordRefusedSays, recordUnplacedSays } from "../src/daemon/chain/says";
import { RECORD_FILE, workItemDirectory } from "../src/daemon/decision-record";
import { readDecisionRecord, withDecision, withStep } from "../src/daemon/decision-record-text";
import { INSPECTION_FILE } from "../src/daemon/inspection-records";
import type { DaemonOptions } from "../src/daemon/daemon";
import type { Unread } from "../src/shared/protocol-decisions";
import type { PullRequest } from "../src/shared/protocol-github";
import { client } from "./chain-run";
import { head } from "./chain-work-item";
import { git } from "./repositories";
import { CASE_MS } from "./waits";
import { cleanups, delegated, urlOf } from "./watch-merge-cases";

type Window = Awaited<ReturnType<typeof client>>;
/** The worktree's record as a case changes it, by its path, the path of its folder and its path from the worktree's top. */
export interface At {
  record: string;
  folder: string;
  path: string;
}

export const UNREAD_1 = heavyUnreadSays({ heavy: 1, steps: 0 });
export type World = Awaited<ReturnType<typeof committed>>;
export const beside = (w: World, file: HeadBeside["file"]): HeadBeside => ({ branch: w.branch, path: w.at.path, file });
const apart = (w: World, file: HeadBeside["file"]): string => headApartSays(beside(w, file), { heavy: 1, steps: 0, refused: 0 });
export const DECISION = { kind: "local", decided: "The drafts go to a file.", grounds: "The frame names no store.", heavy: "A later change moves every draft.", by: "crafter" } as const;

/** The daemon on the two cleared work items whose merge the person gave it, the first's branch holding a heavy decision in the commit its verdict names, with `flags` set in the stand-in and `write` in place of what writes that record. */
export async function committed(flags: string[], write: (record: string) => void = (record) => writeFileSync(record, withDecision(existsSync(record) ? readFileSync(record, "utf8") : "", DECISION))) {
  const w = await delegated((gh) => flags.forEach((flag) => gh.set(flag)));
  const store = JSON.parse(readFileSync(w.file, "utf8")) as { repositories: { workItems: { id: number; pullRequest: PullRequest }[] }[] };
  const [first] = w.workItems as [(typeof w.workItems)[number]];
  const { worktree } = first;
  const branch = git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim();
  const folder = workItemDirectory(worktree, branch)!;
  const at: At = { record: join(folder, RECORD_FILE), folder, path: relative(worktree, join(folder, RECORD_FILE)) };
  write(at.record);
  git(worktree, "add", "--", at.path);
  git(worktree, "commit", "--quiet", "-m", "docs: record a decision");
  const verdict = join(folder, INSPECTION_FILE);
  writeFileSync(verdict, readFileSync(verdict, "utf8").replace(/^target: [0-9a-f]+/mu, `target: ${head(worktree)}`));
  git(worktree, "commit", "--quiet", "-m", "docs: record the verdict", "--", relative(worktree, verdict));
  const stored = store.repositories[0]!.workItems.find(({ id }) => id === first.id)!.pullRequest;
  stored.head = stored.pushed = head(worktree);
  writeFileSync(w.file, JSON.stringify(store), { mode: 0o600 });
  /** Starts the daemon, which reads GitHub at its start and at a `readLists` alone, with the further options a case gives it. */
  const window = async (more: Partial<DaemonOptions> = {}): Promise<Window> => {
    const c = await client(await w.start({ gh: w.gh.gh, listsWaitMs: CASE_MS, commitPollMs: 200, wordPassMs: 200, wordRetryMs: 200, prPollMs: CASE_MS, prRestPollMs: CASE_MS, ...more }), cleanups);
    await c.message("ready");
    return c;
  };
  const merges = (): string[] => w.gh.calls().filter((call) => call.includes(` pr merge ${urlOf(first.id)} `));
  const hold = (c: Window) => {
    const pull = c.workItem(first.id)?.pullRequest;
    return { personHold: pull?.personHold, held: pull?.held };
  };
  const read = (c: Window): void => c.send({ type: "decisionsRead", workItemId: first.id, decisions: (c.workItem(first.id)?.decisions ?? []).map(({ id, says, heavy }) => ({ id, says, heavy })) });
  return { ...w, first, branch, at, window, merges, hold, read };
}

/** A record that holds the heavy decision, and the same one with a space too many in its first line, which the reader refuses. */
export const GOOD = withDecision("", DECISION);
export const BROKEN = GOOD.replace("```aicd", "``` aicd");
/** A hold without the path of the case's folder, which the reason a link is not read names. */
export const spelt = <T extends { held?: string | null }>(hold: T): T => ({ ...hold, held: hold.held?.replace(/the record cannot be read: .*?(?=\. Mend)/u, "LINK") });
const link = ({ record }: At): void => {
  renameSync(record, `${record}.kept`);
  symlinkSync(`${record}.kept`, record);
};
/** Moves the branch's name from the routing of the head's folder. */
const unnamed = ({ folder }: At): void => writeFileSync(join(folder, "routing.md"), readFileSync(join(folder, "routing.md"), "utf8").replace(/^\| Branch \|.*$/mu, "| Branch | another |"));

/** Each state of the worktree's record beside a head that holds the decision, with what makes it and what the hold says. */
export const STATES: [string, (at: At) => void, { personHold: "read" | "record"; held: (w: World) => string }][] = [
  ["is missing", ({ record }) => rmSync(record), { personHold: "record", held: (w) => apart(w, "gone") }],
  ["is emptied", ({ record }) => writeFileSync(record, ""), { personHold: "record", held: (w) => apart(w, "gone") }],
  ["is a link, which nothing reads", link, { personHold: "record", held: (w) => `${recordRefusedSays([{ line: 1, why: "LINK" }])} ${apart(w, "unread")}` }],
  ["holds it no longer as heavy", ({ record }) => writeFileSync(record, readFileSync(record, "utf8").replace(/^heavy:.*\n/mu, "")), { personHold: "record", held: (w) => apart(w, "read") }],
  ["holds it reworded", ({ record }) => writeFileSync(record, readFileSync(record, "utf8").replace("go to a file", "go to a table")), { personHold: "read", held: (w) => `${UNREAD_1} ${apart(w, "read")}` }],
  ["stands in a second folder that names the branch too", ({ folder }) => cpSync(folder, `${folder}-again`, { recursive: true }), { personHold: "record", held: (w) => unplaced(w, null, true) }],
  ["is gone with its folder", ({ folder }) => rmSync(folder, { recursive: true }), { personHold: "record", held: (w) => unplaced(w, "") }],
  ["stands in a folder that no longer names the branch", unnamed, { personHold: "record", held: (w) => unplaced(w, "/routing.md") }],
];
/** The hold where the head's folder cannot be told: `lost` is what of it is brought back, from its path, and `again` whether the other folder names the branch. */
export function unplaced({ branch, at }: World, lost: string | null, again = false): string {
  const directory = dirname(at.path);
  return recordUnplacedSays({ branch, directory, lost: lost === null ? null : `${directory}${lost}`, others: again ? [`${directory}-again`] : [] });
}
/** What the hold says of a head whose record is no plain file. */
export const headLink = (w: World, file: HeadBeside["file"]): string => headUnreadSays(beside(w, file), "it is no plain file");

/** What a head's line that was not read says, beside the worktree's record. */
export const fence = (w: World, file: HeadBeside["file"]): string => headApartSays(beside(w, file), { heavy: 0, steps: 0, refused: 1 });
export const TWO = `${GOOD}\n${BROKEN.slice(BROKEN.indexOf("``` aicd"))}`;
export const refusedIn = (text: string): string => {
  const { refusals, notices } = readDecisionRecord(text);
  return recordRefusedSays([...refusals, ...notices] as unknown as [Unread]);
};

/** What holds the merge once the record does no more: the inspection a commit of the record lapsed, and the body of the pull request, still to be written, after a commit that leaves the inspection standing, where Owlery refuses to write, since the stand-in for `gh` lists no open pull request of the branch. */
const ENDS = { lapsed: "No inspection is cleared at the pull request's head, so Owlery does not merge it until one is.", kept: bodyRefusedSays };
export const hookOf = (folder: string): string => resolve(folder, git(folder, "rev-parse", "--git-path", "hooks/pre-commit").trim());
/** Does once what the hold's words say, in their order, as a person does who reads nothing else. `commits` takes the second way where the words give two. */
function follows(w: World, c: Window, commits: boolean): void {
  const { held } = w.hold(c);
  const [restore] = /(?<=`)git restore [^`]+(?=`)/u.exec(held ?? "") ?? [];
  const only = held?.includes("Only a commit ends that.") ?? false;
  if (restore !== undefined && !commits) execFileSync("/bin/sh", ["-c", restore], { cwd: w.first.worktree });
  for (const other of /Take the branch out of the routing\.md of (.+?)\. Owlery/u.exec(held ?? "")?.[1]?.split(", ") ?? []) unnamed({ ...w.at, folder: join(w.first.worktree, other) });
  // Mending needs the text in the worktree, which a file that was missing holds only once it is back.
  if (/Mend that text|mend what was not read|Mend the file/u.test(held ?? "") && !lstatSync(w.at.record).isSymbolicLink()) writeFileSync(w.at.record, GOOD);
  else if (/Mend that text|mend what was not read|Mend the file/u.test(held ?? "")) {
    rmSync(w.at.record);
    writeFileSync(w.at.record, GOOD);
  }
  if (only || commits) {
    git(w.first.worktree, "add", "--", w.at.path);
    git(w.first.worktree, "commit", "--quiet", "-m", "docs: the record as the hold asks for it");
  }
  if (held?.startsWith(UNREAD_1)) w.read(c);
  if (held?.includes("which was not made")) rmSync(hookOf(w.at.folder));
  if (held === heavyUnreadSays({ heavy: 0, steps: 1 })) c.send({ type: "markStepTaken", requestId: 99, workItemId: w.first.id, stepId: 1 });
}

/** What the head's record holds in a row of the table. */
const HEADS: Record<string, (record: string) => void> = {
  "the decision": (record) => writeFileSync(record, GOOD),
  "a line that was not read": (record) => writeFileSync(record, BROKEN),
  "a step left": (record) => writeFileSync(record, withStep("", { does: "Publish the page.", how: "By hand.", grounds: "It leaves the machine.", by: "crafter" })),
  "a link": (record) => symlinkSync("routing.md", record),
};
/** One row of the table of `frame/design.md` S31: the head's record, the worktree's, the holds the person meets one after another by doing what each says, and where that ends. */
interface Walk { head: keyof typeof HEADS; state: string; change: (at: At) => void; holds: ((w: World) => string)[]; ends: "merged" | "lapsed" | "kept"; commits?: true }

/** Walks each row as a person walks it, who does what each hold's words say, and nothing else. */
export function walked(rows: Walk[]): void {
  it.each(rows)("is held where the head holds $head and the worktree's record $state, and following the words of each hold once ends it as they say (round 2)", async ({ head: held, change, holds, ends, commits }) => {
    const w = await committed(["running-2"], HEADS[held]);
    change(w.at);
    const c = await w.window();
    expect(await c.asked({ type: "readLists", requestId: 1 })).toEqual({ type: "done", requestId: 1 });
    const met: (string | null | undefined)[] = [];
    // A hold that leads back to itself, or on to one its words name nothing of, makes the list longer than the row's.
    while (met.length <= holds.length && w.merges().length === 0 && !Object.values(ENDS).includes(w.hold(c).held ?? "")) {
      // The words of a commit Owlery owes ask nothing of the person until a try of it was refused.
      const said = await c.until(() => (w.hold(c).held?.includes("Owlery makes that commit itself") === true ? undefined : { held: w.hold(c).held })).then(({ held: now }) => now);
      met.push(spelt({ held: said }).held);
      // A step left alone is the person's to take, and so is what refused a commit Owlery owes (#2016, H1).
      expect(w.hold(c).personHold).toBe(said?.startsWith(UNREAD_1) ? "read" : said?.includes("the branch's last commit") ? "record" : said === heavyUnreadSays({ heavy: 0, steps: 1 }) ? "step" : said?.includes("which was not made") ? "commit" : undefined);
      follows(w, c, commits === true);
      await c.until(() => (w.merges().length > 0 || w.hold(c).held !== said ? true : undefined));
      // The lists say at once what the worktree shows, and what the head holds beside it from the next judgment on.
      // A read that was under way as the record changed ends without one of its own, so the lists are asked for twice.
      for (const requestId of [2 * met.length, 2 * met.length + 1]) expect(await c.asked({ type: "readLists", requestId })).toEqual({ type: "done", requestId });
    }
    expect(met).toEqual(holds.map((says) => says(w)));
    expect([w.merges().length, w.hold(c).held]).toEqual(ends === "merged" ? [1, undefined] : [0, ENDS[ends]]);
    // The way that costs an inspection says so before the person takes it.
    if (ends !== "merged") expect(met.at(-1)?.includes('That commit lapses the inspection, so press "New inspection" after it.')).toBe(ends === "lapsed");
  });
}
