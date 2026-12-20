# Review round 2: 1797777195-the-pull-request-check-reads-a-runs-on-base-lines

```aicd
target: 87381076f, fixes 9c727a537..87381076f
```

This is a verifying round over the fixes `ed32c8f4c`, `057621962`, `d08847b99`, `0f628a190`, `c37694840` and `34e6b85ba`, and over `87381076f`, which commits round 1's record with its close blocks. It carried from round 1 only coordinates: where each reader of a run block stands (`chain/standing.ts`, `chain-records.ts#lastRun`, `github.ts#bodyRecords`, `scripts/gate-course.mjs#lastRunBlock`) and what the plugin's `lib/fields.py` says a block that holds `on-base:` records. Each verdict below was reached again at `87381076f`. Round 1's own probe, which showed that the two readers refuse a comma alone and counts or guides that open with 0, is carried as a result and not run again, since the fix diff changes neither reader's shapes.

## Findings

### 1. The new sentence of `docs/aicd.md` says the broad gate after a block with a `grew:` or `on-base:` line runs every test file, but the gate reads its own line first and runs every file only where no such line stands

```aicd
severity: should
kind: unforeseen defect
location: `docs/aicd.md:123`, `docs/aicd.ko.md:123`
evidence: read `scripts/gate-course.mjs:266-287`, `scripts/gate-course.mjs:5-15`, `docs/testing.md:186`, `docs/testing.md:189`; executed `git grep -n -F -e "as no last run" -e "마지막 실행으로 받지 않으므로" -- .`
regression: round-1#2
```

Why it matters: the unit is the gate record bullet at `docs/aicd.md:123` and its Korean edition. Round 1's finding 2 asked that the bullet's universal sentence about every reader be replaced by sentences that name the readers. It named `scripts/gate-course.mjs#lastRunBlock` as a reader that does not take the three lines, and said that reader is reached only in a record that holds no line of `scripts/gate-record.mjs`. The fix at `057621962` added: "`scripts/gate-course.mjs` takes a block that holds any of the three lines as no last run, so the broad gate after it runs every test file." It left out the condition. `lastRunIn` (`scripts/gate-course.mjs:273-287`) first takes the newest line of the gate's own whose commit HEAD holds, and reads the last run block only where no such line stands. Every run of `node scripts/gate.mjs` writes such a line into `trail/gate.md`, under the plugin directly and under the daemon through the notes above its block (`docs/testing.md:189`). So after a block that the plugin's gate wrote, the gate reads its own line and runs the files that read the change, with the files that line names as failed. It runs every test file only in a record an earlier gate left with no line. A reader who sets a run's bound from this sentence expects a whole run where the gate runs a narrow one. Outside round 1's record, the `git grep` printed these two doc lines as the only statements of this fact. Its other lines say a gate has no last run for other reasons. The search is a sample, since a statement in other words escapes it.

```markdown
`scripts/gate-course.mjs` reads a block that holds any of the three lines as no last run. That matters only in a record that holds no line of the gate's own naming a commit HEAD holds (`scripts/gate-record.mjs`), since the gate reads such a line first: there the broad gate after the block runs every test file.
```

```markdown
`scripts/gate-course.mjs`는 세 줄 가운데 하나라도 있는 블록을 마지막 실행으로 받지 않습니다. 이것은 HEAD가 담은 커밋을 밝히는 gate 자신의 줄(`scripts/gate-record.mjs`)이 없는 기록에서만 뜻이 있습니다. gate는 그런 줄을 먼저 읽기 때문입니다. 그런 기록에서는 그 블록 뒤의 전체 검사가 모든 테스트 파일을 돌립니다.
```

