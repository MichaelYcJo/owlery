// layer: process
// A person's press on a row that keeps a directory at a settle, in a
// repository's main checkout (`src/daemon/kept-row-act.ts`, issue #2023): the
// one commit that marks a step taken and the plan read after it, each state it
// is refused in with nothing written, and what it puts back, and leaves, where
// the commit is not made. Each case runs in a copy of one temporary repository, never in
// Owlery's own. The daemon's handling of the message stands in
// `daemon-settle.test.ts`, and the dialog's words in `view-settle.test.ts`.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { endKeptRow } from "../src/daemon/kept-row-act";
import { ROW_DIFFERS_SAYS, ROW_GONE_SAYS } from "../src/daemon/kept-row-ends";
import { NO_IDENTITY_SAYS, editedSays } from "../src/daemon/record-in-checkout";
import { NO_BRANCH_SAYS, SETTLE_CHANGED_SAYS, planSettle, settleRecords } from "../src/daemon/settle-removal";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { MARKER } from "../src/shared/protocol-repository";
import type { EndedRow } from "../src/shared/protocol-settle";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const F = "```";
const T = "agentory/threads";
/** The directory whose record holds two steps that file an issue, and the one whose record holds one. */
const TWO = `${T}/3-y`;
const ONE = `${T}/4-z`;
const pathOf = (directory: string): string => `${directory}/decisions.md`;
const step = (id: number, state = "left", does = `${FILES_OUTSIDE_OPENS}Finding ${String(id)} loses a line.`): string[] => [`${F}iadd`, `step: ${String(id)}`, `does: ${does}`, "how: File it on GitHub.  ", "grounds: Owlery sorted it to an issue.", "by: proofer", `state: ${state}`, F, ""];
const QUESTION = [`${F}iadd`, "question: 5", "asks: May the run push?", "grounds: No document grants it.", "state: open", F, ""];
const recordOf = (...blocks: string[][]): string => ["# Decisions", "", "Prose — a line of it.", "", ...blocks.flat(), "The end, with no line end"].join("\n");
const TWO_STEPS = recordOf(step(1), step(2));
const ONE_STEP = recordOf(step(1), step(2, "taken"), step(3, "left", "Publish the page."));

/** The `routing.md` of a work item built on that branch. */
const routing = (branch: string): string => ["# Routing: x", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Destination | open the pull request |", "| Implementation | crafter |", `| Branch | ${branch} |`, ""].join("\n");

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

const head = (repo: string): string => git(repo, "rev-parse", "HEAD").trim();
const status = (repo: string): string => git(repo, "status", "--porcelain=v1", "--untracked-files=all");
const read = (repo: string, directory: string): string | null => (existsSync(join(repo, pathOf(directory))) ? readFileSync(join(repo, pathOf(directory)), "utf8") : null);

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return head(repo);
}

const made = world(() => {
  const { base, repo } = temporaryRepository();
  write(repo, "agentory/README.md", `${MARKER}\n`);
  write(repo, pathOf(TWO), TWO_STEPS);
  write(repo, pathOf(ONE), ONE_STEP);
  commitAll(repo, "docs: the release's records");
  return { base, repo };
});

/** A copy of the repository, and what a press on the row of `ONE`'s step sends of the plan read there. */
async function repository() {
  const { base, repo } = await made.copy(cleanups);
  return { base, repo, press: { directory: ONE, branch: "main", commit: head(repo), row: { is: "step", id: 1 } as EndedRow } };
}

