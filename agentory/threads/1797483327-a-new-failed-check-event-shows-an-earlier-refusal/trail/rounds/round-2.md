# Review round 2: 1797483327-a-new-failed-check-event-shows-an-earlier-refusal

```iadd
target: 615deae92, fixes d1c2d3c62..615deae92
```

This is a verifying round. Round 1 left one `should` open, finding 1, and one nit on `changelog.md`. The orchestrator corrected the frame in `13d79bddf`: a correction row of `frame/plan.md` *Judgments of the run*, and both `to:` lines of `frame/design.md` `## Rule changes` rewritten in place. Fix pass 1 then closed finding 1 `fixed 883bf31f9`, which rewrote the last sentence of the row "A failed check's output" in `docs/design.md` and `docs/design.ko.md` and the first entry of `changelog.md`. The round opened round 1's record first, then read issue #1350 through `gh issue view 1350` (no comments on 2026-12-17), `routing.md` and the fix diff. It read the diff against the code the new sentence describes: `apps/desktop/src/daemon/check-failures.ts`, the watch's waits in `apps/desktop/src/daemon/daemon-pull-request.ts`, the constants in `apps/desktop/src/daemon/github.ts`, the row's output in `apps/desktop/src/renderer/view/facts.ts`, and the cases of `failuresAfter` in `apps/desktop/test/check-failures.test.ts`. Then it read the work item's records at the target, the correction row first.

The fix diff changes no file under `apps/` (`git diff --name-only d1c2d3c62 615deae92` lists `docs/design.md`, `docs/design.ko.md` and four records of the work item). So the round carried round 1's answers on the window's code as coordinates. These are where the key stands (`apps/desktop/src/renderer/view/facts.ts:265`), where a refusal is held (`apps/desktop/src/renderer/check-output.ts:61-63`), and the press's seam (`apps/desktop/src/renderer/column.ts:358`). It did not re-derive them, because the code they name is the same at this target. `agentory/parity.json` is not declared, so no comparison with an original was owed.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the row "A failed check's output" now states the daemon's behaviour in both of its cases, in both editions (`docs/design.md:525`, `docs/design.ko.md:525`). The first clause says that a later failure is another one where Owlery read the check running again, or passed, between two failures at the same head. `failuresAfter` in `apps/desktop/src/daemon/check-failures.ts:50-56` keeps a stored event only where the read lists its check failed at the same head. A read that lists the check `pending` or `passed` lets the event go, and the next read that lists it failed makes a new event with that read's time as its `since`. The case at `apps/desktop/test/check-failures.test.ts:39` holds this. The window's key then parts the two events by `since` (`apps/desktop/src/renderer/view/facts.ts:265`). The second clause says that a check that runs again and fails again between two of Owlery's reads stays the earlier failure, with what was read of it. The same function keeps the stored event with its `since` and its `output` (the case at `apps/desktop/test/check-failures.test.ts:32`), so the window's held text or refusal, keyed by the same `since`, stays under the row. The sentence names no wait, so it holds at both of the watch's waits: `PR_POLL_MS`, thirty seconds, while checks run or the head is not the pushed one, and `PR_REST_POLL_MS`, five minutes, otherwise (`apps/desktop/src/daemon/daemon-pull-request.ts:453`, `apps/desktop/src/daemon/github.ts:65-68`). The other reader of `failuresAfter`, the find of a pull request at `apps/desktop/src/daemon/daemon-pull-request.ts:655-678`, passes no stored events, because it runs only for a work item that stores no pull request. So no earlier failure stands there for the second clause to keep. The Korean edition says the same two clauses. `node scripts/documents-check.mjs` exited 0 at the target (executed). The finding's two searches print nothing at the target (executed, `## Probes`). The fix did not replace a mechanism, the defect is not a race, the finding's block holds no `recurs:` line, and no mutation run was owed, so the fix owed none of the lists of `skills/implement/fix-pass.md` *A fix covers the class, not the coordinate*. Its `answer:` names each place the finding's fenced block named.

```iadd
confirms: round-1#1
```
What holds: the frame's `## Rule changes`. The two `to:` lines at `frame/design.md:89` and `:94` end with the sentences the docs now hold, and each equals the text standing at `docs/design.md:525` and `docs/design.ko.md:525`. The correction row at the foot of `frame/plan.md` *Judgments of the run* opens with `Which frame statement this corrects:`, names both operations and states the same sentence. So a reader of the frame meets the condition both in the row and in the operation, and neither restores the old wording.

What matched: round 1's nit on `changelog.md`. `changelog.md:5` no longer says the later failure's row holds no sentence until the press. It now names the sentence for an unread output, which `apps/desktop/src/renderer/view/facts.ts:264` gives, and the case of a check that runs again and fails again between two reads.

What matched: whether the change does what the issue asks, and whether what worked before still works. The fix diff changes no code, so round 1's answers on both questions stand at this target. The target differs from round 1's only in `docs/design.md`, `docs/design.ko.md` and the work item's records. The issue asks that a refusal show on the event whose read met it alone. The row now says which failures are one event, and the daemon keeps them so.

What matched: the seams the fix diff touches. The fix diff touches no code, so it has no seam to break and owes no break.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1." The diff does not change the `File length` key of `agentory/config.json`.

The case candidates, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, printed no line and exited 0, so no case of the change is a candidate to judge. The fix diff adds no case, so no new case is read against its group and none drives a window or a process.

The suite keeps the label the phase gave it: no record of the fix pass says the suite passed, and the broad gate is the orchestrator's.

## Nits

| What differs | Location |
|---|---|
| G2 ends "So the check that runs again and fails again at the same head gives a second event, whose output the daemon reads anew", with no condition. G8 of the same section, and the rule the correction row now states, give that result only where a read saw the check running again or passed between the two failures. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/frame/design.md:17` |
| The changelog says the later failure's row "ends with "Show output", or says that Owlery has not read its output yet". Where GitHub gave no text of the later failure (`none`), the row ends with nothing (`apps/desktop/src/renderer/view/facts.ts:263`), as the row of `docs/design.md:525` says. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Done when's run on the real path, with a check run again on GitHub, which `gaps.md` `## Not verified` names. Carried from round 1, and still open at the target. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/gaps.md` `## Not verified` | the orchestrator |
| Whether the screenshot run fails when the press in `apps/desktop/src/renderer/column.ts:358` passes another `since`. This is round 1's row, carried as it stands; the spawn prompt says this round need not run it. | `apps/desktop/src/renderer/column.ts:358`, `apps/desktop/test/screenshots-check.ts:70` | the orchestrator |
| Whether the shots of the view `pull-request-comments` show the row as S9 states. Carried from round 1; this round did not open the images either. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/screenshots/` | the inspector |

## Probes

| Command | Result |
|---|---|
| `git grep -n -F "fails again at the same head" -- docs apps/desktop/src`, round 1's `evidence: executed` search | no line, exit 1 |
| `git grep -n -F "같은 head에서 다시 실패하면" -- docs`, round 1's second search | no line, exit 1 |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` | named no file, exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` | no line, exit 0 |
