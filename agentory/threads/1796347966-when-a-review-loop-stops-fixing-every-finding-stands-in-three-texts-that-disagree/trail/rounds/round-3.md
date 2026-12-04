# Review round 3: 1796347966-when-a-review-loop-stops-fixing-every-finding-stands-in-three-texts-that-disagree

```iadd
target: 70561d90, fixes d8e4e35b..dc31e7f3
```

This is the verifying round of round 2. The inspector withheld the work item at `99b6ec17`, recorded at `70561d90`. The fix `1d6f534e` is small by count, but no test reads `CLAUDE.md`, so the first judged clause of the plugin's *A small change* does not hold for it. The range `d8e4e35b..dc31e7f3` holds `1d6f534e`, which changes one line of `CLAUDE.md`, and `dc31e7f3`, which appends the close block to round 2's finding 1. The range holds no merge of the base, and `origin/release/v0.4.0` still stands at `7b71be2b`. The commits after the range, `354f5d83`, `99b6ec17` and `70561d90`, touch only the work item's records: `frame/plan.md`, `pr.md`, `gaps.md`, `trail/gate.md` and `inspection.md`. The round read those records at the target.

Carried from rounds 1 and 2 and not established again: where the chain's subjects live in the daemon, and the census of `## Removes`. The round re-ran the census of the citation, below. The `File length` lines name the same four files at the same counts as round 2, and this range changed none of them.

## Findings

None. The round found no defect in the fix diff, in `CLAUDE.md` *Review*, or in the records the target reads.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `CLAUDE.md:33` now sends the release session to two rules of `apps/desktop/role-bundle/agents/orchestrator.md`. The first is the rule opening *The rounds are converging where each round leaves less to do than the round before it*, at `orchestrator.md:295`. The second is the rule opening *A finding located in the work item's records alone counts toward neither signal*, at `orchestrator.md:316`. The probe `test_tmp_cited_leads.mjs` takes the two leads from `CLAUDE.md` *Review* and searches the bundle's definition for each, its line breaks flattened. Each lead opens exactly one paragraph and stands nowhere else in the file. Together, the two rules hold each clause of H1 that a release session needs (`frame/design.md:96`):

- The run goes back through the earlier finding that a finding's `reopens:` line or `recurs:` line names.
- The longest run back counts, so two findings of one round that name one earlier finding make no chain of three.
- A reference ends the run where it names a round that no record holds, or a finding that its record does not hold.
- A finding located in the records alone is passed over and not counted. "Located in the records alone" means that every path its `location:` lines name stands in the work item's directory.
- A `regression:` line joins a chain only through a `recurs:` line or a later `reopens:` line.

The second rule is the one whose pass-over round 2 found missing. The bundle's case pins that rule's bold lead at `apps/desktop/test/role-bundle.test.ts:743`, so a rename of the lead fails a case in the bundle.

The fix covers its class. The class is each text that sends a reader to the convergence rule for what a chain is. `git grep -n "rounds are converging where each round leaves\|records alone counts toward neither" -- . ':(exclude)agentory/threads'` prints `CLAUDE.md:33`, the rule itself at `orchestrator.md:295`, the pin at `role-bundle.test.ts:743`, and `apps/desktop/role-bundle/skills/inspection/SKILL.md:206`. The skill's citation is for a pane's session. That session reads the count `owed` prints from `finding-chains.ts` and counts nothing itself, so it carries no defect of this class. The fix replaced no mechanism and fixed no race. Round 2's finding carries no `recurs:` line, so the class owes no list of paths. Executed, and read at `CLAUDE.md:33` and `orchestrator.md:295-328`.

What matched: the round read the rule as a release session holding only `CLAUDE.md` and the bundle's `agents/orchestrator.md`, and that session counts the chains as H1 does. H1 has one clause that the two cited rules do not state: a reference that names a round not earlier than its own ends the run. That clause changes nothing for a release session. The convergence rule says that a run "takes the earlier finding" that a line names. The session's records also pass the plugin's `chain_check.py` at each commit, and its `channel` refuses any `reopens:` or `recurs:` line that names a round not earlier than its own record ("which is not an earlier record of this work item"). So no committed record holds such a reference for the session to follow. Read, in `chain_check.py` of AgenticSeal 0.50.2, at the clause `n >= here.number`.

