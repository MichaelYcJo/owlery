// layer: process
// The stage of the pass on a merge of the base that stopped in conflict,
// called with no daemon on a repository (`src/daemon/merge-pass-stages.ts`,
// Scope item 3 of #920): the prompt `mergeStage` hands the crafter, which
// names both sides' records (A2), the judgment `afterMergePass` makes of the
// branch once the pass ended, one case for each of H2's cases, and the commit
// `recordMerge` makes of the merge record, or refuses with nothing left. Each
// case takes a copy of the file's world, starts the merge there as the chain
// starts it, and starts no daemon. The ends of the pass
// (`daemon-merge-pass.ts#runMergePass`) that no daemon's case reaches stand
// here too, called with the chain's stage given as a function that throws:
// a stop before the stage's answer that is no failure of the stage, the
// daemon's close during the pass, and a prompt that could not be written. The
// reading of a pass's answer from values stands in `merge-record.test.ts`, and
// what the daemon's chain does with the stage in `daemon-merge-pass.test.ts`.
import { existsSync, readFileSync, renameSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { mergePassSubject } from "../src/daemon/chain/record-names";
import { ChainStop, StageStopped } from "../src/daemon/chain/says";
import type { Standing } from "../src/daemon/chain/step";
import { type MergePassUses, runMergePass } from "../src/daemon/daemon-merge-pass";
import { type HandedMerge, afterMergePass, mergeStage, recordMerge } from "../src/daemon/merge-pass-stages";
import { readMergeRecord } from "../src/daemon/merge-record";
import type { Held } from "../src/daemon/repositories";
import type { Place } from "../src/daemon/stage-commit";
import type { TakenBase } from "../src/daemon/take-base";
import { UsageHeld } from "../src/daemon/usage-hold";
import { underWay } from "../src/daemon/worktree-stands";
import { type Cleanups, DIRECTORY, NAME, TRAILER, commitAll, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The directory of another work item, which a commit of the base's side added. */
const OTHER = "agentory/threads/1795000000-korean-greeting";
const F = "```";

/**
 * A repository whose branch `work`, checked out, changed the greeting and the
 * notes after the commit it shares with `main`, and whose `main` then changed
 * the greeting in a commit that added another work item's directory and a
 * deep path outside it, the readme in a commit of its own, the greeting
 * again, and the notes: a merge of `main` into `work` stops in conflict at
 * the notes and the greeting.
 */
const conflictWorld = world(() => {
  const made = temporaryRepository();
  const repo = made.repo;
  write(repo, "src/greet.ts", 'export const greeting = "Hello";\n');
  write(repo, "docs/notes.md", "# Notes\n");
  commitAll(repo, "feat: greet");
  git(repo, "checkout", "--quiet", "-b", "work");
  write(repo, `${DIRECTORY}/routing.md`, "# Routing\n");
  write(repo, "src/greet.ts", "export const greeting = (name: string): string => `Hello, ${name}`;\n");
  write(repo, "docs/notes.md", "# Notes\n\nThe greeting names the person.\n");
  const onto = commitAll(repo, "feat: greet by name");
  git(repo, "checkout", "--quiet", "main");
  write(repo, "src/greet.ts", 'export const greeting = "안녕하세요";\n');
  write(repo, `${OTHER}/frame/design.md`, "# Design\n");
  write(repo, "docs/greetings/korean/hello.md", "안녕하세요\n");
  const korean = commitAll(repo, "feat: greet in Korean");
  write(repo, "README.md", "a repository, read first\n");
  commitAll(repo, "docs: say what to read first");
  write(repo, "src/greet.ts", 'export const greeting = "안녕하세요!";\n');
  const louder = commitAll(repo, "feat: greet louder");
  write(repo, "docs/notes.md", "# Notes\n\nThe greeting is Korean.\n");
  const noted = commitAll(repo, "docs: note the greeting");
  git(repo, "checkout", "--quiet", "work");
  return { base: made.base, repo, onto, korean, louder, noted };
});

/** Starts the merge of `commit` into the checked-out branch as the chain starts it, which stops in conflict. */
function startMerge(repo: string, commit: string): void {
  try {
    git(repo, "merge", "--no-ff", "--no-edit", "-m", "Merge branch 'main' into work", "-m", TRAILER, commit);
  } catch {
    // Git exits 1 where it stops in conflict, which is the state the case starts from.
  }
}

/** A copy of the world with the merge of `main` under way: the place, the base as the chain takes it, and the world's commits. */
async function conflicted() {
  const copy = await conflictWorld.copy(cleanups);
  startMerge(copy.repo, copy.noted);
  const base: TakenBase = { name: "main", commit: copy.noted };
  return { ...copy, base, kept: join(copy.base, "taken-back"), place: { worktree: copy.repo, branch: "work", directory: join(copy.repo, DIRECTORY) } };
}

/** The crafter's resolution: both sides of each path kept, the merge concluded with git's own message, and its whole id. */
function resolve(repo: string): string {
  write(repo, "src/greet.ts", "export const greeting = (name: string): string => `안녕하세요, ${name}`;\n");
  write(repo, "docs/notes.md", "# Notes\n\nThe greeting is Korean and names the person.\n");
  git(repo, "add", "--", "src/greet.ts", "docs/notes.md");
  git(repo, "commit", "--quiet", "--no-edit");
  return head(repo);
}

/** An answer of prose around one block of the lines given. */
const answered = (...lines: string[]): string => ["The merge is made.", "", `${F}aicd`, ...lines, F, ""].join("\n");
/** The account of merge 1 that `resolve` makes, with the case added after it. */
const ACCOUNT_LINES = ["account: 1", "resolved: docs/notes.md", "how: Keeps both sentences in one.", "resolved: src/greet.ts", "how: Greets by name in Korean.", "case: test/greet.test.ts greets a person by name in Korean"];

/** The sentence a judgment opens with for the world's merge. */
const opened = (noted: string): string => `the crafter's pass on the merge of \`main\` at ${noted.slice(0, 7)}, which stopped in conflict at \`docs/notes.md\` and \`src/greet.ts\`, ended so: `;

describe("the stage of the pass on a merge of the base (#920)", () => {
  it("names the paths in conflict that git's attributes give a merge program, which Owlery starts outside the worktree, and how the pass has it run (#314)", async () => {
    const { repo, place, base, onto } = await conflicted();
    write(repo, ".gitattributes", "*.ts merge=own\n*.md merge=union\n");
    const shown = async (): Promise<string> => (await mergeStage(place, base, { onto, drafts: [] })).prompt.shown;
    expect(await shown()).toContain("\n\nGit's attributes give `src/greet.ts` a program that merges it, which Owlery starts outside the worktree. Where the program is a file of this repository, or needs one, it did not merge there, and the file holds git's own merge of the text. `git checkout --merge -- <path>` has git merge the path again with the program started in the worktree.\n\nRead what each side's records say");
    write(repo, ".gitattributes", "* merge=own\n");
    expect(await shown()).toContain("Git's attributes give `docs/notes.md` and `src/greet.ts` a program that merges them, which");
  });

  it("hands the crafter the merge under way, each path in conflict with the base's commits that changed it and the records they changed, or that the base's side names none, and numbers the record after those the head holds (A2)", async () => {
    const { repo, place, base, onto, korean, louder, noted } = await conflicted();
    // A change of a file the merge does not touch, which git lets stand beside it, is no path in conflict.
    write(repo, `${DIRECTORY}/routing.md`, "# Routing, changed\n");
    const { prompt, merge } = await mergeStage(place, base, { onto, drafts: [] });
    expect(merge).toEqual({ base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] });
    expect(prompt.diff).toBe("");
    expect(prompt.shown).not.toContain("a program that merges");
    for (const line of [
      `- The base: \`main\`, at the commit \`${noted}\`, which Owlery started to merge into the branch's head \`${onto}\`.`,
      `- The work item's own directory: \`${DIRECTORY}\`, whose records say what this branch's work means.`,
      `- \`docs/notes.md\`\n  - \`${noted}\` docs: note the greeting\n  - The base's side names no record for it.\n`,
      `- \`src/greet.ts\`\n  - \`${korean}\` feat: greet in Korean\n  - \`${louder}\` feat: greet louder\n  - The records of the base's side: \`${OTHER}\`, read at \`${noted}\`.\n`,
      "resolve each conflict so that the behaviour of both sides holds. Add a case where the two works meet",
      `Conclude the merge with \`git -C '${repo}' commit --no-edit\``,
      `so that the merge commit's first parent is \`${onto}\` and its second \`${noted}\`. Rewrite no commit`,
      "```aicd\naccount: 1\nresolved: <a path in conflict>\n",
      `the merge record \`${DIRECTORY}/trail/merges/merge-1.md\``,
      "```aicd\nno-merge: <why the pass made no merge, on one line>\n```",
    ])
      expect(prompt.shown).toContain(line);
    expect(prompt.shown).not.toContain("docs: say what to read first");
    // With the merge taken back no merge is handed over, and a head that holds a merge record numbers the next one after it.
    git(repo, "merge", "--abort");
    await expect(mergeStage(place, base, { onto, drafts: [] })).rejects.toThrow(new ChainStop("no merge of `main` stands under way in the worktree to hand to the crafter"));
    write(repo, `${DIRECTORY}/trail/merges/merge-1.md`, "# Merge 1\n");
    write(repo, `${DIRECTORY}/trail/merges/notes.md`, "# Not a record\n");
    const recorded = commitAll(repo, "chore: record merge 1 of the base");
    startMerge(repo, noted);
    expect((await mergeStage(place, base, { onto: recorded, drafts: [] })).merge.number).toBe(2);
  });

  it("names each path outside the work item's directory that the worktree held uncommitted before the merge began, as one a stage or the person may have left, and names none where it held none there (#1738's A8, H3)", async () => {
    const { place, base, onto } = await conflicted();
    const says = "These paths outside the work item's own directory held a change no commit holds before this merge began. An earlier stage of this chain may have left them, and so may the person, and no party has read them. Read each. Commit the change where it belongs to this merge, in the merge commit or in a commit after it, and undo it where it is plainly a stage's draft you do not keep. Leave any other as it stands, delete no file you cannot tell is a stage's, and name it in your final message: the chain then stops on it for the person.";
    const { prompt } = await mergeStage(place, base, { onto, drafts: ["test/meeting.test.ts", `${DIRECTORY}/decisions.md`, `${DIRECTORY}/my notes.md`, "a note.md"] });
    expect(prompt.shown).toContain(`\n\n${says}\n- \`a note.md\`\n- \`test/meeting.test.ts\`\n\nEach path git left in conflict`);
    for (const drafts of [[], [`${DIRECTORY}/decisions.md`, `${DIRECTORY}/my notes.md`]]) expect((await mergeStage(place, base, { onto, drafts })).prompt.shown).not.toContain("before this merge began");
  });

  it("judges a merge made where the head's first-parent line holds the merge of the base's commit onto the head before it, the case added after it, and commits the record alone with the session that made it (H2 case 6, A3)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const merged = resolve(repo);
    write(repo, "test/greet.test.ts", "// greets a person by name in Korean\n");
    commitAll(repo, "test: greet a person by name in Korean");
    const answer = answered(...ACCOUNT_LINES);
    const judged = await afterMergePass(place, merge, answer, kept);
    if (judged.case !== "made") throw new Error(`the pass is judged ${judged.case}, where the case reads a merge made`);
    expect([judged.merged, git(repo, "rev-list", "--parents", "-n", "1", merged).trim()]).toEqual([merged, `${merged} ${onto} ${noted}`]);
    expect(git(repo, "log", "-1", "--format=%(trailers:key=AICD-Routing,valueonly)", merged).trim()).toBe(NAME);
    const { path } = await recordMerge(place, merge, { merged, account: judged.account, answer, builtBy: "fake-1" });
    expect(path).toBe(`${DIRECTORY}/trail/merges/merge-1.md`);
    expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: mergePassSubject(1), body: `${TRAILER}\nAICD-Built-By: fake-1`, paths: [path] });
    expect(readMergeRecord(git(repo, "show", `HEAD:${path}`))).toEqual({ merge: { number: 1, base: "main", commit: noted, onto, merged, paths: merge.paths }, account: judged.account, refusals: [], notices: [] });
    expect(status(repo)).toEqual([]);
  });

  it("takes the worktree's folder out of a record the pass committed itself, in the commit of the merge's record (#2163, S26)", async () => {
    const { repo, place, base, onto, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const merged = resolve(repo);
    write(repo, `${DIRECTORY}/evidence/run.txt`, `ran in ${repo}/src\n`);
    commitAll(repo, "docs: keep the run");
    const answer = answered(...ACCOUNT_LINES);
    const judged = await afterMergePass(place, merge, answer, kept);
    if (judged.case !== "made") throw new Error(`the pass is judged ${judged.case}, where the case reads a merge made`);
    const { path } = await recordMerge(place, merge, { merged, account: judged.account, answer, builtBy: "fake-1" });
    expect(commitsAfterMain(repo).at(-1)?.paths).toEqual([`${DIRECTORY}/evidence/run.txt`, path]);
    expect([git(repo, "show", `HEAD:${DIRECTORY}/evidence/run.txt`), status(repo)]).toEqual(["ran in src\n", []]);
  });

  it("changes nothing where the branch's head no longer holds the head before the merge (H2 case 1)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    git(repo, "merge", "--abort");
    git(repo, "reset", "--hard", "--quiet", noted);
    expect(await afterMergePass(place, { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] }, answered(...ACCOUNT_LINES), kept)).toEqual({ case: "rewritten", says: `${opened(noted)}the branch's head ${noted.slice(0, 7)} no longer holds ${onto.slice(0, 7)}, the head before the merge, so a commit of the branch was rewritten, and Owlery changed nothing` });
    expect([head(repo), status(repo)]).toEqual([noted, []]);
  });

  it("takes back a merge still under way, with the reason the answer gives where it gives one (H2 case 2)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    expect(await afterMergePass(place, merge, answered("no-merge: The two greetings cannot both hold."), kept)).toEqual({ case: "under way", back: { failed: null, copies: [] }, says: `${opened(noted)}the merge was still under way, and Owlery took it back; the crafter's answer gives as its reason: The two greetings cannot both hold` });
    expect([await underWay(repo), head(repo), status(repo)]).toEqual([null, onto, []]);
    // A session that ended with no answer, as one stopped or at a usage limit.
    startMerge(repo, noted);
    expect(await afterMergePass(place, merge, "", kept)).toEqual({ case: "under way", back: { failed: null, copies: [] }, says: `${opened(noted)}the merge was still under way, and Owlery took it back` });
    expect(await underWay(repo)).toBe(null);
  });

  it("takes back a merge over a file edited after it was staged, and names the copy before the answer's reason; takes one back with no copy over a file written again with its own content, or deleted; and leaves one with git's words where a lock another git held failed it (#1875, #1738)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const judged = async (state: () => void, answer = "") => {
      if ((await underWay(repo)) === null) startMerge(repo, noted);
      state();
      const judgment = await afterMergePass(place, merge, answer, kept);
      if (judgment.case !== "under way") throw new Error(`the pass is judged ${judgment.case}, where the case reads a merge under way`);
      return [judgment.says.slice(opened(noted).length), await underWay(repo), status(repo)];
    };
    const readme = join(repo, "README.md");
    const BACK = ["the merge was still under way, and Owlery took it back", null, []];
    expect(await judged(() => (write(repo, "src/greet.ts", "staged\n"), git(repo, "add", "--", "src/greet.ts"), write(repo, "src/greet.ts", "edited\n")), answered("no-merge: The greetings disagree."))).toEqual([`${BACK[0] as string} and keeps for the person a copy of what was written in it, at \`src/greet.ts\`, in \`${join(kept, "1")}\`; the crafter's answer gives as its reason: The greetings disagree`, null, []]);
    // The base changed README.md, which git merged by itself.
    expect(await judged(() => rmSync(readme))).toEqual(BACK);
    expect(await judged(() => utimesSync(readme, new Date(0), new Date(0)))).toEqual(BACK);
    const lock = join(repo, ".git", "index.lock");
    const [says, under] = await judged(() => writeFileSync(lock, ""));
    expect([says, under]).toEqual([expect.stringMatching(/^the merge was still under way, and Owlery could not take it back: fatal: Unable to create '.*index\.lock': File exists\.$/u), "a merge"]);
  });

  it("leaves a merge of another commit as it is and names it, after the merge the pass made, or that it made none, and takes no merge of several commits for the one handed over", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const other = (): string => {
      git(repo, "checkout", "--quiet", "-b", "other", onto);
      write(repo, "src/greet.ts", "export const greeting = 1;\n");
      const commit = commitAll(repo, "feat: another greeting");
      git(repo, "checkout", "--quiet", "work");
      return commit;
    };
    const left = (what: string, merges: string): string => `${opened(noted)}${what}, and a merge of ${merges}, which Owlery did not begin, stands under way in the worktree, left as it is`;
    const none = `the branch holds no merge commit whose parents are ${onto.slice(0, 7)} and ${noted.slice(0, 7)}`;
    // Git keeps each commit of a merge of several on a line of its own.
    const heads = join(repo, ".git", "MERGE_HEAD");
    writeFileSync(heads, `${noted}\n${onto}\n`);
    const said = "; the crafter's answer gives as its reason: The greetings disagree";
    expect(await afterMergePass(place, merge, answered("no-merge: The greetings disagree."), kept)).toEqual({ case: "another merge", says: `${left(none, `${noted.slice(0, 7)} and ${onto.slice(0, 7)}`)}${said}` });
    writeFileSync(heads, `${noted}\n`);
    const merged = resolve(repo);
    const commit = other();
    startMerge(repo, commit);
    write(repo, "src/greet.ts", "the person's\n");
    expect(await afterMergePass(place, merge, answered(...ACCOUNT_LINES), kept)).toEqual({ case: "another merge", says: left(`the pass made the merge commit ${merged.slice(0, 7)}, which stays on the branch`, commit.slice(0, 7)) });
    expect([await underWay(repo), head(repo), readFileSync(join(repo, "src/greet.ts"), "utf8"), existsSync(kept)]).toEqual(["a merge", merged, "the person's\n", false]);
  });

  it("names each commit the pass made where the head's first-parent line holds no merge of the base's commit onto the head before it, and leaves them on the branch (H2 case 3)", async () => {
    const { repo, place, base, onto, korean, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    git(repo, "merge", "--abort");
    expect(await afterMergePass(place, merge, answered("no-merge: The greetings disagree."), kept)).toEqual({ case: "no merge", made: [], says: `${opened(noted)}the branch holds no merge commit whose parents are ${onto.slice(0, 7)} and ${noted.slice(0, 7)}, and the pass made no commit; the crafter's answer gives as its reason: The greetings disagree` });
    // A merge of another commit of the base, and a commit after it, are the pass's commits and no merge of the base's commit.
    startMerge(repo, korean);
    write(repo, "src/greet.ts", "export const greeting = (name: string): string => `안녕하세요, ${name}`;\n");
    git(repo, "add", "--", "src/greet.ts");
    git(repo, "commit", "--quiet", "--no-edit");
    const other = head(repo);
    write(repo, "src/wave.ts", "export const wave = true;\n");
    const waved = commitAll(repo, "feat: wave");
    const judged = await afterMergePass(place, merge, "", kept);
    expect(judged).toEqual({ case: "no merge", made: [other, waved], says: `${opened(noted)}the branch holds no merge commit whose parents are ${onto.slice(0, 7)} and ${noted.slice(0, 7)}, and the commits the pass made stay on the branch: ${other.slice(0, 7)}, ${waved.slice(0, 7)}` });
    expect([head(repo), status(repo)]).toEqual([waved, []]);
  });

  it("stops on a change no commit holds outside the work item's directory, and reads one inside it as none (H2 case 4)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    resolve(repo);
    write(repo, `${DIRECTORY}/draft.md`, "# A draft\n");
    expect((await afterMergePass(place, merge, answered(...ACCOUNT_LINES), kept)).case).toBe("made");
    write(repo, "src/loose.ts", "export {};\n");
    expect(await afterMergePass(place, merge, answered(...ACCOUNT_LINES), kept)).toEqual({ case: "loose", says: `${opened(noted)}the worktree holds a change no commit holds outside the work item's directory, at src/loose.ts` });
  });

  it("leaves the merge commit with no record where the answer holds no account that reads for the merge (H2 case 5)", async () => {
    const { repo, place, base, onto, noted, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const merged = resolve(repo);
    const unread = `${opened(noted)}the pass made the merge commit ${merged.slice(0, 7)}, which stays on the branch, and Owlery wrote no merge record, since `;
    expect(await afterMergePass(place, merge, "", kept)).toEqual({ case: "no account", merged, says: `${unread}its answer holds no account block` });
    expect(await afterMergePass(place, merge, answered("account: 1", "resolved: src/greet.ts", "how: Greets by name in Korean.", "case: x"), kept)).toEqual({ case: "no account", merged, says: `${unread}its answer's account does not account for the merge: its \`resolved:\` lines name \`src/greet.ts\`, and the paths in conflict are \`docs/notes.md\`, \`src/greet.ts\`, in that order` });
    expect([head(repo), status(repo)]).toEqual([merged, []]);
  });

  it("takes the record back where its commit does not land, commits it with the routing's trailer alone for a session no verdict block can name, and never writes one the head holds (A3)", async () => {
    const { repo, place, base, onto, kept } = await conflicted();
    const merge: HandedMerge = { base, onto, number: 1, paths: ["docs/notes.md", "src/greet.ts"] };
    const merged = resolve(repo);
    const answer = answered(...ACCOUNT_LINES);
    const judged = await afterMergePass(place, merge, answer, kept);
    if (judged.case !== "made") throw new Error(`the pass is judged ${judged.case}, where the case reads a merge made`);
    const given = { merged, account: judged.account, answer, builtBy: "the session" };
    const path = `${DIRECTORY}/trail/merges/merge-1.md`;
    refuseOnce(repo, mergePassSubject(1));
    await expect(recordMerge(place, merge, given)).rejects.toThrow(new ChainStop(`${path} was written and not committed: error: the signer refuses; Owlery took the merge record back, and the merge commit ${merged.slice(0, 7)} stays on the branch with no record`));
    expect([head(repo), existsSync(join(repo, path)), status(repo)]).toEqual([merged, false, []]);
    await recordMerge(place, merge, given);
    expect(commitsAfterMain(repo).at(-1)).toEqual({ subject: mergePassSubject(1), body: TRAILER, paths: [path] });
    const recorded = head(repo);
    await expect(recordMerge(place, merge, given)).rejects.toThrow(new ChainStop(`the branch already holds the merge record ${path}, and Owlery writes a merge record once and never edits it`));
    expect([head(repo), status(repo)]).toEqual([recorded, []]);
  });
});

