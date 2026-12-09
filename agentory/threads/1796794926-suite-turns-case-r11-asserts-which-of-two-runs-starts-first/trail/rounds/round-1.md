# Review round 1: 1796794926-suite-turns-case-r11-asserts-which-of-two-runs-starts-first

```iadd
target: b855c6b8 against origin/release/v0.6.0
```

The round reviewed the branch against the release branch at the merge base `d6ed2368`. The code change is `ec43f5c7`, which changes R11 of `apps/desktop/test/suite-turn.test.ts` and nothing else. The records are those of `c5433929`, `c9fd4d48`, `5ef072e9` and `b855c6b8`. No earlier round exists, so nothing was carried from one. Two facts were carried from the build's records and not re-run: the six mutants and the six forced-order runs of `trail/phases/phase-1.md`. This round weighed what each of them shows by reading the stand-in and the launcher, below. Every verdict below was reached at `b855c6b8`.

## Findings

No finding.

## Confirmations

What matched: the new read cannot race on the launcher's order, on any machine where `ROOM` holds. Run b frees no slot before the read, and neither does run c. Each launcher frees its slots only after `runVitest` returns (`apps/desktop/scripts/test-in-electron.mjs:224-226`). Each stand-in returns only once its `<mark>.go` stands (`apps/desktop/test/suite-turn.test.ts:159`), and the case writes `b.go` and `c.go` at `:434`, after the read at `:432-433`. While run b waits, it binds every free slot (`apps/desktop/scripts/suite-turn.mjs:350-363`), so it holds `CORES - WHOLE` of them. It frees the turn only once it holds `WHOLE` (`:343`, `:391`). Run c binds the turn only after that, and then takes one of the `CORES - WHOLE` slots left, which is at least one because `WHOLE < CORES`. To reach `WHOLE`, run b needs `2 * WHOLE - CORES` of run a's slots. Run a lets go of all of its slots in one synchronous loop and then exits (`suite-turn.mjs:298-301`, `test-in-electron.mjs:225-226`), so no slot of run a stands when run c binds. On the hosted `unit` job (`.github/workflows/check.yml:108`, `macos-latest`, 3 cores, `WHOLE` 2 by `apps/desktop/scripts/layers.mjs:43-44`), run b holds 1 slot while it waits, then takes 1 of run a's 2, and run c takes the last. On 12 cores the counts are 4, 4 more, and 1 of the 4 left. A port nobody listens on refuses the connection, and `lineOn` then gives `undefined`, which counts for neither run. Read, and executed: five runs of R11 at HEAD on 12 cores all passed (`## Probes`).

What matched: `later.said()` is read after the `await` of the holders' lines (`suite-turn.test.ts:432-433`). The test process has therefore read run c's error output, "starts after …" among it, before it compares the sentences. The case before the change read `later.said()` with no `await` after `c.started`. So the change narrows that window and opens none. Read.

What matched: the crafter's mutant 6 depends on timing, as `trail/phases/phase-1.md` says. Without the wait at `:430`, the read begins in the same turn of the event loop that writes `a.go`. Run a's stand-in looks for `a.go` only every 50 ms (`:159`), so the read almost always comes before run b has bound its slots. That red is likely in nearly every run and is not proved for every run. The phase record claims no more than that. The wait the mutant removes is the one the read needs, and that need is shown by reading. Read.

What matched: the forced-order evidence shows what the frame claims for the changed case. The forcing line went before `: > "$mark.started"` (`suite-turn.test.ts:158`). With `FORCE_SLOW=b`, run b's start mark comes about 1 s after run c's, so run c's stand-in marks its start first. The changed R11 passed then, because its read asks the launchers' slot ports and never the stand-ins' marks. With `FORCE_SLOW=c`, run b's start mark comes first. The frame's acceptance row *Either order of the starts passes* asks for those two runs, and for the unchanged case red under b's delay with the hosted value, which `trail/phases/phase-1.md` records. The phase record also says the unchanged case passed under `FORCE_SLOW=c` "because b then marks first". The forcing did not make that happen. The old case's test of `b.started` stands at `:156`, before the inserted line, so the delay under `FORCE_SLOW=c` came after run c had already tested `b.started`. The old case's pass there was the unforced order, as in G2's 20 unforced runs. This is the build's account in a phase record, which no later step acts on, so it grounds no finding. Read.

