# Review round 3: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

```iadd
target: aed749aed, fixes afc9448b9..aed749aed
```

This is a verifying round. It reviewed the diff of round 2's fix pass and the code that diff calls. The range runs from the orchestrator's repair of the rule's wording `0180f3712`, through the fix `950315d34`, the deletion case `eb8619ad5` and `d9603a0aa` and the closing memo `a14eb21c9`, to the close `aed749aed`. The range holds no merge of the base. Stage 1 read the record of round 2, issue #1083 with its two comments, `routing.md`, and then the fix diff, before any other record of the work item. The round ran in a clone of the branch at the target, with the worktree's dependency folders copied in.

Carried from rounds 1 and 2, and not re-established: where the save, the worktree's turn and the chain's start live; round 2's confirmations of round 1's findings 1, 2, 4, 5 and 6, whose code the fix diff does not change; and round 1's judgments of the lines that the two commands of `CLAUDE.md` *Review* print for files the fix did not change. Every verdict below was reached at this target.

## Findings

This round opens no finding. No finding of this round stands in `whyReadOnly`, so the chain round-1#3, round-2#1 gains no third finding.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `hand-save.ts#whyReadOnly` (`:92-114`) no longer rebuilds the volume's comparison. A part its folder lists under no name equal in Unicode's composed form (NFC), and that `lstat` still finds, reads as named in other letters. So the volume's own case folding decides, and the long s (U+017F) is one case of it. The round read the answer's claims as claims against the fix diff and the unit at the target, for each list `skills/implement/fix-pass.md` has the fix owe.

The fix replaced a mechanism. The replaced lines handled four inputs: a part listed in the same composed form, a part listed in other letters, a part no entry answers, and a folder that cannot be listed. The fix keeps each of them, and the case at `hand-save.test.ts:149` holds each of them. The answer names one dropped item: on a volume that tells case apart, a part that differs from a listed name in case alone and names no file used to be refused as other letters, and now ends the check. The round judged that item by reading the code, and found no defect in it. On such a volume that path names no file, so nothing can be written through it. `saveFile` takes `lstat` of the whole path before any write and refuses a path that holds no file with "is no file now" (`hand-save.ts:297-298`). The read finds no bytes, so `file-reads.ts:270` calls no `editOf` and the answer carries no `edit`. The path cannot reach a closing record either, because on that volume `INSPECTION.md` is a separate name, and `chain/step.ts#closingRecord` and git read it as one. The refusal is now said by the truer sentence.

The fix makes one new decision of its own. An entry made between the listing and `lstat` reads as other letters. That refusal errs on the safe side, and the next read clears it.

The answer lists the paths into the unit and out of it, which round 2's finding owes because it carries a `recurs:` line. Into the unit: `editOf`, reached from `file-reads.ts#readWorktreeFile`, and `saveFile` (`hand-save.ts:143`, `:301`). Out of it: each `return`. The round read each against the case the answer names in `hand-save.test.ts`, and found each case there: the cases at `:113`, `:131` and `:149`.

The mutation run named in the answer was run again with the same three replacements, and no mutant survived (`## Probes`). The long s case was shown red against the code before the fix with `agentic red`. It failed at `hand-save.test.ts:163` and nowhere else, receiving null for the read-only sentence (`## Probes`).

Round 2's evidence was re-run in a wider form. Round 2's probe tried eleven spellings. This round's probe tried every spelling of `inspection.md`, `trail/gate.md`, `.git` and `agentory` that replaces one character with a code point of the Basic Multilingual Plane above U+007F: 2,027,520 spellings in all. The volume opened one of them, the long s spelling, and `editOf` read it as read-only. Its save was refused, and `inspection.md` stayed unchanged (`## Probes`). The probe is a sample: it tries no spelling that replaces two characters, or one character by two. The fix does not depend on the sample, because it asks the volume.

What matched: whether the change does what the issue asks. The fix diff keeps both *Done when* items as rounds 1 and 2 read them. A closing record named by any spelling the volume opens is now read-only and its save is refused, which is the part of E3 and E20 that round 2 found open.

What matched: whether what worked before still works. Executed in `apps/desktop` of the clone at the target: `hand-save.test.ts` and `daemon-hand-save.test.ts`, 2 files and 25 cases passed, and `file-edit.test.ts` with `OWLERY_BACKGROUND=1`, 18 cases passed. The archive case, whose request helper `asked` the fix moved up to the `describe`, is among the 18.

