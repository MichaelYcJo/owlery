// layer: daemon
// An act of a running daemon whose git hangs while no stop comes: it is refused
// at the limit of a git, and the person makes it again once the folder answers
// (#2156, `frame/design.md` S18). The ignore file the repository's
// configuration names is a named pipe nobody writes to, so the real git of a
// push waits on it, as on a folder that does not answer. The limit is the
// daemon's option. Which read ends how is `read-limits.test.ts`'s, and what
// the daemon's stop does with such a git `daemon-stop-hangs.test.ts`'s.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import { bareRemote } from "./chain-run";
import { cleanups, client, daemon } from "./daemon-run";
import { pushed } from "./hand-git-cases";
import { branchedWorktree, commitFile, git, temporaryRepository, writeStore } from "./repositories";

/** The limit of a git here: longer than each git of the push takes where the file answers, on a slow machine too. */
const LIMIT_MS = 5000;

it("refuses a push whose git hangs at the limit with the command and the limit, sends nothing, answers other work meanwhile, and sends the commits at the next press once the folder answers (S18)", async () => {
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