/**
 * Runs the pass on the merge under way in the copy `given`, under round 1, with
 * the chain's stage given as `runStage`, and gives what it threw, or null
 * where it threw nothing. `stages` counts each call of the stage, `leaves`
 * says whether a merge is left as it stands, `namesCopy` names a copy on the
 * stage, and `listed` are the stages the chain holds before the pass.
 */
async function passed(given: Omit<Awaited<ReturnType<typeof conflicted>>, "kept"> & { kept: string | null }, runStage: () => Promise<never>, leaves: () => boolean = () => false, namesCopy: MergePassUses["namesCopy"] = ({ copies }) => copies.length > 0, listed: unknown[] = []) {
  const stages: number[] = [];
  const item = { id: 1, worktree: given.repo, chain: { stages: listed } } as unknown as Held["item"];
  const uses: MergePassUses = {
    runStage: async () => {
      stages.push(1);
      return runStage();
    },
    placeOf: () => given.place as Place,
    turnOf: () => {
      throw new Error("the pass records no merge in these cases");
    },
    left: leaves,
    namesCopy,
    kept: given.kept,
  };
  const thrown = await runMergePass({ item } as unknown as Held, given.place.directory, { rounds: [{ round: 1 }] } as unknown as Standing, given.base, { onto: given.onto, drafts: [] }, uses).then(
    () => null,
    (error: unknown) => error,
  );
  return { thrown, stages };
}

