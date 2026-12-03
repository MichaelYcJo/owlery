# Implementation Plan: 1796340638-the-role-bundle-has-taken-no-agenticseal-change-since-it-was-taken

## Technical context

The tree as read at `12c53664`.

The work builds on the five texts of `frame/design.md` *Scope* item 1, under `apps/desktop/role-bundle/`; on `apps/desktop/role-bundle/taken.json` and `scripts/agenticseal-changes.mjs`, which #545's work item adds and which stand in the base once it has merged; on the fix pass's prompt in `apps/desktop/src/daemon/chain/prompts.ts`, the fold's prompt in `apps/desktop/src/daemon/chain/judgments.ts` and the round record's reader in `apps/desktop/src/daemon/round-record.ts`; and on the cases fact 14 of `frame/design.md` *Grounding* names. Its structural assumptions are facts 5 to 10 and 12 to 15 of that section.

The work adds no subject. The kind of a finding is read where the round record is read, and the fold's prompt is built where the other judgments' prompts are, so no module is added and no unit goes to a file of another subject.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Split #700 into four work items by the stage that reads each text, as the list under this table gives them | Two items that change the same text, or a rule one item cites that another has not yet written. Each text belongs to one item, and an item that moves a section another text cites re-points that citation, which the case of fact 13 holds | chosen: each review loop reads the texts of one stage, about 20 to 28 AgenticSeal commits each (fact 3), and #542's rules stand whole in this one |
| One work item for all 21 taken texts | 48 commits and their decisions in one frame, and one review loop over every role's texts. The release's brief (item 4) names #55's five hours of rounds as the cost of such a loop | rejected |
| The issue's cut: one work item per agent's definition, and one for the skills and the forms | The skills and forms item holds 13 texts, and #1735's rules fall between the proofer's item and that one, so #542 lands in three items and each verifying round reads half of a rule | rejected |
| #508's and #542's named changes first, the rest of #700 after | `proofer.md`, `code-review/SKILL.md` and `fix-pass.md` are rewritten twice, which `routing.md` *Why this way* rules out | rejected |
| `agents/crafter.md` and `templates/records/sdd-gaps.md` go with the frame and the build | #542's rules miss the crafter. They do not: the fix pass's launch carries `fix-pass.md` (design fact 10) | chosen: their changes in the range are the build's and the frame's (design *Scope*, out) |
| Keep Owlery's texts and fit each change into them | A change missed in the fitting. *The changes weighed* names a decision for every commit the list holds, and phase 1 compares the list with #545's command | chosen: the premise that keeps the texts is checked. `apps/desktop/role-bundle/README.md` *Where the files come from* makes them Owlery's own, and they hold what AgenticSeal's lack: the two launches, the records Owlery writes, the sandbox's scratch folder and the `recurs:` reader |
| Replace the five texts with AgenticSeal 0.50.2's | The texts would name `agentic mutate`, `lib/fields.py`, `chain_check.py` and an orchestrator that commits the record, which the case of design fact 13 refuses, and drop every sentence on Owlery's two launches | rejected |
| Bring the texts up to 0.50.2 | None: it is the latest release and the plugin this repository runs (design fact 1) | chosen |
| List the changes by hand in the frame, and run #545's command in phase 1 | The hand list misses a commit the command finds. The `left to the build` row below names who reads that | chosen: the frame need not wait for #545's build and rounds, and the hand list is the same git reads the command makes |
| Wait for #545's merge before framing | The frame stands idle while #545 is built and reviewed | rejected |
| The fold's prompt is the reader of a finding's `kind:` | The orchestrator reads the kind as a verdict. H4 says only which kinds ground on the frame, and the fold's rule still judges each finding | chosen: the line is worth writing only where a party reads it, and the fold is the one judgment that sorts findings by whether they ground on the frame |
| No reader of `kind:` | The proofer pays for a line on every finding that decides nothing, a mechanism kept with no record of what it catches (`skills/core/SKILL.md` *The rule a mechanism is kept against*) | rejected |
| The daemon sends a `frame gap` finding to the framer by itself | A reframe at every gap, where the fold would have judged that a fix suffices; the fold rule makes that a judgment (`agents/orchestrator.md`, the rule opening **An open finding changes the design**) | rejected |
| #542's rules in a section of `fix-pass.md` that the fix pass's prompt names (H1) | None found: the fix pass's launch carries the file, and the prompt names the section a pass owes | chosen |
| #542's rules in `agents/crafter.md` | Every build spawn pays for rules only a fix pass acts on, the cut AgenticSeal#1810 made, and the text belongs to the frame and the build's work item | rejected |
| #542's rules in the prompt alone | A rule of judgment stands in no definition, so a reader of the bundle finds no rule, and #542's *Done when* names both | rejected |
| #1618's waiting for the fold, filed | None for this work: the fold before each fix pass still catches a finding whose fix needs what the frame lacks | chosen: the route from a fix pass to the next fold is the daemon's order, work of its own |
| #1618 taken, with the unit written into `gaps.md` `## Not done` | The fold's prompt names no `gaps.md`, so the unit reaches no fold, and the frame would add a record no step reads | rejected |
| #1741's subject read taken, its `File length` read filed | None for this work: the bundle's framer already places a new subject in a module of its own | chosen: the `File length` read needs a key the daemon does not read |
| Where each new case stands | None: no reader stands on the test file a case is in, and `scripts/file-sizes.mjs` holds each file under its limit of 1,000 lines | left to the build: no other person, program or later phase breaks on either file |
| The wording of each taken sentence, and the section of its text it stands in, beyond H1 | None: no program reads them, and the case of design fact 13 holds every section another text cites | left to the build: no other person, program or later phase breaks on either way |
| The wording of the two prompts' lines, beyond H1's heading and H4's content | None: the crafter and the orchestrator read their meaning, and the cases are the build's | left to the build: no other person, program or later phase breaks on either way |
| What #545's command lists for the five texts, and for the files no `from` records, against *The changes weighed* | A commit the command lists and the frame does not is a change nobody weighed | left to the build: the orchestrator stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found`, where the build names each commit or file the command lists that *The changes weighed* does not, and sends it to the framer as a gap |

