# Review round 5: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 9b2cf4159fda733dd122f2d82b27d8ab05df5554, fixes 2577c8285..9b2cf4159
```

A round on the text pass after the first inspection, and on the merge of the base before it. Round 4 left no finding open. The eight statements the inspection names are corrected. Three findings are open, all in texts: none asks for a change of code.

## Findings

### 1. The view's sentence on an unfinished branch goes when the branch moves, and the texts say when the worktree does

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:62`, `docs/architecture.ko.md:62`, `docs/product.md:58`, `docs/product.ko.md:58`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/changelog.md:8`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:49`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:73`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:93`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:98`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:112`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:117`, `apps/desktop/src/shared/protocol-work-item.ts:296`, `apps/desktop/src/daemon/daemon-work-items.ts:657`
evidence: executed probe U1: a `post-checkout` hook refuses after the branch is made, the worktree is then detached and a commit made there. The worktree stands at the new commit, the branch at the old one, and the list still carries the sentence
```

Why it matters: the texts claim that the sentence stands until the worktree stands at another commit, or until the next commit. `daemon-reads.ts#recordsHead` reads the head of a work item that has a branch from the branch, and `daemon-work-items.ts#branchOwedOf` compares that head. So a commit made in the worktree off the branch, as after `git switch --detach` or on another branch, leaves the sentence standing. What the sentence says is still true then, so the code needs no change. The sentence for a branch that was not made follows the worktree's `HEAD`, as its texts say.

```text
docs/architecture.md:62 and design.md:93
Where the worktree stands on it, the view says what git had not finished until the branch stands at another commit or the daemon starts again, since the daemon keeps that in memory alone.

docs/architecture.ko.md:62 and design.md:112
워크트리가 그 브랜치 위에 서 있으면, 브랜치가 다른 커밋을 가리키거나 데몬이 다시 시작할 때까지 작업 화면이 git이 끝내지 못한 것을 말합니다.

docs/product.md:58 and design.md:98
the view says what git had not finished until the next commit on that branch or until Owlery's daemon starts again.

docs/product.ko.md:58 and design.md:117
그 브랜치의 다음 커밋 때까지, 또는 Owlery의 데몬이 다시 시작할 때까지 작업 화면이 git이 끝내지 못한 것을 말합니다.

changelog.md:8
the view says that, until the next commit on that branch or until Owlery's daemon starts again.

design.md:49 (D4)
until the branch stands at another commit or the daemon starts again.

design.md:73 (H1, `branchUnfinished`)
while the branch stands at the commit the worktree's `HEAD` stood at then.

protocol-work-item.ts:296
once the branch left the commit the worktree's `HEAD` stood at then,

daemon-work-items.ts:657
`head` being the commit its branch was last read at, or its worktree's `HEAD` where it has no branch.
```

```aicd
verdict: fixed eee531487
answer: Each place says that the sentence stands until the branch stands at another commit, or until the next commit on that branch, in the round's words.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md`, `docs/product.ko.md`, `frame/design.md`, `changelog.md`, `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/src/daemon/daemon-work-items.ts`
```

### 2. Two states of a rename's half-made branch are not as the texts say: one goes with another's commit on it, and one stays unsaid

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:62`, `docs/architecture.ko.md:62`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/changelog.md:7`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:47`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:93`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:112`
evidence: executed probes U2 and U3 on `makeBranch` with a hook that refuses the move of `HEAD`. U2: a commit another made in the worktree right before the switch is on the branch, and the branch is taken away, the worktree's `HEAD` holding the commit. U3: git fails the read of the name before the switch, the branch stays, and the refusal holds the hook's words alone
```

Why it matters: the texts claim that Owlery keeps each branch that holds another's commit, and that a branch which stays is named in the refusal or the log. `apps/desktop/src/daemon/branch-making.ts:137` takes away a branch at a commit the worktree's `HEAD` holds, whoever made it, which D6 of the design allows since the commit is not lost. `branch-making.ts:130` takes nothing away and names nothing where git could not say beforehand whether the name was free, which the docstring of `makeBranch` states. No commit is lost in either state, and the second needs a read of git that fails just before a switch that works, so the texts change and not the code.

```text
docs/architecture.md:62 and design.md:93
"Owlery takes the branch away again unless something else took it up" becomes
Owlery takes the branch away again unless something else took it up or git could not say beforehand whether the name was free

"What git cannot remove stays, and the refusal or the daemon's log says so." becomes
What Owlery asks git to remove and git cannot stays, and the refusal or the daemon's log says so.

"It keeps such a branch, which the refusal or the log names with the commit, and it keeps one git cannot say this of." becomes
It keeps such a branch, which the refusal or the log names with the commit, and it keeps one git cannot say this of. A commit the work item's worktree still stands on is not lost with the branch, so it keeps no branch that a rename or a first commit did not finish making.

