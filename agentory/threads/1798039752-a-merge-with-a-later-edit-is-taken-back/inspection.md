# Inspection: 1798039752-a-merge-with-a-later-edit-is-taken-back

In the commands below, `<run>` is `node scripts/test-in-electron.mjs`, run in `apps/desktop` of the inspection's own clone at the audited commit. `<probe>` is a scratch test file of that clone, built on the world of `apps/desktop/test/merge-take-back.test.ts`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Each state of A2 and A3 fails against a take-back of `git merge --abort` alone | `trail/phases/phase-1.md` *What this phase found* | `<run> test/merge-take-back.test.ts`, with `takeMergeBack` made to run that command alone | holds: 49 of 58 cases fail, each state of the lists `REFUSED` and `DROPPED` among them, and all pass with the unit restored |
| A text written while the take-back runs is read again before git is asked | `trail/rounds/round-2.md` *Confirmations*, `round-1#1` | the same file, with the read after the staging taken out | holds: 2 cases fail, the one on a text another git stages among them |
| What stands is staged before git is asked | `trail/rounds/round-2.md` *Confirmations*, `round-1#1` | the same file, with the staging taken out | holds: 35 cases fail |
| A merge of another commit is left as it is | `trail/rounds/round-1.md` finding 4 | `<run> test/merge-pass-stages.test.ts`, with any merge under way taken back | holds: 1 case fails |
| The copies join the loss of a delete | `trail/rounds/round-1.md` finding 2 | `<run> test/worktree-loss.test.ts`, with the copies left out of the untracked files | holds: 1 case fails |
| A stage the daemon's end cut is read as cut with the clause after its failure | `trail/phases/phase-2.md` *What this phase found* | `<run> test/chain-restart.test.ts`, with the failure compared whole | holds: 1 case fails |
| The second removal of the copies is held by a case | `trail/rounds/round-1.md` finding 6 | `<run> test/daemon-merge-pass-left.test.ts -t "leaves no copy of a work item deleted"`, with that removal taken out | holds: the case fails, waiting for the removal |
| A start whose copy no stage can name is refused with the sentence that names it | `trail/phases/phase-2.md` *What this phase found* | `<run> test/daemon-merge-pass-left.test.ts -t "refuses the start that took a merge back"`, with the refusal taken out; then with the code whole and `resumeCut` begun 1.5 s later | does not hold for the case: it fails with the refusal taken out, but it also fails with the code whole where the start is slower. It reads the first `stopped`, which `chain/store.ts#chainRead` gives a stored running chain before the start took it up |
| The dialog of a delete names each text the copies hold | `changelog.md` *What stays* | `<probe>`: 600 texts in one copy, read by `keptTexts` and `readLoss` | does not hold: the loss lists 500 and counts 600, and the dialog says "and 100 more" |
| Owlery undoes only the merge it began | `changelog.md` *What stays* | `<probe>`: the handed merge is aborted, another party begins a merge of the same commit with its own message, and `afterMergePass` judges | does not hold: that merge was taken back, with a copy of what was written in it |
| Where `keptTexts` names none since the folder cannot be read, `dropCopies` leaves the copies | `apps/desktop/src/daemon/taken-back-copies.ts#keptTexts` | `<probe>`: two copies, the second with a folder nobody can read | does not hold: `keptTexts` named nothing, and `dropCopies` removed the first copy before it failed on the second |
| After a refused start that names a copy, the next start goes on | `changelog.md` *What changes* | `<probe>`: `takeBackHanded` twice, with a folder git cannot write in | does not hold where the take-back failed: both calls failed, each with a copy standing |
| Where Git cannot undo the merge, the message says why | `changelog.md` *What stays* | `<run> test/daemon-merge-pass-left.test.ts`, with the rested chain of the lock's case printed | does not hold while the chain rests: neither its sentence nor its stage's failure says that the merge stays or why |
| The copy holds each file of the merge that somebody changed | `changelog.md` *What changes* | `<probe>`: a file and a side of a conflict set back to what the branch holds | does not hold: neither was copied, and neither was lost, since the undo writes the same text |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The next start takes such a merge back without losing what the pass wrote, or says what the person does about it in words that name the files | `apps/desktop/src/daemon/merge-take-back.ts#takeMergeBack`, `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.takeBackHanded` | holds: the merge is taken back at the pass's end or at the next start, both texts stand in the copy, and a sentence names the files and the folder |
| A case with a file edited after its staging holds it | `apps/desktop/test/merge-take-back.test.ts`, the state "a resolution edited after it was staged"; `apps/desktop/test/daemon-merge-pass-left.test.ts`, the cases of A1, A7 and A8 | holds: each passed, and the state fails against `git merge --abort` alone |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, "The dialog of a delete does not name the copies it removes" | The dialog names them since round 1's fix, up to the 500 entries a list holds |
| `trail/phases/phase-2.md`, "a moment no case reaches, so nothing holds it", of the second removal | A case of `apps/desktop/test/daemon-merge-pass-left.test.ts` holds it since round 1's fix |
| `frame/design.md` *Scope* Out 1, "It is never taken back" | At a pass's end, a merge somebody else began of the same commit is taken back, with a copy |
| `frame/design.md` *Scope* In 6 and A11, on the dialog that names each text | A list of the loss holds 500 entries at most |

```aicd
target: 17255e1962e471b5adc498265a7dc05fc5a03517 against e3f1529eca830dca60802f87f2efa1a80c350fe6
Verdict: withheld reason: (1) no broad run at HEAD: `trail/gate.md` records a failed run at 17255e196 and no passed one. (2) `apps/desktop/test/daemon-merge-pass-left.test.ts`, the case "refuses the start that took a merge back with a copy no stage of the chain can name", reads the first `stopped` chain at `c.chain(w.a.id, "stopped")`, before the start it judges ended, so phase 2's claim does not hold for it; the daemon's sentence is true at that moment. (3) `changelog.md` line 16, `docs/product.md:242`, `docs/architecture.md:592` and both Korean editions say the delete's dialog names each text of the copies, and `worktree-loss.ts#cut` lists 500 entries and counts the rest. (4) The docstring of `taken-back-copies.ts#keptTexts` says `dropCopies` leaves the copies where the folder cannot be read, and it removes the readable copies, which no dialog named and no force was asked for. (5) `docs/architecture.md:589` and its Korean edition say the chain rests where a usage limit held the pass, but for a rewritten branch, and `daemon-merge-pass.ts#runMergePass` also stops it where a copy stands that no stage can name; `docs/architecture.md:592` and its Korean edition say that after five tries the sentence says why, and a chain that rests with no copy says nothing of it. (6) `changelog.md` holds four more sentences HEAD contradicts: line 14, "Owlery undoes only the merge of the base's commit that it began", since a merge somebody else began of the same commit is undone at a pass's end; line 15 and line 8, that the message says why the merge stays, since a chain that rests on a usage limit says nothing of it; line 8, that the copy holds each file somebody changed, since one set back to the branch's text is not copied; and line 9, "In that last case the next start goes on", since a start refused because the undo failed can be refused again.
```