What matched: whether the tests protect the change. The fix diff splits no module, and it removes, moves or narrows no case's assertion. The helper `asked` moved from the archive case to its `describe` unchanged, and the archive case still calls it. So the diff touches no seam that owes a break. The new deletion case at `file-edit.test.ts:666` holds a fact that the archive case does not hold. Both cases reach the same two lines, `renderer.ts:372` and `file-edit.ts:389`. But only the deletion case reads the lists that the daemon sends after a `deleteWorkItem`. A daemon whose delete stopped sending the lists, or a `forgetEdits` given the archived work items as well, would leave one of the two cases green. That case passes alone, and it passes after the case before it, which leaves the worktree renamed away. With the call at `renderer.ts:372` taken out, it fails at `:694`, the read after the delete (`## Probes`). `forgetEdits` runs inside `takeLists` before the sidebar is drawn (`renderer.ts:367-372`), so the case's wait for the line to go cannot pass before the release.

The rule's `to` that `0180f3712` rewrote in `frame/design.md` `## Rule changes`, with its Korean twin, matches the code at the target. `daemon-hand-git.ts:123` runs the push in the worktree's turn, so it runs after the chain's checks. `HandGitSubject` refuses the save, the stage, the unstage and the commit in that turn while the chain runs. The correction row of 2026-12-13 for round 2's nit says the same.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` names `index.html` at 1740 lines, `renderer.ts` at 840 and `screenshots-views.ts` at 959, the same counts as at round 2's target. The fix diff changes none of the three files, so round 1's judgment of each carries.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` prints the same 2 `gated` and 15 `unreached` lines as at round 2's target. None names a file the fix diff changes, so round 1's judgment of each carries. No line names the deletion case or the changed case of `hand-save.test.ts`.

The suite's label is honest. `gaps.md` *Not verified* still gives the whole suite to the orchestrator's first broad gate, and no record of the fix pass calls the suite passed.

This round leaves nothing open. The next steps are the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Nits

| What differs | Location |
|---|---|
| The row of the press of "Close Window" in the app as it ships now gives the run to a person, at the release's typed run of the editor. Phase 3's *Verified by* cell gives E15's runs to the build's cases on the built app, and names no person and no act after the merge. `docs/architecture.md` *Measure before building* grounds the row's party, so the cell is what differs | `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md:9` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck at the target | `agentory/config.json` *Broad gate* | the orchestrator, at the first broad gate |
| A press of "Close Window" in the app as it ships, over a kept edit | `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md:9` | the person who takes the release's typed run of the editor, whom the orchestrator names in the release's report |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/hand-save.test.ts test/daemon-hand-save.test.ts`, in `apps/desktop` of the clone at the target | 2 files passed, 25 cases, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`, in `apps/desktop` of the clone at the target | 1 file passed, 18 cases, exit 0 |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --testNamePattern=once.it.is.deleted`, in `apps/desktop` of the clone | the deletion case alone passed, 17 skipped, exit 0 |
| `agentic red --from 0180f3712 --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --testNamePattern='only the volume'" src/daemon/hand-save.ts`, in `apps/desktop` of the clone | `agentic red: red (exit 1 with the paths as 0180f371 holds them, exit 0 at HEAD aed749ae ...)`, failing at `hand-save.test.ts:163`, expected the long s's read-only sentence, received null |
| `agentic mutate src/daemon/hand-save.ts` with `--replace 'if (found) return' 'if (false) return'`, `--replace '      () => true,' '      () => false,'` and `--replace '      () => false,' '      () => true,'`, `--tests "node scripts/test-in-electron.mjs test/hand-save.test.ts"` | `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict` |
| `agentic mutate src/renderer/renderer.ts --replace '  forgetEdits(held.workItems);' '' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --testNamePattern=once.it.is.deleted"` | `red: the cases failed against the mutation (exit 1)`, at `file-edit.test.ts:694`, expected 0, received 1 |
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`, run once in `apps/desktop` of the clone. On a work item made by `branchedWorktree`, it replaces each character of `inspection.md`, `trail/gate.md`, `.git` and `agentory` with each code point from U+0080 to U+FFFF outside the surrogates. It reads `editOf` for each spelling that `lstat` finds, then saves the long s spelling | `tried 2027520 spellings; the volume opened 1: agentory/threads/1-item/in` U+017F `pection.md`; `editable among them: 0`; the save was refused and `inspection.md` read "the verdict"; exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the worktree's top, base `5b07cff9e` | `index.html` 1740 from 1710, `renderer.ts` 840 from 836, `screenshots-views.ts` 959 from 954, each past the guide of 800 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the worktree's top | 2 `gated` lines and 15 `unreached` lines, the same as at round 2's target |
