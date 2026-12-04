# Inspection: 1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate

The audit read HEAD `a5d0a588` against the base `origin/release/v0.4.0`, which resolved to `78a73c7a`. An earlier inspection read `010f5e5a` and withheld; the commit since its target, `a5d0a588`, touches `gaps.md`, `trail/phases/phase-1.md` and this file alone. So this audit re-ran the claims those two records hold, read the parties again, and carries the earlier re-runs of the code, whose coordinates no commit since `010f5e5a` touched. Each re-run below ran in a clone of HEAD under the inspector's scratch directory, and never in the tree under audit.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad run is at HEAD or followed only by the work item's records | `trail/gate.md:4`, `run: 7f32c9cb against 78a73c7a` | `git log --ignore-submodules=none --no-merges --name-only 7f32c9cb..HEAD ^78a73c7a`, and `git merge-base --is-ancestor 7f32c9cb HEAD` | holds: `7f32c9cb` is an ancestor of HEAD, and `ea77ae90`, `010f5e5a` and `a5d0a588` follow it, touching only `trail/gate.md`, `frame/plan.md`, `pr.md`, `gaps.md`, `trail/phases/phase-1.md` and `inspection.md` of the work item's directory |
| The pull request body is `pr.md` above the line and the records' copy below it | the body file `agentic pr-body` composed at HEAD | `agentic pr-body <item> --body <file> --base 78a73c7a --check` | holds: exit 0, "matches" |
| In the chain command the turn on the machine is asked before the checks' commands are read, so with no daemon it says "No daemon of Owlery answered, so lint runs now without waiting its turn on the machine." before it refuses a missing command | `trail/phases/phase-1.md:23`; `gaps.md:12` | in the clone, a probe `apps/desktop/test/test_tmp_turn_order.test.ts`, a copy of `chain-command-workflows.test.ts` with one line added after the `gate` refused for a missing `Broad gate` command: `expect(on.told.at(-1)).toBe("No daemon of Owlery answered, so lint runs now without waiting its turn on the machine.")`; then `node scripts/test-in-electron.mjs test/test_tmp_turn_order.test.ts`, at HEAD and with a `gateOwed` call placed before `inTurn` in `chain-command-stages.ts#gateRun` | holds: at HEAD 11 of 11 passed; with the read placed before the ask, the case failed at the added line 200, "expected undefined to be 'No daemon of Owlery answered, so lint…'" |
| The daemon reads every check's command first and asks its turn after, at the base as at HEAD | `gaps.md:12`; `trail/phases/phase-1.md:23` | read `apps/desktop/src/daemon/daemon-gate.ts:228` and `:251` at HEAD, `apps/desktop/src/daemon/stage-records.ts#gateOwed` (`commandsOf` over every check), and `git show 78a73c7a:apps/desktop/src/daemon/daemon-gate.ts`, lines 218 and 240 | holds: `gateOwed` at `:228`, then `turnGiver().ask` at `:251`; the base has the same order at `:218` and `:240` |
| The broad gate's path in the chain command asked before it read before this work | `gaps.md:12`, "as the broad gate's path did there before this work"; `trail/phases/phase-1.md:23` | `git show 78a73c7a:apps/desktop/src/daemon/chain-command-stages.ts`, lines 491 and 501 | holds: `inTurn` at `:491`, then `gateOwed` at `:501` |
| No other record states that both launches ask before they read | the work item's records | `git grep -n -i -E "both launches\|its turn\|the turn\|turn on the machine\|before (any\|the) (command\|commands)\|commands are read\|reads the commands\|commandsOf\|gateOwed\|the ask"` over the work item's directory, and the same words over the lines the diff adds outside `agentory/` | holds: the order is stated at `gaps.md:12`, `trail/phases/phase-1.md:23` and `trail/rounds/round-1.md:102`, the last a round's reading of `21f47820` that says the daemon reads first, which HEAD bears out. `changelog.md:7` and `frame/design.md:131` say the commands are read before any command starts, which holds in both launches. The comments of `chain-command-stages.ts#gate` and `daemon-gate.ts` state each launch's own order. This is a sample over the words of the fact |
| `round-2#1`'s case fails with the `beyond` read of `checkOwed` taken out, under each skeleton, and both judged clauses of *A small change* hold | `trail/rounds/round-2.md`, finding 1's `answer:`; `3fdbb307` | `git diff --quiet 3fdbb307 HEAD -- apps/desktop/src/daemon/chain/step.ts apps/desktop/test/chain-skeletons.test.ts` | holds: exit 0, so neither coordinate moved since the first inspection re-ran the case red with the guard removed (4 of 18 failed) and green at HEAD, and read `3fdbb307` as a test file alone. Carried from that run, not re-run |
| The earlier re-runs of acceptance rows 7 and 13, of `round-1#1`'s case, of the probe of `fields.py`, of `## Removes` and of the merge's thirteen paths | the first inspection's rows | `git diff --stat 010f5e5a HEAD` | holds: the diff touches the work item's records alone, so those results stand for the code. Carried, not re-run |

