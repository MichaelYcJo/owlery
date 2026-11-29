# Review round 5: 1795908399-a-work-item-starts-from-a-github-issue

```iadd
target: e6682ca2, fixes b441bfc4..e6682ca2
```

This verifying round reviewed `b441bfc4..e6682ca2`. The range holds no merge: `git log --merges b441bfc4..HEAD` printed nothing. Its commits are round 4's record `6c9e50ce`, its fix `2aaab460` and close `b31239ba` and `48615b11`, the inspection record `12f3b0a3`, and the two commits that answer the `ENOTEMPTY` of `traced`'s folder after that inspection, `7cd7d00a` and `e6682ca2`. The code the range changes is two test helpers, `apps/desktop/test/remove-folder.ts`, new, and `apps/desktop/test/repositories.ts#traced`. `git diff --stat b441bfc4..HEAD -- apps/desktop/src` prints nothing. Beside that bound, the round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md`, `inspection.md`, `trail/gate.md` and `trail/phases/` whole at the target. The work item holds no `pr.<lang>.md`, since `Commit and pull request language` is English. Carried from round 4 and not re-established, since no file under `apps/desktop/src` changed: the coordinates of `daemon.ts#recordPicked`, `stage-records.ts#recordIssue` and `github.ts#pr`. Re-established this round: where the daemon's read of the branch starts and what it runs, in the branch and in the base; the suite's git configuration; what `removeFolder` does under a writer in Electron's Node; and what #410 asks, read with `gh issue view 410`. The account in the two commit messages, in `gaps.md` and in the helpers' comments was read as claims.

## Findings

### 1. No case holds the retry of `removeFolder` or the cut of an unended trace line, though the line of #410 the records cite for the retry asks that a case hold it

```iadd
severity: should
location: `apps/desktop/test/remove-folder.ts:18`, `apps/desktop/test/repositories.ts:36`, `apps/desktop/test/remove-folder.test.ts`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/gaps.md:19`
evidence: executed `gh issue view 410 --json body,comments`, `git grep -n -F "removeFolder" -- apps/desktop/test apps/desktop/src`, `git grep -n -F "added *Done when*" -- agentory`, the probe case `test/test_tmp_trace_folder.test.ts` of `## Probes`; read `apps/desktop/test/stand-ins.test.ts:10`, `apps/desktop/test/worlds.test.ts:10`, `docs/roadmap.md:103`
regression: round-4
```

Why it matters: the unit is `remove-folder.ts#removeFolder`, which `7cd7d00a` adds, and the cut `.slice(0, -1)` it adds to `traced`'s reader at `repositories.ts:36`. The frame states nothing of either: no *Scope* item of `frame/design.md` and no row of `frame/plan.md` *Phases* names `traced`. The two commits answer PR #439's `unit (1)` and the second local gate, and they take the retry #410 allows without the case that the same line of #410 asks for.

The claim: `gaps.md:19` says "This work fixes the removal of `traced`'s folder alone, by the retry #410's added *Done when* allows there", and `7cd7d00a`'s message says the same. #410's added *Done when* reads, whole: "`traced` and the daemon cases' cleanup wait for the daemon's git processes to end, or retry the removal, and a case holds it." So the retry stands under #410. Its last clause is not met: `git grep -n -F "removeFolder"` prints `remove-folder.ts` and `repositories.ts` alone, and no case calls `traced` with a file it reads apart from the three files that count git (`chain.test.ts`, `worktrees.test.ts`, `chain-command.test.ts`). None of those holds the retry. They pass whether the removal retries or not, unless the race comes, and `gaps.md:15` says the race "was not caught again". The cut has no case either. Removing either guard leaves every case green.

The repository holds cases for its test helpers: `test/stand-ins.test.ts:10` imports `./stand-ins`, and `test/worlds.test.ts:10` imports `./worlds`. So the case has a home. The probe of this round shows that a case of the retry can be made and seen red. A second process writes into the folder for 300 ms. Under it, in Electron's Node, `removeFolder` removed the folder, and a plain `rmSync` of the same folder threw `ENOTEMPTY` (executed, `## Probes`). The case of the cut writes a start event with no line end beside one with its line end. `traced` at `b441bfc4` parsed every line that was not empty, so it would have counted both, and the case fails there (read, `git show b441bfc4:apps/desktop/test/repositories.ts`, not run).

`git grep -n -F "added *Done when*" -- agentory` prints `gaps.md:19` alone. The search is a sample: the same claim in other words escapes it. The fix pass owes the case and the clause of `gaps.md:19`. Where it adds the case, the probe that `gaps.md:15` says "stood in" for the race becomes the case, and that row can name it.

