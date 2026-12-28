// layer: process
// What a stage's session did in commits of its own to the records no role
// writes at that stage (#2037): which records its commits changed against the
// texts Owlery held (`src/daemon/session-commits.ts`), and what a commit of
// Owlery's then gives the branch's head back of each
// (`src/daemon/given-back.ts`, `worktree-stands.ts#commitPaths`). Each case
// makes the session's commits itself in a temporary repository. The put-back
// in the worktree and the words that tell of both are
// `session-record.test.ts`'s, and a chain that does it around a session
// `chain-session-commits.test.ts`'s.
import { chmodSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { writeRecord } from "../src/daemon/decision-record";
import { withAnswer, withDecision, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { framerAnswersWritten } from "../src/daemon/frame-answers";
import { stagedChanges, stillOwed, writesIndex } from "../src/daemon/given-back";
import { committedEdits } from "../src/daemon/session-commits";
import { HeldRecords, stageRecords } from "../src/daemon/session-record";
import { batchAtFrame } from "../src/daemon/stages-before-build";
import { commitPaths } from "../src/daemon/worktree-stands";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  vi.unstubAllEnvs();
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const ITEM = "agentory/threads/1-x";
const TRAILER = "AICD-Routing: 1-x";
const ROUTING = "# Routing: 1-x\n\n| Review | through the review chain |\n";
const RECORD = withStep(withDecision("# Decisions and questions: 1-x\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const ROUND = "# Review round 1: 1-x\n";
const QUESTIONS = ["# Questions", "", "| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |", "|---|---|---|---|---|---|---|", "| Q1 | Which pass? | How many passes? | a person | **Fast**: one pass. **Slow**: two passes. | **Slow** | open |", ""].join("\n");

/** A repository whose work item's directory the head holds, with the records of a fix pass, or of the kind given, held as its session starts once `before` changed the worktree; the acts of a session there; and the read of its commits, which the put-back in the worktree precedes. */
function held(before: (at: { write: (path: string, text: string) => void }) => void = () => undefined, more: { kind?: Parameters<typeof stageRecords>[2]; merge?: { drafts: string[] } } = {}) {
  const { base, repo } = repository();
  const directory = join(repo, ITEM);
  const write = (path: string, text: string): void => {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), text);
  };
  const commit = (subject = "feat: build the part"): string => {
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "--allow-empty", "-m", subject);
    return commitOf(repo, "HEAD");
  };
  for (const [path, text] of [["routing.md", ROUTING], ["decisions.md", RECORD], ["trail/rounds/round-1.md", ROUND], ["frame/questions.md", QUESTIONS]] as const) write(path, text);
  const from = commit("chore: record round 1");
  before({ write });
  const records = new HeldRecords(repo, stageRecords(repo, directory, more.kind ?? "fix-pass", 1));
  records.hold();
  const read = async () => {
    const { refused } = await records.putBack(null);
    expect(refused).toBeNull();
    return committedEdits(repo, ITEM, records, from, commitOf(repo, "HEAD"), more.merge ?? null);
  };
  return { base, repo, directory, from, write, commit, records, read, remove: (path: string) => rmSync(join(directory, path), { recursive: true }), at: (path: string, commit = "HEAD") => git(repo, "show", `${commit}:${ITEM}/${path}`), holds: (path: string) => readFileSync(join(directory, path), "utf8"), files: () => git(repo, "ls-tree", "-r", "--name-only", "HEAD", "--", ITEM).trim().split("\n").map((path) => path.slice(ITEM.length + 1)), status: () => git(repo, "status", "--porcelain", "--untracked-files=all").split("\n").filter((line) => line !== "") };
}

const pressed = (repo: string, directory: string): void => void writeRecord(repo, directory, (text) => withStepTaken(text, 2));

describe("what a session's commits changed of the records (#2037)", () => {
  it("is each record the head holds otherwise than before the session, over all its commits, and the next commit of Owlery's gives each back as the head held it before (S2, S14)", async () => {
    const on = held();
    on.write("inspection.md", "Verdict: cleared\n");
    on.write("trail/gate.md", "# Broad gate\n");
    on.commit("chore: record the inspection");
    on.write("routing.md", ROUTING.replace("through the review chain", "straight to the PR"));
    on.write("trail/rounds/round-1.md", `${ROUND}closed\n`);
    on.write("decisions.md", withReversal(RECORD, 1, "Greet in Korean."));
    on.write("gaps.md", "# Closing memo\n");
    on.commit();
    const edits = await on.read();
    expect(edits.map(({ path, became, loose }) => [path.slice(ITEM.length + 1), became, loose])).toEqual([["decisions.md", "changed", false], ["inspection.md", "made", false], ["routing.md", "changed", false], ["trail/gate.md", "made", false], ["trail/rounds/round-1.md", "changed", false]]);
    expect(edits[0]?.texts?.after).toBe(withReversal(RECORD, 1, "Greet in Korean."));
    await commitPaths(on.repo, "main", [`${ITEM}/decisions.md`], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("routing.md"), on.at("decisions.md"), on.at("trail/rounds/round-1.md"), on.files(), on.status()]).toEqual([ROUTING, RECORD, ROUND, ["decisions.md", "frame/questions.md", "gaps.md", "routing.md", "trail/rounds/round-1.md"], []]);
  });

  it("is given back over a link, a file in a folder's place and a record it removed", async () => {
    const on = held();
    on.remove("routing.md");
    symlinkSync("decisions.md", join(on.directory, "routing.md"));
    on.remove("trail");
    on.write("trail", "a file in the folder's place\n");
    on.commit();
    const edits = await on.read();
    expect(edits.map(({ path, became }) => [path.slice(ITEM.length + 1), became])).toEqual([["routing.md", "changed"], ["trail/rounds/round-1.md", "removed"]]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("routing.md"), on.files(), on.status()]).toEqual([ROUTING, ["decisions.md", "frame/questions.md", "routing.md", "trail/rounds/round-1.md"], []]);
  });

  it("leaves a change that no commit held before the session, and that the session's commit took along, in the worktree as it stood, with what somebody staged elsewhere (S14)", async () => {
    const loose = `${ROUTING}A line by hand.\n`;
    const on = held(({ write }) => (write("routing.md", loose), write("trail/note.md", "by hand\n")));
    on.commit();
    writeFileSync(join(on.repo, "staged.txt"), "staged\n");
    git(on.repo, "add", "staged.txt");
    const edits = await on.read();
    expect(edits.map(({ path, loose: stood }) => [path.slice(ITEM.length + 1), stood])).toEqual([["routing.md", true], ["trail/note.md", true]]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("routing.md"), on.holds("routing.md"), on.files().includes("trail/note.md"), on.holds("trail/note.md")]).toEqual([ROUTING, loose, false, "by hand\n"]);
    expect(on.status()).toEqual([` M ${ITEM}/routing.md`, "A  staged.txt", `?? ${ITEM}/trail/note.md`]);
    expect(git(on.repo, "log", "-1", "--format=%B").trim()).toBe(`chore: record the pass\n\n${TRAILER}`);
  });

  it("is nothing where a commit undid another, where a file's text stands and it may be run, and where a role writes the file at the stage", async () => {
    const on = held();
    on.write("routing.md", "| Merge | Owlery |\n");
    on.commit();
    git(on.repo, "revert", "--no-edit", "HEAD");
    chmodSync(join(on.directory, "trail/rounds/round-1.md"), 0o755);
    on.write("frame/plan.md", "# Plan\n");
    on.write("gaps.md", "# Closing memo\n");
    on.commit();
    expect(commitOf(on.repo, "HEAD")).not.toBe(on.from);
    expect(await on.read()).toEqual([]);
  });

  it("is nothing where the commit holds `decisions.md` as Owlery had written it: a word the person gave before the session, and a press during it, whichever came after the commit (S4)", async () => {
    const reversed = withReversal(RECORD, 1, "Greet in Korean.");
    const before = held(({ write }) => write("decisions.md", reversed));
    before.commit();
    pressed(before.repo, before.directory);
    expect(await before.read()).toEqual([]);
    expect(before.holds("decisions.md")).toBe(withStepTaken(reversed, 2));
    const after = held();
    pressed(after.repo, after.directory);
    after.commit();
    expect(await after.read()).toEqual([]);
    // The session's own change beside the press is one, and is read against the text with the press.
    after.write("decisions.md", withReversal(withStepTaken(RECORD, 2), 1, "Greet in Korean."));
    after.commit();
    const more = await committedEdits(after.repo, ITEM, after.records, after.from, commitOf(after.repo, "HEAD"));
    expect(more[0]?.texts?.before).toEqual([RECORD, RECORD, withStepTaken(RECORD, 2)]);
  });

  it("is given back as Owlery holds it, and as it could be run before, where it is a record Owlery writes: the refused calls no commit held, and `decisions.md` with a press during the session, neither of which counts as a change by hand (S4)", async () => {
    const calls = "# Refused calls\n\na call\n";
    const on = held(({ write }) => write("trail/refusals.md", calls));
    chmodSync(join(on.directory, "decisions.md"), 0o755);
    git(on.repo, "commit", "--quiet", "-m", "chore: let the record be run", "--", `${ITEM}/decisions.md`);
    const from = commitOf(on.repo, "HEAD");
    pressed(on.repo, on.directory);
    on.write("decisions.md", withReversal(RECORD, 1, "Greet in Korean."));
    on.write("trail/refusals.md", "# Refused calls\n");
    on.commit();
    const edits = await committedEdits(on.repo, ITEM, on.records, from, commitOf(on.repo, "HEAD"));
    expect(edits.map(({ path, loose }) => [path.slice(ITEM.length + 1), loose])).toEqual([["decisions.md", false], ["trail/refusals.md", false]]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("decisions.md"), on.at("trail/refusals.md"), git(on.repo, "ls-tree", "HEAD", "--", `${ITEM}/decisions.md`).slice(0, 6)]).toEqual([withStepTaken(RECORD, 2), calls, "100755"]);
  });

  it("is given back at its own path where the session moved it, and is no record at the path it was moved to", async () => {
    const on = held();
    git(on.repo, "mv", `${ITEM}/routing.md`, `${ITEM}/routing-old.md`);
    on.commit();
    const edits = await on.read();
    expect(edits.map(({ path, became }) => [path.slice(ITEM.length + 1), became])).toEqual([["routing.md", "removed"]]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("routing.md"), on.files().includes("routing-old.md")]).toEqual([ROUTING, true]);
  });

  it("is nothing where the commit holds the rows of the person's answers alone in the frame's `questions.md`, and gives those rows back where it holds more (S4)", async () => {
    const asked = batchAtFrame("", QUESTIONS, "") ?? "";
    const answered = withAnswer(asked, 1, "Fast");
    const { text: rows } = framerAnswersWritten(QUESTIONS, null, answered, "2026-12-28");
    expect(rows).not.toBe(QUESTIONS);
    for (const [more, given] of [["", []], ["A row of the session's.\n", [rows]]] as const) {
      const on = held(({ write }) => (write("decisions.md", answered), write("frame/questions.md", rows)), { kind: "build" });
      if (more !== "") on.write("frame/questions.md", `${rows}${more}`);
      on.commit();
      const edits = await on.read();
      await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
      expect([edits.map(() => on.at("frame/questions.md")), on.status()]).toEqual([given, []]);
    }
  });

  it("is, in a pass on a merge of the base, no record that Owlery's merge brought, and one the person's draft changed before it is given back as the head held it", async () => {
    const merged = ({ write }: { write: (path: string, text: string) => void }): void => {
      write("issue.md", "# The issue\n");
      write("trail/rounds/round-1.md", `${ROUND}from the base\n`);
      write("routing.md", `${ROUTING}A line by hand.\n`);
    };
    const on = held(merged, { merge: { drafts: [`${ITEM}/routing.md`] } });
    on.write("trail/rounds/round-1.md", "forged\n");
    on.commit("merge: take the base in");
    const edits = await on.read();
    expect(edits.map(({ path }) => path.slice(ITEM.length + 1))).toEqual(["routing.md", "trail/rounds/round-1.md"]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, edits.map(({ gives }) => gives));
    expect([on.at("issue.md"), on.at("trail/rounds/round-1.md"), on.at("routing.md")]).toEqual(["# The issue\n", `${ROUND}from the base\n`, ROUTING]);
  });

  it("is owed no more once a later commit changed the record again, whoever made it", async () => {
    const on = held();
    on.write("routing.md", "| Merge | Owlery |\n");
    on.write("inspection.md", "Verdict: cleared\n");
    on.commit();
    const gives = (await on.read()).map((edit) => edit.gives);
    expect((await stillOwed(on.repo, gives)).map(({ path }) => path)).toEqual([`${ITEM}/inspection.md`, `${ITEM}/routing.md`]);
    on.write("routing.md", `${ROUTING}By the person.\n`);
    git(on.repo, "commit", "--quiet", "-m", "docs: route it by hand", "--", `${ITEM}/routing.md`);
    const owed = await stillOwed(on.repo, gives);
    expect(owed.map(({ path }) => path)).toEqual([`${ITEM}/inspection.md`]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, owed);
    expect([await stillOwed(on.repo, gives), on.files().includes("inspection.md"), on.at("routing.md")]).toEqual([[], false, `${ROUTING}By the person.\n`]);
  });
});

