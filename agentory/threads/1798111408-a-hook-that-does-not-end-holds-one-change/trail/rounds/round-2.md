# Review round 2: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 698abf92a12e41a44c2c5310b885482ce25f2e7b, fixes 65d2f4197..698abf92a
```

A verifying round. Five of round 1's six closes hold, and the close of finding 3 holds for the two places it names and not for two paths beside them. The fixes broke nothing the round found.

## Findings

### 1. Two undos of a refused creation still delete a branch with a commit that landed on it, and say nothing of it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-creation.ts:453`, `apps/desktop/src/daemon/worktrees.ts:275`, `apps/desktop/test/daemon-creation-issues.test.ts`, `apps/desktop/test/worktrees.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts` (Q4, Q5)
reopens: round-1#3
recurs: round-1#3
```

Why it matters: the close of finding 3 states the class itself, that a commit a `post-checkout` hook made on the branch of a refused creation was gone with the branch, and closes it for a creation from a remote's branch alone (`worktrees.ts:355-365`). Two other undos keep the same fault.

- **A creation from an issue.** `makeBranch` gives words, not an error, where the worktree is on the branch and git did not end well. `recordPicked` then sets `made` and throws, and `undoCreation` runs `git branch -D` with no look at where the branch stands. In probe Q5 the same hook as the crafter's own case, one that commits on the branch and then exits 3, left the commit dangling. The person read "refused by the hook" and nothing else. This is the easier of the two to meet: it takes one hook.
- **A creation from a remote's branch whose upstream git could not write.** `trackingBranch` holds the commit in `from` and removes the branch without comparing it. In probe Q4 a hook put a commit on the new branch while the config was locked. The commit was gone, and neither the answer nor the log named it. This one takes a hook that moves the branch and a locked config together.

What bounds it: in both probes the commit is one the repository's own hook made, on a branch that is seconds old. No path was found by which a commit a person made by hand is lost, since `git branch -D` refuses a branch another worktree has checked out. Neither a policy clause nor a *Done when* item is broken. The severity is `should` for that reason, and a deferral is defensible.

The other two places of finding 3 hold. A branch that `makeBranch` refused stays and is named (P2), and a branch of a refused creation that moved stays and the log names its commit.

With the code below in the clone, Q4 and Q5 keep the commit and name it, and `daemon-creation-issues.test.ts` (23 cases) and `worktrees.test.ts` (47) pass. The two cases at the end are red at the target and green with the code.

```ts
// apps/desktop/src/daemon/daemon-creation.ts, in recordPicked, in place of `if (unfinished !== null) throw new Error(unfinished);`
// (imports: branchHead from "./branch-since-base", closed from "./worktree-git")
if (unfinished !== null) {
  // Owlery has committed nothing yet, so a commit on the branch is not the creation's to undo.
  const at = await branchHead(place.repo, branch);
  if (at === null || at === place.baseCommit) throw new Error(unfinished);
  made = null;
  throw new Error(`${closed(unfinished)} A branch ${branch} stands at the commit ${at}, which Owlery did not make it at.`);
}

// apps/desktop/src/daemon/worktrees.ts, in trackingBranch, after `if (set.code === 0) return from;`
// Git's hints name the branch that is removed here.
const words = set.ended ?? (set.said.split("\n").filter((line) => !line.startsWith("hint:")).join("\n") || "git branch --set-upstream-to failed");
const at = await branchHead(repo, local);
if (at !== null && at !== from) throw new Error(`${words}\nThe branch ${local} was not removed again: it stands at the commit ${at}, which Owlery did not make it at.`);
const removed = await commitRunner({ limitMs, env: await withoutHooks(repo) })(repo, ["branch", "--quiet", "-D", local]);

// apps/desktop/test/daemon-creation-issues.test.ts
it("leaves the branch where a hook committed on it and then refused, and names it with that commit", async () => {
  const { repo, c } = await picking();
  const branch = "owlery/start-from-an-issue";
  standIn(join(repo, ".git", "hooks", "post-checkout"), '[ "$(git rev-parse --abbrev-ref HEAD)" = HEAD ] && exit 0\ngit -c core.hooksPath=/dev/null commit --quiet --allow-empty -m taken\necho "refused by the hook" >&2\nexit 3');
  c.send(create(repo, 1));
  const { message } = await c.message("error", (m) => m.requestId === 1);
  expect(git(repo, "log", "--format=%s", `main..${branch}`).trim()).toBe("taken");
  expect(message).toBe(`refused by the hook. A branch ${branch} stands at the commit ${git(repo, "rev-parse", branch).trim()}, which Owlery did not make it at.`);
});

