# Review round 1: 1798039750-a-gone-worktree-frees-its-bases-turn

```aicd
target: 1c68f5090 against origin/release/next
```

The merge base is `5ef761397`. In this record `<scratch>` is the round's scratch directory, and each run of a test file is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` of a clone there at the target.

## Findings

### 1. The list of what frees a base's turn leaves out the holder whose merge Owlery is no longer given

```aicd
severity: should
kind: unforeseen defect
location: `docs/architecture.md:580`, `docs/architecture.ko.md:580`, `apps/desktop/src/daemon/base-bring-up.ts:114`, `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/frame/design.md:58`, `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/frame/design.md:63`
evidence: executed `git grep -n -F "or it is archived" -- docs apps`, `git grep -n -F "그 작업이 보관될 때까지입니다" -- docs`; read `apps/desktop/src/daemon/base-bring-up.ts:122-128`, `apps/desktop/src/daemon/daemon-pull-request.ts:669`, `apps/desktop/src/daemon/daemon-pull-request.ts:685`
```

Why it matters: both documents say that the others wait "until" one of a list of events, and the change adds four events to that list. The list still lacks one the code has. A read frees the turn where the routing at the head no longer gives Owlery the merge, where the person's choice no longer does, and where the pull request merges into another base than the chosen one (`daemon-pull-request.ts:669` and `:685`). The store frees it at once where the choice moved (`turnFreed`). A case holds it already: "frees the turn at the read that finds the holder's routing no longer delegating the merge" in `apps/desktop/test/daemon-bring-up.test.ts`. A reader who takes the list as whole believes that taking the merge back leaves the others waiting. The omission stood before this work, and the work rewrites the sentence.

The comment of `turnFreed` states the other half too widely. It says that "a read that found the checks still running or none listed yet" keeps the turn. A read frees it while the checks run where the inspection is not cleared, and, from this work on, where the folder, the branch or the records are gone.

The two searches printed the one sentence of each document. They are a sample: a statement in other words escapes them. The snippets cover the documents, the comment and the `to:` lines of *Rule changes*, which quote the documents.

```text
docs/architecture.md, and the `to:` line of frame/design.md that quotes it. Replace
  "or ends in an error while it judges the merge from the clone, or it is archived."
with
  "or ends in an error while it judges the merge from the clone, the routing at its branch's head or the person's choice no longer gives Owlery its merge into the pull request's base, or it is archived or deleted."

docs/architecture.ko.md, and the `to:` line of frame/design.md that quotes it. Replace
  "그 읽기가 저장소를 읽으며 머지를 판단하다가 오류로 끝났을 때, 그 작업이 보관될 때까지입니다."
with
  "그 읽기가 저장소를 읽으며 머지를 판단하다가 오류로 끝났을 때, 브랜치 head의 `routing.md`나 사람의 선택이 PR의 base로 가는 머지를 더는 Owlery에 맡기지 않을 때, 그 작업이 보관되거나 삭제될 때까지입니다."

apps/desktop/src/daemon/base-bring-up.ts, the comment of turnFreed. Replace
  "A chain that runs keeps the turn, and so does a read that found the checks still running or none listed yet."
with
  "A chain that runs keeps the turn, and so does a read that could judge the merge and found the inspection cleared and the checks still running or none listed yet."
```

```aicd
verdict: fixed 4f93704f7
answer: Both documents and the comment take the record's wording, and the design's rule changes are rewritten from the documents. No behaviour changed.
```

### 2. The records do not say why the added cases stand in a file that is already past its layer's budget

```aicd
severity: must
kind: unforeseen defect
location: `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/trail/phases/phase-1.md:12`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts` with and without the added cases, `git grep -l -F "no lighter layer" -- agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn`; read `docs/testing.md:141`, `docs/testing.md:143`, `docs/testing.md:156`, `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/frame/grounding.md:30`
```

Why it matters: `docs/testing.md` *The budget* says that a work item that lengthens a file already past its layer's budget "says in its records which behaviours the added cases check and why no lighter layer shows them, and review reads that". A file's budget is read in a whole run. #1814 lists `daemon-bring-up.test.ts` there at 80.3 s of 60 s, and `frame/grounding.md` F7 says so. The phase record says only that the file "is near the 60 s". The search for the reason printed nothing.

Measured alone, one after another: 38.5 s and 37.0 s without the cases of S1 to S4, 51.4 s and 60.8 s with them. The 1-minute load rose from 7.6 to 14.7 over the four runs. The four added cases took 2.5, 2.8, 4.2 and 3.2 s in the first run with them, 12.7 s together. So the cases are the cause of the growth, and the load of the rest.

The cases stay in this file. The same section says "No file is split to pass its budget", since a split moves no second of the sum. They share the set-up of the A12 cases, the issue asks for them there, and each breaks a return of its own. What is missing is the statement alone.

```text
trail/phases/phase-1.md, in the item that opens "The cases:". Replace
  "since `daemon-bring-up.test.ts` is near the 60 s its layer gives a file."
with
  "since `daemon-bring-up.test.ts` is past the 60 s its layer gives a file in a loaded whole run (#1814). The cases of S1 to S4 lengthen it by about 13 s alone. They check that a holder whose folder, branch or records are gone, or whose judgment throws, frees the turn, that the next work item is brought up at that read, and that the holder is not merged. No lighter layer shows it: `base-bring-up.test.ts` holds what a report does to the turn, and whether the read reports is decided in the daemon's watch, over real git and a worktree that is really broken. Each case breaks a return of its own, and the file is not split, by `docs/testing.md` *The budget*."
