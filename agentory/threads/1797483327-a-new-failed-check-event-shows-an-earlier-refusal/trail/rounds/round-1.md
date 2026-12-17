# Review round 1: 1797483327-a-new-failed-check-event-shows-an-earlier-refusal

```iadd
target: d1c2d3c62 against origin/release/v0.10.1
```

The round read issue #1350 through `gh issue view 1350` (no comments on 2026-12-17), `routing.md`, and the diff of `apps/desktop/src`, `apps/desktop/test` and `docs` from the merge base `59a1f079e` to `d1c2d3c62`, with the code it calls in `apps/desktop/src/daemon/check-failures.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/renderer/renderer.ts` and the screenshot views of `apps/desktop/test/screenshots-check.ts`. It reached the answers of stage 1 before it opened the work item's other records. No earlier round stands, so the round carried no fact from one. `agentory/parity.json` is not declared, so no comparison with an original was owed.

## Findings

### 1. `docs/design.md` now says a check that fails again at the same head is always a new failure, and the daemon keeps it as the old one when no read saw the check run again

```iadd
severity: should
kind: acted-on record
location: `docs/design.md:525`, `docs/design.ko.md:525`, `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/frame/design.md:89-94`
evidence: read `apps/desktop/src/daemon/check-failures.ts:50-56`, `apps/desktop/src/daemon/daemon-pull-request.ts:453`, `apps/desktop/src/daemon/github.ts:65-68`; executed `git grep -n -F "fails again at the same head" -- docs apps/desktop/src` and `git grep -n -F "같은 head에서 다시 실패하면" -- docs`
```

Why it matters: the operation of `frame/design.md` *Rule changes*, which the build wrote into both editions of `docs/design.md`, ends the row "A failed check's output" with the sentence "Where the check runs again and fails again at the same head, the new failure is another one, and nothing read of the earlier failure stands under its row." The daemon does not keep that rule in every case. `apps/desktop/src/daemon/check-failures.ts:50-56` keeps a stored event of the same name at the same head, with its `since`, its output and its text, whenever a read lists the check failed. While a pull request's checks do not run, the watch reads it every `PR_REST_POLL_MS`, five minutes (`apps/desktop/src/daemon/daemon-pull-request.ts:453`, `apps/desktop/src/daemon/github.ts:68`). A check a person runs again on GitHub that fails again inside that wait is read failed at both reads. It stays one event with the earlier failure's `since`, and the window still shows the earlier failure's refusal or text under its row. The frame names this case itself (G8, *Scope* out item 1) and leaves it to a follow-up, but the rule it wrote states the opposite with no condition. A later framer, proofer or inspector holds the code to `docs/design.md`, and a person reading the row is told something the release does not do. A check that runs for under five minutes, as a lint job does, is the common case of a rerun, not a corner of it.

The search `git grep -n -F "fails again at the same head" -- docs apps/desktop/src` printed `docs/design.md:525` alone, and the Korean search printed `docs/design.ko.md:525` alone. A search on the words is a sample: a statement of the same fact in other words can escape it. The `since` description in `apps/desktop/src/shared/protocol-github.ts` speaks of events, which the daemon makes, and holds as it stands. The fix keeps the rule's subject, the window's key, and names the condition under which the daemon makes the second failure another event. The frame's `## Rule changes` `to:` lines take the same text, so the next reader of the frame does not restore the old wording.

```markdown
docs/design.md, the row "A failed check's output", the last sentence:
Where Owlery reads the check running again, or passed, between two failures at the same head, the later failure is another one, and nothing read of the earlier failure stands under its row; a check that runs again and fails again between two of Owlery's reads stays the earlier failure, with what was read of it.

docs/design.ko.md, the same row, the last sentence:
두 실패 사이에 Owlery가 검사가 다시 도는 것이나 통과한 것을 읽었으면 같은 head의 뒤 실패는 다른 실패이고, 앞의 실패에서 읽은 것은 그 행 아래에 서지 않습니다. Owlery가 두 번 읽는 사이에 검사가 다시 돌아 다시 실패하면 그 실패는 앞의 실패로 남고, 앞에서 읽은 것도 함께 남습니다.

frame/design.md, `## Rule changes`: each `to:` line ends with the sentence above of its edition, in place of the sentence that opens "Where the check runs again" and "검사가 다시 돌아".
```

```iadd
verdict: fixed 883bf31f9
answer: Wrote the paste-ready sentences into the row "A failed check's output" of `docs/design.md` and `docs/design.ko.md`, to the `to:` lines of `frame/design.md` `## Rule changes` as the orchestrator's correction row (commit `13d79bddf`) states them, and ran `node scripts/documents-check.mjs`, which passed (8 documents, each with its Korean twin). The finding's two searches, `git grep -n -F "fails again at the same head" -- docs apps/desktop/src` and `git grep -n -F "같은 head에서 다시 실패하면" -- docs`, print nothing at the fix commit. The round's nit on `changelog.md` is corrected in the same commit: the later failure's row holds nothing read of the earlier one, ends with "Show output" or says that Owlery has not read its output yet while the daemon has not, and the entry names the case of a check failing again between two reads.
```

## Confirmations

What matched: the change does what the issue asks. A refusal now stands only under the row of the event whose press met it: `apps/desktop/src/renderer/check-output.ts:61-63` holds the refusal with the pressed row's `since`, and `apps/desktop/src/renderer/view/facts.ts:265` places a read under a row only where the work item, the check's name, the head and `since` all agree. The case "shows no refusal and no text of an earlier event under the row of the check's later failure at the same head" of `apps/desktop/test/view-check-output.test.ts` holds it, and it failed when the round removed the `since` comparison (executed, `## Probes`).

