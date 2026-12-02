# Inspection: 1796129245-a-pull-request-opens-without-its-shots-links

Audited at `8a5ff711` against `77c9999f`. The base `release/v0.3.2` resolved to `origin/release/v0.3.2` after `git fetch origin`, since `release/v0.3.2@{upstream}` and `release/v0.3.2` answer nothing in the worktree. The audit at `32f5bd15` stands in this file at `56ece05e`, the audit at `94c43273` at `a94cfff5`, and the audit at `ffb94944` at `f473dcc6`. Their verdict blocks stand below. Since `ffb94944`, `git diff --stat ffb94944 HEAD` names `inspection.md` and `frame/plan.md` alone, and `git diff --word-diff ffb94944 HEAD -- frame/plan.md` changes one clause of the Grounds cell of the row of 2026-12-02 in *Judgments of the run*, `#632` to `` `1c83a1b8` (#585) ``. So this audit re-reads that clause and every party, and carries the code's re-runs from the audit at `94c43273`, whose code HEAD holds unchanged. Those re-runs took place in a clone of the worktree at `94c43273` under `<scratchpad>/1796129245-a-pull-request-opens-without-its-shots-links/at-base/`, and #537's head stands in a clone under `.../inspector-2/`.

**The gate's record (step 1).** The last `iadd` block of `trail/gate.md` reads `run: 4ce235a7 against 77c9999f`, an ancestor of HEAD. `git log --ignore-submodules=none --no-merges --name-only 4ce235a7..HEAD ^77c9999f` names `5df4c8d0`, `94c43273`, `a94cfff5`, `ffb94944`, `f473dcc6` and `8a5ff711`, which touch `trail/gate.md`, `frame/plan.md` and `inspection.md` of `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/` alone. No line of `trail/gate.md` names a file `failing in one run of two` (`grep -c` printed 0). Executed.

**The body (step 2).** `agentic pr-body agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links --body <scratchpad>/621/pr-body.md --base 77c9999f… --check` exited 0 and printed that the file is `pr.md` above `## From the records`, with the records' text below. Executed.

**The chain (step 4).** The plugin's `chain_check.py --baseline 77c9999f… --root <worktree> --inspecting` exited 0. It named no finding as `the inspector's confirmation is owed`, and printed that the inspection is behind HEAD and withheld, which this audit answers. The last round record, `trail/rounds/round-3.md`, holds no finding, and no verdict block holds a `confirms:` line, so no close is this inspection's to confirm. Executed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The repaired clause: `1c83a1b8` (#585) moved the pin of `.github/workflows/owlery-inspection.yml` to `v0.3.2` | `frame/plan.md:76`, Grounds cell | `git log --oneline 5e71528b..77c9999f -- .github/workflows/owlery-inspection.yml`, and `git show 1c83a1b8 -- .github/workflows/owlery-inspection.yml` (the latter in the audit at `ffb94944`) | Holds. The log names `1c83a1b8` alone, and its diff moves the clone from `v0.3.1` and `release/v0.3.1` to `v0.3.2` and `release/v0.3.2`. Executed |
| The rest of the cell: the merge brought four commits, `1c83a1b8` (#585), `ad1134ee` (#632), `0a76af3b` (#631) and `77c9999f` (#628), and the base's side of `pr-check.test.ts` is `1c83a1b8`'s and of `chain-command-stages.ts` and `scripts/suite-reads.mjs` `77c9999f`'s | `frame/plan.md:76`, Grounds cell | Carried from the audit at `ffb94944`: `git log --oneline 56ece05e..77c9999f`, and `git diff-tree --name-only -r` of each commit over the three files. The word diff shows these words unchanged since | Holds |
| The rest of the row: the remerge diff names no path, git merged three files on its own, the broad run at `4ce235a7` is recorded at `5df4c8d0`, and the `records` job at `5df4c8d0` refused for `chain-command-stages.ts` | `frame/plan.md:76` | Carried from the audit at `94c43273`: `git show --remerge-diff …`, `comm -12` of both sides' file lists, `gh run view 46772978178 --log-failed` | Holds. The words are unchanged since |
| The merge kept every line of this work and took the base's side whole, and the three merged files hold both sides | `frame/plan.md:76` | Carried from the audit at `94c43273`: `git diff -U0` of `77c9999f..HEAD` and `5e71528b..56ece05e` outside `agentory/`, compared, and each file read at HEAD | Holds. The code is unchanged since `94c43273` |
| The merged files' cases and the work's daemon cases pass, and the daemon's refusal is pinned | `trail/phases/phase-2.md:53-57`, `:65` | Carried from the audit at `94c43273`: four files' run (58 passed, exit 0), and the run with `refuseUnlinked` taken out of `body` and the stage (`shot-links.test.ts:271` and `shot-links-stage.test.ts:57` failed) | Holds at `94c43273`, whose code HEAD holds |
| The issue's first *Done when* item on the real path, through the merged `body` | `trail/phases/phase-2.md:60-63` | Carried from the audit at `94c43273`: the built `chain.js body` on #537's head `6a704ac9`, then the clone's check on its file | Holds at `94c43273`: 18 links at `6a704ac9`, equal to the head's `ls-tree` list, and the check exited 0 with no refusal from the count |
| The count reads only the declared work item's screenshots, with `ad1134ee`'s (#632) 90 shots of another work item in the tree | `pr-check/lib/shots.py#count` | Carried from the audit at `94c43273`: this tree's check on the pull request's body as a ready payload | Holds. No refusal from the count |
| `## Removes`, rows 1 to 3, after the merge | `frame/design.md:130-132` | Carried from the audit at `94c43273`: `git grep` of the three statements over `pr-check/` | Holds. No line matched |
| The broad gate passed at `4ce235a7` | `trail/gate.md` | Not re-run (contract rule 2) | `trail/gate.md` holds the run block `agentic gate --record` writes. Read. The broad gate is `unverified` by this inspection, and the orchestrator's run answers it |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The check counts the links over every line of a body and refuses each unlinked or stale file under its own title. The daemon writes the links in its three bodies and refuses a body its count refuses. `## Removes` takes out three statements that the body is read for its inspection section alone | the issue's two *Done when* items and the tree at HEAD, by the rows above | none |
| the build | Phase 1 built the count and phase 2 the daemon's section and refusal, each with its real-path run | the re-runs carried above | none |
| the last round | Round 3 has no findings | the records at HEAD. The remerge diff names no path, so no merge resolution stands for a round to read | none |
| the changelog | The check and the daemon count the links, and the daemon writes them | the design's H1 to H5 and the re-runs | none |
| the orchestrator's part of the pull request body | `Closes #553`, the `fix:` prefix, and quotes of A1, Q1, Q2 and the reading of each *Done when* item | the issue and the phase records. `pr.md` is unchanged, and the body matches the records (step 2) | none |
| the orchestrator's judgment of the merge | `frame/plan.md:76`: the merge owed the broad run and the inspector again, and no verifying round. Its Grounds cell names the four commits, which commit gave each merged file's base side, and `1c83a1b8` (#585) as the commit that moved the pin | HEAD on every clause, by the rows above; the remerge diff, the broad run at `4ce235a7` and the `records` job at `5df4c8d0` | none |

**Records read.** No record of the work item but `frame/plan.md:76` and this file changed since `94c43273`. `routing.md` *Why this way* gives the orchestrator's grounds under the routing answer `agentic` and quotes the owner's delegating words, as the first audit read it. `Implementation` reads `crafter`, and both phases whose Status cell holds a commit have their phase record. `gaps.md` *Not verified* row 1 names the broad run at `ec345dc6`, a value of a named commit that stays true, and row 2 stays a person's (`frame/questions.md` Q2). Read.

**The pull request on GitHub.** At `94c43273`, `check.yml` cancelled `changes`, `unit` and `app`, so `check` failed on `changes: cancelled`. That run is the orchestrator's to start again. The `inspection` check runs the pinned `release/v0.3.2`, which does not hold this work yet. Read.

**Not in this inspection.** `agentory/parity.json` is absent, so no parity comparison is owed. `pr.<lang>.md` is owed nowhere, since both language keys read English.

```iadd
target: 32f5bd15 against 5e71528b
Verdict: cleared
```

```iadd
target: 94c43273 against 77c9999f
Verdict: withheld reason: `frame/plan.md` *Judgments of the run*, the orchestrator's row dated 2026-12-02, says in its Grounds cell that the merge `4ce235a7` brought #631 and #628 from `origin/release/v0.3.2`, and HEAD contradicts it: `git log 56ece05e..77c9999f` names four commits, `1c83a1b8` (#585), `ad1134ee` (#632), `0a76af3b` (#631) and `77c9999f` (#628), the base's side of `apps/desktop/test/pr-check.test.ts`, one of the three files the row says git merged on its own, is `1c83a1b8`'s, and `0a76af3b` touches none of the three; the row's judgment of what the merge owed holds, so the cell is to name what the merge brought and nothing else changes
```

```iadd
target: ffb94944 against 77c9999f
Verdict: withheld reason: `frame/plan.md:76`, the Grounds cell of the orchestrator's row dated 2026-12-02 in *Judgments of the run*, says that #632 moved the pin of `.github/workflows/owlery-inspection.yml` to `v0.3.2`, and HEAD contradicts it: `git log 5e71528b..77c9999f -- .github/workflows/owlery-inspection.yml` names `1c83a1b8` (#585) alone, and `ad1134ee` (#632) does not touch the file; the inspector's audit at `94c43273` wrote that wrong statement unexecuted and the repair copied it, so the clause is to name `1c83a1b8` (#585) and nothing else in the cell changes
```

```iadd
target: 8a5ff711 against 77c9999f
Verdict: cleared
```
