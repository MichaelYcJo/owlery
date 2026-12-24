# Review round 2: 1798075784-a-branchs-rename-is-told-as-it-ended

```aicd
target: 6e484f9db, fixes f8d190c7f..6e484f9db
```

## Findings

### 1. Owlery says that it put the branch back where the old name stands at a commit that does not hold the branch's

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:106`, `apps/desktop/src/daemon/branch-rename.ts:114`, `apps/desktop/test/branch-rename.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (P1 of `## Probes`), executed `agentic mutate` with break 1 of `## Probes`, which survived
regression: round-1#1
recurs: round-1#1
```

Why it matters: `putBack` reads which commit the old name stands at only where its last command failed (`said !== null`). `git branch -m <new> <old>` exits 0 whatever the new name stands at by then. The plan's row says that this move takes the log and each head back with it. The fix replaced a deletion that named the commit it expected, and so refused a name another process had moved. The move has no such guard, and nothing after it reads the commit instead.

Two runs show it, each with another process between the read of what stands and the move:

- It moved the new name to `main`.
- It deleted the new name and made its own branch of that name at `main`.

Each time the old name ended at `main`, the worktree's status read `A  work.txt`, and the answer was "Owlery put the branch back under its name". The branch's commit was named nowhere in it. In the second case the log that had held the commit was gone too, and the other process's branch had lost its name.

The time between the read and the move is short, so this is a `should`. It is longer where the settings are set aside first. No read can close it, but the answer can say what stands. The other half of the same condition holds today and has no case: break 1 took out the read of the commit after a failed move, and all of `branch-rename.test.ts` passed.

```ts
// Before the last return of putBack:
if (!(await holds(repo, now.old, at))) return `The branch ${from} stands at the commit ${now.old}, which does not hold the branch's commit ${at}.`;
return `Owlery put the branch back under its name ${from}.`;
```

```ts
// test/branch-rename.test.ts, beside "does not take a branch of the old name that another process made".
it.each([
  ["moved the new name", `git update-ref refs/heads/${NEW} main`],
  ["made the old name and took the new one away", `git update-ref refs/heads/${OLD} main; git update-ref -d refs/heads/${NEW}`],
])("names the branch's commit where another process %s before the putting back, so the old name does not hold it", async (_, act) => {
  const { commit, refused, worktree, locks, beforeMoveTo } = await renaming();
  locks(worktree, "HEAD");
  beforeMoveTo(OLD, act);
  const said = await refused();
  expect(said).toContain(commit);
  expect(said).not.toContain("Owlery put the branch back");
});
```

The lines of `putBack` were run in the clone, with the fixes of findings 2 to 4: P1 then named both commits, and the 32 cases of `branch-rename.test.ts` passed. The cases above were not run. The docstring of `putBack` owes the new sentence.

```aicd
verdict: fixed 3e9af67e0
answer: `putBack` asks once, at its end, whether the old name holds the branch's commit, and names both commits where it does not.
```

### 2. A branch another process made under the new name is renamed to the old one where it holds the branch's commit

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:166`, `apps/desktop/src/daemon/branch-rename.ts:168`, `apps/desktop/test/branch-rename.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (P2 of `## Probes`)
recurs: round-1#1
```

Why it matters: `renameBranch`, which finding 1 of round 1 named too, takes the new name for this rename's own where none bore it before and it holds the branch's commit. While a hook holds git after it took the old name away, neither name stands, for up to 60 seconds. A person or a session can then make a branch of the new name from the commit, which is the likeliest place to make it. The comment above line 168 says that the log tells such a branch from this rename's. The code asks the log only where the commit is not held.

The probe made such a branch in a second worktree, with a commit of its own. Owlery renamed it to the old name and answered that it had put the branch back. The work item's branch then held the other's commit, both worktrees stood on it, and the work item's own read `D  theirs.txt`. Where the other branch tracked one, its upstream stayed behind under the name that was gone. Before the fixes the same test of `made` stood, so this is no regression.

Git writes one line in the log of a branch it renames, before it makes the name, and does not translate it. Both ref formats wrote it under a Korean locale. A repository that keeps no logs has none, and there the commit still decides.

```ts
const held = await holds(repo, after.new, before.old);
// Git moves the branch's log to the new name before it makes that name, and logs the rename there, so the log tells such a branch from one another process made meanwhile. Where the repository keeps no log, the commit tells it.
const log = (await gitIn(repo, ["log", "--walk-reflogs", "--format=%gs", `refs/heads/${to}`])).printed.filter((line) => line !== "");
if (log.length === 0 ? held : log.includes(`Branch: renamed refs/heads/${from} to refs/heads/${to}`)) made = after.new;
```

With this in the clone, the old name stood at the branch's commit, the other branch kept its name, commit and upstream, and both worktrees were clean. The fix owes a case with a hook that hangs `committed` for the old name and makes the new one, ahead of the commit, in a second worktree. It also owes the sentence of the docstring that opens "The new name is this rename's".

```aicd
verdict: fixed 3e9af67e0
answer: the new name is this rename's where its log holds git's own rename line, and the commit decides where there is no log.
```

### 3. Where `config` is locked for a moment, another branch's settings end under the old name or under `owlery-kept.<new>`, and nobody is told

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:98`, `apps/desktop/src/daemon/branch-rename.ts:100`, `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/gaps.md:14`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (P4 of `## Probes`), executed `git grep -n "owlery-kept" -- .`
regression: round-1#1
recurs: round-1#1
```

Why it matters: `putBack` sets the settings the config holds under the new name aside, and drops what both commands answered. The plan's row speaks of the log and the heads alone. The fix added the setting aside because `git branch -m` would merge the settings, and the defect came with it.

The probe gave each name settings of its own:

- **The lock stood at the setting aside and was gone at the move.** The old branch ended with the other's `remote` and `merge`, and with a second `pushRemote` and `description` after its own. Git takes the last value, so the branch's own two were overridden. A push from Owlery reads the branch's upstream (`apps/desktop/src/daemon/push-name.ts`), so these settings are not idle.
- **The lock came at the move or after it.** The old branch's settings were whole. The new name's four stood under `owlery-kept.<new>`, which neither git nor Owlery reads: the search finds that name in the two commands and in `gaps.md` alone.

Each answer ended with "Owlery put the branch back under its name", and the daemon's log is given nothing either. A lock that stands through all of it does no harm, since every write then fails and the settings stay where they were.

What `gaps.md` *Not done* says of the two states is right, and no commit is lost. It does not say that the person is not told, nor that the merged values override the branch's own. The states are rare, and the fix is to say them.

```ts
const aside = kept ? await back(repo, ["config", "--local", "--rename-section", `branch.${to}`, `owlery-kept.${to}`]) : null;
let said = made ? await back(repo, ["branch", "-m", to, from]) : await make(from);
const returned = kept && aside === null ? await back(repo, ["config", "--local", "--rename-section", `owlery-kept.${to}`, `branch.${to}`]) : null;
// What became of the settings the config held under the new name, where they could not be kept apart.
let settings = "";
if (aside !== null) settings = ` The settings the repository's config held for the branch ${to} could not be set aside, and may now stand under branch.${from}: ${closed(aside)}`;
if (returned !== null) settings = ` The settings the repository's config held for the branch ${to} stand under owlery-kept.${to}: ${closed(returned)}`;
// `${settings}` then closes each sentence putBack returns and each error it throws, after `closed(...)` there.
```

The probe read both sentences in the answer with this in the clone. The fix owes a case of each and the sentence of `gaps.md` that says the answer names it.

```aicd
verdict: fixed 3e9af67e0
answer: the answer says where the settings stand, read from `config` after the way back.
```

### 4. A worktree another process switched to the new name can be left on a branch that is gone, with an answer that says all is put back

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:107`, `apps/desktop/test/branch-rename.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (P3 of `## Probes`), executed `agentic mutate` with break 3 of `## Probes`, which survived
regression: round-1#1
recurs: round-1#1
```

Why it matters: after the move, `putBack` looks only at the worktrees that stood on the branch before the rename (`ours`). The plan's row has the move take each worktree's head back with it, and git tries that for every worktree on the new name. The fix leaves out the ones that came to it meanwhile. Where git could not move such a head, the worktree names a branch that no longer exists.

The probe switched a second worktree to the new name before the move and held its `HEAD.lock`. The answer was "Owlery put the branch back under its name". The second worktree's `HEAD` named the new branch, which was gone, and its status read every file as added. A commit there would start a history with no parent. It takes two held locks, so this is a `should`.

The filter is right where the new name is not this rename's. Break 3 took it out and every case passed, so no case holds it either way.

```ts
// A worktree another process switched to this rename's new name goes back with it: the name it stands on is gone.
for (const folder of now.onNew.filter((each) => ours.includes(each) || (made && now.new === null))) {
```

With this in the clone, a head that stayed locked had the new name made again and the answer said that the name could not be put back. Both worktrees then stood on a branch and were clean. The fix owes that case, and one where a worktree not of `ours` stands on another's branch of the new name and stays there. The docstring's "Each of `ours`" and "where a worktree of `ours` cannot be pointed at it" change with it.

```aicd
verdict: fixed 3e9af67e0
answer: a worktree another process switched to this rename's new name goes back with it, or the new name is made again.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: where git had made the new name, the log goes back with the branch. S1, S5 and S7 of the round 1 probe were run again. The log was whole beside a held `HEAD.lock`, with either name a folder of the other, and at each call of the hook for the worktree's `HEAD`, over loose refs, packed refs and `reftable`. What the replaced transaction held is kept, but for the commit it named, which finding 1 is about. Where git was ended before it made the new name, the log is not put back, as `gaps.md` says.

```aicd
confirms: round-1#2
```
What holds: S3 and S4 were run again. The commit amended inside git's rename is named with its folder. The one amended before git read the branch is followed to the new name, and the answer names the commit read before. A case of `branch-rename.test.ts` opens each window.

```aicd
confirms: round-1#3
```
What holds: the four breaks of round 1 were run again, and each is red now.

```aicd
confirms: round-1#4
```
What holds: the comments at `apps/desktop/src/shared/protocol.ts:419` and `apps/desktop/src/daemon/daemon-work-items.ts:300` name a rename git ended well. The search was run again, and the two other lines that speak of `said` are about a removal alone.

```aicd
confirms: round-1#5
```
What holds: `docs/design.md` and `docs/design.ko.md` name the branch's new name in the row, and both items stand in `## Rule changes`.

```aicd
confirms: round-1#6
```
What holds: the search was run again. The comments at `apps/desktop/src/daemon/daemon.ts:90` and `:92` and `apps/desktop/src/daemon/word-tries.ts:14` and `:17` name the branch's new name.

What matched: whether a commit is lost where another process acts between two git calls of the putting back. Where the new name was deleted, the old one was made at the branch's commit. Where another branch had taken the old name, the move was refused, that branch was not touched, and the error named the commit. Finding 1 is what is left.

What matched: whether the merge of the base at `bb13b43c8` holds with this work. It resolved nothing by hand. Each `from:` of `## Rule changes` stands in the base's document and each `to:` in the target's, read by a script over the ten items.

What matched: whether each command of the putting back has a limit. Each has 60 seconds and 2 more until git is killed (`apps/desktop/src/daemon/branch-rename.ts:88`), with the hooks off. The longest path for a branch in one worktree is seven such commands, a little over seven minutes, and each further worktree adds one. Only a disk that does not answer would hold them, since what waits in practice is a hook, and the first command alone runs one. The reads of what stands have no limit, as before this work.

What matched: the wait of the cases for a hook's end (`apps/desktop/test/hanging-hook.ts`). It still fails where a hook lives on, since `until` ends, and it gives the count each case asserts.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|
| "Renaming a branch ... each have 60 seconds. After that Owlery ends git" leaves out that a rename's putting back runs further commands with 60 seconds each. The sentence to add: "Putting a half-made rename back takes further commands, each with 60 seconds of its own." | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/changelog.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts`, S1, S3 to S8 of round 1 | The log whole and the amended commits named or followed, as *Confirmations* says. No hook alive after any call |
| The same file, P1: `HEAD.lock` held, and a `git` before the real one that acts right before `git branch -m <new> <old>` | New name moved to `main`, and new name deleted and made at `main`: the old name at `main`, answered as put back. New name deleted: put back at its commit. Old name made at `main` and the new one deleted: refused, with the commit named |
| The same file, P2: a hook that hangs once the old name is gone, while a second worktree makes a branch of the new name at the commit and commits on it, with and without an upstream | The other branch bore the old name and both worktrees stood on it, answered as put back. Its upstream stayed under the new name |
| The same file, P3: a second worktree switched to the new name before the move, with its `HEAD.lock` held | The new name gone, the second worktree's `HEAD` naming it, every file read as added, answered as put back |
| The same file, P4: settings under both names, and `config.lock` taken at the setting aside until the move, from the move on, and at the way back | The first: the new name's settings after the old one's under the old name. The other two: under `owlery-kept.<new>`. Answered as put back in each |
| `git branch -m a b` under a Korean locale, over the files and the `reftable` formats | The log's newest line reads "Branch: renamed refs/heads/a to refs/heads/b" in both |
| `agentic mutate apps/desktop/src/daemon/branch-rename.ts`, over `branch-rename.test.ts`. Break 1: no read of the commit after a failed move. Break 2: no return of the settings set aside. Break 3: no filter by `ours` | Breaks 1 and 3 survived, break 2 was red |
| `agentic mutate` with the four breaks of round 1, over `worktrees.test.ts`, `daemon-creation-issues.test.ts` and `daemon-branch-rename.test.ts` | Each red |
| The fixes of findings 1 to 4 in the clone, over P1 to P4 and `branch-rename.test.ts` | P1 to P4 as the findings say, and 32 of 32 cases passed |
