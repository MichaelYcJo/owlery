// layer: daemon
// The daemon's handling of a repository's settle (`src/daemon/daemon-settle.ts`):
// the plan a client asks with `planSettle`, the commit it confirms with
// `settleRecords` in the queue of the main checkout's changes, the refusal of
// a removal whose checkout changed since its plan was read, the errors of
// a plan git cannot read, and the press on a kept directory's row with
// `endSettleRow` in the same queue (issue #2023). What the plan removes and
// keeps, what blocks it and what a failed commit puts back are called in
// `settle-removal.test.ts`, and what refuses the press in
// `kept-row-act.test.ts`.
// Every daemon runs on the fake adapter, on a repository the case makes with
// git, and no case starts an agent or a pane.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { NO_ANSWER_SAYS } from "../src/daemon/kept-row-ends";
import { SETTLE_CHANGED_SAYS } from "../src/daemon/settle-removal";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const T = "agentory/threads";
const F = "```";
const OPEN = ["question: 1", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open"];

const STEP = ["step: 1", "does: File an issue for a finding outside this work: The archive loses a line.", "how: File it on GitHub.", "grounds: Owlery sorted it to an issue.", "by: proofer", "state: left"];

function write(repo: string, path: string, text: string): void {
  mkdirSync(dirname(join(repo, path)), { recursive: true });
  writeFileSync(join(repo, path), text);
}

function commitAll(repo: string, subject: string): string {
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject);
  return git(repo, "rev-parse", "HEAD").trim();
}

/** A daemon that keeps one repository, number 1, on `main`, holding a records root with `1-x`, which goes, and `2-y`, whose open question keeps it; and a client that was told so. */
async function kept() {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  write(made.repo, "agentory/README.md", `${MARKER}\n`);
  write(made.repo, `${T}/1-x/frame/design.md`, "# Design\n");
  write(made.repo, `${T}/2-y/decisions.md`, ["# Decisions and questions", "", `${F}iadd`, ...OPEN, F, ""].join("\n"));
  const commit = commitAll(made.repo, "docs: the release's records");
  const { daemon: d, url } = await daemon({ worktreesRoot: made.root, commitPollMs: 60_000 });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: made.repo });
  await c.message("inbox");
  return { ...made, commit, d, url, c };
}

/** The plan the daemon answers, under a request id of its own. */
async function planned(c: Awaited<ReturnType<typeof kept>>["c"], requestId: number) {
  c.send({ type: "planSettle", requestId, id: 1 });
  return (await c.message("settlePlan", (m) => m.requestId === requestId)).plan;
}