describe("the ends of the pass on a merge of the base that no daemon's case reaches (#920)", () => {
  it("takes back the merge under way and stops the chain with the stop's sentence and the judgment after it, as no stage's failure, where the stage ends before its answer with a stop that is not the stage's failure (A7)", async () => {
    const copy = await conflicted();
    const { thrown } = await passed(copy, () => Promise.reject(new ChainStop("the daemon no longer keeps the work item")));
    expect([thrown instanceof ChainStop, thrown instanceof StageStopped, (thrown as Error).message]).toEqual([true, false, `the daemon no longer keeps the work item; ${opened(copy.noted)}the merge was still under way, and Owlery took it back.`]);
    expect([await underWay(copy.repo), head(copy.repo), status(copy.repo)]).toEqual([null, copy.onto, []]);
  });

  it("takes nothing back and throws the stop as it came where the daemon closed during the pass, so the next daemon takes the merge back (A8)", async () => {
    const copy = await conflicted();
    const closing = new ChainStop("the daemon closed");
    const { thrown } = await passed(copy, () => Promise.reject(closing), () => true);
    expect(thrown).toBe(closing);
    expect([await underWay(copy.repo), head(copy.repo)]).toEqual(["a merge", copy.onto]);
  });

  it("stops the chain with the judgment in place of the rest where a usage limit ended a pass that rewrote a commit of the branch, and rests it on the limit where the branch holds the head before the merge (#1738)", async () => {
    const copy = await conflicted();
    const limit = new UsageHeld("The chain waits for the usage limit.", 1);
    expect((await passed(copy, () => Promise.reject(limit))).thrown).toBe(limit);
    expect(await underWay(copy.repo)).toBe(null);
    startMerge(copy.repo, copy.noted);
    const { thrown } = await passed(copy, () => {
      git(copy.repo, "merge", "--abort");
      git(copy.repo, "reset", "--hard", "--quiet", copy.noted);
      return Promise.reject(limit);
    });
    expect([thrown instanceof ChainStop, (thrown as Error).message]).toEqual([true, `${opened(copy.noted)}the branch's head ${copy.noted.slice(0, 7)} no longer holds ${copy.onto.slice(0, 7)}, the head before the merge, so a commit of the branch was rewritten, and Owlery changed nothing`]);
    expect([head(copy.repo), status(copy.repo)]).toEqual([copy.noted, []]);
  });

  it("has the pass's stage name the copy where the stage failed before the take-back, and rests on the limit then, and stops the chain with the copy in its sentence where no stage can name it, as where the limit held the pass before it listed one (#1875's H2)", async () => {
    const limit = new UsageHeld("The chain waits for the usage limit.", 1);
    const before = { kind: "round" };
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    for (const { error, named, message } of [
      { error: limit, named: true, message: limit.message },
      { error: limit, named: false, message: "the judgment" },
      { error: new StageStopped("The fix pass of round 1 failed: the session failed."), named: true, message: "The fix pass of round 1 failed: the session failed; the judgment." },
    ]) {
      const copy = await conflicted();
      const asked: unknown[] = [];
      const { thrown } = await passed(copy, () => (write(copy.repo, "src/greet.ts", "half\n"), Promise.reject(error)), undefined, (...args) => (asked.push(args), named), [before]);
      const folder = join(copy.kept, "1");
      const judgment = `${opened(copy.noted)}the merge was still under way, and Owlery took it back and keeps for the person a copy of what was written in it, at \`src/greet.ts\`, in \`${folder}\``;
      expect([(thrown as Error).message, asked]).toEqual([message.replace("the judgment", judgment), [[{ failed: null, copies: [{ folder, paths: ["src/greet.ts"] }] }, before]]]);
      expect([thrown instanceof UsageHeld, await underWay(copy.repo), logged.mock.calls]).toEqual([error === limit && named, null, []]);
    }
  });

  it("writes on no chain where the daemon closed, or the work item left its lists, during the take-back, and logs the sentence that names the copy (#1875)", async () => {
    const copy = await conflicted();
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    cleanups.push(() => logged.mockRestore());
    const limit = new UsageHeld("The chain waits for the usage limit.", 1);
    const asked: unknown[] = [];
    // The merge is no longer under way once the take-back ended.
    const leaves = () => !existsSync(join(copy.repo, ".git", "MERGE_HEAD"));
    const { thrown } = await passed(copy, () => (write(copy.repo, "src/greet.ts", "half\n"), Promise.reject(limit)), leaves, (...args) => (asked.push(args), false));
    expect([thrown, asked, logged.mock.calls]).toEqual([limit, [], [[expect.stringContaining(`in \`${join(copy.kept, "1")}\``)]]]);
  });

  it("rests the chain on the usage limit where the pass ended with its merge made and no account, with a change no commit holds, with no merge, or in a branch git cannot read (#1738)", async () => {
    const limit = new UsageHeld("The chain waits for the usage limit.", 1);
    const ends: ((repo: string) => void)[] = [
      (repo) => void resolve(repo),
      (repo) => (resolve(repo), write(repo, "src/loose.ts", "export {};\n")),
      (repo) => void git(repo, "merge", "--abort"),
      (repo) => renameSync(join(repo, ".git"), join(repo, "git-away")),
    ];
    for (const end of ends) {
      const copy = await conflicted();
      const { thrown } = await passed(copy, () => {
        end(copy.repo);
        return Promise.reject(limit);
      });
      expect(thrown).toBe(limit);
    }
  });

  it("takes back a merge under way and starts no stage where the pass's prompt cannot be written (A7)", async () => {
    const copy = await conflicted();
    // Each path git marked is staged with the branch's side, so the merge stands under way with no path in conflict.
    git(copy.repo, "checkout", "--ours", "--", "docs/notes.md", "src/greet.ts");
    git(copy.repo, "add", "--", "docs/notes.md", "src/greet.ts");
    const { thrown, stages } = await passed(copy, () => Promise.reject(new Error("the stage runs in no case of a prompt not written")));
    expect([thrown instanceof ChainStop, (thrown as Error).message, stages]).toEqual([true, "the merge of `main` under way in the worktree leaves no path in conflict to hand to the crafter", []]);
    expect([await underWay(copy.repo), head(copy.repo), status(copy.repo)]).toEqual([null, copy.onto, []]);
  });

  it("leaves a merge of another commit under way as it is where the pass's prompt cannot be written", async () => {
    const copy = await conflicted();
    git(copy.repo, "merge", "--abort");
    startMerge(copy.repo, copy.korean);
    git(copy.repo, "add", "--", "src/greet.ts");
    const { thrown } = await passed(copy, () => Promise.reject(new Error("the stage runs in no case of a prompt not written")));
    expect([(thrown as Error).message, await underWay(copy.repo)]).toEqual(["the merge of `main` under way in the worktree leaves no path in conflict to hand to the crafter", "a merge"]);
  });

  it("names the copy after the stop's sentence, or why the merge was not taken back, where the pass's prompt cannot be written and something was written in the merge (#1875)", async () => {
    const said = "the merge of `main` under way in the worktree leaves no path in conflict to hand to the crafter; the merge was still under way, and Owlery ";
    const resolved = async () => {
      const copy = await conflicted();
      write(copy.repo, "src/greet.ts", "resolved\n");
      git(copy.repo, "add", "--", "docs/notes.md", "src/greet.ts");
      return copy;
    };
    const none = () => Promise.reject(new Error("the stage runs in no case of a prompt not written"));
    const copy = await resolved();
    expect(((await passed(copy, none)).thrown as Error).message).toBe(`${said}took it back and keeps for the person a copy of what was written in it, at \`src/greet.ts\`, in \`${join(copy.kept, "1")}\`.`);
    expect([await underWay(copy.repo), status(copy.repo)]).toEqual([null, []]);
    const without = { ...(await resolved()), kept: null };
    expect(((await passed(without, none)).thrown as Error).message).toBe(`${said}could not take it back: no copy of what was written in it could be kept, so nothing was changed: the daemon keeps no run folder.`);
    expect(await underWay(without.repo)).toBe("a merge");
  });
});
