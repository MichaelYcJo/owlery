// layer: daemon
// The daemon's handling of a repository's settle (`src/daemon/daemon-settle.ts`):
// the plan a client asks with `planSettle`, the commit it confirms with
// `settleRecords` in the queue of the main checkout's changes, the refusal of
// a removal whose checkout changed since its plan was read, and the errors of
// a plan git cannot read. What the plan removes and keeps, what blocks it and
// what a failed commit puts back are called in `settle-removal.test.ts`.
// Every daemon runs on the fake adapter, on a repository the case makes with
// git, and no case starts an agent or a pane.
import { chmodSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";
import { SETTLE_CHANGED_SAYS } from "../src/daemon/settle-removal";
import { MARKER } from "../src/shared/protocol-repository";
import { cleanups, client, daemon } from "./daemon-run";
import { git, runs, temporaryRepository } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const T = "agentory/threads";
const F = "```";
const OPEN = ["question: 1", "asks: May the run push the branch to `origin`?", "grounds: No document grants it.", "state: open"];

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

  it("answers the plan where git cannot read one record whole beside one past 16 MiB, keeping only the directory of the record git cannot read, with git's words (#1605)", async () => {
    const { repo, c } = await kept();
    write(repo, `${T}/3-b/decisions.md`, ["# Decisions and questions", "", `${F}iadd`, "decision: 1 scope", "decided: No push.", `grounds: ${"g".repeat(17 * 1024 * 1024)}`, "state: decided", F, ""].join("\n"));
    // Words that do not repeat, so the object compresses to more than its head, and half of it still holds the head git reads first.
    const grounds = Array.from({ length: 400 }, (_, n) => `word${String((n * 7919) % 1009)}`).join(" ");
    write(repo, `${T}/4-r/decisions.md`, ["# Decisions and questions", "", `${F}iadd`, "decision: 1 scope", "decided: No push.", `grounds: ${grounds}`, "state: decided", F, ""].join("\n"));
    const commit = commitAll(repo, "docs: more of the release's records");
    // The record's loose object is cut to half its bytes, so git ends the batch.
    const object = git(repo, "rev-parse", `HEAD:${T}/4-r/decisions.md`).trim();
    const file = join(repo, ".git", "objects", object.slice(0, 2), object.slice(2));
    const bytes = readFileSync(file);
    chmodSync(file, 0o644);
    writeFileSync(file, bytes.subarray(0, Math.floor(bytes.length / 2)));
    const plan = await planned(c, 2);
    expect(plan).toMatchObject({ commit, removes: [`${T}/1-x`, `${T}/3-b`], blocked: null });
    expect(plan.keeps).toEqual([
      { directory: `${T}/2-y`, rows: [{ line: 3, why: "question 1 is open; asks: May the run push the branch to `origin`?" }] },
      { directory: `${T}/4-r`, rows: [{ line: null, why: expect.stringMatching(new RegExp(`^${T}/4-r/decisions\\.md cannot be read: git cannot read its object ${object}: \\S`, "u")) as unknown as string }] },
    ]);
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
