# Review round 2: 1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree

```iadd
target: 998f95ed, fixes a23010c7..998f95ed
```

This is the verifying round of round 1. The range on the first-parent line holds the orchestrator's frame fold `52b096f8`, the fix pass `d631b9f3`, the two commits that close round 1's findings (`11ec26fd`, `e749f9b0`), and `998f95ed`, a merge of `origin/release/v0.4.0` at `7b71be2b`, which brought #545. The round reviewed the branch's own commits of the range and the merge's resolution, as the plugin's `skills/code-review/merge-round.md` asks. `git show --remerge-diff 998f95ed` prints no hunk, so git resolved the merge and no person changed a line of it. `role-bundle.test.ts` merged without conflict: #545 changed the cases of the bundle's notice and of the files beside the four folders, and this work changed the case of the orchestrator's definition. The fix's `gone` list stands at `role-bundle.test.ts:760` after the merge.

The merged tree was read for whether it contradicts this work. #545's `taken.json` names `agents/inspector.md` as taken from AgenticSeal's `agents/sealer.md`, with the release up to which AgenticSeal's changes were weighed. `agents/orchestrator.md` and `skills/inspection/SKILL.md` stand in its `own`. This work's edits are Owlery's own changes, and they change no AgenticSeal release weighed, so no entry is owed. `frame/plan.md` *Overlap with the release* says the same of #545, and it holds at the target.

Carried from round 1 and not established again: where the subjects live (`finding-chains.ts`, `settlement.ts`, `step.ts#gateBefore`, `daemon-chain-run.ts`), and the older build's reading at `6c743aa4`, which this round opened again only at the lines finding 2 names. Every verdict below was reached at the target.

## Findings

### 1. `CLAUDE.md` now cites only the convergence rule for what a chain is, and that rule does not pass over a finding located in the records

```iadd
severity: should
kind: handover mismatch
location: `CLAUDE.md:33`
evidence: read `CLAUDE.md:33`, `apps/desktop/role-bundle/agents/orchestrator.md:295-315`, `apps/desktop/role-bundle/agents/orchestrator.md:316-328`, `agentory/threads/1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree/frame/design.md:96`; executed `git grep -n -F 'passed over' -- CLAUDE.md` (no line, exit 1)
regression: round-1#5
```

Why it matters: the unit is the rule of `CLAUDE.md` *Review* that binds the session orchestrating a release under the AgenticSeal plugin. *Scope* item 6 has that session count the chains "as H1 defines them", and H1 says that a finding every path of whose `location:` lines stands in the work item's directory is passed over and not counted. The fix pass replaced `CLAUDE.md`'s own statement of the chain with a citation of `agents/orchestrator.md` "in the rule opening *The rounds are converging where each round leaves less to do than the round before it*". The defect came from round 1's paste-ready fix, which cited that one rule and dropped the sentence on records-only findings without checking where the definition stood.

The cited rule is `orchestrator.md:295-315`. It holds the run back through `reopens:` and `recurs:` lines, the longest run, and the references that end a run. It says nothing of findings located in the records. The pass-over stands in the next rule, `orchestrator.md:316-328`, which opens **A finding located in the work item's records alone counts toward neither signal**. In this bundle a rule cited by its bold lead is one paragraph. `frame/design.md` `## Removes` cites the convergence rule and the records-only rule as two rules, for example. The sentence the fix removed from `CLAUDE.md` said: "A finding every path of whose `location:` lines stands in the work item's directory is passed over and not counted". The search above finds no such sentence in `CLAUDE.md` at the target.

So a release session that follows the citation counts a records-only finding as a link. A chain then reaches its third finding a round early, and the session sends each open `should` to a follow-up issue where H1 sends none. Round 1's close of finding 5 holds, since the definition is no longer stated twice, and the confirmation below names it.

The fix cites both rules. `CLAUDE.md:33` is the one place that sends the release session to the definition. The `changelog.md` row for `CLAUDE.md` *Review* states no definition, so it needs no change.

