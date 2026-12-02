# Review round 2: 1796129247-three-test-files-stand-between-900-and-1000-lines

```iadd
target: 6ff258f2, fixes 39177ddf..6ff258f2
```

This is a verifying round. It answers round 1's finding 1 and reads one merge of the base. After `git fetch origin`, `origin/release/v0.3.2` stands at `eec1b711`, which is the branch's merge base. The branch's own commits in the range are `7d381ce5`, `7922bdb5`, `e0b6f401`, `6ebd3a8d`, `7e814208`, `5d7d2ed3`, `20b2a351`, `5df9b9e6`, `e3c2003a` and `6ff258f2`. `git log --ignore-submodules=none --no-merges --stat 39177ddf..HEAD ^origin/release/v0.3.2` shows that each of them touches only the work item's records. So no code of this work changed after `39177ddf`, and the round reviews no code unit.

Carried from round 1, not re-derived: where each cut falls, the import direction of the chain modules, the importer and citation listings, the sizes, the layers, and the `## Rule changes` operations applying to the four documents. Round 1 established each of these at `39177ddf`. None of the paths those facts stand on changed after it, as the merge paragraph under `## Confirmations` shows.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the close `fixed 7922bdb5` holds at the target, and `20b2a351` keeps it. Round 1 claimed that `pr.md` did not quote Q1. The close's `answer:` claims that the body now quotes Q1's `Question` cell, its `Default until answered` cell and option (a) of its `Options & what each implies` cell. `pr.md:5-7` holds those three quotes, and `pr.md:8` adds the plan's *Judgments of the run* row on Q1 taken on its default, which names #630. A script compared each quoted line of `pr.md` with the cell it cites (executed, `## Probes`). Lines 3, 4, 5, 6 and 8 each equal their cell whole. Line 7 equals option (a) of its cell whole, from `(a)` up to where `(b)` opens, as its source says. So the body now tells the owner three things. The second *Done when* is met for `chain-judgments.test.ts` alone (`pr.md:7`). `chain-pull-request.test.ts` and `chain-start.test.ts` stay as they stand (`pr.md:8`). #630 holds their cut (`pr.md:8`). Round 1's paste-ready fix proposed three Q1 lines, and `7922bdb5` added exactly those. It added them below the title-prefix quotes and not above them. Round 1's grounds asked for the quotes, not for that order, and the reader acts on what is quoted. The `Commit and pull request language` key of `agentory/config.json` is English, so no `pr.<lang>.md` is owed (read).

What holds: nothing after `39177ddf` breaks what round 1 confirmed. The merge `c5a24de0` brought `eec1b711` (#647). `git show --remerge-diff --ignore-submodules=none --format= --name-only c5a24de0` prints no path, so the merge has no resolution to review. `comm -12` of the paths each side changed from the merge base `5caba7c8` prints nothing, so no file is changed by both this branch and #647. #647 changes `apps/desktop/src/daemon/` modules, `issue-record.test.ts`, `markdown-walk.test.ts` and its own work item's records. It changes nothing under `docs/`, so each `from:` text of this design's `## Rule changes` stands as round 1 applied it. Neither merged test file imports `./chain-run`, `./chain-roles`, `./chain-work-item`, `./repositories` or `./repositories-cases`: the search exited 1. So round 1's importer listing still holds (executed, `## Probes`). This work item's records name no path #647 changed, apart from the `check:` lines of `## Rule changes`, which name test files #647 did not touch. They also name it in `frame/plan.md:63` *Overlap with the release*, which says #582's change meets none of this work's files. The merged tree agrees with that sentence (executed: `git grep` over the work item's records, read: `frame/plan.md:63`).

What matched: the plan's row on what the merge owes (`frame/plan.md:78`) says that git resolved every path with no hand and that no file is changed by both sides. The two commands above show both (executed).

What matched: `gaps.md` `## Not verified` changed after `39177ddf` only by marking each of its four rows `closed` in place. Each closed row names the broad gate run at `6ebd3a8d`, and `trail/gate.md` holds that run and the run at `5df9b9e6 against eec1b711` after the merge. No row left the memo (read: `git diff 39177ddf HEAD -- gaps.md`).

`pr.md:8` quotes the plan's sentence "The owner can change it before the build." The row is dated 2026-12-02, before the build. Q1 still reads `open` with its default taken, so the owner can still choose (b) on the pull request. The quote is word for word and changes nothing the owner does, so it is no finding.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate and the suite at the target. This round ran no test: no code changed in its range, and contract rule 2 gives the broad gate to the orchestrator. `trail/gate.md` records the orchestrator's run at `5df9b9e6 against eec1b711`, and this round did not re-run it | `trail/gate.md` | the orchestrator |
| The two `confirms: round-1#1` lines of `inspection.md`, in the blocks of `7e814208` and `e3c2003a`. With this record in the working tree, `chain_check.py --worktree` refuses `inspection.md:49`: "`confirms: round-1#1` names no finding of the last round record, …/trail/rounds/round-2.md, that reads `verdict: fixed <commit>`". These lines are the inspector's, and this round changes no record but its own. Issue #579 is still open, so the pull request check refuses such a line anyway | `inspection.md:43`, `inspection.md:49` | the orchestrator, by a new inspection run after this record is committed |

This round leaves nothing open. The orchestrator's runs on the real path and its broad run after the merge stand in `gaps.md` and `trail/gate.md`. `inspection.md`'s cleared verdict reads `e3c2003a`. Once this record is committed, a commit other than `trail/gate.md` and `inspection.md` follows that verdict, so the inspector's spawn comes due again. The suite stays `unverified` for this round, and the orchestrator answers it.

## Probes

| Command | Result |
|---|---|
| `python3 -I quotes.py <work item dir>` in the round's scratch directory: each `- "<quote>" (<source>)` line of `pr.md` against the cells of the Q1 row of `frame/questions.md` and of the plan's rows on Q1 and on the title's prefix | lines 3, 4, 5, 6 and 8 equal their cells whole; line 7 is a substring of the Q1 `Options & what each implies` cell, option (a) whole |
| `git show --remerge-diff --ignore-submodules=none --format= --name-only c5a24de0` | exit 0, no path |
| `comm -12` of `git diff --name-only 5caba7c8 20b2a351` and `git diff --name-only 5caba7c8 eec1b711`, each sorted | no path |
| `grep -n -E 'from "\./(chain-run\|chain-roles\|chain-work-item\|repositories\|repositories-cases)"' apps/desktop/test/issue-record.test.ts apps/desktop/test/markdown-walk.test.ts` | exit 1, no output |
| `git grep -n -E 'record-blocks\|markdown-walk\|stages-before-build\|routing-declaration\|build-stages\|round-record\|plan-record' HEAD -- <work item dir>` with the round records left out | `check:` lines of `frame/design.md` naming test files #647 left alone, `frame/plan.md:63`, `inspection.md:12` and one row of `trail/phases/phase-1.md` |