The split the first row decides, each with the issues it closes:

1. **This work item: the review and the fix pass.** The texts of design *Scope* item 1, and the prompts and the reader of items 7 and 8. Closes #542. Part of #508 (#1703, and #1705, which holds as the tree stands) and part of #700.
2. **The frame and the build.** `agents/framer.md`, `agents/crafter.md`, `skills/implement/SKILL.md`, `templates/records/sdd-design.md`, `sdd-plan.md`, `sdd-questions.md`, `sdd-phase.md` and `sdd-gaps.md`, `docs/forms/the-rule-changes.md`, with AgenticSeal's added `skills/implement/framing.md` weighed for `from`, and #1704's light routes and fold for a changed promise in `agents/orchestrator.md`, Owlery's own. It takes #1702 and #1704. It closes #508 where it merges after this work item, and is part of #700.
3. **The inspection.** `agents/inspector.md`, `docs/forms/the-inspection.md` and `templates/records/sdd-inspection.md`, with AgenticSeal's added `skills/verify/one-run-of-two.md` weighed for `from`, and the inspector's confirmation of a close only where the fix covered its class, the inspection's half of AgenticSeal#1735. Part of #700.
4. **The shared skills.** `skills/core/SKILL.md`, `skills/agent-contract/SKILL.md`, `skills/verify/SKILL.md` and `skills/writing-style/SKILL.md`, and each file AgenticSeal added in the range that no other item records. It re-points every citation in the bundle of a section it moves. Part of #700.