What matched: `CLAUDE.md` *Review* is read whole against acceptance row 18 (`frame/design.md:86`) and *Scope* item 6 (`frame/design.md:43`), by the rule of `CLAUDE.md:3`. The rule states the parts that are the release session's own:

- who counts, and from round 3;
- that each fix pass from a chain's third finding on takes the open `must` findings alone;
- that each open `should` goes to a follow-up issue in this repository, closed `deferred #<issue>`;
- that a first reopen and a regression alone are fixed as any finding is;
- that the rule holds where the plugin's signals table says otherwise;
- the owner's words, with their date.

*Scope* item 6 names each of these parts. For what a chain is, the rule cites the two rules above and restates no word of them: `git grep -n -F 'passed over' -- CLAUDE.md` and `git grep -n -F 'longest' -- CLAUDE.md` print no line. No policy document under `docs/` states the chain at the target. The `add` to `docs/architecture.md` at `frame/design.md:129` is the settle's to write. So the rule links to the one text that holds the chain now, and copies nothing whose home is a policy document. After the settle, the policy paragraph and the bundle's rule state one chain, and `role-bundle.test.ts` holds the bundle's text to it. A release session that follows the citation then counts as the policy says, whether or not the settle repoints the citation. The rule cites no third rule of the bundle. The rule opening *Owlery counts the chains where the daemon runs the Owl Chain* tells what Owlery does, which a release session under the plugin does not run, so leaving it out is right. Read, and the two searches were executed.

What matched: the records that the commits after the range wrote contradict nothing at the target. Row 2 of *Judgments of the run* in `frame/plan.md:96` and the four quotes of `pr.md` agree word for word. The broad-gate row of `gaps.md` is marked `closed` and names `trail/gate.md`, whose `run:` line reads `354f5d83 against 7b71be2b`. The real-login row stays open, and it names the owner under #830. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds one subject, the run of a work item's chain from step to step, since this range did not change it and its count is round 2's, 844.

One subject: `apps/desktop/test/chain-command-stages.test.ts` still holds one subject, the chain command's stages as `owed` prints and records them, since this range did not change it.

One subject: `apps/desktop/test/chain-judgments.test.ts` still holds one subject, the orchestrator's judgments in the daemon's chain run through the fake adapter, since this range did not change it.

One subject: `apps/desktop/test/role-bundle.test.ts` still holds one subject, the role bundle's texts as the tree holds them, since this range did not change it.

This round leaves nothing open. What comes due is the orchestrator's, in the order of the plugin's *Orchestrator: the order inside a ticket*. This range changed no path of the app, so it owes no run on the real path. `trail/gate.md` names a broad run at `354f5d83`, and only the work item's records follow that commit. Whether that run stands for the inspected head is the orchestrator's to weigh. The inspector's spawn follows.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`, at the head the inspection reads. This round ran no part of it. `unverified` | the tree at the inspected head; `trail/gate.md` | The orchestrator, before the inspection |
| The orchestrator's reading of the rewritten definition on a real `claude` login, where a settlement at a chain's third finding leaves a `must` open (acceptance rows 2, 8 and 9). `unverified` | `frame/questions.md` Q1, `gaps.md` `## Not verified` | The owner, under #830 |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_cited_leads.mjs <the branch worktree>`: it takes the two leads that `CLAUDE.md` *Review* cites, finds each as the bold opening of a paragraph of `agents/orchestrator.md` with line breaks flattened, and tests the text of the two rules for H1's clauses | Exit 0. Each lead opens one paragraph and stands nowhere else. Seven clauses are held: the run back, the longest run, the two ends of a run, the pass-over, what "in the records" means, and the regression. One clause is absent, a round not earlier than its own, which the first "What matched" above weighs |
| `node apps/desktop/scripts/tests-reading.mjs CLAUDE.md` | Exit 0, and it names no file, as the inspection found |
| `git grep -n "rounds are converging where each round leaves\|records alone counts toward neither" -- . ':(exclude)agentory/threads'` | Four lines: `CLAUDE.md:33`, `orchestrator.md:295`, `role-bundle.test.ts:743` and `skills/inspection/SKILL.md:206` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0. It named `daemon-chain-run.ts` (844 lines), `chain-command-stages.test.ts` (963), `chain-judgments.test.ts` (896) and `role-bundle.test.ts` (881), the counts of round 2 |
