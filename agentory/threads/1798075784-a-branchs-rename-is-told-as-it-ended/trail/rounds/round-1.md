# Review round 1: 1798075784-a-branchs-rename-is-told-as-it-ended

```aicd
target: f8d190c7f against origin/release/next
```

## Findings

### 1. Owlery's putting back deletes the branch's reflog, which git had kept whole under the new name

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:77`, `apps/desktop/src/daemon/branch-rename.ts:84`, `apps/desktop/src/daemon/branch-rename.ts:154`, `apps/desktop/test/branch-rename.test.ts`, `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/gaps.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (S1, S5 and S7 of `## Probes`), executed `sh test_tmp_back.sh`
```

Why it matters: where git made the new name and did not move the worktree's `HEAD`, as beside a held `HEAD.lock` (A3), git has already moved the branch's log to the new name. `putBack` then makes the old name anew and deletes the new one, and git deletes that log with it. The probe gave the branch a commit that its log alone named. Before the rename the log held that commit, after git's half rename it still held it under the new name, and after `putBack` the log held one line, Owlery's own. `git fsck --unreachable` then listed the commit, so git's garbage collection can remove it. The same happens where a hook is ended in the `preparing` or `prepared` call for `HEAD`, over loose and packed refs and over `reftable`. Before this change Owlery deleted nothing here: the log stood under the new name.

No record says so. `gaps.md` names the log only for a git ended before it made the new name, and says there that Owlery writes no file of git's own.

`git branch -m <new> <old>`, with the hooks off, puts the name back with its log. The probe ran it while `HEAD.lock` was still held, over loose and packed refs, with two worktrees of which git had moved one, and with `config.lock` held too. Each time the old name stood at the branch's commit, each worktree was on it with a clean status, and the log was whole. It also puts back a name that is a folder of the other (`owlery/a` and `owlery/a/b`), where today's one transaction is refused with "'refs/heads/owlery/a/b' exists; cannot create 'refs/heads/owlery/a'" and the branch stays under the new name.

What the replaced lines handle, and the fix keeps: the old name is made only where none stands (`git branch -m` refuses an existing name); the hooks are off and the limit is the function's own; a worktree git had moved returns to the old name; a later commit that a worktree logged (`at`) is where the branch ends; a failure throws git's words. One guard goes: the deletion named the commit `made`, and the move takes whatever commit the new name stands at by then, so it loses no commit made meanwhile. The state where git made no new name keeps its `create`.

```ts
// Replaces the body after `changed`; `onNew` is no longer a parameter.
// Precondition: `from` does not stand. `git branch -m` refuses it otherwise.
if (made === null) return changed(repo, ["update-ref", "-m", REFLOG, "--stdin"], `create refs/heads/${from} ${at}\n`);
// Git moves the branch's log with it, and each HEAD on the new name. Its exit code does not say so: a held lock of `config` fails it after the move.
const put = await back(repo, ["branch", "-m", to, from]);
const now = await standing(repo, from, to);
if (now.old === null || now.onNew.length > 0) throw new Error(put.ended ?? (put.said || "git branch -m failed"));
if (now.old !== at && (await holds(repo, at, now.old))) await changed(repo, ["update-ref", "-m", REFLOG, `refs/heads/${from}`, at, now.old]);
```

The fix also owes a case that reads the branch's log after A3 and after a hook held in the call for `HEAD`, the docstrings of `putBack` and `renameBranch`, and row 2 of *Alternatives considered* in `frame/plan.md`, which fixes the transaction and the three steps. Where the log is lost before git made the new name, `gaps.md` stays right.

```aicd
verdict: fixed fa4ffe2ce
answer: where git had made the new name, the old one is put back by `git branch -m <new> <old>`, so the log goes with it.
```

### 2. A commit amended while git renames is left off the branch, and Owlery can say that it put the name back while the worktree stands on the new one

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-rename.ts:132`, `apps/desktop/src/daemon/branch-rename.ts:146`, `apps/desktop/src/daemon/branch-rename.ts:149`, `apps/desktop/test/branch-rename.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts` (S3 and S4 of `## Probes`)
```

Why it matters: the module follows a commit made during the rename only where it descends from the one it read. An amend, a finished rebase and a reset descend from none, and a rename is refused for a running chain alone, so a session or a person can make one.

- **The answer is wrong.** The branch was amended after `standing` read it and before git did, and `config.lock` was held. Git renamed the branch, the worktree stood on the new name at the amended commit, and `made` was null, since that commit does not hold the one read. Owlery then made the old name anew at the superseded commit and answered "Owlery put the branch back under its name". Both names stood, and the work item kept a branch its worktree was not on, which is #1926's own symptom.
- **The commit is dropped without a word of Owlery's.** The branch was amended inside git's rename, before git locked it. Git wrote the superseded commit back, and the worktree read as changed. Only git's phrase "is at 9d2f960… but expected 1e57c1b…" named the amended commit. For a commit that descends, the module moves the branch on.

Both windows are short, and a slow `reference-transaction` hook makes the second longer, so this is a `should`.

```ts
// Line 132: a worktree that stood on the old name and stands on the new one was moved by git, whatever commit it is at.
const moved = before.onOld.some((folder) => after.onNew.includes(folder));
made = before.new === null && after.new !== null && before.old !== null && (moved || (await holds(repo, after.new, before.old))) ? after.new : null;