// apps/desktop/test/worktrees.test.ts, beside the case of a held config lock (A9)
it("leaves the branch where a commit landed on it before git refused its upstream, and names that commit", async () => {
  const { repo, create, lock } = fromRemote();
  standIn(join(repo, ".git", "hooks", "reference-transaction"), `case "$1 $(cat)" in "committed "*" refs/heads/remote-only") [ -e '${lock}' ] || { : > '${lock}'; git -c core.hooksPath=/dev/null update-ref refs/heads/remote-only "$(git commit-tree -p refs/heads/remote-only -m taken 'refs/heads/remote-only^{tree}')"; } ;; esac\nexit 0`);
  await expect(create()).rejects.toThrow("which Owlery did not make it at");
  expect(git(repo, "log", "-1", "--format=%s", "remote-only").trim()).toBe("taken");
});
```

```aicd
verdict: fixed 038682100
answer: Neither undo removes a branch that gained another's commit, and each names it. `trackingBranch` reads the branch's commit after git refused the upstream; where it is not the one it made the branch at, or git cannot say, the branch stays and the refusal says so. `undoCreation` asks git for a commit on the branch that no other ref holds and that lacks the trailer of the issue's commit; where one stands the branch stays, and the refusal and the log name it. That is wider than the comparison with the base the finding proposed, since a hook can also commit after a making that ended well, on a branch that follows a remote's, or beside the issue's commit in a hand-over. Where git cannot say, an undo removes nothing: the log says so, and in `trackingBranch` the refusal. Where the branch is gone, there is nothing to remove. The cases, each red before the fix but the three marked: a hook that commits and refuses, a hand-over with a commit beside the issue's, git that cannot say (`daemon-creation-issues.test.ts`), a commit before a refused upstream, git that cannot say in both undos of `worktrees.ts` (`worktrees.test.ts`); written after the fix, a branch that follows a remote's, and in each file a branch a hook removed before. Every place that removes a branch, by `git grep -nE '"-D"|"update-ref", "-d"|removeBranch\(|branchTakenBack\(|"branch", "-m"' -- apps/desktop/src/daemon`: `branch-making.ts#branchTakenBack` names the commit it read and accepted to git, which refuses a branch that moved. Its three callers accept only the commit the branch was made at (`trackingBranch` where git was ended, `worktree-archive.ts` at a refused restore), and in `makeBranch` also a commit the worktree's `HEAD` holds, so the removal of the branch loses none. `worktrees.ts#createWorktree` compares the commit, and now leaves the branch too where git cannot say. `worktree-loss.ts#removeBranch` is called by `undoCreation`, by `createWorktree` and by the person's confirmed delete in `daemon-work-items.ts`. `branch-rename.ts` moves with `-m`, which git refuses onto a name that stands, and deletes no ref. What stays open: in `trackingBranch`, `createWorktree` and `undoCreation` the read and `git branch -D` are two commands, so a commit made between them goes with the branch; and a hook's commit that carries the `AICD-Routing` trailer reads as the issue's.
location: `apps/desktop/src/daemon/branch-making.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md`, `docs/product.ko.md`, `frame/design.md`, `changelog.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the lists carry the sentence and the view draws it (`apps/desktop/src/daemon/daemon-work-items.ts:629`, `apps/desktop/src/renderer/view/decisions.ts:208`). P3 now counts one message to the client where round 1 counted none. Probe Q1 followed the sentence of a hook that refuses, with two lines of output: it appears at the first commit, stays through a rename with the new name in it, is gone while the work item is archived, is back after a restore, is null at the next commit, and is null after the daemon starts again. A branch the person makes by hand after an ended try gives neither sentence (Q2). It cannot stand beside `branchOwed`: one entry serves both, its `made` decides which, and each needs the opposite of `item.branch`. A worktree put back on the first commit by `git reset` shows the sentence again until the next commit or a restart; it is still true of the making then, and the policy document's "until the worktree stands at another commit" allows it. No case holds that the two fields are null on an archived work item: with that test taken out of `branchOwedOf`, `daemon-branch-making.test.ts` stayed green. The archived stand in a list of their own, so no finding is made of it.

```aicd
confirms: round-1#2
```
What holds: P5 finds the merge driver ended with git. Exit 0, exit 1 with a tree, another exit code, a git that did not start and one ended at the limit answer as before, by the cases of `merge-tree.test.ts` and by reading `bounded-git.ts#execGit` against `execFile`. An output past the bound keeps its error's message, since `execFile` set no `killed` on that error either. A git that had ended by itself while its driver held the pipe now gives its answer where it gave the limit's sentence, which is better. Load: each test is still one process of git, and the listing asks them one after another and keeps the answers. Sixty at once took 0.2 s and sixty in a row 0.6 s, with every answer right (Q3). The poll of the group runs only for a git that is being ended.

```aicd
confirms: round-1#4
```
What holds: in P4 the branch, the other worktree's `HEAD` and its clean status all stand, and the log names where the branch is checked out. Read around it in `worktree-archive.ts#restoreFromStore`: the restore's own worktree is taken back before the branch is looked at, a branch that stood before the restore never reaches this catch, a branch git refused to make is thrown before it, and the daemon's close does not end the take-back.

```aicd
confirms: round-1#5
```
What holds: the case added runs a process with no descriptor left and reads the refusal. Read around it in `bounded-git.ts#start`: the input's pipe was already optional, a git with no process id is sent no signal, `error` settles the call once and clears the timer and the listener of the close, and both `commitRunner` and `execGit` give the error's message. No other use of a missing pipe is left in that function.

```aicd
confirms: round-1#6
```
What holds: the body was composed in the clone with a stand-in `pr.md`. *What the work removes*, *Operational impact* and the changelog say that changes still wait for one another, and *Not done* names phase 4. One line of the body still says otherwise, the frame's title in the drawn path, which is the first row of `## Nits`. Q1's Status says that the default was taken by the orchestrator and that the owner gave no answer, and the body quotes it so.

What matched: whether one command that names the old value should replace the comparison and `git branch -D` in `worktrees.ts:355`. It should not. `git update-ref -d` with the old value would leave the branch's section in the config, which a later branch of that name would then track by, and would not refuse a branch checked out elsewhere. Taking that section out would again be a second command, and one that can fail alone. `branchTakenBack` needs neither, since the branches it removes have no section and it reads the worktrees itself. The window left open takes a commit on a branch that is seconds old and is checked out nowhere.

What matched: #269 asks that the window says what did not finish, and D4's remaining state now does. Read at `apps/desktop/src/daemon/daemon-reads.ts:442`, with Q1 and P3.

What matched: both editions of `docs/architecture.md` and `docs/product.md` say the added sentence alike, and as `frame/design.md` `## Rule changes` writes it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the change adds one line, an import, and the file still holds the run of a work item's chain alone.

`case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| The title of the frame reads "a hook that does not end holds one change, and no other repository's". The body's drawn path copies it as the text of the step `2 frame`, while phases 1 to 3 leave one queue for every repository. *Not done* and the changelog's opening say the opposite in the same body, so no reader acts on it. A title such as "a hook that does not end holds Owlery's changes for a limit, and then ends" is true of this pull request | `frame/plan.md:1`, `frame/design.md:1`, `frame/questions.md:1`, `frame/grounding.md:1` |
| *Phases* says that Q1 "stays open to the owner until phase 4 starts", and Q1's Status now says that its default was taken. The body copies both | `frame/plan.md:41` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes over phases 1 to 3 and the fixes | `gaps.md` `## Not verified` | the orchestrator's broad run |

## Probes

Each ran in a clone at the target, in `apps/desktop`, on real git and, where a daemon is named, on a running one.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (round 1's P2, P3, P4, P6, P8) | P2: the moved branch stands and the error names it. P3: one message to the client held the sentence, and one line of the log. P4: the branch and the other worktree stand. P6 and P8 as in round 1 |
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` (P5) | the limit's sentence, and the driver no longer runs |
| `node scripts/test-in-electron.mjs test/test_tmp_two.test.ts` (Q1 to Q5) | Q1, Q2 and Q3 as the confirmations give them. Q4: only `main` stood, the hook's commit named nowhere. Q5: only `main` stood, `git fsck` named one dangling commit, and the error read "refused by the hook" |
| Q4 and Q5 again with finding 1's code in the clone | both commits stand on their branches, and each error names its commit |
| `bounded-git.test.ts`, `merge-tree.test.ts`, `worktree-making.test.ts`, `view-decisions.test.ts`, `worktrees.test.ts`, `daemon-creation-issues.test.ts` with that code, each as a module of its own | all passed; the first holds round 1's probe of a full process as a case |
| `daemon-branch-making.test.ts` with `item.archivedAt !== null` taken out of `branchOwedOf` | 12 passed, so that test has no case there |
| `agentic pr-body` over the work item with a stand-in `pr.md` | composed, exit 0; read for each sentence on repositories |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | one line, `daemon-chain-run.ts`, 959 lines against 958 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
