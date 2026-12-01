# Review round 3: 1795925778-a-stage-on-the-approval-line-opens-its-record

```iadd
target: 60b85f91, fixes ed14264f..60b85f91
```

This is a verifying round. It reads what followed round 2's target `ed14264f`: the round-2 record `bd6e26bf`, the closing memo's closes `f8eaf247`, `pr.md` and the title's judgment `6f4149cb`, the gate record `bd3cc454`, the inspection `437c9888`, the shots' links `b842f97d`, the fix pass on the inspection's withheld verdict `bc2db969`, its memo row `2ff9efcc`, and `60b85f91`, which makes `pr.md` close #526 and adds the plan's rows. The range holds no merge, and the base `0ff7b99b` is an ancestor of the target. The only commit in the range that touches files outside the work item's directory is `bc2db969`: `docs/design.md`, `docs/design.ko.md`, `apps/desktop/src/renderer/view.ts` and `apps/desktop/test/view.test.ts`, each with one line changed, and no line of them is a statement of code. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `inspection.md` whole at `60b85f91`. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. The repository declares no `agentory/parity.json`.

Carried from rounds 1 and 2 as coordinates and opened again, not searched for: `view.ts#byRecords`, `#byChain`, `#approvalPlaces`, `#placeStarted` and `#hasBack`, and `shared.ts#approvalSection`. Every verdict below was reached again at `60b85f91`.

The caller's prompt says the pass's search for other statements of the old reading stands in its account in `gaps.md`. It does not: the pass's row in `gaps.md` *Not verified* names the files the commit changed and the two runs it made, and names no search. The commit message of `bc2db969` names the statements the pass changed, without claiming that the list is whole. This round listed the statements itself (finding 1, and *Confirmations*).

## Findings

### 1. The approval line's row now gives "Gate passed" to an inspector's place at work, waiting or whose gate failed, where the code and the row's own list of notes give another note

```iadd
severity: must
location: `docs/design.md:475`, `docs/design.ko.md:475`
evidence: read `docs/design.md:475`, `docs/design.ko.md:475`, `apps/desktop/src/renderer/view.ts:930-936`, `apps/desktop/src/renderer/view.ts:1010-1024`, `apps/desktop/src/renderer/view.ts:686`; executed `git grep -n -F -e "says no verdict" -e "판정을 말하지 않는" -e "whose gate's run is recorded" -- .` and `git show 0ff7b99b:docs/design.md | grep -n -F "An inspector's place not started where the gate's run is recorded"`
regression: round-2
```

Why it matters: the unit is the sentence of the row "The approval line" that `bc2db969` rewrote: "Where the gate's run is recorded and the inspector's place says no verdict, the place's note is "Gate passed"." *Scope* item 5 of `frame/design.md` makes each place whose state is not "Not started" a button, and *Scope* item 8 has the row state that. The base row's sentence was "An inspector's place not started where the gate's run is recorded says "Gate passed"". The pass removed its condition "not started", which the inspection had shown to be false, and its new condition, "says no verdict", is broader than the state the code gives "Gate passed" in.

In the code, `approvalPlaces` gives a place its note in a fixed order. An open question comes first, then a chain stage at work, then a pane's stage, then a failed chain stage, and the records come last (`view.ts:1018`). `byRecords` gives "Gate passed" last of all, where the head holds no inspection and the worktree's verdict is null or cleared (`view.ts:933-935`). So a work item whose gate run is recorded and whose chain runs the broad gate again, for example after a fix pass, has an inspector's place that says "Broad gate" (`view.ts:686`, pinned by `view.test.ts:1943`). Its place says "Gate failed" where that run fails, and "Needs you" where the inspector asks a question. None of these notes is a verdict. So the new sentence gives each of those places the note "Gate passed", while the same row's list of notes gives "Broad gate", "Gate failed" and "Needs you", and the code gives those. The row states two notes for one state, which is the kind of contradiction the inspection withheld on (`inspection.md`, block of `bd3cc454`, reason 2). Both editions carry it: the Korean row says "전체 검사의 실행이 기록됐고 판정을 말하지 않는 검수자의 자리는 메모가 "Gate passed"입니다."

The `git grep` above printed `docs/design.md:475`, `docs/design.ko.md:475` and the case comment `apps/desktop/test/view.test.ts:1705`. That search is a sample: a statement of the same condition in other words escapes it. The case comment states the narrower condition of its own case, a work item with nothing but a gate's run recorded, so it is not wrong and the fix below leaves it. The pass's other changes agree with the code: the docstring at `view.ts:648`, the comment at `view.test.ts:1862`, and `changelog.md:7` state that the "Gate passed" place has started, takes the sleeping mark and is a button, and none of them states when the note is "Gate passed". The sentence that follows in each edition, that the broad gate is the inspector's stage and so the place has started, holds and stays.

In `docs/design.md:475`, replace the sentence:

```text
Where the gate's run is recorded, the branch's head holds no inspection, no verdict withholds or stays undecided, and the inspector's place neither waits on the person nor has a stage at work or failed, the place's note is "Gate passed".
```

In `docs/design.ko.md:475`, replace the sentence:

```text
전체 검사의 실행이 기록됐고, 브랜치의 head 커밋에 검수가 없고, 보류하거나 결정하지 않은 판정이 없으며, 검수자의 자리가 사람을 기다리지도 않고 일하는 중이거나 실패한 단계도 없으면, 그 자리의 메모는 "Gate passed"입니다.
```

Each condition maps to one guard of the code. "The branch's head holds no inspection" is `view.ts:932-933`. "No verdict withholds or stays undecided" is `view.ts:934-935`, where a verdict that clears in the worktree alone still gives "Gate passed". "Neither waits on the person" is the `asked` arm of `view.ts:1018`. "Nor has a stage at work or failed" is the `byChain` and `byPane` arms of `view.ts:1018`, which take the place before `byRecords`.