```markdown
- **From round 3, the session that orchestrates a release under the AgenticSeal plugin counts the chains of findings before each fix pass, as `apps/desktop/role-bundle/agents/orchestrator.md` defines them in the rules opening *The rounds are converging where each round leaves less to do than the round before it* and *A finding located in the work item's records alone counts toward neither signal*, and where an open finding stands at a chain's third finding, each fix pass from that round on takes the open `must` findings alone.** From that round on, the session files a follow-up issue in this repository for each open `should` and closes the finding `deferred #<issue>`. A first reopen and a regression alone are fixed as any finding is. The rule holds wherever the plugin's own signals table says otherwise, since that table is AgenticSeal#1829's to change. The owner set this on 2026-12-04 (#801): "같은것이 3번째 반복되면 3번째부터로하는거어때?"
```

```iadd
verdict: fixed 1d6f534e
answer: `CLAUDE.md:33` now cites both rules of `apps/desktop/role-bundle/agents/orchestrator.md`, "in the rules opening *The rounds are converging where each round leaves less to do than the round before it* and *A finding located in the work item's records alone counts toward neither signal*", the round's sentence word for word. The bold lead of the second rule stands at `orchestrator.md:316`, so the citation reaches it (`grep -n "records alone" apps/desktop/role-bundle/agents/orchestrator.md`). The round's own probe `git grep -n -F 'passed over' -- CLAUDE.md` still prints no line, because the fix cites the rule by its lead and does not restate its words, which is the one-home reading of round-1#5. `git grep -n -F "records alone counts toward neither" -- CLAUDE.md` prints `CLAUDE.md:33`. `node apps/desktop/scripts/tests-reading.mjs CLAUDE.md` prints no file, so no test reads `CLAUDE.md` and there was none to run through `test-in-electron.mjs`; the same script over `agents/orchestrator.md` names the chain and role-bundle files, which this fix did not touch.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the two new items of `gone` at `role-bundle.test.ts:760` are the two removed bullets as `flat` holds them, and the dead item is gone. The probe `test_tmp_gone.mjs` flattened `agents/orchestrator.md` at `origin/release/v0.4.0` and at HEAD as the case does. Both new items are in the base's text and absent at HEAD, so the case fails where either bullet returns. The class is each signal `## Removes` names, and each has an item that the base holds: the reopen and regression bullets, "Two rounds in a row each raise", "raises it again" and "raised again", and "first four signals" and "A reopen or a regression located". Executed.

```iadd
confirms: round-1#2
```
What holds: `frame/plan.md:88` *Operational impact* and acceptance row 16 at `frame/design.md:84` carry round 1's text word for word. The older build's reading they state was opened again at `6c743aa4`. Its `settlementOf` refuses only a value outside `SETTLES` or a finding outside `open`. The "is closed already" throw in `settlement.ts` is reached only for a settled finding that is already closed, and `step.ts` names as open only the findings with no close. So a second settlement of the open `must` findings, or none, is what the build does. Read.

```iadd
confirms: round-1#3
```
What holds: the line at `prompts.ts:184` now gives the settlement to the daemon's chain and the person's word to a pane, and the pins `chain-prompts.test.ts:292` and `chain-command-stages.test.ts:374` carry the same sentence. The class is each prompt that both chains read. `chain-command-stages.ts` imports only `routeJudgedSays` and `routeJudgmentOf` from `chain/judgments.ts`, so a pane reads no prompt of convergence or of settlement. The fix pass's prompt is the one such prompt. Both test files passed in this round's run, executed.

```iadd
confirms: round-1#4
```
What holds: the `to` lines of the `docs/iadd.md` and `docs/iadd.ko.md` operations at `frame/design.md:149` and `:153` carry round 1's text word for word. Each gives the settlement to the daemon's chain and the stop for the person's word to a pane, which matches the `add` to `docs/architecture.md` at `:129`. Read.

```iadd
confirms: round-1#5
```
What holds: `CLAUDE.md:33` no longer states the chain in the words of the `add` at `frame/design.md:129`. The chain check's run over this record printed no notice at `frame/design.md:129`, where round 1's run printed the copy of `CLAUDE.md`, executed. Finding 1 of this round is a defect the citation brought in, so that close stands beside a regression.

