# Grounding: the bundle takes what AgenticSeal learned

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Where Owlery started*, the rule that opens "What Owlery took from AgenticSeal is Owlery's own from the day it was taken" | Each taken change is fitted to the daemon, and none is copied. The three verdicts of *The 57 changes* |
| The same section, the rule that opens "Each text of the role bundle that was taken from AgenticSeal records the AgenticSeal release" | *Scope* item 8: a text's release moves once every change listed for it is weighed |
| `docs/architecture.md` *What each session loads*, the rule that opens "Each text of the role bundle stands where the party that acts on it receives it" | Items 1 to 7 stand in the text of the party that acts, and item 2's prompt names a rule and states none of its own |
| `docs/architecture.md` *Overall layout*, the item that opens "Each subject of the code stands in a module of its own" | The module `changed-facts.ts` |
| `docs/roadmap.md` *Releases and the tracker*, on an issue that one pull request finishes | Three phases, eight changes, and the rest left with a line each |

## Facts

F1 to F4 were read by a script of this frame out of the records of each work item. It read them from git at the commit before the work item's directory was removed, or at the commit the design names where the directory still stands. It counts headings, `severity:`, `kind:` and `Verdict:` lines.

| # | Fact | Label |
|---|---|---|
| F1 | Averages for each work item, by the AgenticSeal release its run used. 0.67.0 (52 items): 3.33 rounds, 0.81 `must`, 4.94 `should`, 3.37 findings in round 1, 0.63 withheld verdicts. 0.69.2 (39 items): 2.79, 0.87, 3.33, 2.56, 0.54. 0.69.6 (24 items, all of release 0.22.0): 4.33, 2.75, 4.50, 4.0, 0.17 | executed |
| F2 | What came between 0.67.0 and 0.69.2 is the search for a changed fact (`cd4a9cf4`) and the frame's list (`b58d7278`). In a sample, the frames before hold the list in 1 of 30 and the frames after in 39 of 39. Beside it stand about half a round, a third of the `should` findings and a quarter of the round-1 findings fewer for each item. The items differ, so this does not prove that the texts did it | executed |
| F3 | What came between 0.69.2 and 0.69.6 is the list of left-out cases and the builder's read of a case that acts early. Withheld verdicts fell from 0.54 to 0.17, and rounds and `must` findings rose. Release 0.22.0 mends defects of the daemon that earlier work left, which may explain the rise in part or whole. So the rule on left-out cases is not shown to save rounds. It is taken for what a person loses without it (F6) | executed |
| F4 | The findings in 28 finished items of release 0.22.0, by `kind:`: 118 defects nobody foresaw, 34 promises not shown, 26 on a record a later step acts on, 6 on a handover, 5 gaps of the frame, 3 changed decisions. Stale sentences stand under the first kind too | executed |
| F5 | Stale statements cost rounds here. `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/trail/rounds/round-1.md` and its `round-3.md` each hold a `must` on `docs/architecture.md` still stating the old fact. One each stands in `agentory/threads/1798349684-a-frame-not-built-reads-as-it-is/trail/rounds/round-5.md`, `agentory/threads/1798349685-a-pull-request-without-a-work-item-is-tested/trail/rounds/round-6.md` and `agentory/threads/1797988409-the-tests-of-left-processes-hold-where-ps-shows-the-systems-environments/trail/rounds/round-1.md`. 1798364829, 1798349684 and 1798349685 had the plugin's list already, so the list does not end the cost | read |
| F6 | A left-out case that carried the issue's own harm was sent back before the build in two work items: a read that fails at every try, in 1798312220, and a later part no phase names, in 1798312222, where a settle would remove the records of work not finished. `frame/plan.md` *Judgments of the run* of each says so | read |
| F7 | Cases that act before their state were found by a round in `trail/rounds/round-1.md` of 1797830000, 1798312220, 1798312224 and 1798312225, and in `round-3.md` of 1798314456. One of them, in 1798312225, had failed in a run of that round | read |
| F8 | Break runs wait for the machine: `trail/phases/phase-1.md` of 1798312220 says "each run waited many minutes for the machine's slots", and broke four units in one run for that. Its `phase-2.md` did the same in two groups | read |
| F9 | The bundle holds none of the taken rules. `git grep -n -E 'Statements of a rewritten\|Cases left out' -- ':!agentory'` prints nothing. The search for a reworded rule stands in `agents/crafter.md` for a fix pass alone. `skills/code-review/when-a-case-acts.md` says that the proofer and the inspector alone open it | executed |
| F10 | The prompt of a build already knows whether its phase is the plan's last and which base commit the work stands on (`apps/desktop/src/daemon/chain/prompts.ts`), so item 2 needs no new read of the records | read |
| F11 | The daemon commits a frame on its three files, the framer's mark and the block of the plan's prerequisites (`apps/desktop/src/daemon/stages-before-build.ts`). It reads no section the taken rules add, so an older frame passes | read |
| F12 | With every release in `taken.json` set to 0.69.7 in a copy, `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.69.7` prints "Nothing to weigh up to 0.69.7." for each text and exits 0 | executed |
| F13 | As the base stands, the command lists, beside the 57, the files AgenticSeal added that no taken text records. Those under `docs/experiments/` hold measurements and no rule. Four stand under `skills/`, each a script of the plugin's, and *Files added beside the 57* weighs them | executed |
| F14 | Owlery's role sessions write a one-hour cache, so a wait of some minutes costs no rewrite: `apps/desktop/src/daemon/adapters/claude.ts`, and `docs/architecture.md`, the rule that opens "A verifying round resumes the session of the round before it" | read |
| F15 | A proofer's clone holds no installed dependency (`apps/desktop/role-bundle/skills/code-review/SKILL.md` *Probes and regression tests*), so S17 lets it read a left-out case in the code | read |
| F16 | `node scripts/file-sizes.mjs` holds a file under `apps/desktop/src` and `apps/desktop/test` to 1000 lines. `apps/desktop/test/role-bundle-texts.test.ts` holds 970, `apps/desktop/test/chain-prompts.test.ts` 882, `apps/desktop/src/daemon/chain/prompts.ts` 856, `apps/desktop/test/role-bundle-review.test.ts` 816 | executed |