```ts
// apps/desktop/test/remove-folder.test.ts, new
// layer: process
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { removeFolder } from "./remove-folder";
import { traced } from "./repositories";

// A second process that writes one file after another into the folder it is given, for 300 ms.
const WRITER = `const { writeFileSync } = require("node:fs"); const dir = process.argv[1]; const end = Date.now() + 300; let n = 0; while (Date.now() < end) { try { writeFileSync(dir + "/w" + n++, "x\\n"); } catch {} }`;

/** A folder of 200 files, with the writer started and writing into it before it is given back. */
async function writtenInto(): Promise<{ folder: string; ended: Promise<unknown> }> {
  const folder = mkdtempSync(join(tmpdir(), "owlery-removal-"));
  for (let i = 0; i < 200; i++) writeFileSync(join(folder, `f${i}`), "x\n");
  // Precondition: the suite runs in Electron's Node with ELECTRON_RUN_AS_NODE=1, so process.execPath runs the script as Node.
  const child = spawn(process.execPath, ["-e", WRITER, folder], { env: { ...process.env, ELECTRON_RUN_AS_NODE: "1" }, stdio: "ignore" });
  const ended = new Promise((resolve) => child.on("exit", resolve));
  while (!existsSync(join(folder, "w0"))) await new Promise((resolve) => setTimeout(resolve, 2));
  return { folder, ended };
}

describe("removeFolder", () => {
  it("removes a folder a second process writes files into during the removal, where one rmSync throws ENOTEMPTY", async () => {
    const { folder, ended } = await writtenInto();
    await removeFolder(folder);
    expect(existsSync(folder)).toBe(false);
    await ended;
    rmSync(folder, { recursive: true, force: true });
  });
});

describe("traced", () => {
  it("reads no line git has not ended: a start event with no line end is not counted, and one with its line end is", async () => {
    const started = await traced(async () => {
      const folder = process.env.GIT_TRACE2_EVENT ?? "";
      writeFileSync(join(folder, "ended"), `${JSON.stringify({ event: "start", sid: "a", argv: ["git", "ended"] })}\n`);
      writeFileSync(join(folder, "unended"), JSON.stringify({ event: "start", sid: "b", argv: ["git", "unended"] }));
    });
    expect(started).toEqual([["ended"]]);
  });
});
```

```markdown
gaps.md:19, the second sentence becomes:
This work fixes the removal of `traced`'s folder alone, by the retry #410's added *Done when* allows there, and `test/remove-folder.test.ts` holds the retry and the cut of a line git has not ended, as the same line of #410 asks.
```

```iadd
verdict: fixed 8105fd24
location: `apps/desktop/test/remove-folder.test.ts`, `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/gaps.md:19`
answer: `8105fd24` adds `apps/desktop/test/remove-folder.test.ts` as the round gave it, and the clause of `gaps.md:19`; `gaps.md:15` now names the case where it named the probe. Each case was seen red with its one guard removed, by `agentic mutate` on the committed tree with `node scripts/test-in-electron.mjs test/remove-folder.test.ts`: with `removeFolder`'s retry replaced by `throw error;` the first case failed at `remove-folder.test.ts:27` with "ENOTEMPTY, Directory not empty", and with `.slice(0, -1)` removed from `traced`'s reader the second failed at `remove-folder.test.ts:41`, "expected [ [ 'ended' ], [ 'unended' ] ] to deeply equal [ [ 'ended' ] ]"; the file passes whole, 2 passed. The comment at `remove-folder.ts:7-12` now names the Node.js of each measure of `maxRetries`: ten in ten under Node.js 22.14, this pass's probe, and three in ten under Electron 45.3.3's Node.js 24.22.3, this round's probe. `git grep -n -F "removeFolder" -- apps/desktop/test apps/desktop/src` prints `remove-folder.test.ts` beside the helper and its caller; `git grep -n -F "added *Done when*" -- agentory` prints `gaps.md:19`, now with the case, and this record's lines. The read of the range ran at `8105fd24`: `agentic range agentory/threads/1795908399-a-work-item-starts-from-a-github-issue --from e6682ca2 --out <scratch>/fix-5/range.txt` printed "agentic range: e6682ca2374b40a09de2774d901199555206f0c5..8105fd24596c99c851e3bfa5a7e972c9f5cb10eb" and "wrote: <scratch>/fix-5/range.txt, 651 lines", read to its last line: the hunks of `gaps.md`, this record, `remove-folder.test.ts` and `remove-folder.ts`, then `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole. It leaves standing the first paragraph of `traced`'s docstring, which says the list holds the processes `work` started, as this round's confirmations judged; the searches above are a sample, and the same claims in other words are the part they did not reach.
```

## Confirmations

```iadd
confirms: round-4#1
```
What holds: `2aaab460` rewrites the bold heading of *Scope* item 3 at `frame/design.md:58` and the quote at `pr.md:4` in the words the finding gave, and changes no other line (`git show 2aaab460`, executed). The heading now makes the branch where no branch is picked and the directory where none names the branch, as `recordPicked` and `recordIssue` do. No file under `apps/desktop/src` changed after round 4 read them. `git grep -n -F "makes the branch, the directory" -- agentory docs` prints round 4's own record alone (executed).

What matched: `gaps.md` and `changelog.md` now name the cause the code shows. `e6682ca2` names the daemon's read of the branch once a chain rests. The chain's `finally` calls `this.readBranchNow(workItemId)` at `daemon.ts:4058`. That read runs without being awaited, through `branchReads` (`daemon.ts:5345-5355`), and only `close()` waits for it (`daemon.ts:1012`). The read runs `for-each-ref` with `ahead-behind` (`worktrees.ts:335`), then the commits, the changes, `inspectionOf` and `routeOf` at the new head (`daemon.ts:5276`). The base starts the same read at the same place: `origin/release/v0.3.0`'s `daemon.ts:3939` calls `readBranchNow` in the same `finally` (executed, `git show`). The suite's git configuration sets `[maintenance] auto = false` (`scripts/test-in-electron.mjs:14`, read). Under it, a `git commit` traced into a folder wrote one file. Under this Mac's own configuration, the same commit wrote two files, and one of them was `git maintenance run --auto --quiet --detach` (executed, `## Probes`). So `7cd7d00a`'s first account was a probe of the wrong environment, and `e6682ca2` corrects every statement of it. `git grep -n -i "maintenance"` over the records, `apps/desktop/test` and `apps/desktop/src` prints only `gaps.md:19`, which tells that history, and the suite's configuration (executed). The comments at `remove-folder.ts:1-6` and `repositories.ts:18-23` name the same writer.