The last of the four to merge closes #700. Each holds its own frame, which lists its texts' changes and weighs each one.

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing of this plan; #545's H1 and H2, once #545 has squash-merged into the base and this branch has merged the base | *Scope* items 1 to 6, 9, and 10 for the texts; H1, H2 and H3 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the paths the phase changes, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`, `role-bundle.test.ts`, `role-bundle-review.test.ts` and #545's `role-bundle-taken.test.ts` among them. The typecheck, `pnpm run typecheck` in `apps/desktop`. The built-app files, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, owed because `apps/desktop/role-bundle/` is in the `test:app` entry of `Check inputs`. #700's *Done when*, lines 1 and 3, on the real path: `node scripts/agenticseal-changes.mjs --repo <a clone of AgenticSeal in the crafter's scratch folder> --to 0.50.2` from the repository's top, once before the texts change, whose list is compared with *The changes weighed*, and once after `taken.json` moves, which says of each of the five texts that it has nothing to weigh, with both outputs kept in the scratch folder and named in the phase record. #542's *Done when*, lines 1 to 3, and #508's line on #1703: the cases of S1, S4 and S6, each reading the bundle in the tree. What a proofer and a crafter do under the texts spawns an agent on a real login, which no agent of the release runs: `questions.md` Q1 | |
| 2 | H1 | *Scope* items 7, 8, 10 for the code, and 11; H4 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` names for the paths the phase changes, each run as in phase 1, `chain-prompts.test.ts`, `chain.test.ts`, `chain-orchestrator.test.ts` and `round-record.test.ts` among them. The typecheck as in phase 1. The built-app files as in phase 1, owed because `apps/desktop/src/` is in the `test:app` entry of `Check inputs`. #542's *Done when*, line 4, on the real path for S5: the chain command's `owed`, run from the build's chain script in a scratch repository whose committed round record holds an open finding, prints a fix pass's prompt that names H1's heading, with the output kept in the scratch folder and named in the phase record. S3's fold is asked by the daemon alone and starts the orchestrator agent, so its run on the real path spawns an agent on a real login: `questions.md` Q1 | |

## Overlap with the release

The branches below were read on 2026-12-04 after `git fetch origin`, each at the commit its row names.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #545, `origin/feat/545-nothing-records-which-agenticseal-changes-the-bundle-took` at `4926d805` | `apps/desktop/role-bundle/taken.json`, whose five entries this work moves; `scripts/agenticseal-changes.mjs`, which phase 1 runs | #545 | This work stands on #545's H1 and H2, and #545 carries the release's version move. Phase 1 starts once #545 has merged into the base |
| #418, #419 and #420, `origin/feat/418-419-420-nobody-sees-which-model-each-stage-ran-on` at `eb70d15f` | `apps/desktop/src/daemon/chain/judgments.ts`, where #699's frame says #420 adds a record a judgment reads, and where this work changes the fold's prompt | #418, #419 and #420 | Their frame was read against its issues before this frame was written, and this work's change there is one prompt, which takes their lines at its merge of the base inside rounds it spends anyway |
| #699 and #487, `origin/feat/699-487-a-stages-model-stops-the-work-item-at-a-question` at `1dfc69e2` | `apps/desktop/src/daemon/chain/judgments.ts`, whose route judgment's prompt their frame rewrites, and where this work changes the fold's prompt | #699 and #487 | As the row above: their change is the larger in that file, and this work's one prompt takes theirs at its merge of the base. Neither changes the other's prompt |
| #347, `origin/feat/347-a-person-cannot-run-a-workflow-of-their-own` at `85b87482` | The bundle's paths, which a repository's own workflow names and #347's acceptance row 6 refuses where a later bundle no longer holds one | either order | This work adds and removes no path under the bundle's folders (S9), so neither reads a line the other changes |
| #348, #349, #351 and #352 | None found. They change the inspector's module, the skeleton, the sharing of a workflow and the inspectors a repository accepts, none of which this work reads or writes | | |
| The frame and the build (proposed, item 2 of the split) | `taken.json`; `role-bundle.test.ts`; `skills/implement/fix-pass.md`, whose citation of the crafter's read of its range that item re-points where it moves the rule (*The changes weighed*, row `cf9212d5`) | this work | This work is the smaller and closes #542 alone. The later item reads H1 and the texts as this work leaves them, and its rounds take the integration |
| The inspection (proposed, item 3) | `taken.json`; the inspector's half of AgenticSeal#1735, which reads the round's rule this work writes | this work | The inspector's text reads the rule of `skills/code-review/SKILL.md` this work takes |
| The shared skills (proposed, item 4) | `taken.json`; each section of the core, the contract or the verify skill that this work's texts cite | this work | That item re-points every citation of a section it moves, so it merges after the texts that cite them |

## Operational impact

- **A proofer's round records gain a `kind:` line on each finding.** The daemon's reader and the pull request check read it already (design fact 6), and a record written before reads as before. A repository whose inspection workflow pins an Owlery release before 0.3.2, which first read the line (#546), refuses a record that holds it; a repository set up by the app pins the app's own release.
- **No migration, no new environment variable and no new dependency.** No path under the bundle's folders is added or removed, so a repository's own workflow that names one reads on (design S9).
- **No version move.** #545's work item carries the release's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
