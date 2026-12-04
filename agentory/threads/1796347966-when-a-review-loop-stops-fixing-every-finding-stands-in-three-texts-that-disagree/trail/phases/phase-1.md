# Phase 1: 1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree

## What this phase found

**The frame holds, and the build follows it.** Before the build, the frame was read against the tree at `34ee8f41`, a merge of `origin/release/v0.4.0` that holds #347, #804, #418 and #699. H1 to H7 name every value the daemon, the chain command and the prompts read and write. Each *Scope* item names a file the tree holds. The neighbours that *Overlap with the release* names, #699's paragraph above the convergence rule and the route's prompt beside the judgment's, stand as that table says, and this build changed neither. No part of the frame had to change for the build to hold.

**The gaps of the frame this build filled, each with what it took and who reads it.** The proofer reads each of them against `frame/design.md`.

- *A finding's place in a chain reads its close block's `location:` lines too.* H1 says that a finding counts where a path its `location:` lines name stands outside the work item's directory, and it does not say whether a close block's `location:` line is one of them. The build counts a finding where any path of its finding block's or its close block's `location:` lines stands outside the directory, and counts a finding that names no path. That is how the pull request check reads a finding located in the records (`pr-check/skills/code-review/scripts/chain_check.py#finding_of`, whose `paths` add the close block's `location:` paths, and `#located_in_records`, which needs one path at least). So a finding the check reads as located in code is counted in a chain, and the two never disagree on one record. `test/chain-finding-chains.test.ts` scenario 5 holds a finding whose close names a path outside.
- *An open finding located in the records alone is named last in its chain and not counted.* H7 says that the open finding stands last in each entry. The chain names it there so a reader sees which open finding the chain stands for, and `counts` leaves it out, as H1 asks.
- *Where two runs back count the same, the `reopens:` run is taken.* H1 asks for the longest run and says nothing of a tie. A tie changes which findings a chain names and never its count, so the gate, `owed` and the fix pass's prompt decide the same either way.
- *A reference that names a round alone joins nothing.* The round record's reader takes a `reopens:` or `recurs:` line of the form `round-<N>` with no finding, and H1 runs back from finding to finding. The build reads such a line as ending the run. The proofer writes every reopen of a finding as `round-<N>#<n>` (`role-bundle/skills/code-review/SKILL.md` *Earlier rounds*).
- *"No settlement stands" in H5 reads `Standing.settlements` as empty.* A settlement after an earlier round sends every later round to the settlement, so after one stands no fix pass needs to know that one more return ends the fixing of every finding.
- *Owlery's decision of H2 and the settlement are committed under the judgments' subject, `chore: record the orchestrator's judgment after round <N>`, in two commits.* `chain/record-names.ts#isRecordSubject` reads that subject as a commit of the work item's records alone, and the decision writes the sentence the orchestrator's `no` writes (H2), so the gate, a cut and an older build read it unchanged. `frame/plan.md` *Verified by* names the two commits in that order.

**The choices left to the build, each with its row of `frame/plan.md` *Alternatives considered*.**

- *The wording of the step's `does:` and `how:` lines, of the decision's `grounds:` and of the prompts beyond H5.* The step's `how:` gives, for each finding, its heading as the issue's title, the round record's path and the branch, as H4 asks. The grounds of Owlery's decision name each chain oldest first, as H2 asks. The judgment's prompt says that Owlery counted the chains and that no open finding of the round stands at a chain's third finding. The settlement's prompt names the findings it asks apart from the `should` findings Owlery settled, and names each chain where Owlery decided.
- *Where the chain reading is called from.* The standing counts the chains of the last round's open findings once (`Standing.atThird`), and the gate, `owed` and the settlement read that value. The gate does not call the module itself: `finding-chains.ts` takes `inFolder` from `step.ts`, and a call from `step.ts` back into it would make an import cycle. The fix pass's stage calls `chainsOf` and `atSecond` for the pass's own round. The module's units are `chainsOf`, `atThird`, `atSecond`, `chainsSaid` and `unconvergedGrounds`.
- *Each further docstring outside the policy root.* Beyond the four *Scope* item 8 names, this build changed the header and the `Gate`, `Standing.atThird` and `Standing.unconverged` docstrings of `chain/step.ts`, the header of `chain/settlement.ts` and each function it adds, `chain/judgments.ts#convergencePrompt` and `#convergenceDecided`, `chain/prompts.ts#fixPassPrompt`, `build-stages.ts#fixPassStage`, the docstring of `chain/standing.ts#standingOf`, `daemon-chain-run.ts#ChainRunSubject.runChain`, `#runSettlement` and the two methods it adds, and `daemon-chain-stage.ts#OWLERY_DECIDES`. The search behind this list was `git grep -n "not converging\|are converging\|judgment of convergence" -- apps/desktop/src`, a sample, and each line it printed was read.
- *Whether `apps/desktop/src/daemon/daemon-chain-run.ts` passes the guide of 800 lines.* It does: 844 lines, 784 at the merge base. It still holds one subject, the run of a work item's chain from step to step. The 60 lines are the decision of H2 and the settlement's split, both steps of that run. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names three files of this change besides it:
  - `apps/desktop/test/chain-judgments.test.ts`, 755 to 896 lines. H6 places the daemon's cases of #801 there, beside the orchestrator's other judgments of the same chain.
  - `apps/desktop/test/chain-command-stages.test.ts`, 805 to 876 lines. H6 places the cases of `owed`'s `chains` there, beside the other cases of `owed` and `fix-pass`.
  - `apps/desktop/test/role-bundle.test.ts`, 871 to 886 lines. The pins of the rewritten rules stand in the two cases that pinned the old ones.

**One departure from the frame.** `apps/desktop/src/daemon/daemon-chain-stage.ts`, which the frame names nowhere, now exports `OWLERY_DECIDES`, the `by:` value of a decision Owlery makes on its own reading. Its text is unchanged. `daemon-chain-run.ts` writes the decision of H2, the settlement of `should` findings alone and the step of H4 with that value. A second copy of the word would be a second home of one fact (`skills/core/SKILL.md` *The rule a mechanism is kept against*).

**What the cases hold, and where.** H6 places every case.

- The module: `test/chain-finding-chains.test.ts`, scenarios 1 to 7 and H2's grounds.
- The settlement: `test/chain-settlement.test.ts`, scenarios 8, 10 to 12 and 15, and H3 and H4.
- The prompts: `test/chain-prompts.test.ts`, scenarios 21 and 22; `test/chain-orchestrator.test.ts`, the judgment's prompt of H5.
- The gate: `test/chain.test.ts`, scenarios 1, 2 and 13 as the gate reads them.
- The daemon's chain through the fake adapter: `test/chain-judgments.test.ts`, scenarios 1, 2, 8, 9, 13, 21 and 22, and a standing that counts the last round's open findings alone.
- The chain command: `test/chain-command-stages.test.ts`, acceptance rows 19, 20 and 21.
- The bundle's texts: `test/role-bundle.test.ts`, row 17.

The fake adapter's reading of the settlement prompt (`test/chain-roles.ts#givenSettlement`) follows the prompt's new record line, and `linedRecord` writes a round record with `reopens:`, `recurs:` and `regression:` lines and `should` findings. The Standing literals of `test/chain-build.test.ts`, `test/chain-frame.test.ts`, `test/chain.test.ts`, `test/chain-settlement.test.ts` and `test/pr-check.test.ts` gain `atThird: []`. Acceptance rows 14, 16 and 18 are the round's reading, as the frame says.

**The census of the removed sentences.** At `34ee8f41`, `git grep -n -e 'first four signals' -e 'raises it again' -e 'raised again' -e 'Two rounds in a row each raise' -e 'A reopen or a regression located' 34ee8f41 -- apps/desktop/role-bundle docs CLAUDE.md` printed six lines of `apps/desktop/role-bundle/agents/orchestrator.md`, at lines 304, 306, 309, 318, 336 and 339. At this phase's head, the same search without the commit prints nothing and exits 1. `test/role-bundle.test.ts` names each removed sentence as gone.

**The red of each new case, and the mutation runs.** The four daemon cases of #801 were run against the base's source, with this phase's tests in place: each failed. Every unit that adds behaviour had an `agentic mutate` run after the commit `5b7db81c`, each mutant against the narrowest file whose cases cover it:

- `chain/finding-chains.ts`: 13 mutants, 13 red. They cover the records-only rule, the close block's paths, the `recurs:` link, the bound on a round not earlier, the tie, the open finding's place, the order and the filter of `open`, the bounds of three and two, how the chains are joined, and the one and the many of the grounds.
- `chain/settlement.ts`: 10 mutants. Eight were red at once. Two needed a second look:
  - The sort of `followUpsOf` survived. A case now gives the findings in reverse, and the mutant is red.
  - The refusal of a `follow-up` answer had no verdict at first: its run waited past 300 s for the machine's turn, which another worktree's whole suite held. Run again, it was red.
- `chain/step.ts#gateBefore`: 2 mutants. The guard that only a run that settles takes `chained` survived. A case now asks a run that settles nothing and judged nothing, and the mutant is red.
- `chain/prompts.ts#fixPassPrompt`: 2 mutants. Naming the chain's first finding in place of the one before the open finding survived. A case now gives an open finding located in the records alone, whose chain names it last and uncounted, and the mutant is red.
- `chain-command-stages.ts`, `chain/standing.ts` and `build-stages.ts`, each against the chain command's cases of #801. Two mutants survived there:
  - The standing's filter to open findings. The case "the chains as the standing reads them" in `test/chain-judgments.test.ts` now holds it, and the mutant is red.
  - `build-stages.ts`'s condition that no settlement stands. The pane never settles, so the daemon's case of scenario 22 holds it, and the mutant is red there.
- `daemon-chain-run.ts`, against the daemon's cases of #801: 8 mutants, 8 red. They cover the gate's `chained` step, the `by:` of Owlery's decision and of the step, the withdrawal of a decision whose commit failed, the settlement that starts no session, the merge of Owlery's `follow-up` into the orchestrator's answer, the findings the prompt asks, and the step itself.

**The run on the real path.** A built app was started in the background, as `docs/architecture.md` *Measure before building* has an agent start it: `OWLERY_BACKGROUND=1`, a user data folder of its own, and stand-ins for the login shell and the Claude Code CLI. The stand-in CLI prints a version and fails every other call, and notes each call. The work item stood in a repository under the builder's scratch folder. Its branch held round records 1 to 3, and round 3 left two `should` findings open, finding 1 reopening round 2's finding 1, which reopened round 1's. The store held its chain as cut, so the daemon started it again from the records at its start (`daemon-chain-start.ts#resumeCut`). The daemon then made three commits:

1. `decisions.md` with decision 1, `by: owlery`, which says that the rounds are not converging after round 3, with the grounds `round-1#1, round-2#1, round-3#1`.
2. `decisions.md` and `round-3.md`: decision 2, which settles both findings `follow-up` with `by: owlery` and no `heavy:` line, and step 3, `by: owlery`, `state: left`, naming `round-3#1` and `round-3#2`. Both findings are closed `deferred decision 2`.
3. The broad gate's run.

The stand-in CLI's first call other than `--version` came at the second after the gate's commit, as the inspector's session, which failed. So the daemon's chain started no role session before the broad gate.

In the same kind of repository, the built chain command, run through the launcher `owl-chain` the app wrote, printed at `owed` the step `fix-pass` with `"chains":[["round-1#1","round-2#1","round-3#1"]]`, and moved no commit and left no change (acceptance row 19). On a copy of the branch whose round 3 and the record of round 2's fix pass were taken away, `owed` printed the fix pass of round 2 with `"chains":[]`. Its prompt held the line of a chain's second finding and `  - finding 1, after \`round-1#1\`` (acceptance row 21). A settlement with an open `must` starts the orchestrator, an agent, so `frame/questions.md` Q1 holds that run.

**The runs of the phase.**

- The suite of the layers `logic`, `process` and `pty` on the 96 files `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths, without the nine of the `app` layer: 96 files and 1,683 cases passed.
- `pnpm run typecheck` exits 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 25 files passed and 3 were skipped, 279 cases passed and 11 were skipped.

After those runs, cases moved between files as H6 places them. For the mutants that survived, one case was added and three cases gained an assertion. The files they touch were run again and passed. None of the moves or additions touches a path of the built-app suite's input.

The layers' budget report named six files past their budget in the run of 96 files. Among them were `test/chain-judgments.test.ts` at 78.0 s and `test/chain-command-stages.test.ts` at 67.0 s, against 60.0 s, in a run beside other worktrees' suites. The report fails nothing. The cases of #801 took about 14 s and 6 s of those two files in that run.

**What this phase did not write.** The policy text of `docs/architecture.md`, `docs/iadd.md` and their `.ko.md` editions is the settle's write from `frame/design.md` `## Rule changes`, and this build changed none of it.