```aicd
verdict: fixed 7c7369a4f
answer: Replaced the sentence on `scripts/gate-course.mjs` in `docs/aicd.md` and `docs/aicd.ko.md` with the record's conditioned wording: the gate's course reads a block holding any of the three lines as no last run, which matters only in a record that holds no line of the gate's own naming a commit HEAD holds, since the gate reads such a line first; only there the broad gate after the block runs every test file. `node scripts/documents-check.mjs` passed.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `readGate` (`apps/desktop/src/daemon/inspection-records.ts:111-121`) fills `failedAtBase` from the block's `on-base:` and `on-base-by-hand:` values. `standingOf` (`apps/desktop/src/daemon/chain/standing.ts:276-280`) stops the chain after the reader's refusals and before it reads any newest run, where the newest run of any check the record names holds one. So `newestRunOf` at `:282`, at each module check's read and in `failureStandings` (`:453`), and `gateHolds` and the inspector's prompt after them, see no such run as a pass. `lastRun` (`apps/desktop/src/daemon/chain-records.ts:37-41`) returns no commit for it. `github.ts#bodyRecords` copies the block whole and stays as it was. The round judged the widening past the broad gate. The plugin's gate writes no `check:` line, so a block with both a `check:` line and an `on-base:` line comes only from a hand, and stopping there is the side that takes no failed run as a pass. The loop also reads check names the module no longer names, which stops the chain on such a hand-written block of a dropped check; that is the same conservative side. The cases are read and not run: `chain-standing.test.ts:301-320` holds the stop on the broad gate, the read on once a passed block stands below, and the stop on `check: lint`. `chain-records.test.ts:39-44` holds `lastRun` for either line in either order and for a `grew:` line alone, and `inspection-records.test.ts:137-140` holds the join's order. The close's mutation claims, eight mutants all red, are read as claims. The fix replaced no mechanism: it adds a guard and a field.

```aicd
confirms: round-1#2
```
What holds: `docs/aicd.md:103` and `:123`, `docs/aicd.ko.md:103` and `:123` and the comment at `pr-check/lib/fields.py:333-345` now say that a block holding either line records a run that failed only in files that also fail at the base, and that a block with neither records a run that passed. They name the pull request check and `record-blocks.ts` as the readers that read the three lines for their shape alone. `git grep -n -F "failed only at the base" -- . ':!agentory'` and the same search for the Korean phrase `기준 커밋에서만 실패한` each printed nothing (executed). The one sentence the fix added on `scripts/gate-course.mjs` is wrong, which finding 1 above takes up.

```aicd
confirms: round-1#3
```
What holds: the fixture at `apps/desktop/test/record-blocks.test.ts:52` gives a comma alone, a count that opens with 0 and a guide that opens with 0, refused at lines 3, 8 and 13 by both readers. Round 1's parity probe showed both readers refusing those shapes at those lines. The close's claim of ten mutants red across both readers is read as a claim.

```aicd
confirms: round-1#4
```
What holds: `routing.md:5` reads `| Review | through the review chain |` (`0f628a190`). The repository's `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree` printed no routing line at `87381076f`; see `## Probes`.

What matched: the fix diff touches seams by wiring the new `Run.failedAtBase` into `chain/standing.ts#standingOf` and `chain-records.ts#lastRun`. Each break of that wiring is held by a mutation claim of round-1#1's close: the field set to null, the guard made false, the checks narrowed to the broad gate's, and the `failedAtBase` test of `lastRun` removed. So this round ran no break of its own (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/next` at `87381076f` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/next." (executed, exit 0).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at `87381076f` printed no line for the cases the change adds or changes (executed, exit 0).

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| How a person moves Owlery's chain past the new stop. The stop and `docs/aicd.md:123` say that "the person decides whether the check runs again", but `standingOf` throws on every read while the newest run holds the line, so Owlery cannot run the check itself. Only a run of the plugin's gate that passes, or an edit of `trail/gate.md`, puts a block below it. The stop at the base, a refusal of the line, gave no route either. Whether the stop should name that route is a question, not a pass. | `apps/desktop/src/daemon/chain/standing.ts:279` | the orchestrator |
| Whether #1685's `inspection` check passes when it runs again after this pull request merges | `gaps.md` *Not verified*, second row | the orchestrator, after the merge |
| The whole desktop suite and the typecheck, which this round did not run. The fix adds a required field to `inspection-records.ts#Run`; the round found no other builder of a `Run` value by reading, and did not run the typecheck. | `gaps.md` *Not verified*, first row | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root> --worktree`, and the plugin's `skills/code-review/scripts/chain_check.py` with the same arguments | Both exited 0, since no pull request is open. Neither printed a routing line. Each refused this record's finding 1 as open for want of a close block, which the fix pass appends. Each also named the gate record and the inspection as not yet written, which come after the rounds. |
| `git grep -n -F "failed only at the base" -- . ':!agentory'`, and the same for `기준 커밋에서만 실패한` | Each printed nothing. |
| `git grep -n -F -e "as no last run" -e "마지막 실행으로 받지 않으므로" -- .` | Printed `docs/aicd.md:123` and `docs/aicd.ko.md:123`, round 1's record, and five lines of `apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/repository-gate.test.ts` and `scripts/gate-course.mjs` that say a gate has no last run, none of them about a block with these lines. |