docs/architecture.ko.md:62 and design.md:112
"서 있지 않고 그사이 그 브랜치를 쓰기 시작한 곳도 없으면 다시 치웁니다" becomes
서 있지 않으면 다시 치우되, 그사이 그 브랜치를 쓰기 시작한 곳이 있거나 그 이름이 비어 있었는지 git이 미리 말하지 못했으면 남깁니다

"git이 지우지 못한 것은 남고," becomes
Owlery가 지우라고 했지만 git이 지우지 못한 것은 남고,

after "있는지 git이 말하지 못해도 브랜치를 남깁니다."
작업의 워크트리가 아직 서 있는 커밋은 브랜치를 치워도 사라지지 않으므로, 이름을 바꾸거나 첫 커밋 때 만들다 만 브랜치는 그런 커밋이 있어도 치웁니다.

changelog.md:7
"Where something else took the branch up meanwhile, or git could not remove it, it stays, and the refusal says so." is followed by
It also stays, and the refusal does not say so, where git could not say beforehand whether the name was free.
"It keeps such a branch, and the refusal or its log names the branch and the commit." is followed by
A commit the work item's worktree still stands on is not lost with the branch, so it does not keep the branch.

design.md:47 (D2), after "or git cannot remove it"
; it stays unnamed where git could not say beforehand whether the name was free
```

```aicd
verdict: fixed eee531487
answer: The texts claim less in place of naming each narrow state. Owlery takes back no branch with which a commit of another's would be lost, which holds where the worktree's `HEAD` still holds the commit, and a half-made branch stays where something else took it up or may have, which holds where git could not say beforehand whether the name was free. D2 of the design names the unsaid state.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `frame/design.md`, `changelog.md`
```

### 3. The head of `bounded-git.ts` says it starts every git that can run a hook or a filter, and three other starts do too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/bounded-git.ts:1`
evidence: read `apps/desktop/src/daemon/github.ts:351`, `apps/desktop/src/daemon/hand-push.ts:99`, `apps/desktop/src/daemon/worktree-snapshot.ts:45`, `apps/desktop/src/daemon/worktree-bases.ts:103`
```

Why it matters: the pass made the sentence one on every git of the daemon's process. A push runs the repository's `pre-push` hook through `github.ts#runProcess`, a snapshot runs its clean filters, and a fetch its `reference-transaction` hook, each from a start of its own. Each has a limit, so the documents' rule holds, and only this comment is wrong. A crafter who reads it would look for the limit of a push here.

```ts
// The start of a git under a limit, for the gits of the daemon's process
// which can start a program of the person's repository: a hook, a clean
// filter, a merge driver or a file system monitor. A push
// (`github.ts#runProcess`), a fetch (`worktree-bases.ts`) and a snapshot
// (`worktree-snapshot.ts`) have starts and limits of their own, and a command
// a session runs starts its own (`chain-command-drops.ts`). Git waits for such a
```

```aicd
verdict: fixed eee531487
answer: The comment names the push, the fetch and the snapshot with their own starts and limits.
location: `apps/desktop/src/daemon/bounded-git.ts`
```

## Confirmations

What matched: nothing under `apps/` but comments changed since the merge. The four files the pass touched there give the same code before and after once their comments are taken out.

What matched: the eight statements. A branch of an undone creation stays only for a commit no other ref holds and with no `AICD-Routing` line (`apps/desktop/src/daemon/daemon-creation.ts:67`). The view's sentence is gone after a new start of the daemon. The routing keeps the old name where its file cannot be written, and the log names the file and the row (`apps/desktop/src/daemon/renamed-routing.ts`). A branch git cannot remove, as behind a stale lock, stays and is named (`apps/desktop/src/daemon/branch-making.ts:69`). A delete goes on where folder and entry are gone (`apps/desktop/src/daemon/worktree-loss.ts:203`). The changelog speaks of the daemon's gits alone, and names the commit, the rename, the removal and the tracking branch as bounded before. What an earlier issue of a hand-over leaves is the log's, but for a branch the refusal names.

What matched: the two editions say one thing in each changed sentence, findings 1 and 2 standing in both alike. Each `to:` text of `frame/design.md` *Rule changes* stands word for word in its document.

What matched: the merge `6084b288f` was resolved by git alone, with no line of a hand in it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` this work adds one import, and the file still holds the run of a work item's chain alone.

One subject: `apps/desktop/src/daemon/daemon-word.ts` this work adds one import, and the file still holds the person's word on a work item and its commit alone.

Carried from rounds 1 to 4: where each subsystem stands, and the probes of the states above that this round did not run again.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the target | `apps/desktop/test` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_five.test.ts`, three probes in a clone at the target | exit 0. U1: the sentence stays while the worktree stands at another commit off the branch. U2: the branch is gone and `HEAD` holds the other's commit. U3: the branch stays and the refusal does not name it |
| `esbuild --minify-whitespace` on the four files of `apps/desktop/src` at `6084b288f` and at the target | the same output for each |
| `node scripts/documents-check.mjs` | passed |
| `git show --remerge-diff --stat 6084b288f` | no file |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files, judged above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
