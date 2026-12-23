# Review round 3: 1798017254-a-cleared-inspection-whose-check-failed-says-so

```aicd
target: f3b987d60, fixes b5eeb6a87..f3b987d60
```

## Findings

This round found no false sentence and no wrong code, and leaves nothing open.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: with 55 failed jobs that wait, `inspection` among the run's, and one other failure, the two answers no longer stand apart, and the line names the other failure. The one state left, 50 or more other failed checks that fill the list, still says the check failed; the docstring of `inspectionApart`, H1, S16, both editions of `docs/architecture.md` and `changelog.md` name it.

```aicd
confirms: round-2#2
```
What holds: in both editions of `docs/design.md`, the sentence that says why a press is refused may name the cleared commit without the check, which includes the refusal GitHub gives.

```aicd
confirms: round-2#3
```
What holds: a merged and a closed pull request whose check failed read "Merged" and "Closed" on the line and "1 cleared" in the summary, and each sentence that says the two answers stand apart now names the open pull request.

What matched: the sentences the range adds or changes, in both editions of the documents, the docstrings and the frame, read against five states. Merged or closed: the condition excludes both. The head moved: the sentences name the head Owlery reads cleared, and the line then says "Check failed: inspection" alone. Waiting for a rerun: the sentences say that the check has not failed yet, with the one exception above. The window just connected: the failures it finds raise no notification and the line says them. A press GitHub refused: the refusal is GitHub's own sentence, which the documents except.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, the export `VIEWS` of `apps/desktop/test/screenshots.ts`, which stands for the reason round 1 gives.

## Nits

| What differs | Location |
|---|---|
| F4 ends "The condition on `checks` in H1 makes one answer of the two (S16)". H1 now reads the run in the list, and its last entry where the list does not hold the run, and no longer `checks`. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/grounding.md:19` |
| The opening definition says the check "failed at the same commit" and leaves out the open pull request, which H1, the rule it points to, states. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md:5` |
| The row `inspection-apart-line` says the line's second row says W1. The shot draws W1 cut by the row's width, "Check failed: inspection, t...". | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/design.md:82` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck. This round ran the logic file of the change alone. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the broad run |
| The words on a real pull request whose check failed at a cleared head. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/gaps.md` | the orchestrator, before the preflight |
| Whether "Merge" stays pressable, which Q1 leaves to a person with this build as its default. | `agentory/threads/1798017254-a-cleared-inspection-whose-check-failed-says-so/frame/questions.md` | a person |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts test/inspection-apart.test.ts`, in `apps/desktop` of a clone at the target. The first file gave `checksOf` and `inspectionCheckIn` rollups and printed what `inspectionApart`, the line and the summary say of a cleared work item. | 19 passed, the 18 cases and the probe. A waiting run cut from the list beside one other failure, and beside 49: not apart. Beside 50: apart, the exception. A run that failed and is cut behind 60 other failures: apart, rightly. Merged and closed: not apart. The head moved: not apart, the line "Check failed: inspection". |