// Before line 149's throw: name what a worktree still on the branch logged last, where the branch does not hold it.
for (const { folder, log, was } of logs) {
  const now = newestIn(log);
  if (now === null || now === was || /^0+$/u.test(now) || !after.onOld.includes(folder)) continue;
  if (!(await holds(repo, after.old, now).catch(() => true))) throw new Error(`${closed(words)} The branch ${from} stands at the commit ${after.old}, and the commit ${now}, made in ${folder} meanwhile, is not on it.`);
}
```

The fix owes a case of each, and the paragraph of `renameBranch`'s docstring that opens "In every other state". The local name `moved` stands further down in the function already, so one of the two is renamed.

```aicd
verdict: fixed fa4ffe2ce
answer: an amended commit is followed or named, and no answer says the branch was put back while a worktree of it stands on the new name.
```

### 3. No case holds what Owlery says of a branch's removal in three places, one of which a rule of the documents states

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/worktrees.ts:340`, `apps/desktop/src/daemon/daemon-creation.ts:53`, `apps/desktop/src/daemon/daemon-repositories.ts:215`, `apps/desktop/test/worktrees.test.ts`, `apps/desktop/test/daemon-branch-rename.test.ts`
evidence: executed `agentic mutate` with the four breaks of `## Probes`, each of which survived
```

Why it matters: `docs/architecture.md` *Overall layout* now says that "the daemon's log says it where a refused creation's branch was being removed", and that rule's `check:` files hold no such case. Taking out each log line of the refused creation, and that of an undone creation, left every case green. So did dropping what git left of the earlier branches from the error of a repository's removal that a later work item stops, which is the one place a person could read it. A later change can take each away unseen, and the first two are the only place these states are told.

```text
apps/desktop/test/worktrees.test.ts, beside "deletes the branch ... already registered":
- a creation from origin/remote-only over a folder still registered, with
  hangingHook at("committed", "refs/heads/remote-only") counted so that it hangs at the removal and
  not at the making: the log says "The branch remote-only is gone, but git did not say that it finished".
- the same with a hook that refuses the removal: the log says "the branch remote-only of a refused
  creation was not removed: ".
apps/desktop/test/daemon-branch-rename.test.ts, in "a delete of a work item whose branch's removal does not end":
- removeRepository over two work items, the first removed with a sentence and the second refused by a
  hook that hangs in `preparing`: the error holds the first's sentence and then the second's.
A creation that is undone (`undoCreation`) owes the first case's assertion at the daemon.
```

```aicd
verdict: fixed 1a5473396
answer: four cases hold the three places.
```

### 4. The comments on `said` say that it is set where git did not end well, and a rename git ended well sets it too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/protocol.ts:419`, `apps/desktop/src/daemon/daemon-work-items.ts:300`
evidence: executed `git grep -n -i "did not end well" -- apps/desktop/src/shared apps/desktop/src/daemon/daemon-work-items.ts apps/desktop/src/daemon/daemon-repositories.ts`, read `apps/desktop/src/daemon/branch-rename.ts:138`
```

Why it matters: `renameBranch` returns a sentence after exit code 0 where a branch of the old name stands again, and the case "names the branch of the old name ... where git ends well" holds it. A client written from the protocol's comment would read `said` as a sign that git failed. The command also printed `daemon-work-items.ts:465` and `daemon-repositories.ts:185`, which speak of a removal alone and hold. The search is on the words and is a sample. The H1 row and *Scope* item 4 of `frame/design.md` say the same and are a nit below.

```ts
// protocol.ts, the sentence on `said`:
// `said` is set where a `renameWorkItem`, a `deleteWorkItem` or a `removeRepository` that deletes was carried out and git did not end well, or where a branch of the old name stands again beside a renamed one: one sentence or more for a person, which the window shows in its status line.

