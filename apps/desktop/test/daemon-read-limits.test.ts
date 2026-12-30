// layer: daemon
// An act of a running daemon whose git hangs while no stop comes: it is refused
// at the limit of a git, and the person makes it again once the folder answers
// (#2156, `frame/design.md` S18). The ignore file the repository's
// configuration names is a named pipe nobody writes to, so the real git of a
// push waits on it, as on a folder that does not answer. The gits of a
// settle's plan wait the same way on a pipe that stands as the repository's
// `.git/shallow` (S19). The limit is the daemon's option. Which read ends how is `read-limits.test.ts`'s, and what
// the daemon's stop does with such a git `daemon-stop-hangs.test.ts`'s.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect, it } from "vitest";
import { NO_ROOT_SAYS } from "../src/daemon/settle-removal";
import { MARKER } from "../src/shared/protocol-repository";
import { bareRemote } from "./chain-run";
import { cleanups, client, daemon } from "./daemon-run";
import { pushed } from "./hand-git-cases";
import { branchedWorktree, commitFile, git, temporaryRepository, writeStore } from "./repositories";

/** The limit of a git here: longer than each git of the push takes where the file answers, on a slow machine too. */
const LIMIT_MS = 5000;

it("refuses a push whose git hangs at the limit with the command and the limit, sends nothing, and sends the commits at the next press once the folder answers (S18)", async () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const [runDir, pipe] = [join(made.base, "run"), join(made.base, "ignores")];
  mkdirSync(runDir);
  execFileSync("mkfifo", [pipe]);
  const origin = bareRemote(made.base, made.repo);
  const remote = (): string => git(origin, "for-each-ref", "--format=%(objectname) %(refname:short)").trim();
  const { repo: _repo, ...place } = await branchedWorktree({ folder: made.repo, title: "Pushed", root: made.root });
  const tip = commitFile(place.worktree, "pushed.txt");
  writeStore(runDir, made.repo, [{ id: 1, title: "Pushed", createdAt: 1, ...place }]);
  const { url } = await daemon({ runDir, worktreesRoot: made.root, gitLimitMs: LIMIT_MS });
  const c = await client(url);
  await c.message("ready");
  git(made.repo, "config", "core.excludesFile", pipe);
  expect(await pushed(c, 1)).toMatch(new RegExp(`git check-ignore did not end in ${String(LIMIT_MS / 1000)} seconds and was ended`, "u"));
  expect(remote()).toBe("");
  git(made.repo, "config", "--unset", "core.excludesFile");
  expect(await pushed(c, 1)).toMatchObject({ type: "pushed", commit: tip });
  expect(remote()).toBe(`${tip} ${place.branch}`);
});

it("refuses a settle's plan and its commit whose git hangs at the limit with the command and the limit, answers another repository meanwhile, removes and commits nothing, and settles at the next press once the folder answers (S18, S19)", async () => {
  const [made, beside] = [temporaryRepository(), temporaryRepository()];
  cleanups.push(made.remove, beside.remove);
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  const routing = join(made.repo, "agentory/threads/1-x/routing.md");
  mkdirSync(dirname(routing), { recursive: true });
  writeFileSync(join(made.repo, "agentory/README.md"), `${MARKER}\n`);
  writeFileSync(routing, "# Routing\n");
  git(made.repo, "add", "--all");
  git(made.repo, "commit", "--quiet", "-m", "docs: the records");
  const head = git(made.repo, "rev-parse", "HEAD").trim();
  writeStore(runDir, made.repo, []);
  const { url } = await daemon({ runDir, worktreesRoot: made.root, gitLimitMs: LIMIT_MS });
  const c = await client(url);
  await c.message("ready");
  c.send({ type: "addRepository", requestId: 1, folder: beside.repo });
  await c.message("done", (m) => m.requestId === 1);
  c.send({ type: "planSettle", requestId: 2, id: 1 });
  const { plan } = await c.message("settlePlan", (m) => m.requestId === 2);
  expect(plan).toMatchObject({ removes: ["agentory/threads/1-x"], blocked: null });
  const shallow = join(made.repo, ".git", "shallow");
  execFileSync("mkfifo", [shallow]);
  const refused = `git rev-parse --verify ${head}^{commit} failed: git rev-parse did not end in ${String(LIMIT_MS / 1000)} seconds and was ended`;
  c.send({ type: "planSettle", requestId: 3, id: 1 });
  c.send({ type: "settleRecords", requestId: 4, id: 1, stamp: plan.stamp });
  c.send({ type: "planSettle", requestId: 5, id: 2 });
  expect((await c.message("settlePlan", (m) => m.requestId === 5)).plan.blocked).toBe(NO_ROOT_SAYS);
  expect(c.messages.filter((m) => "requestId" in m && (m.requestId === 3 || m.requestId === 4))).toEqual([]);
  expect((await c.message("error", (m) => m.requestId === 3)).message).toBe(refused);
  expect((await c.message("error", (m) => m.requestId === 4)).message).toBe(refused);
  rmSync(shallow);
  expect([git(made.repo, "rev-parse", "HEAD").trim(), git(made.repo, "status", "--porcelain"), existsSync(routing)]).toEqual([head, "", true]);
  c.send({ type: "settleRecords", requestId: 6, id: 1, stamp: plan.stamp });
  await c.message("done", (m) => m.requestId === 6);
  expect([git(made.repo, "rev-parse", "HEAD~1").trim(), existsSync(routing)]).toEqual([head, false]);
});