What matched: the retry itself is the right answer here. A wait inside the case's `work` would need a state the case can read (`docs/testing.md:69`). The daemon's read leaves one only where `readBranch` returned true and the inbox is broadcast (`daemon.ts:5350`), so a wait on that message can hang where the read changed nothing. Its promise is private, and only the daemon's close waits for it. A wait in `chain.test.ts:1470` would also leave the other callers of `traced` in `worktrees.test.ts` and `chain-command.test.ts` without a guard. #410's added *Done when* lets a retry stand for `traced`. The bound is 40 tries 50 ms apart, about two seconds. A writer still running after that makes the removal throw what the last try threw, so the case fails instead of passing. In Electron's Node, the runtime the suite runs in (`docs/testing.md:19`), `rmSync` throws `code` `ENOTEMPTY` under a writer, so the retry's test of the code at `remove-folder.ts:24` matches it (executed, `## Probes`).

What matched: the cut of an unended line hides nothing a case asserts today. A git process that `work` awaited has exited, and git ended each of its event lines. So the cut drops only a line of a process still running at the read, which no case waited for. Before the cut, such a line threw a `SyntaxError` at `JSON.parse`, and no record shows that failure. The returned list can still hold a process of the daemon's late read whose start line was ended before `readdirSync` ran. None of them matches the three assertions at `chain.test.ts:1474-1478`. The late read runs `for-each-ref`, `rev-parse --verify --quiet` of a hash's `^{commit}` (`inspection-state.ts:70`, `worktrees.ts:1441`), `merge-base --is-ancestor` (`worktrees.ts:1449`), each where the head holds a cleared inspection, and `show`, `log` and `diff`. It runs no `rev-parse --git-path`, no `symbolic-ref` and no `rev-parse --verify --quiet main^{commit}` (read). The first paragraph of `traced`'s docstring still says the list holds the processes `work` started. A later case that asserts the whole list, or a count of `for-each-ref`, would meet the late read in some runs. No case does today, so this is no finding.

What matched: `remove-folder.ts:7-10` and `gaps.md:15` say `rmSync` with `maxRetries` threw `ENOTEMPTY` ten times in ten. The comment names Node.js 22.14, which this Mac's `node` is. The suite runs in Electron's Node 24.22.3. Under it, the same writer let `maxRetries: 10` remove the folder in seven trials of ten, and it threw in three (executed, `## Probes`). So the choice not to use `maxRetries` still holds in the suite's runtime, and the comment's figure is a dated reading of another runtime, true as it is dated.

What matched: `changelog.md:10` says the tests that count git's processes remove their folder again where the daemon's read still writes into it, which `traced` does for its three callers. "No longer fails" holds within the two seconds of the bound. `gaps.md:15` keeps the race's own run as not verified, with the orchestrator as its answerer.

