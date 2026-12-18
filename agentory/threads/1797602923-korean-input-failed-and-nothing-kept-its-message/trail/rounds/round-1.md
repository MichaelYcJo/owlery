# Review round 1: 1797602923-korean-input-failed-and-nothing-kept-its-message

```aicd
target: 80ecc2b51 against origin/release/v0.10.4
```

The round reviewed the branch against `origin/release/v0.10.4` at `180d4abe6`, its merge base, in a `git clone --no-local` of the worktree at `80ecc2b51`, made in the round's scratch directory, with `pnpm install --frozen-lockfile` run there. In this record `<clone>` is that clone's path. This is the first round, so no fact was carried from an earlier round. The build's mutation runs in `trail/phases/phase-1.md` were read as claims for the seams this round did not break itself, as the *Probes* rows and the confirmations below state.

## Findings

No finding.

## Confirmations

What matched: the change does what the issue asks of a work item that has no failure to read yet. #1517's first *Done when* item accepts "a run of the built-app layer that keeps the failure's message". Before this change no run outside the gate kept a message, and the gate kept file names alone (base `apps/desktop/scripts/test-failures.mjs`, read). Now every run of the launcher that ends with a failed file, a failed case or an unhandled error hands `apps/desktop/scripts/kept-failures.mjs#keep` each file, each case's full name and each error's message (`apps/desktop/scripts/test-failures.mjs:87`, `:121-135`), and the launcher names the run unless it holds the mark of a held turn (`apps/desktop/scripts/test-in-electron.mjs:223`). The second *Done when* item, the fix, waits on a run that fails the file. The diff closes no issue, which is what `docs/roadmap.md` *Releases and the tracker* asks where a *Done when* item stays unmet. Read.

What matched: what worked before still works. The gate's record keeps its shape and its keys, `reason`, `unhandled` as a count and `files` with case names (`apps/desktop/scripts/test-failures.mjs:97-111`), and a failure while the kept record is made cannot reach it, since each of the two writes has its own `try`. The split of `BuiltApp#loadedAnew` in `apps/desktop/test/built-app.ts:547-559` gives `evaluate` and `until` the same words as before for each of the three outcomes, true, false and unreadable (`:533`, `:630`). `Typing#endedFromOutside` now answers false on a page loaded anew, where it threw before, and `deliver` then says that the page loaded anew through `Typing#conditions` (`apps/desktop/test/korean-pane.ts:170-182`). The version move matches the earlier moves: `.github/workflows/owlery-inspection.yml:38-43` names 0.10.4 in the step's name and both `--branch` lines, which `apps/desktop/src/daemon/records-place.ts#pinnedVersion` reads as one version, and `git ls-remote` showed `release/v0.10.4` on `origin` and no tag `v0.10.4` yet, so the step's second clone serves until the tag exists. Read, and executed (`git ls-remote --heads --tags origin`).

What matched: the tests protect the change at the seams the diff touches. The round broke three seams in its clone, one at a time, and each break failed a case (*Probes*): the launcher naming no run, the launcher naming a run under the mark of a held turn, and the reporter leaving the run's variable in the environment its workers inherit. The third break also failed the held-turn case, because a launcher a case starts would pass the inherited variable through. So each of the two guards has its own case. The phase record's mutation runs cover the seams this round did not break: the gate's record split into `writeGate`, `Typing#conditions` against the page, and `BuiltApp#loadedAnew` against `apps/desktop/test/built-app-navigation.test.ts`. Executed for the three breaks, and read as the build's claim for the rest.

What matched: the new case of `apps/desktop/test/korean-input.test.ts:127` and the assertions added to the two cases at `:154-155` and `:167-168` drive the built app. They were read as `skills/code-review/when-a-case-acts.md` states. Each reads the page's count of blurs and its reload mark after `Received#next` has waited for the line's bytes through the harness's wait, and the blur each count stands on happened before those bytes were sent. No act or read of them stands on a state the app reaches in its own time. Read.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed one line, `paired` for `apps/desktop/test/test-failures.test.ts:98` and `:158`. The two cases stand. The first holds that a case of a run does not see `OWLERY_TEST_FAILURES`, and the second that it does not see `OWLERY_KEPT_RUN`. Each test file names a different variable through `seenFile`, and the round's break of the second guard failed the second case alone, not the first. Executed.

One subject: `apps/desktop/test/built-app.ts` The notice read "apps/desktop/test/built-app.ts: 805 lines, past the guide of 800, and 801 at the merge base with origin/release/v0.10.4." The file still holds one subject, the harness that starts and drives the built app. The four lines the diff adds split that harness's own reading of a page loaded anew into a public answer and the words its failed calls add.

## Nits

| What differs | Location |
|---|---|
| The changelog says a kept record "goes 14 days after it was written". `apps/desktop/scripts/kept-failures.mjs#removeOld` removes it at the first run that keeps a record after those 14 days, so on a machine where no run fails, the record stays longer. | `agentory/threads/1797602923-korean-input-failed-and-nothing-kept-its-message/changelog.md` *Each run of the suite that fails keeps its failures* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the typecheck and the documents' leg pass at the target. The round ran only its three breaks. `gaps.md` labels the broad gate unverified and names the orchestrator, and that label is honest. | `agentory/threads/1797602923-korean-input-failed-and-nothing-kept-its-message/gaps.md` *Not verified* | The orchestrator, by the `Broad gate` command of `agentory/config.json` |
| Which case of `apps/desktop/test/korean-input.test.ts` fails beside the suite's other runs, and with what message. Phase 1's four bounded runs failed none, so the issue stays open with `Part of #1517`. | `frame/questions.md` Q1 | The release's later runs of the built-app layer, read by the orchestrator from their kept records |

## Probes

| Command | Result |
|---|---|
| In `<clone>/apps/desktop/scripts/test-in-electron.mjs:223`, the condition replaced by `false`, then from `<clone>/apps/desktop`: `node scripts/test-in-electron.mjs test/test-failures.test.ts test/test-failures-record.test.ts test/kept-failures.test.ts` | 1 of 18 cases failed: `test-failures.test.ts` "keeps the run's failures with their messages in the shared git folder, …", with `ENOENT` at the kept folder. Restored. |
| In the same line, the condition replaced by `true`, then `node scripts/test-in-electron.mjs test/test-failures.test.ts` | 1 of 5 cases failed: "keeps no record of its failures, as a launcher a case of a run starts holds the mark of a held turn", whose inner run printed a kept record's path. Restored. |
| In `<clone>/apps/desktop/scripts/test-failures.mjs:63`, `delete env[KEPT_RUN];` taken out, then `node scripts/test-in-electron.mjs test/test-failures.test.ts test/test-failures-record.test.ts` | 3 of 14 cases failed: `test-failures-record.test.ts` "takes the run's variable out of the environment it was given, …", and `test-failures.test.ts` "keeps no record of its failures, as a launcher a case of a run starts holds the mark of a held turn" and "gives its cases no run of its own, …". Restored, and `git status --porcelain` in `<clone>` printed nothing. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, from the worktree's top | Exit 0, one line for `apps/desktop/test/built-app.ts` (*Confirmations*) |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, from the worktree's top | Exit 0, one `paired` line (*Confirmations*) |