What produces the late findings of F5 is a missing act: before a round, no party of Owlery's own chain searches for the statements a change made untrue. The bound of 60 minutes in phase 3 was set by hand, with no run behind it, and its outside limits stand in the cell.

## The 57 changes

8 `take`, 30 `already so`, 19 `leave`. The hashes are AgenticSeal's. A path that opens with `agents/` or `skills/` is the bundle's.

### Take

| Change | First release | What it does | Where it goes | What it answers |
|---|---|---|---|---|
| `b58d7278` | 0.69.0 | The frame lists each statement of a rewritten fact | *Scope* items 1 to 3 | F2, F5 |
| `cd4a9cf4` | 0.68.0 | A change's own sentences are read against the code, and each changed fact is searched for | Item 2 takes the second half. The first stands in `agents/crafter.md` and `apps/desktop/src/daemon/chain/added-sentences.ts` | F2, F5 |
| `7a0429a4` | 0.69.3 | The builder reads the class of a case that acts early | Item 4. The inspector's half stands in `agents/inspector.md` | F7 |
| `ea0f5840` | 0.69.6 | Builder and round say what each such case waits for | Item 4, without a line of its own in the round record | F7 |
| `66ac961f` | 0.69.4 | A break's run stops at the first failing case, and breaks of one file go together | Item 5, by hand, since the bundle ships no command that breaks a unit | F8 |
| `1da8c853` | 0.69.3 | A case of the issue is handled or listed as left out, and the round reads it | Items 6 and 7 | F6 |
| `692a7752` | 0.69.5 | "As today" is shown at the base | Item 6, S16 | F6: a result the frame promised where it does not come |
| `ee742299` | 0.69.7 | A left-out case says what the base gives in it, and one that worked before is not left out | Item 6, S13 and H5 | F6 |

### Already so