describe("the mark of a step taken from the row that keeps its directory", () => {
  it("is offered on each row of a step left that files an issue, stands in one commit of the one record on the checkout's branch, and lets the settle remove the directory once no other row keeps it (S1)", async () => {
    const { base, repo, press } = await repository();
    const origin = join(base, "origin.git");
    git(base, "clone", "--quiet", "--bare", repo, origin);
    git(repo, "remote", "add", "origin", origin);
    const mark = join(base, "hook-ran");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran >> '${mark}'`);
    chmodSync(join(repo, pathOf(ONE)), 0o644);
    write(repo, "other.txt", "staged by the person\n");
    git(repo, "add", "other.txt");
    const plan = await planSettle(repo);
    expect([plan.removes, plan.keeps.map(({ directory, rows }) => [directory, rows.map((row) => row.ends)])]).toEqual([
      [],
      [
        [TWO, [1, 2].map((id) => ({ row: { is: "step", id }, does: ["take"] }))],
        [ONE, [{ row: { is: "step", id: 1 }, does: ["take"] }]],
      ],
    ]);
    await endKeptRow(repo, press);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(press.commit);
    expect(git(repo, "rev-parse", "--abbrev-ref", "HEAD").trim()).toBe("main");
    expect(git(repo, "diff", "--name-status", press.commit, "HEAD")).toBe(`M\t${pathOf(ONE)}\n`);
    const after = ONE_STEP.replace("state: left", "state: taken");
    expect([read(repo, ONE), git(repo, "show", `HEAD:${pathOf(ONE)}`), status(repo)]).toEqual([after, after, "A  other.txt\n"]);
    expect(statSync(join(repo, pathOf(ONE))).mode & 0o777).toBe(0o644);
    // The commit's message holds no word of the step (S16).
    expect(git(repo, "log", "-1", "--format=%B")).toBe("chore: record at a settle that the person took step 1\n\nAICD-Routing: no work item\n\n");
    expect(git(repo, "log", "-1", "--format=%an <%ae>").trim()).toBe(`${git(repo, "config", "user.name").trim()} <${git(repo, "config", "user.email").trim()}>`);
    expect([readFileSync(mark, "utf8"), git(origin, "rev-parse", "main").trim()]).toEqual(["ran\n", press.commit]);

    // The directory another row keeps stays kept, until that row is ended too, and the settle then removes both.
    expect((await planSettle(repo)).removes).toEqual([ONE]);
    await endKeptRow(repo, { ...press, directory: TWO, commit: head(repo) });
    expect((await planSettle(repo)).keeps.map(({ directory, rows }) => [directory, rows.map((row) => row.ends?.row)])).toEqual([[TWO, [{ is: "step", id: 2 }]]]);
    await endKeptRow(repo, { ...press, directory: TWO, commit: head(repo), row: { is: "step", id: 2 } });
    const last = await planSettle(repo);
    expect([last.removes, last.keeps, existsSync(join(repo, TWO))]).toEqual([[TWO, ONE], [], true]);
    await settleRecords(repo, last.stamp);
    expect([existsSync(join(repo, TWO)), existsSync(join(repo, ONE)), status(repo)]).toEqual([false, false, "A  other.txt\n"]);
  });

  it("leaves the record of the work item's own worktree, whose branch stands checked out there, as it is", async () => {
    const { base, repo, press } = await repository();
    const own = join(base, "own");
    git(repo, "worktree", "add", "--quiet", "-b", "work", own);
    write(repo, `${ONE}/routing.md`, routing("work"));
    const commit = commitAll(repo, "docs: the branch it was built on");
    await endKeptRow(repo, { ...press, commit });
    expect((await planSettle(repo)).removes).toEqual([ONE]);
    expect([read(own, ONE), head(own), status(own)]).toEqual([ONE_STEP, press.commit, ""]);
  });
});

describe("a press on a kept directory's row that is refused", () => {
  /** Each state, made in a copy after the plan was read, with the sentence the press is refused with, and what the press sends in place of the plan's. */
  const states: [string, (repo: string) => unknown, RegExp | string, ((repo: string) => object)?][] = [
    ["the checkout stands at another commit", (repo) => void commitAll((write(repo, "other.txt", "new\n"), repo), "docs: other"), SETTLE_CHANGED_SAYS],
    ["the checkout stands on another branch at the plan's commit", (repo) => git(repo, "checkout", "--quiet", "-b", "other"), SETTLE_CHANGED_SAYS],
    ["the checkout stands on no branch", (repo) => git(repo, "checkout", "--quiet", "--detach"), NO_BRANCH_SAYS],
    ["a merge is under way", (repo) => writeFileSync(join(repo, ".git", "MERGE_HEAD"), `${head(repo)}\n`), /^A merge is under way in this checkout/u],
    ["a rebase is under way", (repo) => mkdirSync(join(repo, ".git", "rebase-merge")), /^A rebase is under way/u],
    ["a cherry-pick is under way", (repo) => writeFileSync(join(repo, ".git", "CHERRY_PICK_HEAD"), `${head(repo)}\n`), /^A cherry-pick is under way/u],
    ["a revert is under way", (repo) => writeFileSync(join(repo, ".git", "REVERT_HEAD"), `${head(repo)}\n`), /^A revert is under way/u],
    ["the record was edited by hand", (repo) => write(repo, pathOf(ONE), `${ONE_STEP}\nmore\n`), `Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`],
    ["the record is staged", (repo) => git(repo, "rm", "--quiet", "--cached", pathOf(ONE)), `Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`],
    ["git knows no name to commit with", (repo) => git(repo, "config", "user.name", ""), NO_IDENTITY_SAYS],
    ["another commit marked the step taken", (repo) => void commitAll((write(repo, pathOf(ONE), ONE_STEP.replace("state: left", "state: taken")), repo), "docs: taken by hand"), ROW_GONE_SAYS, (repo) => ({ commit: head(repo) })],
    ["another commit turned the step into one that keeps no directory", (repo) => void commitAll((write(repo, pathOf(ONE), recordOf(step(1, "left", "Publish the page."))), repo), "docs: another step"), ROW_GONE_SAYS, (repo) => ({ commit: head(repo) })],
    ["the row is a step that files no issue", () => undefined, ROW_GONE_SAYS, () => ({ row: { is: "step", id: 3 } })],
    ["the directory is none the plan keeps", () => undefined, ROW_GONE_SAYS, () => ({ directory: `${T}/../../..` })],
    ["the row is of a kind no press of this build ends", (repo) => void commitAll((write(repo, pathOf(ONE), recordOf(QUESTION)), repo), "docs: a question"), "names a step by its number", (repo) => ({ commit: head(repo), row: { is: "question", id: 5 } })],
    [
      "the checkout leaves the record out and git was told not to look",
      (repo) => {
        git(repo, "update-index", "--skip-worktree", pathOf(ONE));
        rmSync(join(repo, pathOf(ONE)));
      },
      ROW_DIFFERS_SAYS,
    ],
  ];

  it.each(states)("says one sentence and writes nothing where %s (S3)", async (_, make, says, sends) => {
    const { repo, press } = await repository();
    make(repo);
    const stands = () => [head(repo), status(repo), git(repo, "rev-parse", "main").trim(), read(repo, ONE), read(repo, TWO)];
    const before = stands();
    await expect(endKeptRow(repo, { ...press, ...sends?.(repo) })).rejects.toThrow(says);
    expect(stands()).toEqual(before);
  });

  it("is one on the own work of the branch the checkout stands on, which still runs, and whose rows offer no press (H1)", async () => {
    const { repo, press } = await repository();
    write(repo, `${ONE}/routing.md`, routing("main"));
    const commit = commitAll(repo, "docs: the branch it is built on");
    const rows = (await planSettle(repo)).keeps.find(({ directory }) => directory === ONE)?.rows ?? [];
    expect(rows.map(({ line, ends }) => [line, ends])).toEqual([[null, undefined], [5, undefined]]);
    await expect(endKeptRow(repo, { ...press, commit })).rejects.toThrow(ROW_GONE_SAYS);
    expect([head(repo), status(repo), read(repo, ONE)]).toEqual([commit, "", ONE_STEP]);
  });

  it("puts the record back, its permissions among it, and says why where a hook refuses the commit and where the daemon's close ends it; a daemon that dies between the write and the commit leaves a plan that is blocked and names the record (S3, S4)", async () => {
    const { base, repo, press } = await repository();
    chmodSync(join(repo, pathOf(ONE)), 0o644);
    const putBack = (): void => {
      expect([head(repo), status(repo), read(repo, ONE)]).toEqual([press.commit, "", ONE_STEP]);
      expect(statSync(join(repo, pathOf(ONE))).mode & 0o777).toBe(0o644);
    };
    standIn(join(repo, ".git/hooks/pre-commit"), "echo 'the hook refuses the mark' >&2\nexit 1");
    await expect(endKeptRow(repo, press)).rejects.toThrow("the hook refuses the mark");
    putBack();
    // A hook that notes its process and never ends.
    const noted = join(base, "hook-pid.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ > '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.2; done`);
    cleanups.unshift(() => {
      const pid = existsSync(noted) ? Number(readFileSync(noted, "utf8")) : 0;
      if (pid > 0 && runs(pid)) process.kill(pid, "SIGKILL");
    });
    const ended = new AbortController();
    const marking = endKeptRow(repo, press, { ended: ended.signal });
    await until(() => (existsSync(noted) && readFileSync(noted, "utf8").endsWith("\n") ? true : undefined), "the commit's hook to start");
    // The checkout stands here as a daemon that died in this turn leaves it: the record written and staged, and no commit.
    expect((await planSettle(repo)).blocked).toContain(`Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`);
    ended.abort();
    await expect(marking).rejects.toThrow("the commit was ended");
    putBack();
  });

  it.each<[string, (file: string, text: string) => void, (text: string) => string | null]>([
    ["edited the record as the press wrote it", (file, text) => writeFileSync(file, `${text}\nThe person's line.\n`), (text) => `${text}\nThe person's line.\n`],
    ["saved the record over from the text before the press", (file) => writeFileSync(file, `${ONE_STEP}\nThe person's line.\n`), () => `${ONE_STEP}\nThe person's line.\n`],
    ["removed the record", (file) => rmSync(file), () => null],
  ])("leaves the record as the person left it, stages nothing of it and says so, where the person %s while a hook ran that then refuses the commit (#2023)", async (_, changes, leaves) => {
    const { base, repo, press } = await repository();
    const [noted, go] = [join(base, "hook-ran"), join(base, "go")];
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran > '${noted}'\nwhile [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.1; done\necho 'the hook refuses the mark' >&2\nexit 1`);
    cleanups.unshift(() => writeFileSync(go, ""));
    const marking = endKeptRow(repo, press);
    const refused = expect(marking).rejects.toThrow(`the hook refuses the mark\n${editedSays(pathOf(ONE))}`);
    await until(() => (existsSync(noted) ? true : undefined), "the commit's hook to start");
    const written = read(repo, ONE) ?? "";
    expect(written).toBe(ONE_STEP.replace("state: left", "state: taken"));
    changes(join(repo, pathOf(ONE)), written);
    writeFileSync(go, "");
    await refused;
    expect([read(repo, ONE), head(repo), git(repo, "diff", "--cached", "--name-only")]).toEqual([leaves(written), press.commit, ""]);
    expect((await planSettle(repo)).blocked).toContain(`Git lists ${pathOf(ONE)} under ${T}/ as staged, changed or not tracked`);
  });
});