// daemon-work-items.ts:
// What `branch-rename.ts#renameBranch` says of a rename that was carried out: what git left where it did not end well, and a branch of the old name that stands again.
```

```aicd
verdict: fixed 617c55183
answer: both comments name a rename git ended well too.
```

### 5. The design document's row on the sentence above the decisions does not name the branch's new name

```aicd
severity: should
kind: unforeseen defect
location: `docs/design.md:470`, `docs/design.ko.md:470`
evidence: executed `git grep -n -F "word of the person's" -- docs/design.md`
```

Why it matters: *Components and their states* lists what each part of the window shows, and a review holds the screenshots to it. The row says that the sentence above the decisions stands "where the record holds a word of the person's that no commit holds yet". The view now draws that part for the branch's new name too, with other words and with no mark on the inbox's line. A later agent that builds to the row would find the new sentence unasked for. The command also printed `docs/design.md:464`, whose mark speaks of a word alone and holds, and `docs/design.md:654`, which describes the scene and holds.

```text
docs/design.md:470, from:
Where the record holds a word of the person's that no commit holds yet, one sentence above the decisions says so in the preview and in the work item's view, whole and wrapped, and the person can select it: in `--ink-muted` while the word waits for a session, and in `--state-failed` where its commit failed.
to:
Where the record holds a word of the person's that no commit holds yet, or where no word waits and no commit holds the branch's new name in `routing.md` yet, one sentence above the decisions says so in the preview and in the work item's view, whole and wrapped, and the person can select it: in `--ink-muted` while the commit waits for a session, and in `--state-failed` where it failed.

docs/design.ko.md:470, from:
사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없으면, 미리보기와
to:
사람의 말이 기록에는 적혔는데 아직 어느 커밋에도 없거나, 기다리는 말은 없고 `routing.md`에 적은 브랜치의 새 이름이 아직 어느 커밋에도 없으면, 미리보기와
and from:
그 말이 세션을 기다리는 동안에는 `--ink-muted`이고
to:
커밋이 세션을 기다리는 동안에는 `--ink-muted`이고
```

The two items then stand in `## Rule changes` of `frame/design.md` as well.

```aicd
verdict: fixed a293090a0
answer: the row names the branch's new name, in both editions.
```

### 6. Four comments on the pass and its waits still name the person's words and the route alone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:90`, `apps/desktop/src/daemon/daemon.ts:92`, `apps/desktop/src/daemon/word-tries.ts:14`, `apps/desktop/src/daemon/word-tries.ts:17`
evidence: executed `git grep -n -F "word of the person's" -- apps/desktop/src/daemon/daemon.ts apps/desktop/src/daemon/word-tries.ts`, read `apps/desktop/src/daemon/daemon.ts:90`
```

Why it matters: these four say what `wordPassMs`, `wordRetryMs`, `WORD_RETRY_MS` and `WORD_RETRY_MAX_MS` bound. Each now bounds the commit of the branch's new name too, as the change says at `WORD_PASS_MS` and at `WordTries`. An agent that changes one of the waits reads there what it touches. The search is on the words and is a sample.

```ts
// daemon.ts:90
/** How often the pass over the person's words and the branches' new names that no commit holds turns; `WORD_PASS_MS` of `daemon-word.ts` when absent. */
// daemon.ts:92
/** How long after the first failed try to commit a word of the person's, a branch's new name or a change of the route the daemon tries again; `word-tries.ts#WORD_RETRY_MS` when absent. */
// word-tries.ts:14, its first sentence
/** How long after a failed try to commit a word of the person's, a branch's new name, or a change of the route, the daemon tries again, where the options name no time. ... */
// word-tries.ts:17
/** The longest wait between two tries to commit a word of the person's, a branch's new name, or a change of the route. */
```

```aicd
verdict: fixed 617c55183
answer: the four comments name the branch's new name beside the words and the route.
```

## Confirmations

What matched: whether the change does what the two issues ask. A rename beside a held `config.lock` is answered by the new name, and a rename and a removal that hang are ended and give the turn on, by the probe's run over every call of the hook and by `apps/desktop/test/daemon-branch-rename.test.ts` as read. A refused commit of the routing is owed from the tree, tried by the word's pass and told in the view (`apps/desktop/src/daemon/daemon-word.ts:496`, `apps/desktop/src/renderer/view/decisions.ts:167`). Findings 1 and 2 are what the answer of a half rename still gets wrong.

What matched: whether git's process group ends and nothing it left blocks the next command. At each call of the hook, with a hook that ignores the first signal too, no hook was left alive, no `.lock` file stood, and the same rename succeeded right after each refusal.

What matched: whether what worked before still works, for a branch that is being rebased, one checked out in the main checkout beside its held `HEAD.lock`, and two names that differ by case alone: git refuses each, and the branch, its commit and its log stand as they did.

What matched: whether the commit of `routing.md` leaves a person's other changes alone. A rename during that commit's hook left one commit on the new name, with the routing alone in it and another staged file still staged. The chain and a working session hold the try at its turn (`apps/desktop/src/daemon/word-commit.ts:62`), and a chain that starts takes the same worktree's turn.

What matched: whether an older window or daemon reads the lists. A window that does not know `of` shows the sentence of a word, and one that does not know `said` clears its status line, as the frame's last acceptance row says.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves one to judge. No case holds that `apps/desktop/src/renderer/removal.ts#takeTrashed` says the daemon's sentence before the Trash's failure. The frame states no such fact, and it is named here only.