```

```aicd
verdict: fixed a7268ef49
answer: The phase record takes the record's wording. The five nits are taken too, three of them in the changelog at 4f93704f7.
```

## Confirmations

What matched: the change does what the issue asks. `apps/desktop/src/daemon/daemon-pull-request.ts:657` reports to the turn before it returns for a gone folder, and S1's case beside the A12 cases holds it; the round's two runs of the file passed.

What matched: what worked before still works. Nothing changes in who takes a turn (`apps/desktop/src/daemon/daemon-bring-up.ts:139`, `:173`), in a read that judged the merge, or in the hold a gone folder leaves on the pull request. A read whose `gh pr view` fails still ends before the merge is judged and keeps the turn.

What matched: the tests protect the change. The seams are the calls of `BringUpSubject.onRead` in `mergeRead`, at the gone folder, at the shared return for a head or a directory not found, and in the `catch`. The phase record names a break of each, with the case of its own scenario red, over the files on both sides of the call, so the round ran no break again.

What matched: every return and throw of the read, against the sentence of both documents and the comment of `mergeRead`. The folder, the head, the directory and the `catch` report and free the turn, as both say. `followHead`, `baseTestRunner`, `workItemDirectory`, `inspectionOf` and the four reads of `mergeReads` catch their own failures, so no error of git before the judgment ends the read and keeps the turn. A read also ends before the judgment, and keeps the turn, where no `gh` stands on the `PATH` or `gh` prints what Owlery cannot read; the sentence on a failed call to GitHub is true and does not claim to be the only case. A pull request no longer open is stored as such and freed by the store. Finding 1 is what the sentence leaves out.

What matched: two work items beside each other cost a run and never a wrong merge. Where git fails once, or a person renames the branch and names it back, while the holder's checks run, the next work item is brought up beside it. In the probe, the holder then merged once its checks passed, and the other's branch lacked the tip again. That is the one gate and one hosted run `frame/plan.md` accepts. The merges into a base still go one at a time (`apps/desktop/src/daemon/merge-turns.ts`), and each reads the tip in its turn.

What matched: the turn is not handed back and forth. Both ways of taking a turn ask first whether another work item holds it, and a holder that cannot be judged reaches neither. In the probe, the first work item stood again and the base moved, and at each of four reads it said that it waits behind the second. The second was brought up again and merged.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the six lines added are reports the watch's own merge read makes to the turn, so the file still holds the daemon's acts on a work item's pull request.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| The last sentence says that the next work item still waits while the checks of the one ahead have not ended. It does not where the folder, the branch or the records are gone: the turn is freed whatever the checks say. Wording that holds: "Where Owlery can still judge the merge of the one ahead, the next work item waits, as before, while its checks have not ended or GitHub lists none. It also still waits while GitHub does not answer for that pull request." | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/changelog.md:8` |
| "waited behind it with no end" is wider than the issue. Wording that holds: "waited behind it until that pull request merged or closed, the work item was archived, or Owlery's daemon started again". | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/changelog.md:3` |
| "the work item's records missing" leaves out the worktree where two directories of records name the branch, which frees the turn too. Wording that holds: "or no one directory of the work item's records in the worktree". | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/changelog.md:5` |
| The *Verified by* cell has the build run each file `tests-reading.mjs` prints once at the phase's end, the built-app files among them. The build ran 16 of 242, and `gaps.md` leaves the others to the broad run. The cell should say what the build ran and name the broad run for the rest. | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/frame/plan.md:18` |
| "can still end at a later call of `gh`, in `mergeReads`": each of its four reads turns a failed call into a hold, so a failed call ends no read there. | `agentory/threads/1798039750-a-gone-worktree-frees-its-bases-turn/trail/phases/phase-1.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the files that read a changed path pass over the tree that merges, and what the file of the added cases takes in a whole run | `apps/desktop/test/daemon-bring-up.test.ts` | the orchestrator, by the broad run |
| In both probes the work item left behind, brought up once before the other merged, ended with "No inspection is cleared at the pull request's head" and was not brought up again. The rule that lapses an inspection when the base moves is outside this change, and the round did not find out whether the probe's world alone produces it | `apps/desktop/src/daemon/inspection-state.ts:159` | the orchestrator, who decides whether to have it looked at apart from this work |
| How GitHub itself answers; `gh` was a stand-in in every run | `apps/desktop/test/bring-up-world.ts` | the orchestrator, at the first use on GitHub |

## Probes

| Command | Result |
|---|---|
| `daemon-bring-up.test.ts` as `5ef761397` holds it, alone, twice | 23 passed, 38.5 s and 37.0 s |
| `daemon-bring-up.test.ts` at the target, alone, twice, each after a run of the row above | 27 passed, 51.4 s and 60.8 s |
| `test_tmp_turns.test.ts -t "about to merge"`: the holder's checks run, its branch is renamed, the other is brought up, the branch is named back and the checks pass | the holder merged at the next read, and the other's branch lacked the tip; the same with a stand-in that merges by a merge commit. A first try of both probes failed on its own set-up, which held the other's checks running before its bring-up |
| `test_tmp_turns.test.ts -t "hand back"`: the same, with the base moved once more and the other's checks running for four reads | the first waited behind the second at each of the four reads; the second was then brought up again and merged, and the first took no turn |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` on the committed tree | exit 0; it names the records still to come: a round, the gate and the inspection |