| Change | What it does | Where this tree does it |
|---|---|---|
| `a7e72c6f` | A later inspection takes a repair a round read as read | `agents/inspector.md` *Order of work* step 1, and *The inspection covers the audited commit, and a later run audits what came after* |
| `a0f29b16` | A builder breaks the seams it touches and waits on a run with a bound | `skills/implement/SKILL.md` *Break each seam the change touches, and keep a case that fails on the break*, and `skills/verify/SKILL.md` |
| `e58f1b5a` | No reviewer runs the build's green cases again | `skills/code-review/SKILL.md` *Probes and regression tests*: a round's clone holds no dependency (#1790) |
| `ff512846` | Records are committed where a tree is read | Owlery commits each stage's record itself: `docs/architecture.md`, "No stage of the Owl Chain rewrites a commit" |
| `9d07cc0f` | A wrongly closed memo row is named | `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* (#1792) |
| `a64479f1` | Shell reads stay in three directories | `skills/agent-contract/SKILL.md`, rule 23 (#1791) |
| `c6ce8f4f` | A key names the fast whole-tree checks | `Fast checks` in `agentory/config.json`, and `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* |
| `ecdc82ad` | The inspector waits for the gate | The daemon starts the inspector after the gate: `docs/architecture.md`, "After the rounds settle, the daemon runs the repository's broad gate" |
| `8875e23b`, `b679c425` | An open memo row for the gate, or for the pull request's checks, is answered by them | `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show*, the opening `the broad gate`, which a check named in `Test runner` answers too |
| `62cfc36e`, `d6d098fb` | The method is named AICD in blocks and trailers | `docs/aicd.md`, and `apps/desktop/src/daemon/chain/record-names.ts` |
| `43f758e6` | The pull request check reads the head commit | The check's workflow checks the head out: `.github/workflows/owlery-inspection.yml`, and `apps/desktop/src/daemon/records-place.ts` for a person's repository |
| `27cbc143`, `51f87be4` | A memo row's closing and its answerer open with fixed words | The same section of `skills/implement/SKILL.md` (#1792) |
| `4234ce51` | The kinds of defect only the inspector caught are named reads | `agents/inspector.md` *Order of work* (#1793) |
| `a94572c7` | A gate that records no run stops the inspector | The daemon runs the gate itself, by the rule named at `ecdc82ad` |
| `55ed6437` | A `should` past a chain's third finding is not fixed | `agents/orchestrator.md`, the rule that opens "The rounds are converging where each round leaves less to do than the round before it" |
| `7682d8a7` | A crafter opens parts of a skill, not the whole | `agents/crafter.md` *Order of work* (#1791) |
| `01d551c6` | A `should` is put off unless its fix is small, and an unmet issue is a `must` | `docs/architecture.md`, "In the daemon's chain, an open `should` of a round is put off", and `skills/code-review/SKILL.md` *The record* |
| `671b0812` | A decision after the frame stands in one record | The daemon writes it into `decisions.md`: `docs/aicd.md` *The record blocks* |
| `952dcb9b` | The inspector withholds on the change alone | `agents/inspector.md` *A withhold names the change, and a record of the run gives a record note* |
| `7255c0c2` | A check on GitHub stands in for the local gate | `docs/aicd.md`, "A repository names the check that runs its `Broad gate` command" |
| `8e22a6c6` | A search prints paths first | `skills/agent-contract/SKILL.md`, rule 24 (#1791) |
| `edbd5818` | A verifying round resumes its agent while that is cheap | `docs/architecture.md`, "A verifying round resumes the session of the round before it" |
| `42aa31a0` | Memo rows are `aicd` blocks | `skills/implement/SKILL.md` *4. The closing memo — only what the diff cannot show* |
| `e955ed0e` | A command writes the Status cell | Owlery fills it: `apps/desktop/src/daemon/build-stages.ts` |
| `33362c7b` | The core fits the hook that prints it | No hook prints it. The daemon writes the rules into each session |
| `17474b95` | A later part passes over closes the base holds | `docs/aicd.md`, "A work item merged in parts keeps its rounds" (#2110) |
| `e39eeb3c` | No inspection starts while a reason waits for the person | The daemon's chain stops at `withheld` for the person: `docs/architecture.md`, "A crafter reads each sentence its own commits add" |

### Leave

| Change | What it does | Why it is left |
|---|---|---|
| `c2520eb8` | Each build writes its rule changes into the documents in its own pull request | #2161 holds it, in release 0.26.0. It reaches the settler, the settle's code, a form and `pr-check/`, more than one pull request |
| `49dd3153` | A frame's grounds get a file of their own | Worth an issue. About 9 KB for each build and round, mostly read from a cache. It changes each reader of the frame's files |
| `615ab9af` | A gate that fails only where the base fails is recorded | #1798 holds it, in release 0.26.0 |
| `5e4bceb2` | A person's correction reaches the next run | #1002 holds it, which the owner keeps by hand |
| `55acff59` | A pull request's path is drawn in lanes, and a changed user flow carries a drawing | Release 0.24.0 draws the path of a run (#1004, #1005) |
| `7caecc5d` | A waiting agent wakes before its cache ends | A role session's cache lasts an hour (F14). A pane's subagents may have a shorter one, and no record found here shows a cost |
| `e25ddc20` | Text that one step uses leaves every agent's rules | The daemon already loads a document by stage. What else could leave is cached text, whose cost is not measured |
| `b51f6e37` | Two sentences that disagree are a `must` | No record found where one put off as a `should` cost a later stage. Items 1 to 3 come first |
| `ba42b36e` | A record that names this machine's path is refused | The bundle ships no command that could refuse it. The definitions of the proofer, the inspector, the orchestrator and the settler forbid such a path, and this work adds the rule to the crafter's and the framer's. A search of the records on 2026-12-29 for this machine's home folder printed nothing |
| `a77887e2` | A plan's class of test files leaves the last phase | #1182, closed as not planned |
| `cd507676` | A fenced heading ends no section | It mends a command the bundle does not ship |
| `b2b5bc83` | One command prints one rule file | The daemon puts a stage's rules into its session. No record found here shows a rule cut off |
| `d417aa6a` | The set for a port of another code base goes | `docs/aicd.md` still gives Owlery that use, and no cost of it is recorded |
| `89b1f425` | Three skills leave the slash menu | A matter of the plugin's menu, and no record found here names it |
| `fc2cfed0`, `fbbe725f` | The orchestrator's files are cut by step | The bundle holds none of them: Owlery's code is the order |
| `278a24b2` | Three pairs of the plugin's own sentences agree | Repairs of its own documents |
| `ead72190`, `81b34164` | Two settles | Its own documents, and no cost found here that their new words answer |

### Files added beside the 57

The command names a file AgenticSeal added under `skills/` that no taken text records, and none of the 57 commits is one of these.

| Change | First release | File | Verdict | Why |
|---|---|---|---|---|
| `c65fd7a4` | 0.64.0 | `skills/verify/scripts/gate_records.py` | `already so` | The gate refuses a work item's record its own reader refuses. `scripts/gate.mjs` runs the pull request's own check of the records before any test, and the daemon reads a stage's records before it commits them |
| `4f2479e4` | 0.69.0 | `skills/implement/scripts/record_replace.py` | `leave` | A command that names the places in the records that still hold replaced words. The bundle ships no command, and *Scope* items 1 to 3 have the build search for them |
| `06d231f1` | 0.69.0 | `skills/verify/scripts/orchestrator_window.py` | `leave` | It measures the context of one long session that orchestrates a run. The daemon's code is the order, and it starts each judgment as a session of its own |
| `ba30b74c` | 0.69.4 | `skills/settle/scripts/earlier_counts.py` | `leave` | It shortens what the plugin's settle prints of earlier judgments. Owlery's settle prints none |

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Copy the plugin's texts at 0.69.7 over the bundle's | The texts name commands and orchestrator's files that Owlery does not ship, and an agent looks for them | `docs/architecture.md` *Where Owlery started* rules a copy out |
| Take the frame's list alone, with no search by the build | What the build changes beyond the frame is searched for by nobody | F5: late findings came where a list stood |
| A check that greps the names a diff removed, and fails the gate | It stops correct work over a name another file rightly keeps | Which statement is stale is meaning. As a list in a prompt it may pay, once measured (`frame/design.md` *What the daemon could do beyond the issue*) |
| Every left-out case is a question for the person | The frames of release 0.22.0 list up to five, and each would stop a person | Only a case the three grounds of *Scope* item 7 name is worth one, and it is handled by default |
| An orchestrator's stage that reads each frame, as the plugin has | One more session for each work item, and in the records opened here most such readings proposed nothing | The rule of S13 gives what the reading gave in F6 |
| The paragraph for the last phase in `added-sentences.ts` | One module answers for two reads | A subject of its own |
| Move `taken.json` with the texts of each phase | A text two phases change moves before all of its changes are in | One move at the end, by the second clause above |
| Take phase 1 alone | Cases that act early, and lost cases, go on costing rounds under Owlery's own chain | Phases 2 and 3 are small texts, and can still be cut |