describe("what a session's commit can put at a record's path, or in place of a folder above it", () => {
  type At = ReturnType<typeof held>;
  const gone = (on: At, path: string): string => (rmSync(join(on.repo, ITEM, path), { recursive: true, force: true }), join(on.repo, ITEM, path));
  const linked = (on: At, path: string): void => symlinkSync("elsewhere", gone(on, path));
  const planted = (on: At, path: string): void => {
    const at = gone(on, path);
    git(on.repo, "init", "--quiet", at);
    git(at, "-c", "user.name=a", "-c", "user.email=a@example.com", "commit", "--quiet", "--allow-empty", "-m", "planted");
  };
  it.each<[string, string, (on: At) => void]>([
    ["a folder at the record's path", "routing.md", (on) => (gone(on, "routing.md"), on.write("routing.md/x.md", "forged\n"))],
    ["a folder of folders at the record's path", "routing.md", (on) => (gone(on, "routing.md"), on.write("routing.md/deep/x.md", "forged\n"))],
    ["a folder where no record stood", "inspection.md", (on) => on.write("inspection.md/x.md", "forged\n")],
    ["a link at the record's path", "routing.md", (on) => linked(on, "routing.md")],
    ["a repository at the record's path", "routing.md", (on) => planted(on, "routing.md")],
    ["a repository where no record stood", "inspection.md", (on) => planted(on, "inspection.md")],
    ["a file in place of a folder above the record", "trail/rounds/round-1.md", (on) => void writeFileSync(gone(on, "trail"), "forged\n")],
    ["a link in place of a folder above the record", "trail/rounds/round-1.md", (on) => linked(on, "trail/rounds")],
    ["a repository in place of a folder above the record", "trail/rounds/round-1.md", (on) => planted(on, "trail")],
  ])("leaves %s, which the next commit gives back whole", async (_what, record, puts) => {
    const on = held();
    const entries = (): string => git(on.repo, "ls-tree", "-r", "HEAD", "--", ITEM);
    const before = entries();
    puts(on);
    on.commit();
    expect(entries()).not.toBe(before);
    const gives = (await committedEdits(on.repo, ITEM, on.records, on.from, commitOf(on.repo, "HEAD"))).map((edit) => edit.gives);
    const owed = await stillOwed(on.repo, gives);
    expect([owed, owed.some(({ path }) => path.startsWith(`${ITEM}/${record}`))]).toEqual([gives, true]);
    // Each is owed asked alone too, as once a later commit settled the others: git then names the folder and not what stands in it.
    for (const give of gives) expect(await stillOwed(on.repo, [give])).toEqual([give]);
    await commitPaths(on.repo, "main", [], "chore: record the pass", [TRAILER], {}, owed);
    expect([entries(), await stillOwed(on.repo, gives), git(on.repo, "diff", "--cached", "--name-only")]).toEqual([before, [], ""]);
  });
});