```iadd
verdict: fixed b9900ef3
location: `docs/design.md:475`, `docs/design.ko.md:475`
answer: The finding holds: `approvalPlaces` (`view.ts:1018`) takes the place's note from the open question, then `byChain(…, "working")`, then `byPane`, then `byChain(…, "failed")`, and from `byRecords` last, which gives "Gate passed" only where the head holds no inspection and the worktree's verdict is null or cleared (`view.ts:932-935`). The sentence is rewritten in both editions in the pass's own words, in place of the paste-ready text: "The inspector's place says "Gate passed" where the gate's run is recorded, the branch's head holds no inspection, no verdict withholds or stays undecided, and none of the notes above for a wait on the person, a stage at work or a stage that failed is the place's." The Korean edition says the same. The first three conditions are the paste-ready fix's and map to `view.ts:932-935`. The last condition names the row's own earlier notes, "Needs you", the stage's note at work with "Broad gate" and "Judging", and "Failed" with "Gate failed", in place of "nor has a stage at work or failed". Those notes are exactly what the `asked`, `byChain` and `byPane` arms give, and only the chain's newest stage counts for `byChain`. "A stage … failed" would also read as a failed stage that a later one followed, which `byChain` ignores. The next sentence, that the broad gate is the inspector's stage so the place has started, stays. Ran after the fix: `git grep -n -F -e "says no verdict" -e "판정을 말하지 않는" -e "whose gate's run is recorded" -- .` prints `apps/desktop/test/view.test.ts:1705` and lines of this record that quote the old sentence, and no line of `docs/`. The comment at `view.test.ts:1705` stands because it states its own case, a work item with a gate's run alone, as this round judged. `node scripts/documents-check.mjs` exit 0, and `node scripts/test-in-electron.mjs test/themes.test.ts` in `apps/desktop` exit 0 with 17 passed (executed).
```

## Confirmations

What matched: the fix pass's answer to the inspection's reason 2 on the button holds. The row now says, in both editions, that the inspector's place that says "Gate passed" has started and is a button, and that a press of it marks the broad gate's line on the sheet (`docs/design.md:475`, `docs/design.ko.md:475`). `placeStarted` reads the note alone (`view.ts:1035-1037`), and `approvalSection` draws a button for every place it calls started (`shared.ts:384`). `backRecords` gives the head's `trail/gate.md` a `gate` stage (`inspection-sheet-records.ts:164`), and `STAGES.gate` marks that stage for the inspector (`view.ts:686`). The docstring at `view.ts:648` and the comments at `view.test.ts:1705` and `:1862` say the same. The only `ApprovalPlace` states that hold `no-agent` are `NOT_STARTED` and the "Gate passed" arm (`view.ts:912`, `:935`). Read.

What matched: the 18 shot links in `gaps.md` *Not done* (`b842f97d`) each name a file that `331ceafd` holds. `git cat-file -e 331ceafdab098249c3eb073c2f80cfb91491c86d:<path>` succeeded for each of the 18 paths, and the 18 paths are distinct. `331ceafd` is an ancestor of the target, and each file's blob at the target is the same as at `331ceafd`. Each link is in the form `docs/design.md:547` gives, `../blob/<full commit>/<path>?raw=true`. Each link's words name the theme, the appearance and the view that its file name holds. Executed.

What matched: `pr.md` closes #425 and #526. Each of its six quotes stands verbatim in the file it cites: *Scope* items 1, 3, 5, 6 and 7 of `frame/design.md`, and row 8 of *Judgments of the run* in `frame/plan.md`. Issue #526 asks for the row or `placeStarted` to be corrected on the "Gate passed" place, which `bc2db969` does for the button (finding 1 is about the note). Executed (`gh issue view 526`, and a substring check of each quote).

What matched: the `gaps.md` diff in the range takes out no row. Each of the nine rows of *Not verified* it changes is reworded in place with the word `closed`, and the one row it adds is the fix pass's broad gate, left open and given to the orchestrator. Read.

What matched: the plan's new *Judgments of the run* rows 9 and 10 agree with `trail/gate.md`, `inspection.md` and the range's commits. Read.

What matched: the pass's claim that `node scripts/documents-check.mjs` exits 0 holds at the target. Executed.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The repository's typecheck and every layer's files at the target, including the built-app files `approval-line.test.ts` and `inspection-sheet-view.test.ts`. `trail/gate.md`'s run at `6f4149cb` is followed by `bc2db969`, which changes files outside the work item's records. The suite stays `unverified` | `gaps.md` *Not verified*, the row of the fix pass on the inspection's withheld verdict | the orchestrator, by its broad run once this round's finding is closed |
| The pull request body as `agentic pr-body` composes it at the target, including whether its 18 image links render on GitHub | `pr.md`, `gaps.md` *Not done* | the orchestrator, and the inspector's next audit |

## Probes

| Command | Result |
|---|---|
| `git cat-file -e <commit>:<path>` for each of the 18 links of `gaps.md` *Not done* | 18 succeeded, all at `331ceafdab098249c3eb073c2f80cfb91491c86d`; `git rev-parse` gives the same blob at `331ceafd` and at HEAD for each |
| `git grep -n -F -e "says no verdict" -e "판정을 말하지 않는" -e "whose gate's run is recorded" -- .` | `docs/design.md:475`, `docs/design.ko.md:475`, `apps/desktop/test/view.test.ts:1705` |
| `node scripts/documents-check.mjs`, from the clone's top | exit 0: "The documents' leg passed: 8 documents, each with its Korean twin." |
