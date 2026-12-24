# Review round 6: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 41a5d1a04321e1a551a13c2d218903cf81eec826, fixes 9b2cf4159..41a5d1a04
```

A verifying round on the closes of round 5. Findings 1 and 3 are confirmed. Finding 2 is reopened for one sentence, which is false in one state. No code is asked to change.

## Findings

### 1. The texts say no branch is taken back with which another's commit would be lost, and a creation from an issue can take one back and lose it

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:62`, `docs/architecture.ko.md:62`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/changelog.md:7`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:50`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:93`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:112`
evidence: executed probe V1: a `post-checkout` hook commits in the new worktree while it stands detached, and a `reference-transaction` hook refuses the switch once git has made the branch at that commit. The creation is refused with the hook's words alone, the branch and the worktree are gone, and `git fsck --no-reflogs --unreachable` lists the hook's commit
reopens: round-5#2
```

Why it matters: the close rests on the worktree's `HEAD` still holding the commit. That is so for a rename and a first commit, whose worktree stays. In a creation from an issue `branch-making.ts#makeBranch` takes the branch back on the same ground, and `daemon-creation.ts#recordPicked` then has the worktree removed, with no branch left for `undoCreation` to read. The commit stood in the worktree before the branch was made, so it is the removal of the worktree that loses it, as it would with no branch at all. It takes two hooks at once, so the texts change and not the code. D5 of the design states the same thing of the same state.

What each of the takings back does hold is that no branch goes which gained a commit after it was made. That sentence is true here, and where a commit made before the switch is on the branch.

```text
docs/architecture.md:62 and design.md:93
Owlery takes back no branch that gained a commit of another's after it was made, as a hook can make one. The refusal or the log names such a branch with the commit, and Owlery keeps one git cannot say this of too.

docs/architecture.ko.md:62 and design.md:112
Owlery는 자기가 만든 브랜치라도, 만든 뒤에 훅이 만든 커밋처럼 남의 커밋이 더해진 브랜치는 치우지 않습니다. 그런 브랜치와 커밋은 거절하는 말이나 로그에 적고, 더해졌는지 git이 말하지 못하는 브랜치도 남깁니다.

changelog.md:7
Owlery takes back no branch that gained another's commit after it was made, such as one a hook of the repository made.

design.md:50 (D5), "except a branch that holds a commit no other ref holds" becomes
except a branch that gained, after it was made, a commit no other ref holds
```

```aicd
verdict: fixed 313044992
answer: Each place holds the sentence of the round, on a branch that gained a commit of another after it was made.
location: `docs/architecture.md`, `docs/architecture.ko.md`, `frame/design.md`, `changelog.md`
```

## Confirmations

```aicd
confirms: round-5#1
```
What holds: each place says that the sentence stands until the branch stands at another commit, or until the next commit on that branch, in both editions, the `to:` copies, the changelog, D4, H1 and the two comments. `apps/desktop/src/daemon/daemon-reads.ts:65` reads the branch's head, as they say. The sentence for a branch that was not made still follows the worktree's `HEAD`, which is right.

```aicd
confirms: round-5#3
```
What holds: `apps/desktop/src/daemon/bounded-git.ts:1` speaks of the gits of the daemon's process and names the push, the fetch and the snapshot with starts and limits of their own.

What matched: the rest of round 5's finding 2. "Unless something else took it up or may have" holds where git could not say beforehand whether the name was free, in both editions and the changelog, and D2 names that the refusal does not say so. "Where git could not remove it, the refusal says so" holds.

What matched: the fix changed comments alone under `apps/`. Each `to:` text of the design stands word for word in its document, and the two editions say one thing.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` as round 5 judged it, since the fix does not touch it.

One subject: `apps/desktop/src/daemon/daemon-word.ts` as round 5 judged it, since the fix does not touch it.

## Nits

| What differs | Location |
|---|---|
| The row on round 1's fixes says the second field is null once the worktree's `HEAD` left the commit the branch was made at. It is null once the branch left it. | `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/plan.md:70` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the whole suite passes at the target | `apps/desktop/test` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_six.test.ts`, probe V1 in a clone at the target | exit 0; the answer names no branch, the branch and the worktree are gone, the hook's commit is unreachable |
| `esbuild --minify-whitespace` on the three files of `apps/desktop/src` before and after the fix | the same output for each |
| `node scripts/documents-check.mjs` | passed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | two files, named above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line |