describe("a commit that gives records back", () => {
  it("leaves the head, the worktree and the index as they stood where a hook refuses it, and holds what the hook reads of it", async () => {
    const on = held();
    on.write("routing.md", "| Merge | Owlery |\n");
    on.write("gaps.md", "# Closing memo\n");
    const session = on.commit();
    const gives = (await on.read()).map((edit) => edit.gives);
    on.write("gaps.md", "# Closing memo, again\n");
    const seen = join(on.base, "seen.txt");
    standIn(join(on.repo, ".git", "hooks", "pre-commit"), `git diff --cached --name-only > '${seen}'\necho 'the hook says no' >&2\nexit 1`);
    const makes = (): Promise<void> => commitPaths(on.repo, "main", [`${ITEM}/gaps.md`], "chore: record the pass", [TRAILER], {}, gives);
    await expect(makes()).rejects.toThrow("the hook says no");
    expect([commitOf(on.repo, "HEAD"), readFileSync(seen, "utf8").trim().split("\n"), on.holds("routing.md")]).toEqual([session, [`${ITEM}/gaps.md`, `${ITEM}/routing.md`], ROUTING]);
    expect(on.status()).toEqual([` M ${ITEM}/gaps.md`, ` M ${ITEM}/routing.md`]);
    rmSync(join(on.repo, ".git", "hooks", "pre-commit"));
    await makes();
    expect([on.at("routing.md"), on.at("gaps.md"), on.status(), existsSync(join(on.repo, ".git", "index.lock"))]).toEqual([ROUTING, "# Closing memo, again\n", [], false]);
  });

  it("takes a record that the stage names too as the worktree holds it, and leaves no index of its own behind", async () => {
    const on = held();
    on.write("decisions.md", withReversal(RECORD, 1, "Greet in Korean."));
    on.commit();
    const gives = (await on.read()).map((edit) => edit.gives);
    const told = withDecision(RECORD, { kind: "default", decided: "Tell the person.", grounds: "The session changed a record." });
    on.write("decisions.md", told);
    const folder = join(on.base, "tmp");
    mkdirSync(folder);
    vi.stubEnv("TMPDIR", folder);
    // The entry given back is written after the text of the worktree, so it would stand over it.
    await commitPaths(on.repo, "main", [`${ITEM}/decisions.md`], "chore: record the pass", [TRAILER], {}, [...gives, { path: `${ITEM}/none.md`, entry: null, left: null }]);
    expect([on.at("decisions.md"), on.status(), readdirSync(folder)]).toEqual([told, [], []]);
  });

  it("makes no commit of what else is staged where it names no path and gives nothing back", async () => {
    const on = held();
    writeFileSync(join(on.repo, "staged.txt"), "staged\n");
    git(on.repo, "add", "staged.txt");
    await commitPaths(on.repo, "main", [], "chore: record nothing", [TRAILER]);
    expect([commitOf(on.repo, "HEAD"), on.status()]).toEqual([on.from, ["A  staged.txt"]]);
  });

  it("reads what a session staged and did not commit, and writes the head's entry back into the index", async () => {
    const on = held();
    on.write("inspection.md", "Verdict: cleared\n");
    on.write("routing.md", "| Merge | Owlery |\n");
    git(on.repo, "add", "--all");
    await on.records.putBack(null);
    const staged = await stagedChanges(on.repo, ITEM);
    expect(staged.map(({ path, was }) => [path, was === null])).toEqual([[`${ITEM}/inspection.md`, true], [`${ITEM}/routing.md`, false]]);
    await writesIndex(on.repo, staged.map(({ path, was }) => ({ path, entry: was })));
    expect(on.status()).toEqual([]);
  });
});