The range adds no case, so no new case was read against its group.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite over the target. The broad gate ran at `c8f82ed9` (`trail/gate.md:4`). `7cd7d00a` and `e6682ca2` change `apps/desktop/test`, which the suite reads, so the gate is owed again. This round ran the traced case of `chain.test.ts`, `worktrees.test.ts` and `chain-command.test.ts` and no more, so the suite stays `unverified` | `trail/gate.md` | the orchestrator, by `node scripts/gate.mjs` |
| The inspection. It cleared `48615b11`, and code follows it, so it no longer stands at HEAD | `inspection.md` | the orchestrator, by the inspector's spawn after the gate |
| Whether two seconds of retries leave room for the hosted runner, where the case failed twice. `docs/testing.md:119` asks a bound that leaves room for the runner's time. No record measured how long the daemon's late read runs, there or on this Mac | `apps/desktop/test/remove-folder.ts:14` | the orchestrator, by the pull request's `unit` jobs |
| Whether #50 should carry part of #410 at all. `docs/roadmap.md:103` has a rerun let the pull request merge, and says the issue keeps the case. #410's first *Done when* rules a retry out at the repository's folder of `daemon-work-items.test.ts`, and its added one allows a retry for `traced`. The records read the two as one for each folder, and no policy settles that reading | `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/gaps.md:19` | the orchestrator |
| `OWLERY_BACKGROUND=1 pnpm run test:app` over the merged tree and the swap, which `gaps.md` *Not verified* names as owed, carried from round 4 | `gaps.md:7`, `gaps.md:10`, `gaps.md:13`, `gaps.md:14` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/chain.test.ts -t "reads where the worktree stands with one git process"`, alone, in `apps/desktop` of the worktree at `e6682ca2` | 1 passed, 111 skipped, exit 0 |
| `node scripts/test-in-electron.mjs test/worktrees.test.ts test/chain-command.test.ts`, the other two files that call `traced`, at `e6682ca2` | 2 files, 151 passed, exit 0 |
| `ELECTRON_RUN_AS_NODE=1 <the worktree's Electron> <scratch>/round-5/test_tmp_remove_under_writer.mjs apps/desktop/test/remove-folder.ts 300`: a folder of 200 files, a second process writing one file after another into it for 300 ms, and the removal started once the writer's first file stands, ten trials for each way. The first two runs of the script were void: the first started the removal before Electron's writer had started, and the second, under `node`, waited on an exit already past. The run here is the corrected script's one run | Node 24.22.3 in Electron 45.3.3: a plain `rmSync` threw `code` `ENOTEMPTY`, message "ENOTEMPTY, Directory not empty", ten in ten; `rmSync` with `maxRetries: 10, retryDelay: 50` removed seven and threw `ENOTEMPTY` three; `removeFolder` removed ten in ten; exit 0 |
| The same script under this Mac's `node --experimental-strip-types`, before the correction | Node 22.14.0: a plain `rmSync` and `maxRetries` each threw `ENOTEMPTY` ten in ten; the trials of `removeFolder` did not end, from the script's wait on an exit already past, so it measured nothing of `removeFolder`; exit 13 |
| `node scripts/test-in-electron.mjs test/test_tmp_trace_folder.test.ts`, a `process` file written into the worktree for this one run and removed after it, holding the two cases of finding 1's snippet and a third that removes the same folder with one `rmSync` | 3 passed, exit 0: `removeFolder` removed the folder; the one `rmSync` threw `ENOTEMPTY`, which is the first case red without the retry; `traced` returned `[["ended"]]`. `git status --short` printed nothing after the removal |
| `git commit` in a scratch repository with git 2.54.0, traced into a folder by `GIT_TRACE2_EVENT`, once under `GIT_CONFIG_GLOBAL` set to the suite's configuration with `GIT_CONFIG_NOSYSTEM=1`, and once under this Mac's own configuration | 1 file under the suite's; 2 under this Mac's, one of them `git maintenance run --auto --quiet --detach` |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --root <the branch worktree> --worktree`, the plugin 0.41.0's check, with this record in the working tree | exit 1; it judged a ready pull request and read no body; it refuses this record's finding 1, at `round-5.md:11`, as open for having no close block, which the fix pass appends; it says the gate run is behind HEAD, since `7cd7d00a` touches `apps/desktop/test/remove-folder.ts`, and that the inspection lapsed at `7cd7d00a`; no notice at a line of `frame/design.md` |
| `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, the base's check, with this record in the working tree | exit 1; the same three: finding 1 open at `round-5.md:11`, the gate run behind HEAD at `7cd7d00a`, and the inspection lapsed since `changelog.md` changed after `48615b1`; its `__pycache__` folders under `pr-check/` were removed after |