## Nits

| What differs | Location |
|---|---|
| H1 and *Scope* item 4 say that `said` is set where git did not end well and is absent otherwise. A rename that ended with exit code 0 sets it where a branch of the old name stands again, as row 1 of *Alternatives considered* now says | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/frame/design.md` *Data & interfaces* |
| "it waits for a working session" can be read as waiting until a session starts to work. The sentence that holds: "it waits until a working session has ended" | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/pr.md:9` |
| "Owlery now removes the branch it made" does not hold where the 60 seconds pass while git makes the branch: it then stands with no upstream, the refusal says so, and the next creation checks it out so. The sentence to add: "Where git was ended while it made the branch, the branch stays, and the message says so." | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/pr.md:7` |
| The bullet "A refused creation takes back the branch it made" leaves the same state out, and *What this does not cover* does not name it | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/changelog.md:10` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The views the change draws, in the screenshots | `apps/desktop/src/renderer/view/decisions.ts:167` | the orchestrator, who takes the screenshot run beside this round |
| The whole suite, the lint and the typecheck at the target | the target | the broad run |
| Whether a change of the route whose commit fails while a rename runs writes the old branch's name back into `routing.md`. `routeCommitted` writes back the text it read before its commit, and a rename writes the file outside the worktree's turn. Read in code this change does not touch, and not run | `apps/desktop/src/daemon/daemon-route.ts` | the orchestrator, for an issue of its own beside #1936 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_rename.test.ts`, S1: a branch whose log alone names one commit, renamed by `renameBranch` with `HEAD.lock` held in its worktree | Refused, with "Owlery put the branch back". The log held four entries before and Owlery's one after, and `git fsck --unreachable` listed the commit |
| The same file, S3: a `reference-transaction` hook whose first call amends the branch's commit in the worktree | Refused with git's words alone. The branch stood at the commit before the amend, and the worktree's status read `A  more.txt` |
| The same file, S4: a `git` before the real one that amends the commit right before `git branch -m`, with `config.lock` held | Refused, with "Owlery put the branch back under its name owlery/first-name". The old name stood at the superseded commit, the new one at the amended commit, and the worktree's `HEAD` named the new one |
| The same file, S5, S6 and S8: a name that is a folder of the other, a name that differs by case, the main checkout with its `HEAD.lock` held, a stopped rebase | With `HEAD.lock` held, the folder names could not be put back, and the branch stood whole under the new name. Git refused the other three, and nothing changed |
| The same file, S7: a hook that hangs at each call in turn, over loose refs, packed refs and `reftable`, and over loose refs with a hook that ignores SIGTERM | No hook alive, no lock file left, the branch at its commit in each, and the next rename succeeded. The branch's log was lost at each call before `HEAD`'s `committed` one |
| `sh test_tmp_back.sh`: `git branch -m <new> <old>` with the hooks off after a half rename beside a held `HEAD.lock`, over loose and packed refs, two worktrees, a held `config.lock`, and both folder names | The old name at its commit with its log, each worktree on it and clean. Beside `config.lock` git exits with an error after the move |
| `sh test_tmp_commit.sh`: `git branch -m` while the commit of `routing.md` runs a slow `pre-commit` hook, with another file staged | The commit stood on the new name with `routing.md` alone, and the other file was still staged |
| `agentic mutate apps/desktop/src/daemon/daemon-creation.ts`, without the log line of `undoCreation`, over `daemon-creation-issues.test.ts` and `config-turns.test.ts` | Survived |
| `agentic mutate apps/desktop/src/daemon/worktrees.ts`, without each of the two log lines of a refused creation, over `worktrees.test.ts` and `config-turns.test.ts` | Both survived |
| `agentic mutate apps/desktop/src/daemon/daemon-repositories.ts`, `[...said, ` replaced by `[`, over `daemon-branch-rename.test.ts` and `daemon-repositories.test.ts` | Survived |