No line of `trail/gate.md` names a file failing in one run of two, so `skills/verify/one-run-of-two.md` was not opened.

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | A module names checks by a `config` of `Broad gate` or a `Heavy commands` entry; the gate's step runs the first that does not hold, records a pass with `check: <name>` and stops naming a failed one; every check's command is read before a check's command starts; the broad gate's newest run is the newest block with no `check:` line; the prompt names each check and each change to its command or input; the window's gate line names the check | the issue's *Done when*; the diff; the changelog; the corrected build records | none |
| the build | Phases 1 and 2 deliver *Scope* items 1 to 8; the merge record resolves thirteen paths; `trail/phases/phase-1.md:23` and `gaps.md:12` now say the chain command asks its turn before it reads the commands and the daemon reads them first | the design; the diff; the probe and the reads above | none. The disagreement the first inspection withheld on is gone at HEAD |
| the last round | Round 2 confirms `round-1#1`, finds the missing case under `inspection-alone` (`#1`, fixed `3fdbb307`) and the stale `gaps.md` row (`#2`, fixed `38c90153`), and reads the merge's resolution with no finding | the diff; the carried re-run of `#1`; the closed row of `gaps.md` | none |
| the changelog | Checks beyond the broad gate, their form's refusals, the gate's step one check at a time with every command read before any starts, the `check:` line, the prompt's lines, the window's line, and the compatibility break | the design; the diff; both launches' order | none |
| the orchestrator's part of the pull request body | `Closes #768`, and the prefix row's Judgment and Grounds quoted from `frame/plan.md` *Judgments of the run*, row 2, then the attribution line | the issue, open in the milestone; #836, open, as the Grounds say; the two language keys read English, so no `pr.<lang>.md` is owed | none |

`routing.md`: the `Implementation` row reads `crafter`, and each phase whose Status cell holds a commit has its record. Nothing in `a5d0a588` changes that reading.

`gaps.md` `## Not verified`: the open row, the inspection of a real `claude` session after the checks, is no promise of this work; `frame/questions.md` holds it as #348's Q1, the owner's. The closed row holds.

The commits after round 2's record are `3fdbb307` (`round-2#1`), `38c90153` (`round-2#2`), and the records `7f32c9cb`, `ea77ae90`, `010f5e5a` and `a5d0a588`. No commit after it touches a path outside the work item's directory that no finding names. The rewrite `a5d0a588` made to `gaps.md:12` and `trail/phases/phase-1.md:23` is read in the rows above.

`agentory/parity.json` is not in git, so no comparison with an original is owed.

```iadd
target: 010f5e5a against 78a73c7a
confirms: round-2#1
Verdict: withheld reason: the build's account, `trail/phases/phase-1.md:23` and `gaps.md:12` (which the pull request body copies), says the turn on the machine is asked before the checks' commands are read in both launches, as the broad gate's step did before; HEAD contradicts it for the daemon, which reads every check's command through `gateOwed` at `apps/desktop/src/daemon/daemon-gate.ts:228` before it asks its turn at `:251`, as the base did at `:218` and `:240`, so only the chain command (`apps/desktop/src/daemon/chain-command-stages.ts:502`, then `:512`) asks first
```

```iadd
target: a5d0a588 against 78a73c7a
confirms: round-2#1
Verdict: cleared
```