What matched: what worked before still works. A read of the row's own event, and a read of another work item, check or head, give the same results as at the base, which the unchanged assertions of `apps/desktop/test/view-check-output.test.ts` hold. An answer of a daemon of an earlier build, which carries no `since`, is held for the pressed row (`apps/desktop/src/renderer/check-output.ts:48`). The daemon's answer still finds its event by the name alone (`apps/desktop/src/daemon/check-output.ts:248`), and a race between a press and a second failure places the text under the failure it was read of (read).

What matched: the tests protect the change. The seams the diff touches are the daemon's answer to the protocol (`apps/desktop/src/daemon/check-output.ts:254`), the window's take of the answer and of a refusal (`apps/desktop/src/renderer/check-output.ts:48`, `:63`), the key in `apps/desktop/src/renderer/view/facts.ts:265`, and the press in `apps/desktop/src/renderer/column.ts:358`. The build's mutation runs in `trail/phases/phase-1.md` hold the first three, and the round ran the key's break again (executed, `## Probes`). The press's seam is held by the screenshot run alone. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/column.ts` names only built-app files and four files that read the tree as text, and no built-app file presses a failed check's "Show output" (executed: `grep -rln "check-says\|CHECK_OUTPUT_SHOWS" apps/desktop/test`, which printed `apps/desktop/test/screenshots-comments.ts`, `apps/desktop/test/screenshots-check.ts` and `apps/desktop/test/view-check-output.test.ts`, the last a file of the layer `logic` that draws no row). By reading, a press that passed another `since` would hold the refusal under no row, and the leave of the view `check-failed` waits for that refusal under the row (`apps/desktop/test/screenshots-check.ts:69-70`), so the screenshot run fails on the break. The round's run of that break did not start (`## Probes`). The screenshot run is owed by any change of `apps/desktop/src/renderer/` (`frame/design.md` G11), so the seam has a case that runs where it changes, and the round opens no finding on it.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1."

The case candidates, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, printed no line and exited 0, so no case of the change is a candidate to judge.

Each new case was read against its group in `apps/desktop/test/view-check-output.test.ts`. The case of a later failure at the same head adds the refusal of an earlier event (S1), which no other case holds; its second assertion, a text of the earlier event, repeats the line the diff added to the case "places what the window read under the row of its own event alone" (`apps/desktop/test/view-check-output.test.ts:102` and `:110`). The case "holds a text for the event the daemon answered" adds S4; its second half repeats the refusal case above it. The case of a daemon of an earlier build adds S6. Each stands, and the repeated assertions are no finding.

The phase record says of `test/usage-panel.test.ts`, which failed once in `test:app`, that "The phase changes nothing the case reads". `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/column.ts` names that file among the readers, as it names every built-app file for a path the app's bundle reaches (`docs/testing.md` *The runs of a work item*). The broad gate runs it, so the claim holds no step back, and the round opens no finding on it.

The suite stands labelled as the phase left it: the phase's runs are named with their results, the one failure of `test:app` among them, and no record says the suite passed. The broad gate is the orchestrator's.

## Nits

| What differs | Location |
|---|---|
| The changelog says the later failure's row "holds no sentence and no text until the person presses it"; while the daemon has not read the later failure's text, the row holds the sentence "Owlery has not read the output of this check yet." (`apps/desktop/src/renderer/view/facts.ts:264`). | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/changelog.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Done when's run on the real path, with a check run again on GitHub, which `gaps.md` `## Not verified` names. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/gaps.md` `## Not verified` | the orchestrator |
| Whether the screenshot run fails when the press in `apps/desktop/src/renderer/column.ts:358` passes another `since`, which the round read and did not run (`## Probes`), and which `gaps.md` `## Not done` names. | `apps/desktop/src/renderer/column.ts:358`, `apps/desktop/test/screenshots-check.ts:70` | the orchestrator |
| Whether the shots of the view `pull-request-comments` show the row as S9 states; the round did not open the images. | `agentory/threads/1797483327-a-new-failed-check-event-shows-an-earlier-refusal/screenshots/` | the inspector |

## Probes

| Command | Result |
|---|---|
| The key's `since` comparison removed from `apps/desktop/src/renderer/view/facts.ts:265`, then `node scripts/test-in-electron.mjs test/view-check-output.test.ts test/view-facts.test.ts` in `apps/desktop`; restored after | exit 1: two cases of `test/view-check-output.test.ts` failed, "places what the window read under the row of its own event alone" on the text and "shows no refusal and no text of an earlier event under the row of the check's later failure at the same head" on the refusal; `test/view-facts.test.ts` passed |
| The press's `since` replaced by `0` in `apps/desktop/src/renderer/column.ts:358`, then `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOTS=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots node scripts/test-in-electron.mjs test/screenshots.test.ts` in `apps/desktop`, `<scratch>` being the round's scratch directory; restored after | not run: the launcher waited 33 minutes for the machine's slots while other worktrees' whole suites held them, and the round stopped its own run before the app was built. No case ran against the break |
