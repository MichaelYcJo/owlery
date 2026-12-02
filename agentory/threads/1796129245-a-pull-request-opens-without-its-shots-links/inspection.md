# Inspection: 1796129245-a-pull-request-opens-without-its-shots-links

Audited at `ffb94944` against `77c9999f`. The base `release/v0.3.2` resolved to `origin/release/v0.3.2` after `git fetch origin`, since `release/v0.3.2@{upstream}` and `release/v0.3.2` answer nothing in the worktree. The audit at `32f5bd15` stands in this file at `56ece05e`, and the audit at `94c43273` stands in it at `a94cfff5`. Their verdict blocks stand below. Since `94c43273`, `git diff --stat 94c43273 HEAD` names `inspection.md` and `frame/plan.md` alone, and in `frame/plan.md` only the Grounds cell of the row of 2026-12-02 in *Judgments of the run*. So this audit re-reads that cell and every party, and carries the code's re-runs from the audit at `94c43273`, whose code HEAD holds unchanged. Those re-runs took place in a clone of the worktree at `94c43273` under `<scratchpad>/1796129245-a-pull-request-opens-without-its-shots-links/at-base/`, and #537's head stands in a clone under `.../inspector-2/`.

**The gate's record (step 1).** The last `iadd` block of `trail/gate.md` reads `run: 4ce235a7 against 77c9999f`, an ancestor of HEAD. `git log --ignore-submodules=none --no-merges --name-only 4ce235a7..HEAD ^77c9999f` names `5df4c8d0` (`trail/gate.md`), `94c43273` (`frame/plan.md`), `a94cfff5` (`inspection.md`) and `ffb94944` (`frame/plan.md`), each under `agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links/`. No line of `trail/gate.md` names a file `failing in one run of two`. Executed.

**The body (step 2).** `agentic pr-body agentory/threads/1796129245-a-pull-request-opens-without-its-shots-links --body <scratchpad>/621/pr-body.md --base 77c9999f… --check` exited 0 and printed that the file is `pr.md` above `## From the records`, with the records' text below. Executed.

