# Review round 6: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 7bb44317d29ed767626efd324fbaa32089285035, fixes b682a8f6bb68457d2220af03561a922b3b676cce..7bb44317d29ed767626efd324fbaa32089285035
```

The round reads the fixes of round 5 and the code they add. `<clone>` is a clone of the branch at the target, and a file `test_tmp_*` is a probe that stands there alone. Each probe uses a repository of its own, and none prints an environment.

## Findings

### 1. A session can write the ref that says what the remote's base holds, and its own file then counts as read

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/unread-work.ts:114`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r6c.test.ts` in `<clone>/apps/desktop`, the case "r6 forged"
regression: round-5#4
```

Why it matters: S7 promises that no file of the worktree runs over unread work. `remoteBase` takes the remote's base from `refs/remotes/<remote>/<base>` of the clone. A session whose role writes the worktree writes the repository's git folder too, and `role-grants.ts#gitControl` refuses it `config`, `hooks` and others there, and no ref. So one `git update-ref` decides what counts as read.

In the probe a session commits a changed push hook and reverts it, and the inspection reads the head, in which the hook stands as before. The session has put the changed hook into the worktree and the index again:

| The remote-tracking ref of the base | What Owlery's push ran | What the person was told |
|---|---|---|
| as git fetched it | the main checkout's hook, in the main checkout | that it ran there, with the file that is unread |
| written to the commit with the changed hook | the worktree's changed hook, in the worktree, outside the sandbox | nothing |

Before the fix of round 5's finding 4 the file counted as unread. The ruling itself stands: a file the remote's base holds is read. What fails is where the code takes that from. The same unit already defends against a session that hides a file by the index (`unread-work.test.ts`, "is a file the index was told to pass over").

The fix asks the remote, which the push is about to reach anyway, and only where a file differs from the reviewed commit. A tip that the clone lacks is fetched and no ref is written. A remote that does not answer gives no base, so the files count as unread. With the diff the probe's push ran the main checkout's hook. After a merge of a base that moved, it still ran the worktree's, also where the remote had moved on since. The case of the diff fails without the change of the source. `test/pull-request-push.test.ts` passed with it, and `tsc --noEmit` named no error of a source file.

