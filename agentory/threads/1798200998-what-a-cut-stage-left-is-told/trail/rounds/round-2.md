# Review round 2: 1798200998-what-a-cut-stage-left-is-told

```aicd
target: e9ea6c35, fixes 00242235..e9ea6c35
```

## Findings

### 1. A merge that waits for a changed repository offers to delete one that stood before the stage, and does not say that it may come back

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/planted-gitlinks.ts:291`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_keep.test.ts`
```

Why it matters: `noMergeSays` gives one way on for every repository it names: "until you have moved `lib` out of the worktree, or deleted what you did not make". The probe got that sentence for `lib`, a committed gitlink that stood before the stage and whose settings changed since. A submodule that the worktree's setup made is one the person did not make, so the sentence offers its deletion, with any commit that stands there alone. `plantedSays` in the same file is written to have the person delete no repository that stood before, and `docs/architecture.md` *Agent adapters* says that the person deletes a new one and puts back a changed one.

The move does end the wait, also for a repository the person means to keep. In the probe, once `lib` was moved out, the next ask recorded the decision. With `lib` back in its place, the ask after that was held by nothing. The sentence does not say that it can go back, so a person who needs the repository reads that the merge costs them it.

```ts
/** Why a merge waits for such a repository, and what ends the wait where no start of the chain is offered, as at a head whose inspection is cleared: once a named repository is out of the worktree, no read names it, and once the record holds what the stage left, no merge asks for that read. It has the person delete no repository that stood before. */
export function noMergeSays(planted: Planted): string {
  if ("unread" in planted) return `Owlery could not read which repositories stand inside the worktree: ${clause(planted.unread)}. The merge waits until Owlery can`;
  const fresh = planted.named.filter(({ stood }) => !stood);
  const deleted = fresh.length === 0 ? "" : planted.unknown === null ? `, or deleted ${pathsOf(fresh)} where you did not make it` : ", or deleted what you did not make";
  return `${namedClause(planted, "Owlery")}, and git runs what the settings of a repository inside the worktree name. Run no git there, in a terminal or an editor, until you have moved ${pathsOf(planted.named)} out of the worktree${deleted}. The merge waits until then. What you moved can go back once Owlery has recorded what the stage left`;
}
```

The sentences in `apps/desktop/test/cut-stage-files.test.ts` and `apps/desktop/test/cut-files-merge.test.ts` change with it. The case with `own` and `vendor/x` then holds that `own` is offered no deletion.

```aicd
verdict: fixed 98cd2ded9b2580106e46e85d0f7a0f52488a22b6
answer: The round's words are in `noMergeSays`, with "them" for several new repositories. A changed repository is offered no deletion, a new one is offered to be moved out or deleted, and one Owlery does not know of keeps the general words; each sentence says that a moved one can go back once Owlery has recorded what the stage left. The three sentences are pinned whole, and four mutants of the sentence each turn `cut-stage-files.test.ts` red, the plural one with the case added at deb3903cb. Beside the finding, the same commit has a merge record what a stage's waiting commit decided, asked and left to the person (T15 of `frame/design.md`), which replaces the judgment that such a commit holds no merge back.
location: `apps/desktop/src/daemon/planted-gitlinks.ts`, `apps/desktop/src/daemon/cut-stage-files.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/cut-files-merge.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a kept commit holds no merge back. `cut-stage-files.ts#CutStageFilesSubject.beforeMerge` has no such clause. The probe of round 1, run again at this target, recorded the decision at the first press at the cleared head and let go of the kept read. The second press said that the inspection lapsed.

```aicd
confirms: round-1#2
```
What holds: `repositories.ts` declares `runFilesChanged` gone. The probe of round 1, run again, found the field in no file, of a chain stored stopped or running, and `headlessId` null.

What matched: the merge `1905b9188` lost nothing of either side. `git show --remerge-diff` names three files. In `daemon-chain-stage.ts` the resolution keeps each line #470 added and leaves out the lines on the kept read of a cut stage, which this work had removed. In both editions of `docs/architecture.md` the rule holds `.codex` and the sentence on hooks from #470, and the two sentences and the `check:` line of this work.

What matched: the order of the two reads before a stage is right. `runFilesBefore`, the `.env` read and `standsBefore` each catch their failure and give it as a value, so none keeps another from running. `keepsStood` writes before the session begins, and where it or the start throws, its record is dropped and no read of the files is kept, since `keepRunFiles` comes only after the session began. Nothing is awaited between the two writes. After the stage, #470's read comes first, before any git that could enter a repository.

What matched: the names of 0.20.0 are those of `RUN_NAMES` at the tag `v0.20.0`, all 15, and that build wrote no `names`. A file kept by a build that has some of the names carries its own list, and a path is told only where both reads looked for it. A build with fewer names drops the others and calls none of them removed. What a stage wrote under a name its own build did not know stays untold, as it was in that build.

What matched: #470's read stands in `tells` before the act's first git and before its write, for the chain and for both merges.

What matched: each state in which a merge waits has an act that ends it. A new, a changed or a committed repository ends it by leaving the worktree. One that git no longer lists whole ends it the same way. Where the record of what stood does not read, each repository is named and each can be moved. Where the read itself fails, the sentence gives the system's or git's words, which name what to mend, and the next ask reads again.

What matched: the files told twice do not mislead. The merge's decision says what differs since before the stage, and the stage's own, committed later, says what it ended with. Both are true, also where the person changed the file between them. The second is heavy too, so it costs the person one more look, and only where a chain still finishes that commit.

What matched: the limit of 10 minutes for each git of this work's reads is no finding. It is `bounded-git.ts#GIT_LIMIT_MS`, which every read of the daemon has, so a git that hangs ends and the act says why. The 5 minutes of a commit bound the commands of that commit.

What matched: the second case of `role:run:run-files` now holds back what the session says once the file stands and gives it to the daemon as it closes. The stage cannot end before the cut, which closes the race round 1 named.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the loop of one run of the chain, and the change adds one call to it.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` it holds the watch's work on a pull request, and the change adds one call before the merge it already asked.

One subject: `apps/desktop/src/daemon/daemon-word.ts` it holds the turns of a worktree and the person's words committed in them, and the change passes one parameter through.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The second case of `role:run:run-files` with real sessions, which runs beside this round, and the screenshot run | `gaps.md` rows 1 and 2 | the orchestrator |
| The whole suite, the lint of the repository and the typecheck | `gaps.md` row 3 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_keep.test.ts`: a gitlink committed since the stage began, and one that stood before and changed | each held the merge; moved out, the decision was recorded; put back, the next ask was held by nothing |
| the same probe with the sentence of finding 1 in place, before its words "where you did not make it" were added, and `tsc --noEmit` | the changed one was offered no deletion; exit 0 |
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` and `test/test_tmp_store.test.ts`, the evidence of round 1 | as the two confirmations above say |
| `node scripts/test-in-electron.mjs test/run-files.test.ts` with `run-files.ts#covers` judging a path below `.claude/worktrees/` from the worktree's top | 1 of 30 failed, the case that names such a path |