**The chain (step 4).** The plugin's `chain_check.py --baseline 77c9999f… --root <worktree> --inspecting` exited 0. It named no finding as `the inspector's confirmation is owed`, and printed that the inspection is behind HEAD at `ffb94944` and that the newest verdict reads `withheld`, which this audit answers. The last round record, `trail/rounds/round-3.md`, holds no finding, and no verdict block holds a `confirms:` line. Executed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The repaired cell: the merge brought four commits, `1c83a1b8` (#585), `ad1134ee` (#632), `0a76af3b` (#631) and `77c9999f` (#628) | `frame/plan.md:76`, Grounds cell | `git log --oneline 56ece05e..77c9999f` | Holds. Four lines, those four commits. Executed |
| The repaired cell: the base's side of `apps/desktop/test/pr-check.test.ts` is `1c83a1b8`'s, and of `chain-command-stages.ts` and `scripts/suite-reads.mjs` `77c9999f`'s | `frame/plan.md:76`, Grounds cell | `git diff-tree --no-commit-id --name-only -r <commit> -- <the three files>` for each of the four commits | Holds. `1c83a1b8` names `pr-check.test.ts`, `77c9999f` names the other two, and `ad1134ee` and `0a76af3b` name none. Executed |
| The repaired cell: "#632 also moved the pin of `.github/workflows/owlery-inspection.yml` to `v0.3.2`" | `frame/plan.md:76`, Grounds cell | `git log --oneline 5e71528b..77c9999f -- .github/workflows/owlery-inspection.yml`, and `git show 1c83a1b8 -- .github/workflows/owlery-inspection.yml` | Does not hold. The one commit that changed the file is `1c83a1b8` (#585), whose diff moves the clone from `v0.3.1` and `release/v0.3.1` to `v0.3.2` and `release/v0.3.2`. `ad1134ee` (#632) does not touch the file. The error is the inspector's: the audit at `94c43273` wrote, unexecuted, that #632 moved the pin, in its row *the orchestrator's judgment of the merge* and in its hand-back, and the repair copied it. Executed |
| The rest of the row: the remerge diff names no path, three files were merged by git on its own, the broad run at `4ce235a7` is recorded at `5df4c8d0`, and the `records` job at `5df4c8d0` refused for `chain-command-stages.ts` | `frame/plan.md:76` | Carried from the audit at `94c43273`: `git show --remerge-diff …`, `comm -12` of both sides' file lists, `gh run view 46772978178 --log-failed` | Holds, as that audit executed it. The cell's other words are unchanged since |
| The merge kept every line of this work and took the base's side whole | `frame/plan.md:76` | Carried from the audit at `94c43273`: `git diff -U0` of `77c9999f..HEAD` and `5e71528b..56ece05e` outside `agentory/`, compared | Holds. The code is unchanged since `94c43273` |
| The merged files' cases and the work's daemon cases pass, and the daemon's refusal is pinned | `trail/phases/phase-2.md:53-57`, `:65` | Carried from the audit at `94c43273`: the four files' run (58 passed, exit 0), and the run with `refuseUnlinked` taken out (`shot-links.test.ts:271` and `shot-links-stage.test.ts:57` failed) | Holds at `94c43273`, whose code HEAD holds |
| The issue's first *Done when* item on the real path, through the merged `body` | `trail/phases/phase-2.md:60-63` | Carried from the audit at `94c43273`: the built `chain.js body` on #537's head `6a704ac9`, then the clone's check on its file | Holds at `94c43273`: 18 links at `6a704ac9`, equal to the head's `ls-tree` list, and the check exited 0 |
| The count reads only the declared work item's screenshots, with `ad1134ee`'s (#632) 90 shots of another work item in the tree | `pr-check/lib/shots.py#count` | Carried from the audit at `94c43273`, and `git log --oneline 5e71528b..77c9999f -- agentory/threads/1796125336-…/screenshots/` | Holds. The check refused nothing from the count at `94c43273`, and `ad1134ee` is the commit that brought those shots. Executed |
| The broad gate passed at `4ce235a7` | `trail/gate.md` | Not re-run (contract rule 2) | `trail/gate.md` holds the run block `agentic gate --record` writes. Read. The broad gate is `unverified` by this inspection, and the orchestrator's run answers it |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The check counts the links over every line of a body and refuses each unlinked or stale file. The daemon writes the links in its three bodies and refuses a body its count refuses. `## Removes` takes out three statements | the issue's two *Done when* items and the tree at HEAD, by the rows above | none |
| the build | Phase 1 built the count and phase 2 the daemon's section and refusal, each with its real-path run | the re-runs carried above | none |
| the last round | Round 3 has no findings | the records at HEAD. The remerge diff names no path, so no merge resolution stands for a round to read | none |
| the changelog | The check and the daemon count the links, and the daemon writes them | the design's H1 to H5 and the re-runs | none |
| the orchestrator's part of the pull request body | `Closes #553`, the `fix:` prefix, and quotes of A1, Q1, Q2 and the reading of each *Done when* item | the issue and the phase records. `pr.md` is unchanged, and the body matches the records (step 2) | none |
| the orchestrator's judgment of the merge | `frame/plan.md:76`: what the merge owed, and in its Grounds cell the four commits, which commit gave each file's base side, and that #632 moved the pin | HEAD on the four commits and on each file's base side; the remerge diff, the broad run and the `records` job | HEAD on the pin. `1c83a1b8` (#585) moved it, and `ad1134ee` (#632) does not touch `.github/workflows/owlery-inspection.yml` |

**Records read.** `git grep -n -F '#632'` and `git grep -n -i 'moved the pin'` over the work item's directory at HEAD name the pin's statement in `frame/plan.md:76` and in this file alone. The row *the orchestrator's judgment of the merge* of the audit at `94c43273`, in this file at `a94cfff5`, carries the same wrong statement, and this audit's tables replace it. No other record changed since `94c43273`. Read.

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