What matched: G4 of `frame/design.md` holds at HEAD. This round re-derived the class by reading each case of `the launcher's slots` (`suite-turn.test.ts:216-594`) and R11 of `apps/desktop/test/suite-turn-slots.test.ts:261-280`, for every read of one run's state against another run's event. The case at `:511-532` hands `AFTER: "a.ended"` to run b. Run a's launcher waits for its stand-in to exit before it frees its slots, and run b's stand-in starts only once run b holds them. R10 (`:399-417`) names the holders in the order of the slot ports, and run a bound the lowest ports first. A4, R10, "starts when the holder is killed" and "leaves nothing where a waiting run is ended" read a mark as absent only for a run blocked on a port or on its go file. The two cases that read which run went first (`:442`, `:534`) accept either run. In `suite-turn-slots.test.ts`, `order.push("second")` runs in a microtask of the turn of the event loop that frees the turn's port. The third call binds the turn only after the close event of its connection, which is I/O. At HEAD, R11's new read reads launcher state alone, and the class has no member that no code orders. Read.

What matched: *Scope* items 1, 2 and 3 of `frame/design.md` are kept at `suite-turn.test.ts:419-433`. `AFTER: "b.started"` and the read of `c.after` are gone. The first claim at `:428` is unchanged. The new name and the comment at `:431` claim no order of vitest starts. `AFTER` stays in the stand-in (`:156`) for the case at `:519`, as *Scope* item 5 says. Scope item 4 holds: the diff changes no launcher file (`git diff --stat origin/release/v0.6.0...HEAD`). Executed.

What matched: the rule of `docs/testing.md:139` keeps its `check:` line naming `apps/desktop/test/suite-turn.test.ts` (`:140`). The changed R11 asserts the part of the rule it quotes, "a run that waits for many slots takes them before a later run takes one", within the limits the `chosen` row of `frame/plan.md` states. A launcher that let run c take its slot only after run a ends, while run b still binds, may still pass the read. That order stays held by `suite-turn-slots.test.ts` R11. Read.

What matched: the records a later step acts on agree with HEAD. `routing.md`, `frame/questions.md`, `changelog.md` and *Phases* in `frame/plan.md` agree, and the *Phases* status cell names `ec43f5c7`. The three rows of `gaps.md` `## Not verified` name the orchestrator. That matches the *Verified by* cell, which gives the broad gate and the hosted `check` runs to the orchestrator. The acceptance row *Consecutive whole runs pass* gives the same runs to the same party. *Operational impact* and `## Removes` hold nothing the target contradicts. The repository has no pull request template and no contribution guide for `agentic pr-body` to copy. Read and executed (`ls .github`).

What matched: the launcher's runs of the build cost more machine slots than they needed. The build's runs passed `-t R11`, and so did the `--tests` command of `agentic mutate`. The launcher reads a word that opens with `-` and holds no `=` as one that names no file (`apps/desktop/scripts/suite-turn.mjs:113-114`), so each of those runs asked the whole count of 8 slots. This round's first run, in that form, waited behind another worktree's whole run until this round stopped it. The same filter written `--testNamePattern=R11` asked one slot and started at once. This is the launcher's documented sort, so it grounds no finding of this diff. A spawn prompt that names a narrow run of one case can use the form with `=`. Executed.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` named no file. The change adds five lines to `apps/desktop/test/suite-turn.test.ts` and removes four, and no file under the folders of `scripts/file-sizes.mjs` grew past its guide. Executed.

Nothing stays open in this round. What comes due is the orchestrator's runs on the real path, then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| R11 on the hosted runner's 3 cores, where `WHOLE` is 2. This round showed it by reading alone and ran it only on 12 cores. | `apps/desktop/test/suite-turn.test.ts:419-440`; `gaps.md` `## Not verified`, third row | the orchestrator, from the pull request's hosted `check` runs |
| The broad gate over HEAD, which contract rule 2 keeps from this round. The suite is `unverified`. | the whole suite | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts --testNamePattern=R11` in `apps/desktop`, five times in a row at `b855c6b8` | Each run exited 0 with R11 passing, 1 passed and 20 skipped, in about 1 s each. The launcher waited 0.1 s for one slot. |
| `node scripts/test-in-electron.mjs test/suite-turn.test.ts -t R11` in `apps/desktop` | It said it waited for 8 of the machine's 12 slots, which another worktree's whole run held. This round stopped it by its task after about 3 minutes, before vitest started. `pgrep` then found no process of its command. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | Exit 0. It named no file grown past the guide of 800 lines. |
| `git diff --stat origin/release/v0.6.0...HEAD` | Seven files of the work item's records changed, and one of code, `apps/desktop/test/suite-turn.test.ts`, with 5 lines added and 4 removed. |