```diff
diff --git a/apps/desktop/src/daemon/unread-work.ts b/apps/desktop/src/daemon/unread-work.ts
index 78235a44e..125b92a6f 100644
--- a/apps/desktop/src/daemon/unread-work.ts
+++ b/apps/desktop/src/daemon/unread-work.ts
@@ -17,7 +17,7 @@ import { ROUNDS_FOLDER, roundNumber } from "./chain/record-names";
 import { commitNamed, fileAt, filesAt, heldCommit, holdsCommit, sharedCommit } from "./commit-reads";
 import { pastFailedFilters } from "./failed-filters";
 import { ignoredSays } from "./gate-where";
-import { pushTarget } from "./github";
+import { GITHUB_LIMIT_MS, pushTarget, remoteBranchHead } from "./github";
 import type { IgnoredSaid } from "./ignored-reads";
 import { verdictAt } from "./inspection-state";
 import { readRoundRecord } from "./round-record";
@@ -108,11 +108,13 @@ async function insideSubmodules(worktree: string): Promise<string[]> {
   return [...filled, ...looked.flatMap((look) => [...look.changes.map((change) => change.path), ...look.filled, ...(look.unread.length > 0 ? [look.path] : [])])];
 }
 
-/** The commit of the base branch that the head holds, as the remote has that branch by what the clone fetched or pushed last, or null where the remote has none: the base then exists here alone, as a branch nobody pushed does. */
+/** The commit of the base branch that the head holds, as the remote has that branch now, or null where the remote has none or does not answer. The remote is asked, since a session can write the clone's own refs, the remote-tracking ones among them (`role-grants.ts#gitControl`). A tip the clone lacks is fetched, and no ref is written. */
 async function remoteBase(worktree: string, head: string, baseBranch: string | null): Promise<string | null> {
   const { remote, base } = await pushTarget(worktree, baseBranch).catch(() => ({ remote: "", base: null }));
-  const tip = base === null ? null : await commitNamed(worktree, `refs/remotes/${remote}/${base}`);
-  return tip === null ? null : sharedCommit(worktree, head, tip);
+  const tip = base === null ? null : await remoteBranchHead({ cwd: worktree, env: { ...process.env } as Record<string, string>, limitMs: GITHUB_LIMIT_MS }, remote, base).catch(() => null);
+  if (tip === null) return null;
+  if ((await commitNamed(worktree, tip)) === null) await git(worktree, ["fetch", "--quiet", "--no-tags", "--no-recurse-submodules", "--no-auto-maintenance", "--no-write-fetch-head", "--refmap=", remote, tip]).catch(() => "");
+  return (await commitNamed(worktree, tip)) === null ? null : sharedCommit(worktree, head, tip);
 }
 
 /**
diff --git a/apps/desktop/test/unread-work.test.ts b/apps/desktop/test/unread-work.test.ts
index c169b8684..e9a4ffa33 100644
--- a/apps/desktop/test/unread-work.test.ts
+++ b/apps/desktop/test/unread-work.test.ts
@@ -112,10 +112,12 @@ describe("what no review read of a worktree", () => {
   it("is no file that stands as the remote's base branch holds it once a base that moved was merged after the review, and each such file of a base that exists here alone", async () => {
     for (const pushed of [true, false]) {
       const on = item();
-      git(on.repo, "remote", "add", "origin", on.repo);
+      const remote = join(on.base, "remote.git");
+      git(on.base, "init", "--quiet", "--bare", remote);
+      git(on.repo, "remote", "add", "origin", remote);
       for (const name of ["b.txt", "other.txt"]) write(on.repo, name, "another work item's\n");
       commitAll(on.repo, "feat: another work item");
-      if (pushed) git(on.repo, "update-ref", "refs/remotes/origin/main", "main");
+      if (pushed) git(on.repo, "push", "--quiet", "origin", "main");
       git(on.worktree, "merge", "--quiet", "--no-edit", "main");
       expect((await on.unread()).paths).toEqual(pushed ? [] : ["b.txt", "other.txt"]);
       // What changed after the merge counts, also in a file of the base.
@@ -125,10 +127,14 @@ describe("what no review read of a worktree", () => {
       // The base moved again, and the branch does not hold that.
       write(on.repo, "later.txt", "later\n");
       commitAll(on.repo, "feat: later");
-      if (pushed) git(on.repo, "update-ref", "refs/remotes/origin/main", "main");
+      if (pushed) git(on.repo, "push", "--quiet", "origin", "main");
       write(on.worktree, "later.txt", "later\n");
       git(on.worktree, "add", "later.txt");
       expect((await on.unread()).paths).toContain("later.txt");
+      // A session can write the clone's own refs, and the remote is asked.
+      commitAll(on.worktree, "feat: a session's");
+      git(on.worktree, "update-ref", "refs/remotes/origin/main", "HEAD");
+      expect((await on.unread()).paths).toEqual(expect.arrayContaining(["a.txt", "b.txt", "later.txt"]));
     }
   });
 
```

Two sentences then need the same fact. In `frame/plan.md` *Judgments of the run*, the row on a merge of the base: for "as the clone's remote-tracking branch has it", write "as the remote has it at the push, since a session can write the clone's refs". The closing `git fetch` in the diff has no bound of its own, unlike the ask before it. The crafter may give it the one of `worktree-bases.ts#askRemote`.

### 2. The architecture says that every spelling of a path into the worktree is led to the main checkout, and five are not

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:168`, `docs/architecture.md:171`, `docs/architecture.ko.md:171`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_r6.test.ts` in `<clone>/apps/desktop`, the case "commands"
```

Why it matters: line 168 says that "the push runs no file of the worktree, but for what the next rule says it does not reach", and line 171 that a command "that leads there in any other spelling, such as by a link or `..`" is given the main checkout's path. Its list of what the rule does not reach leaves out a command that puts a path together as it runs. `gaps.md` has that limit, so the two disagree. The worktree's program ran for each of these in `core.sshCommand`:

- `sh -c 'cd ..; item/tools/prog'`
- `../ite?/tools/prog`
- `../{item,x}/tools/prog`
- `$PWD/../item/tools/prog`, and `${HOME:-x}/item/tools/prog`
- `sh -c '<base>/a\ link/prog'`, a path whose space is marked inside another quote

Only a person writes such a command, so the code can stay as it is. Nobody would run anything wrongly by the sentence, but it is the one that states the promise. The shortest true words:

- Line 171, for "so is one that leads there in any other spelling, such as by a link or `..`": "so is one that leads there in another spelling that stands whole in the command, such as by a link or `..`".
- Line 171, in the list that opens "The rule does not reach": add "a path that a command puts together as it runs, as by a `cd`, a pattern or a variable other than `HOME`,".
- `docs/architecture.ko.md:171`: the same two, "명령에 통째로 적힌 다른 표기" and "명령이 돌면서 만드는 경로(`cd`, 패턴, `HOME`이 아닌 변수)".

## Confirmations

```aicd
confirms: round-5#1
```
What holds: a program or a hook that the configuration or git's environment names by a path into a linked worktree ran as the main checkout's file, in 22 spellings of the probes, and not for those of finding 2. Among them are a full path, `..`, a link, another case of letters, `/var` for `/private/var`, quotes within a name, `$HOME`, a path with a space, `-C <folder>`, and a worktree that stands inside the main checkout. An include of a worktree's file refused the push also through a second include, a link of the main checkout's, `includeIf` and `GIT_CONFIG_GLOBAL`.

```aicd
confirms: round-5#2
```
What holds: a file ignored inside a submodule counts, and a submodule that cannot be read makes the stage one that was not read. Without the line both new cases fail.

```aicd
confirms: round-5#3
```
What holds: the sentence "No push hook ran when Owlery pushed" came in each state of round 5's probe, run again here.

```aicd
confirms: round-5#4
```
What holds: after a merge of a base that moved, the base's files do not count, and a later change of one does. Finding 1 is a way the same lines opened.

```aicd
confirms: round-5#5
```
What holds: the two sentences of the changelog and the `chosen` row of `frame/plan.md` state what a person meets.

What matched, a person's honest setup: a hook manager's folder in the repository, whose hook loads a file beside itself, ran with its own `$0`. A program of the main checkout by a relative path, a full path and a link of its own was left as it is, also where the worktree stands inside the main checkout. A signing program and a credential helper go by the same rule, and the cases of `git-apart.test.ts` were read for them.

What matched, the include that refuses the push: the reason names the file, says why it does not count, names what is unread and gives the way on. The person can act on it.

What matched, the hook that is turned off: where no other push hook stands, the work item says that none ran, and what was unread. The push has gone by then, so what the hook would have stopped is let through. It takes a configuration that all worktrees share and that names a file of one of them alone. Refusing instead would stop every push of such a repository. I hold the choice as right, with the two nits below.

What matched, the ruling on finding 4: a file put back to what the remote's base holds, and committed, counts as read. The remote has that file already, and it is the one the main checkout's hook would run. Nothing unread runs by it.

What matched, the reads of submodules: what stands in the folder of a submodule that is not initialized counts as unread, in the worktree and inside another submodule.

What matched, the breaks: six lines of the fixes were each taken out alone: the setting that turns a hook off, the refusal of an include, the folders of submodules that are not initialized, the base of the remote, the ignored files inside a submodule and the folder made for linked hooks. A case of the changed files failed each time.

What matched, the cases and the environment: no case that this branch adds or changes compares an environment that holds the person's own variables. `git-apart.test.ts` takes the `GIT_*` names, and a folder and a `PATH` of its own. `claude-accounts.test.ts:33` compares the five names of `claudeEnv`. `worktree-starts.test.ts` compares whole environments only where the case made them, and elsewhere a `PATH` or named variables. Cases older than the branch do compare one, and the hand-back names them.

`node apps/desktop/scripts/case-candidates.mjs --new b682a8f6b` printed no line, so there is none to judge.

Cases that drive another program:

- `apps/desktop/test/ignored-reads.test.ts` "ends at its bound while the git that looks for the submodules still runs": the read that the git still runs stands on its start, shown reached by the process id it wrote, and the stage's state on the awaited end of the read
- `apps/desktop/test/daemon-push-hook.test.ts` "stops the stage where it refuses": the changed sentence stands on the stage ended, shown reached by the wait for the chain at `stopped`
- none in `apps/desktop/test/git-apart.test.ts`, `apps/desktop/test/pull-request-push.test.ts` and `apps/desktop/test/unread-work.test.ts`: each awaits the git it starts to its end

No file grew past the guide of 800 lines since `b682a8f6b`, so no `One subject:` line is owed.

## Nits

| What differs | Location |
|---|---|
| A configured hook is turned off where any path of its command is missing in the main checkout, an argument such as `--log=../item/build/check.log` among them, though the program itself stands. The person then reads that "the one in the work item's worktree did not run", while the hook is no file of the worktree | `apps/desktop/src/daemon/git-hooks.ts:386` |
| Where a configured hook is turned off beside one that runs, the view says "The repository's push hook ran" and nothing of the other. `gaps.md` states it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` |
| A program that the worktree alone has is led to a file that is not there. The push then fails with git's own words, which name the path and open with Owlery's `cd '<root>' || exit 1;`, and no way on is given | `apps/desktop/src/daemon/git-programs.ts:243` |
| A case of `git-apart.test.ts` that fails can show the value of a `GIT_CONFIG_VALUE_<n>` the person exported, which can be a header with a token. `{ GIT_CONFIG_GLOBAL, GIT_CONFIG_NOSYSTEM, GIT_TEMPLATE_DIR }` of the launcher is all its git needs | `apps/desktop/test/git-apart.test.ts:47` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at this tree are `unverified`, as `gaps.md` labels them | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The pushes of this round went to a repository on the disk. What the ask of finding 1 costs against a remote over the network was not measured | `apps/desktop/src/daemon/unread-work.ts` | the orchestrator, at the run on the real path |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r6.test.ts` in `<clone>/apps/desktop`, "commands" and "more" | the worktree's program ran for the spellings of finding 2 and for `GIT_PROXY_COMMAND`, which stands in the place of the remote itself and is a stated limit; for no other |
| The same, `test/test_tmp_r6b.test.ts` | with the remote-tracking ref written to the head, nothing counted as unread, after an inspection and with no review. With no review, `refs/heads/main` written to the head gave the same, and so did a round record the session committed after the inspection. Neither is reached at a pull request's push, which needs an inspection that read the head's work |
| The same, `test/test_tmp_r6c.test.ts`, "r6 forged" | the table of finding 1; with its diff the main checkout's hook at both |
| The same, "r6 honest" | as *Confirmations* and *Nits* say |
| The same, "r6 a base that moved", with the diff of finding 1 | the worktree's hook ran and nothing was told, also where the remote had moved on |
| The same, `test/test_tmp_r5.test.ts`, "a hook the main checkout does not hold" | the sentence that no hook ran, in each state |
| Each of six lines taken out alone, over the changed test file that names it | 1, 1, 1, 1, 2 and 2 cases failed |
| A failing comparison of a stand-in environment, in an environment of the probe's own | `toEqual`, `toBe` and `not.toContain` showed the stand-in value; `toMatchObject` and `toContain` did not |
| `node scripts/file-sizes-notice.mjs --grew b682a8f6b` | no file grew past the guide |
