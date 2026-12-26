# Review round 3: 1798182933-a-refused-merge-waits-for-the-person

```aicd
target: 31ac2ae36, fixes 41642ba96..31ac2ae36
```

A verifying round. It answers the two closes of round 2 and reviews the fix diff, which also holds a change no finding asked for: `f3da4509c` stops a failed read of the work item's routing from leaving the merge of the base to the person. No round had read that change, so this round reviews it as code. It carries from round 2 where the notification, the line's words and the bring-up of a branch to its base stand. It carries no verdict.

## Findings

No finding.

No finding of round 2 is open and this round raises none, so no chain of findings stands, and no finding is a chain's third.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a refusal at another head raises its own notification though no list between the two dropped the hold. `apps/desktop/src/shared/merge-left.ts:54` counts a refusal as known to the lists before only at the same head. The round's probe gave the lists of round 2's probe again: the list at the other head raised "GitHub did not merge the pull request", in the same words and in other words, and "The merge of the base is yours" for `base`. A later list at one head with another sentence still raised none, and a refusal that a list dropped and a later list set again at the same head raised none. `apps/desktop/test/merge-left.test.ts:32` pins the second refusal. The finding's search printed M12 and the function's comment, which both name the head now, and the two lines of the first case that speak of one head. M12 of `frame/design.md` holds round 2's text.

```aicd
confirms: round-2#2
```
What holds: the row of #1266 in *Overlap with the release* of `frame/plan.md` names the module `apps/desktop/src/shared/merge-left.ts`, the renderer's call and the map of the refusals told, and says what the item that merges second takes over. The finding's search printed the import and the call in `apps/desktop/src/renderer/renderer.ts`, the map in `apps/desktop/src/renderer/shared.ts` and the function, as the row says.

What matched: a failed read of whether the chain hands the merge over leaves no merge to the person. `apps/desktop/src/daemon/daemon-merge-pass.ts#handsMergeAt` reads the routing through `commit-reads.ts#fileReadAt`, which throws git's words where git cannot read the head and gives null only where the head holds no file there. It answers no where the head holds no routing, where the routing does not parse and where the workflow is refused, and throws every other failure. `apps/desktop/src/daemon/daemon-bring-up.ts:163` turns a rejection into `{ unread }`, and `apps/desktop/src/daemon/base-bring-up.ts:311` gives it a sentence of its own with no `personHold`, before the chain's rest on its usage limit is read. The line then stays as it was, and the next read of the watch asks again, as the sentence says.

What matched: nothing new decides a merge. The unread hold answers `merges: false`, so no chain starts and nothing is merged, and the work item frees each turn it holds as every hold of the bring-up does.

What matched: a failed read shown at the units is enough. The three links each hold a case: `handsMergeAt` against a real clone rejects where git cannot read the head or the workflow, `onTip` with a `hands` that rejects stores the sentence with no `personHold` and gives `base` once a read answers, and `bringUpOf` gives the sentence. Between the first two stands the unchanged wiring of `apps/desktop/src/daemon/daemon-wiring-pull-request.ts:28`, which catches nothing, and the watch takes `personHold` from the bring-up's answer by the line round 2 read. A case of the running daemon would need a clone git cannot read at one read and can at the next, and would hold no fact these three do not.

What matched: the words agree. The sentence names the base and the paths in conflict, says that Owlery could not read whether the merge goes to the crafter, and ends with git's words. M9 of the frame says the same, and the two items the fix added to `## Rule changes` stand word for word in `docs/architecture.md`, `docs/product.md` and their Korean editions, each Korean item saying what its English one says. `docs/product.md` now states the notification: while a window is connected, once for each merge newly left, none for a muted work item, for the one in front of a focused window and for what the window finds as it connects. The code does that.

What matched: `changelog.md` needs no change. It says that one notification comes for each refusal and that the line says "The merge of the base is yours" where no pass of the crafter makes the merge. Both hold at the target, and the unread hold is a state it leaves out and says nothing false of.

What matched: the fix owes no screenshot run. `apps/desktop/src/shared/merge-left.ts` changed one condition of when a notification comes and one comment, and no word `mergeLeftSays` gives. The new sentence of `base-bring-up.ts` stands in no scene of the run.

What matched: each new case covers what its group did not. The mutants of `## Probes` are red against each line the fix added, and the build's claim of 13 red mutants over `merge-left.ts` was not run again.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` print the lines they printed in round 2, each for a file the fix diff does not touch, so round 2's lines for them stand.

## Not judged

| What | Location | Who answers |
|---|---|---|
| What GitHub itself answers to a merge it refuses, and to one a merge queue takes | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/frame/questions.md` Q1 | the owner's use, as Q1 gives it |
| The whole suite, the repository-wide lint and the typecheck. `gaps.md` labels them not verified and names the broad run, and the label is honest | `agentory/threads/1798182933-a-refused-merge-waits-for-the-person/gaps.md` | the orchestrator |

## Probes

Each command ran from `apps/desktop` of the round's clone of the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts` | A probe, not a proof. Round 2's lists again: no hold, `call` at one head, `call` at another head. The third list raised "GitHub did not merge the pull request", with the same sentence and with another. The same lists for `base` raised "The merge of the base is yours" twice. Two lists at one head, the second with a longer sentence, raised none after the first. A refusal at the other head that a list dropped and the next set again raised none the second time. |
| `agentic mutate src/daemon/daemon-bring-up.ts --timeout 0 --replace 'hands = { unread: error instanceof Error ? error.message : String(error) };' 'hands = false;' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-bring-up.test.ts"` | `red`: the case "leaves no merge git cannot make to the person while the read of whether the chain hands it over fails" failed. |
| `agentic mutate src/daemon/daemon-merge-pass.ts --timeout 0 --replace 'await fileReadAt(item.worktree' 'await fileAt(item.worktree' --replace 'if (error instanceof StageStopped) return false;' 'return false;' --replace 'if (error instanceof StageStopped) return false;' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-bring-up.test.ts"` | Three mutants, each `red`. |
| `agentic mutate src/daemon/base-bring-up.ts --timeout 0 --replace 'if (reads.hands !== true) return { merges: false, held:' 'if (reads.hands !== true) return { merges: false, personHold: "base", held:' --replace '    if (!reads.hands) return conflictHold(base, test.paths);\n' '    if (reads.hands !== true) return conflictHold(base, test.paths);\n' --tests "node scripts/test-in-electron.mjs --bail 1 test/base-bring-up.test.ts test/daemon-bring-up.test.ts"`, each pair's line end typed as a line end | Two mutants, each `red`. |
