# Inspection: 1797484851-test-probe-for-1374-s-run-on-the-real-pa

## Run 1

### Claims checked by reading

| Claim | Source | Read at | Result |
|---|---|---|---|
| Phase 1 built *Scope* item 1: the last line of `docs/name.md` is the sentence `This line is a probe for #1374 and is never merged.`, with one empty line between it and item 5 of the list, a newline after it, and no earlier line changed | `agentory/threads/1797484851-test-probe-for-1374-s-run-on-the-real-pa/trail/phases/phase-1.md:17`; `frame/design.md` row *The probe line* | `docs/name.md:43-45` at `0d0ed1e3`; `git diff --numstat origin/release/v0.10.1...0d0ed1e3 -- docs/name.md` prints `2 0` (executed) | holds. The file ends `.\n\nThis line is a probe for #1374 and is never merged.\n`. Two lines added, none removed, both from `12a5c1f0`. |
| Phase 1 kept to *Scope* item 2: outside the work item's directory the branch changes `docs/name.md` and nothing else | `phase-1.md:19-22`; `frame/design.md` row *Nothing else changes* | `git diff --name-only origin/release/v0.10.1...0d0ed1e3 -- ':(exclude)agentory/threads/'` (executed) | holds. It prints `docs/name.md` alone, and `docs/name.ko.md` is unchanged. |
| The documents' leg passed at `12a5c1f0` (a run I cannot repeat as the phase ran it; I read the case and the code instead) | `phase-1.md:9-15`; `frame/design.md` *Grounding* | `scripts/documents-check.mjs:45-55`; `grep -c '^#'`, `'^\|'` and `도장` over `docs/name.md` and `docs/name.ko.md` at `0d0ed1e3` (executed) | read, holds. The check reads every `docs/*.md` that is not `.ko.md`. Both editions give 5, 0 and 0, so the counts the check compares are equal. |
| No test file reads `docs/name.md`, so the phase ran no test file | `phase-1.md:24`; `frame/design.md` *Grounding* | `git grep -n "name\.md" 0d0ed1e3` outside `agentory/threads/` (executed); `scripts/suite-reads.mjs` (read) | holds. The only match in tests is `apps/desktop/test/reach-guard.test.ts:63`, a string fixture for the guard. It does not read the file. `suite-reads.mjs` does not name `docs/name.md`. |
| The phase owes no heavy command, because no input in `Check inputs` holds `docs/name.md` | `phase-1.md:24` | `agentory/config.json:6-17` | The conclusion holds: no input of `test:app`, `screenshots` or `install` selects the path, and `test` has no entry. The reason given is inexact: the `Broad gate` input (`:(exclude)agentory/threads/`) does select `docs/name.md`. That gate is Owlery's and ran (row below). This is phase prose, a claim and not an outgoing record, so it gives no reason. |
| The base `59a1f079` is the tip of `release/v0.10.1` | `frame/design.md` *Grounding*, the last bullet | `git rev-parse origin/release/v0.10.1` and `git merge-base origin/release/v0.10.1 HEAD` (executed) | holds. Both print `59a1f079e1dca11f9f7d89a269c9d798ca83f4de`. |
| The decision `batch: none`, in which the framer left no question for the person | `decisions.md:5-8` | `frame/questions.md:10-12` | holds. The question table holds no row. |
| The note above the broad gate's newest run block: "The gate at 0d0ed1e36c84 ran no test file for the change since origin/main at 59a1f079e1dc: passed." | `trail/gate.md:3` | the diff; `trail/gate.md:5-7` | A row and no reason. It names no file the gate passed over, and no rejected failure. It calls the base `origin/main`, but `59a1f079` is the tip of `origin/release/v0.10.1`. The run block's `against` names the same commit. |
| The gate's newest run holds at the audited commit's input | `trail/gate.md:6` | `git diff --stat 0d0ed1e3 HEAD` (executed) | holds. The run names `0d0ed1e3`. The only commit after it, `815a206b`, touches only `trail/gate.md`. |
| `## Removes` reads `nothing`, and the changelog names no removal | `frame/design.md` `## Removes`; `changelog.md` | the diff | holds. The branch removes no line outside the work item's directory. |

### The outgoing records

| Record | What its reader acts on | Read against | Result |
|---|---|---|---|
| `frame/design.md` `## Rule changes`: `nothing` | the settle applies no rule operation | the diff at `0d0ed1e3`; issue #1418 *What the work changes* | holds. The line it adds states no rule, and the pull request is never merged. |
| `frame/design.md` `## Removes`: `nothing` | the settle and the person expect no removal | the diff at `0d0ed1e3` | holds. |
| `frame/plan.md` *Phases*, row 1: Status `12a5c1f0` | a program reads the phase as built at that commit | `git show 12a5c1f0 --stat` (`docs/name.md`, 2 insertions); `trail/phases/phase-1.md` stands | holds. `Implementation` reads `crafter`, and the phase with a commit has its record. |
| `frame/questions.md`: an empty table | the batch asks nothing | issue #1418 *How to run it* ("Ask no question of a person") | holds. |
| `changelog.md` | the pull request's body carries it | `docs/name.md:44-45` at `0d0ed1e3`; issue #1418 | holds. The sentence, its place after the numbered list and the unmerged close all agree with the tree and the issue. |
| `decisions.md`: `batch: none` | the body quotes it and the settle reads it | `frame/questions.md`; `routing.md` | holds. |
| `gaps.md` `## Not verified`: the rows for *The pull request opens*, *Closed unmerged*, and the full suite and lint | the orchestrator reads the pull request and closes it; the broad gate answers the suite | issue #1418 *Done when*; `trail/gate.md` (passed at `0d0ed1e3`); `agentory/config.json` `Broad gate` is `node scripts/gate.mjs` | holds. Both *Done when* items come after the inspection, and the issue gives them to the orchestrator. The broad gate named there passed. |
| `routing.md`: its rows and *Why this way* | the chain's order, the destination, the merge party and the branch | `git rev-parse --abbrev-ref HEAD`-free reading: the branch row names `owlery/test-probe-for-1374-s-run-on-the-real-pa`; no round records stand; issue #1418 ("no review round beyond what the route asks") | holds. Review `straight to the PR` agrees with the route "Inspection only", and no round was taken. The grounds are the person's choice, not the orchestrator's. |
| The frame's other sections (*Scope*, scenarios, *Alternatives considered*) against the issue | — | issue #1418 *What the work changes*, *Done when* | holds. *Scope* item 3 leaves the pull request stage, "Retry pull request" and the close to the orchestrator after this inspection, as the issue's body itself orders. The frame does not depart from the issue. |

```iadd
target: 0d0ed1e36c84484dab0133e77d29dfee4faba34b against origin/release/v0.10.1
Verdict: cleared
built-by: 3c6a82e5-6499-4304-87a4-a9b4b0b55fc0
inspected-by: c0a6818b-f1bb-4334-8c05-cd49cf7a1e32
model: claude-opus-5-5
rules: owlery 0.10.0
workflow: owl-chain
inspector: owl-chain
```
