# Implementation Plan: 1796278132-the-daemons-rounds-find-one-more-edge-of-the-same-unit

## Technical context

The tree as read at `806a8214`.

- `apps/desktop/src/daemon/round-record.ts`, the daemon's reader of a round record, and `apps/desktop/src/daemon/record-blocks.ts`, whose finding block already takes the `recurs:` line (`frame/design.md` G1).
- `apps/desktop/src/daemon/chain/answers.ts`, whose `roundRecordOf` checks a proofer's references (G2).
- `apps/desktop/src/daemon/chain/standing.ts`, whose standing holds every round record whole (G4), and `apps/desktop/src/daemon/chain/step.ts`, whose step `fix-pass` names the round and its open findings.
- `apps/desktop/src/daemon/build-stages.ts#fixPassStage` and `apps/desktop/src/daemon/chain/prompts.ts#fixPassPrompt`, the one place both chains build a fix pass's prompt (G3).
- The role bundle: `skills/code-review/SKILL.md` *Earlier rounds*, `docs/forms/the-round-record.md` *The round record*, `templates/records/sdd-round.md`, `skills/implement/fix-pass.md` and `agents/crafter.md` step 9, each loaded or opened at the stage G6 names.
- `apps/desktop/test/chain.test.ts` and `apps/desktop/test/role-bundle.test.ts`, with the sizes G8 gives.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A1 The daemon counts a finding as a recurrence where its `location:` names a path an earlier finding's `location:` named | A file holds many functions: `chain-command-stages.ts` alone stands at 506 lines at `806a8214`. Two findings in unrelated functions of one file would make the prompt owe the "class" of a whole file, a list with no edge, and the pass would spend its tokens on paths no finding touched | rejected: a path is no unit, and a script that guesses a shared unit from words re-encodes the proofer's judgment (`frame/design.md` *Grounding*, the core's clause) |
| A2 The daemon maps each earlier finding's lines to the new target through `git diff`, or reads function bounds with a parser, and counts overlapping spans | Two findings in one function often name different lines of it, as rounds 1 and 4 of #55's wait did, so overlapping spans miss them. A parser of function bounds is one per language, and the daemon runs the chain on any repository's code | rejected |
| A3 The daemon also counts a finding with a `regression:` or `reopens:` line naming an earlier finding as a recurrence of that finding's unit | A `regression:` line names the finding whose fix made the unit, and that fix may have changed a caller of the earlier finding's unit, so the prompt would owe the class of a unit no two findings share. Round 4 of #55 carried neither line, so the count would still miss it | rejected: the `recurs:` line alone says that the unit is shared (S3) |
| A4 The class is owed at the unit's second finding, the first the daemon counts as a recurrence, so a finding carrying `recurs:` owes it | One fix pass enumerates a class that a single return did not need: one larger pass, against the 200k to 250k tokens and 10 to 20 minutes of one more round that the issue #544 measured in #55's run | chosen: only this reading saves the two rounds the issue's symptom counts (G10), and it is the reading AgenticSeal#1724 shipped. `questions.md` Q1 holds it for the owner to overturn |
| A4b The class is owed at the unit's third finding, the second recurrence, as the words "at the second one" read alone | In #55's run round 2's fix pass still fixes one coordinate, round 3 finds the next edge, and only round 4 is saved, one of the two rounds the issue counts | rejected |
| A5 A `recurs:` line becomes a signal of no convergence in the orchestrator's definition | A `no` ends the rounds in a settlement, so the fix pass that now owes the unit's class, the pass that can end the recurrence, would come after the rounds stopped reading its fixes | rejected (`frame/design.md` *Scope*, out) |
| A6 The proofer writes `recurs:` by H1, and the daemon follows each finding's own line back through the earlier records | The proofer leaves the line out where it does not see the shared unit, and the count misses that return. The proofer already opens each earlier finding's coordinates (`skills/code-review/SKILL.md` *Earlier rounds*), so the judgment is made where its evidence is read | chosen |
| A7 Keep the reference lines as they are and widen `regression:` to mean "in an earlier finding's unit" in place of a new reading of `recurs:` | `regression:` and `reopens:` are each at most one and exclusive, a regression answers a closed finding for the verifying round, and the orchestrator reads it as a fix that broke something; one line could no longer say both relations, and a finding in an earlier unit with no fix behind it, as round 4 of #55, would have to claim a regression | rejected: the premise that keeps the two lines, that each answers a close, holds (G2), and the grammar already holds a third line for the unit (G1) |
| A8 The count is a pure module of its own, `chain/recurrences.ts` | none found: it takes the records and the open findings as values and runs nothing | chosen (`frame/design.md` *Scope* item 3) |
| A8b The count stands inside `build-stages.ts#fixPassStage` or `chain/step.ts` | `build-stages.ts` runs git and writes records, and `step.ts` decides which stage is owed; a reading of findings placed there is reached by a case only through a stage, which `docs/testing.md` *A case that only reads an input is a call* rules out | rejected |
| A9 The daemon refuses a proofer's answer whose `recurs:` line names nothing, as it refuses the other three references | A proofer's slip costs the round's answer, as a slip in the other three lines does now | chosen: a committed record with a dangling reference misleads every later proofer and fix pass that follows it, and one rule for the four lines leaves the proofer one thing to learn |
| A9b The daemon takes such a line and only names it in a notice | The record is committed with a reference that names nothing, and a later count follows it into S5's arm at every fix pass | rejected |
| A10 The count's cases in `chain.test.ts`, the bundle text's cases in `role-bundle.test.ts`, as the issue's *Done when* names them | `role-bundle.test.ts` stands past the guide at 843 lines (G8) and grows | chosen: the inspector reads *Done when* 3 against the two files it names, and the room under the limit holds the cases |
| A11 The template shows the `recurs:` line in its example finding block | The template's example then holds a line a first round never writes, as it already holds `regression:` | chosen: the proofer writes its record from the template, and the form names the line |
| A12 One phase | none found: the reader, the count, the prompt and the texts are one slice, and no part of it is used before the prompt reads it | chosen |
| A12b Two phases, the proofer's line first and the count second | The first phase leaves a reader field that nothing reads until the second, and the boundary owes a handover of the field's shape that no reader outside the work needs | rejected |
| L1 The wording of H2's lines and their place in the prompt | | left to the build: no program parses the prompt, the crafter reads what the lines say, and the case of the prompt holds the wording the build writes |
| L2 The heading of H3's section, its place in `fix-pass.md`, and the wording of the bundle's texts of *Scope* items 5 and 6 | | left to the build: the prompt that cites the heading and the case that reads it from `fix-pass.md` are written in the one phase, and no later phase or other program reads either |
| L3 The shape of the reader's new field and of the count's result | | left to the build: they are read inside the daemon and its cases alone, built in the one phase; no protocol to the window carries them (`frame/design.md` *Scope*, out) |
| L4 Which cases of `role-bundle.test.ts` move to another file of the bundle's text, where the added cases would pass the limit of G8 | | left to the build: no reader breaks on the file a case of the bundle's text stands in, beside A10's two files the issue names |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1 to 8; H1, H2 and H3 | `pnpm --filter @owlery/desktop run typecheck`; `pnpm --filter @owlery/desktop run test:unit`, whose `logic` and `process` projects hold the reader's, the refusal's, the count's, the prompt's and the bundle text's cases, `round-record.test.ts` running the check's Python reader among them; `pnpm --filter @owlery/desktop run test:app`, which `Check inputs` in `agentory/config.json` owes for a change under `apps/desktop/src/` and `apps/desktop/role-bundle/`, with `role-bundle-app.test.ts` reading the bundle a build writes. *Done when* 1, on the real path: build `dist/chain.js` with `node apps/desktop/build.mjs <a folder of the crafter's scratch>`, run its `owed` as the launcher `owl-chain` runs it, in a worktree of a scratch repository whose work item commits a round 1 record holding finding 4 and a round 2 record whose open finding 1 carries `recurs: round-1#4`, and read the fix pass's prompt `owed` writes: it holds H2's lines for finding 1; then run `owed` again on a second scratch repository, built by the same steps, whose round 2 record holds no `recurs:` line, whose prompt holds none. *Done when* 2: a case of `role-bundle.test.ts` that reads `fix-pass.md` and `crafter.md` in the tree. *Done when* 3: the cases above in the two files A10 names. No run of this phase spawns an agent | `47e03863` |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #495, its branch read at `29e2ab25` on 2026-12-03 | No file: its diff against `e71a17ad` changes `.github/workflows/owlery-inspection.yml`, `apps/desktop/package.json`, `docs/design.md`, `docs/design.ko.md` and its own records | #495 | It carries the release's version move and the inspection workflow's pin, which every other item's pull request check reads, and the release orders it first |
| #566, its branch read at `0a59cd54` on 2026-12-03, holding its routing and no frame | Its issue takes subjects' judgments out of the daemon's modules into pure functions, which can reach `build-stages.ts`, `chain/answers.ts`, `chain/prompts.ts` and `round-record.ts`, each changed here | #543 | This diff is the smaller and adds its own judgment as a pure module already (A8), so it is likelier cleared first. #566 then takes this work by merging the base, and its rounds, which it spends anyway on moving those modules' bodies, read the merge |

#528's issue names `apps/desktop/scripts/tests-reading.mjs` and `scripts/suite-reads.mjs`, and its branch, read at `3b98ba9f` on 2026-12-03, holds its routing and no frame; it meets no file of this work.

## Operational impact

None for a deployer: no migration, no environment variable and no dependency. A record holding a `recurs:` line reads in each Owlery build from release 0.3.2, whose grammar took the line (#546), and in the pull request check the inspection workflow pins.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-03 | What did the reading of the frame against the issue propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame read at `b6ea3b4c`. The issue's sentence that the daemon "can see a unit named again without any line in the record" is met by the proofer's `recurs:` line, which the daemon reads exactly, and not by a reading of `location:` lines, on the grounds of `plan.md` rows A1 and A2 and the role bundle's core clause on judgment; *Done when* 1's "with or without a `regression:` line" holds (S1, S3) | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-03 | Which prefix the pull request's title takes: `fix:`, since the daemon's fix passes fixed one coordinate of a unit whose defects came back at each round, and the change makes the fix pass owe the unit's whole class once a proofer marks it recurring; `feat:` came closest, as the reader gains the `recurs:` line and the prompt gains lines, but it serves the fix. | issue #543; `frame/design.md` *Scope* | the plugin's `skills/commit-pr-convention/SKILL.md`, AgenticSeal 0.49.0 |