describe("a repository's settle", () => {
  it("answers the plan of a repository made with git and writes nothing, then makes the commit the person confirmed, with the repository's hook, and pushes nothing (A1, A2)", async () => {
    const { base, repo, commit, c } = await kept();
    const origin = join(base, "origin.git");
    git(base, "clone", "--quiet", "--bare", repo, origin);
    git(repo, "remote", "add", "origin", origin);
    const mark = join(base, "hook-ran");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo ran >> '${mark}'`);
    const plan = await planned(c, 2);
    expect(plan).toMatchObject({ branch: "main", commit, subject: "chore: settle the released work records", removes: [`${T}/1-x`], keeps: [{ directory: `${T}/2-y`, rows: [{ line: 3, why: "question 1 is open; asks: May the run push the branch to `origin`?" }] }], blocked: null });
    expect([git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain"), existsSync(mark)]).toEqual([commit, "", false]);
    c.send({ type: "settleRecords", requestId: 3, id: 1, stamp: plan.stamp });
    await c.message("done", (m) => m.requestId === 3);
    expect(git(repo, "rev-parse", "HEAD~1").trim()).toBe(commit);
    expect(git(repo, "log", "-1", "--format=%s%n%b")).toBe("chore: settle the released work records\nAICD-Routing: no work item\n\n");
    expect(git(repo, "diff", "--name-status", commit, "HEAD")).toBe(`D\t${T}/1-x/frame/design.md\n`);
    expect([readFileSync(mark, "utf8"), git(repo, "status", "--porcelain"), git(origin, "rev-parse", "main").trim()]).toEqual(["ran\n", "", commit]);
    // Read again, the plan removes nothing.
    expect((await planned(c, 4)).removes).toEqual([]);
  });

  it("refuses a removal whose checkout changed since its plan was read, and writes nothing: a new commit, another branch, and a change of what it keeps (A7)", async () => {
    const { repo, c } = await kept();
    let requestId = 10;
    const changes: [string, () => void][] = [
      ["a new commit", () => void commitAll((write(repo, "other.txt", "new\n"), repo), "docs: other")],
      ["another branch", () => git(repo, "checkout", "--quiet", "-b", "other")],
      ["what it keeps", () => void commitAll((rmSync(join(repo, `${T}/2-y/decisions.md`)), repo), "docs: the question is gone")],
    ];
    for (const [change, make] of changes) {
      const plan = await planned(c, (requestId += 1));
      make();
      const before = [git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain")];
      c.send({ type: "settleRecords", requestId: (requestId += 1), id: 1, stamp: plan.stamp });
      const sent = requestId;
      expect((await c.message("error", (m) => m.requestId === sent)).message, change).toBe(SETTLE_CHANGED_SAYS);
      expect([git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain")], change).toEqual(before);
    }
  });

  it("makes the second of two presses of one plan, from two windows, wait in the queue of the main checkout's changes until the first's commit ends, and refuses it as changed (A9)", async () => {
    const { base, repo, commit, url, c } = await kept();
    const other = await client(url);
    await other.message("ready");
    // A hook that notes its process and waits for a file the case writes.
    const noted = join(base, "hook-pids.txt");
    const go = join(base, "go");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    const plan = await planned(c, 2);
    c.send({ type: "settleRecords", requestId: 3, id: 1, stamp: plan.stamp });
    await until(() => (started().length === 1 ? true : undefined), "the first commit's hook to start");
    other.send({ type: "settleRecords", requestId: 4, id: 1, stamp: plan.stamp });
    // A plan writes nothing and does not wait in the queue, so its answers come while the first commit waits in its hook. The second press reads the same plan, so had it not waited it would have been answered before the second of them, which is asked once the first is answered.
    expect((await planned(other, 5)).commit).toBe(commit);
    expect((await planned(other, 6)).commit).toBe(commit);
    expect(other.messages.some((m) => "requestId" in m && m.requestId === 4)).toBe(false);
    writeFileSync(go, "");
    await c.message("done", (m) => m.requestId === 3);
    expect((await other.message("error", (m) => m.requestId === 4)).message).toBe(SETTLE_CHANGED_SAYS);
    expect([started().length, git(repo, "rev-parse", "HEAD~1").trim(), git(repo, "rev-list", "--count", `${commit}..HEAD`).trim()]).toEqual([1, commit, "1"]);
  });

  it("ends the commit where the daemon closes while it runs, and puts each removed file back as the commit holds it (A8, A9)", async () => {
    const { base, repo, commit, d, c } = await kept();
    const noted = join(base, "hook-pids.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    const plan = await planned(c, 2);
    c.send({ type: "settleRecords", requestId: 3, id: 1, stamp: plan.stamp });
    await until(() => (started().length === 1 ? true : undefined), "the commit's hook to start");
    await d.close();
    expect([git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain"), readFileSync(join(repo, `${T}/1-x/frame/design.md`), "utf8")]).toEqual([commit, "", "# Design\n"]);
  });

  it("marks a step taken at a client's press, after which the plan removes its directory and the settle does; and makes the second press of one plan, from another window, wait until the first's commit ends, and refuses it as changed, writing nothing (#2023, S1, S5)", async () => {
    const { base, repo, url, c } = await kept();
    write(repo, `${T}/3-z/decisions.md`, ["# Decisions and questions", "", `${F}iadd`, ...STEP, F, ""].join("\n"));
    const commit = commitAll(repo, "docs: a step left");
    const other = await client(url);
    await other.message("ready");
    const noted = join(base, "hook-pids.txt");
    const go = join(base, "go");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${go}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    const plan = await planned(c, 2);
    const row = plan.keeps.find(({ directory }) => directory === `${T}/3-z`)?.rows[0]?.ends?.row;
    expect(row).toEqual({ is: "step", id: 1 });
    const press = { type: "endSettleRow", id: 1, directory: `${T}/3-z`, branch: "main", commit, row };
    c.send({ ...press, requestId: 3 });
    await until(() => (started().length === 1 ? true : undefined), "the first press's hook to start");
    other.send({ ...press, requestId: 4 });
    // A plan does not wait in the queue: had the second press not waited, it would have been answered before the second of these, which is asked once the first is answered. Each reads the record as written and not committed.
    expect((await planned(other, 5)).blocked).toContain(`${T}/3-z/decisions.md`);
    expect((await planned(other, 6)).blocked).toContain(`${T}/3-z/decisions.md`);
    expect(other.messages.some((m) => "requestId" in m && m.requestId === 4)).toBe(false);
    writeFileSync(go, "");
    await c.message("done", (m) => m.requestId === 3);
    expect((await other.message("error", (m) => m.requestId === 4)).message).toBe(SETTLE_CHANGED_SAYS);
    expect([started().length, git(repo, "log", "--format=%s", `${commit}..HEAD`), git(repo, "status", "--porcelain")]).toEqual([1, "chore: record at a settle that the person took step 1\n", ""]);
    const after = await planned(c, 7);
    expect(after.removes).toEqual([`${T}/1-x`, `${T}/3-z`]);
    c.send({ type: "settleRecords", requestId: 8, id: 1, stamp: after.stamp });
    await c.message("done", (m) => m.requestId === 8);
    expect([existsSync(join(repo, `${T}/3-z`)), git(repo, "status", "--porcelain")]).toEqual([false, ""]);
  });

  it("ends the commit of a press on a kept directory's row where the daemon closes while it runs, and puts the record back as the commit holds it (#2023, S3)", async () => {
    const { base, repo, d, c } = await kept();
    write(repo, `${T}/3-z/decisions.md`, ["# Decisions and questions", "", `${F}iadd`, ...STEP, F, ""].join("\n"));
    const commit = commitAll(repo, "docs: a step left");
    const noted = join(base, "hook-pids.txt");
    standIn(join(repo, ".git/hooks/pre-commit"), `echo $$ >> '${noted}'\nwhile [ ! -e '${join(base, "never")}' ] && [ -e "$0" ]; do sleep 0.1; done`);
    const started = (): number[] => (existsSync(noted) ? readFileSync(noted, "utf8").split("\n").filter((line) => line !== "").map(Number) : []);
    cleanups.push(() => {
      for (const pid of started()) if (runs(pid)) process.kill(pid, "SIGKILL");
    });
    c.send({ type: "endSettleRow", requestId: 3, id: 1, directory: `${T}/3-z`, branch: "main", commit, row: { is: "step", id: 1 } });
    await until(() => (started().length === 1 ? true : undefined), "the press's hook to start");
    await d.close();
    expect([git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain")]).toEqual([commit, ""]);
  });

  it("answers an error and writes nothing for a press that names no repository it keeps, no text for a directory, a branch or a commit, no row a press ends, a step with an answer, or a question whose answer is no text (#2023)", async () => {
    const { repo, commit, c } = await kept();
    const press = { type: "endSettleRow", id: 1, directory: `${T}/2-y`, branch: "main", commit, row: { is: "step", id: 1 } };
    const carries = "a press on a kept directory's row carries the directory, and the branch and the commit of the plan the person read";
    const names = "A press on a kept directory's row names a step, a question, a stage's question or a row of the closing memo by its number.";
    let requestId = 10;
    for (const [sent, says] of [
      [{ id: 9 }, "no repository 9"],
      [{ directory: 3 }, carries],
      [{ branch: null }, carries],
      [{ commit: undefined }, carries],
      [{ row: undefined }, names],
      [{ row: { is: "plan" } }, names],
      [{ row: { is: "step", id: "1" } }, names],
      [{ answer: "Yes" }, "A step is marked taken with no answer."],
      [{ row: { is: "question", id: 1 } }, NO_ANSWER_SAYS],
      [{ row: { is: "question", id: 1 }, answer: ["Yes"] }, NO_ANSWER_SAYS],
    ] as const) {
      const at = (requestId += 1);
      c.send({ ...press, ...sent, requestId: at });
      expect((await c.message("error", (m) => m.requestId === at)).message, JSON.stringify(sent)).toBe(says);
    }
    expect([git(repo, "rev-parse", "HEAD").trim(), git(repo, "status", "--porcelain")]).toEqual([commit, ""]);
  });

  it("answers an error that names the folder where the repository's folder is gone, one with git's words where git cannot read the commit, and one for a repository it does not keep (A13)", async () => {
    const { repo, commit, c } = await kept();
    c.send({ type: "planSettle", requestId: 2, id: 9 });
    expect((await c.message("error", (m) => m.requestId === 2)).message).toBe("no repository 9");
    c.send({ type: "settleRecords", requestId: 3, id: 9, stamp: "s" });
    expect((await c.message("error", (m) => m.requestId === 3)).message).toBe("no repository 9");
    c.send({ type: "settleRecords", requestId: 6, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 6)).message).toBe("a settle carries the stamp of the plan the person read");
    // The commit's object is gone from the repository's store.
    rmSync(join(repo, ".git", "objects", commit.slice(0, 2), commit.slice(2)));
    c.send({ type: "planSettle", requestId: 4, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 4)).message).toBe(`git rev-parse --verify ${commit}^{commit} failed: fatal: Needed a single revision`);
    rmSync(repo, { recursive: true, force: true });
    c.send({ type: "planSettle", requestId: 5, id: 1 });
    expect((await c.message("error", (m) => m.requestId === 5)).message).toBe(`The repository's folder is gone: ${repo}`);
  });
});
