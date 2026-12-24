# Review round 4: 1798075784-a-branchs-rename-is-told-as-it-ended

```aicd
target: 0931305e1, fixes a6d61d13e..0931305e1
```

## Findings

### 1. The rule says that the window tells of every ended git but one, and the removal of an undone creation's branch is told in the log alone too

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:83`, `docs/architecture.ko.md:83`, `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/frame/design.md:75`, `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/frame/design.md:95`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts` (its case "logs what git left where the removal of an undone creation's branch did not end"), read `apps/desktop/src/daemon/daemon-creation.ts:49`, read `apps/desktop/src/daemon/worktrees.ts:459`
regression: round-3
```

Why it matters: the last sentence of the rule on the turns of `config`, in *Overall layout*, was rewritten to answer the inspection. It now excepts one removal: that of "the branch of a creation refused after its upstream was written". A creation from an issue makes its branch with `git switch -c`, which writes no upstream. Where a later step of it fails, as where a hook refuses its commit, `undoCreation` removes that branch, and where git is ended there, only the daemon's log says so. The case named above holds this, and it passes: the error carries the hook's words alone, and the log carries the sentence. So the rule says that the window tells of it, and it does not.

The sentence before the change, "where a refused creation's branch was being removed", covered this removal and was too wide for the one `trackingBranch` answers in the window. The frame's `to:` texts are where the new words stand as well. This is the kind of sentence the inspection withheld on, and it stands in a document that outranks the code. No function holds it, so it takes no `recurs:` line.

```text
docs/architecture.md:83, and the item of `## Rule changes` at frame/design.md:95, from:
The window says that git was ended, except where the branch of a creation refused after its upstream was written was being removed, which the daemon's log says.
to:
The window says that git was ended, except where a creation failed once its branch was made, with its upstream where it follows a remote's, and that branch was being removed, which the daemon's log says.

docs/architecture.ko.md:83, and the item at frame/design.md:75, from:
다만 upstream까지 적은 뒤에 거절된 작업 생성의 브랜치를 지우던 중이었으면 데몬의 로그가 말합니다.
to:
다만 브랜치를 다 만든 뒤에, 리모트를 따르는 브랜치면 upstream까지 적은 뒤에, 실패한 작업 생성의 브랜치를 지우던 중이었으면 데몬의 로그가 말합니다.
```

The new sentence was read against each caller of `removeBranch` and against `trackingBranch`: a refused creation's worktree (`apps/desktop/src/daemon/worktrees.ts:346`) and an undone creation (`apps/desktop/src/daemon/daemon-creation.ts:52`) log it, and a delete of a work item, a removal of a repository and `trackingBranch` answer it in the window.

```aicd
verdict: fixed f7648f034
answer: both editions and the frame's items take the finding's sentence.
```

## Confirmations

Round 3 left no finding, so no close is owed a line here. The four reasons of `inspection.md` were each held against the target.

What matched: the settings' sentence of `putBack`. It now says that the settings stand under `branch.<old>` beside its own, and nothing of which value git takes. That holds in either order of the file. `gaps.md` says that git takes the earlier of two `merge` values as the upstream, and git did so in both orders. My words in round 3, "git takes the later of two values", were wrong for `merge`, and the inspection was right to refuse them.

What matched: the refusal of `trackingBranch`, on real git beside a held `config.lock`.

- **Removed, and git ended after it:** the refusal says that the branch is gone and that git did not say that it finished. No branch stood.
- **Not removed, and refused by a hook:** "was not removed again", with the hook's words. The branch stood.
- **Not removed, and ended in `preparing` or in `prepared`:** "was not removed again", and that git was ended. The branch stood.

The case of the first state fails with the read of what stands taken out, and the case of the second with the answer made always "gone". The read of the refs that fails is the first row of `## Nits`.

What matched: the sentences of `changelog.md` and `pr.md` on a making that was ended. A hook that hung in `preparing` or in `prepared` left no branch, and the message said only that git was ended. One that hung in `committed` left the branch, and the message said that it stands with no upstream. "Was ended while it made the branch and had already made it" names that state alone.

What matched: `changelog.md` on a name an earlier version left uncommitted, which now asks for a commit that holds `routing.md`, as `daemon-word.ts` does. The sentences on the log and on worktrees left on the old name hold too.

What matched: whether the merge of the base at `69f6d3914` holds with this work. It resolved nothing by hand.

What matched: the chains of findings, counted by `recurs:`. The one chain is that of `renameBranch` and `putBack`: finding 1 of round 1, then the four of round 2. Rounds 3 and 4 add none to it, so it stands at its second round and no open finding is at a chain's third.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves one to judge.

## Nits

| What differs | Location |
|---|---|
| Where the read of the refs fails too, the refusal says "was not removed again" though the branch may be gone, and the docstring says that it adds "whether the branch still stands". The probe had the branch gone and this answer. No case holds the part `refs === null`: taking a failed read for a branch that is gone survived. It needs a held lock, a git ended after the removal and a read that fails, all at once, and it loses nothing, so it is a nit. The answer that holds there: "Owlery could not read whether the branch NAME still stands: WHY" | `apps/desktop/src/daemon/worktrees.ts`, the constant `stands` of `trackingBranch` |
| "the answer names it and the branch's commit" holds where the other process's branch does not hold the branch's commit. Made at that commit, the answer was "Owlery put the branch back under its name" and named neither. The sentence that holds: "Its commit stands. Where it does not hold the branch's commit, the answer names both commits, and otherwise the answer says that the branch was put back." | `agentory/threads/1798075784-a-branchs-rename-is-told-as-it-ended/gaps.md`, the last row of `## Not done` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint and the typecheck at the target | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_ends.test.ts`: a creation from a remote's branch beside a held `config.lock`, with a hook that hangs at the removal in `preparing`, `prepared` and `committed`, one that refuses it, and one that hangs in `committed` with the next read of the refs made to fail | As *Confirmations* says, and the last read "was not removed again" with no branch standing |
| The same file: the same creation with no lock, and a hook that hangs at the making in `preparing`, `prepared` and `committed` | No branch, no branch, and the branch with the sentence that it stands with no upstream |
| `node scripts/test-in-electron.mjs test/daemon-creation-issues.test.ts` | Passed, the case finding 1 names among them |
| `node scripts/test-in-electron.mjs test/test_tmp_race.test.ts`: another process deletes the new name right before the putting back and makes its own at the same commit | Answered as put back, with no commit named |
| `git for-each-ref --format='%(upstream)'` on a branch with two `merge` values and one `remote`, in both orders | The earlier value each time |
| `agentic mutate apps/desktop/src/daemon/worktrees.ts` over `worktrees.test.ts`: `stands` made always true, made always false, and false where the read of the refs failed | Red, red, and survived |