What matched: the `add` to `docs/architecture.md` at `frame/design.md:129` states the chain in the words of `agents/orchestrator.md:300-306`. The fix pass's answer to finding 5 named that overlap, and the caller asked for a judgment on it. It is no finding. The two texts are for readers that cannot open each other's file. The bundle ships with the app into role sessions in other repositories, and `role-bundle.test.ts:405` and `:410` hold that no text of the bundle cites a file the bundle does not hold. So `orchestrator.md` cannot cite `docs/architecture.md` in place of its own statement. Since this work, the chain is also a rule the daemon's code decides by (`finding-chains.ts`, H1), and the policy root, which outranks the code, is where that rule is fixed. The `check:` line of the `add` names the cases that hold the code to it. The bundle's text stands to the policy as the code does: it is product text held to the policy by `role-bundle.test.ts:738`. The policy document already keeps that relation for the settlement: `docs/architecture.md:411` states `fix`, `reject` and `defer`, and `orchestrator.md:369-377` states them for the agent. The paragraph at `docs/architecture.md:357` does say that it does not restate what the orchestrator weighs for the route. That is a choice of that one paragraph and no rule of the policy root. A later change to the chain owes `docs/architecture.md`, its `.ko.md` edition, `orchestrator.md` and `finding-chains.ts`, as any change of a rule owes its policy, its code and its shipped text. Read, and executed with the word-run comparison under `## Probes`.

What matched: the merge's resolution is git's alone, and the merged tree contradicts no unit of this work and no record a later step acts on. `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` were read whole at the target. Their sentences still hold against the merged tree. The one path they name that the merge changed is `role-bundle.test.ts`, and the row of #545 in `frame/plan.md` *Overlap with the release* names it as changed by both works, which is what the merge shows. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds one subject, the run of a work item's chain from step to step, since this range did not change it and its growth since the base is the two steps round 1 named, `recordUnconverged` and the settlement's ask and record.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds one subject, the chain command's stages as `owed` prints and records them, since this range changed one pinned sentence of the fix pass's prompt in a case that was already there.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds one subject, the orchestrator's judgments in the daemon's chain run through the fake adapter, since this range did not change it.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds one subject, the role bundle's texts as the tree holds them, since this range changed the `gone` list of the orchestrator's case and the merge brought #545's narrower notice cases, both pins of bundle texts.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 27 built-app files of the `app` layer that `tests-reading.mjs` names for the paths of the range, `role-bundle-app.test.ts` and `role-session.test.ts` among them. The merge brought #545's changes to the role bundle, which the built app is built from. `unverified` | `apps/desktop/test/` | The orchestrator, in the broad gate (`docs/testing.md` *The runs of a work item*) |
| The 99 further files that `tests-reading.mjs` names for `apps/desktop/package.json` alone. The merge brought #545's version move there, and no unit of this work reads the version. `unverified` | `apps/desktop/test/` | The orchestrator, in the broad gate |
| The typecheck and the broad gate, `node scripts/gate.mjs`, at the head the inspection reads. `unverified` | the tree at the inspected head | The orchestrator, before the inspection |
| The orchestrator's reading of the rewritten definition on a real `claude` login, where a settlement at a chain's third finding leaves a `must` open (acceptance rows 2, 8 and 9) | `frame/questions.md` Q1, `gaps.md` `## Not verified` | The owner, in the walk of release 0.4.0 |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 122 files of the layers logic, process and pty that tests-reading.mjs names for the paths of the range, less those it names for apps/desktop/package.json alone>` in `apps/desktop` | Exit 0. 122 files and 2136 cases passed. The budget report named seven files past their layer's budget, among them `chain-judgments.test.ts` at 97.0 s and `chain-command-stages.test.ts` at 69.6 s, in a run beside other worktrees' runs. The report fails nothing |
| `node <scratch>/test_tmp_gone.mjs`: each `gone` item against `agents/orchestrator.md` flattened at `origin/release/v0.4.0` and at HEAD | Exit 0. Both new items and the five census phrases stand in the base's text, and none stands at HEAD. The first three items stand in neither |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0. It named `daemon-chain-run.ts` (844, 784 at the merge base), `chain-command-stages.test.ts` (963, 892), `chain-judgments.test.ts` (896, 755) and `role-bundle.test.ts` (881, 866) |
| `git show --remerge-diff 998f95ed` | No hunk: git made the merge's resolution |
| A comparison of the runs of 8 words of the `add` at `frame/design.md:129` with `agents/orchestrator.md` at HEAD | 28 of 347 runs stand in `orchestrator.md`, in four places: the run back, the two findings of one round, the regression as a new finding, and the count signal |
| `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, AgenticSeal 0.50.2 | Exit 0. It refused nothing in this record but finding 1, which has no close block yet. It named the missing `trail/gate.md` and `inspection.md`, which come later. It printed no notice at `frame/design.md:129` and no line for the `File length` key |
