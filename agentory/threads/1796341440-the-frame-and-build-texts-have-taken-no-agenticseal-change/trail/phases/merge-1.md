# Merge 1: 1796341440-the-frame-and-build-texts-have-taken-no-agenticseal-change

The release branch was merged into this work item's branch at `1a82a433`, to take #768, #349, #352, #351, and #700 items 3 and 4. #348 merged as #829, which `eb825bcd` already holds, so this merge did not bring it in. The branch stood at `24939337`, after the fold that followed phase 3. The release branch's head was `fa734b66` when it was fetched on 2026-12-05. The branch's merge base with it was `eb825bcd`.

## What conflicted, and how each hunk was resolved

`git show --remerge-diff --format= --name-only 1a82a433` prints the three paths below, and no other. Each conflicted, and the merge edited no file that git merged on its own.

| Path | Hunk | Resolution, and why |
|---|---|---|
| `apps/desktop/role-bundle/taken.json` | Two hunks of entries. Each side moved different texts to `0.50.3`. This branch moved `agents/crafter.md` (from `agents/crafter.md` and `skills/implement/SKILL.md`), `agents/framer.md` (from `agents/framer.md` and `skills/implement/fold-and-reframe.md`), `docs/forms/the-rule-changes.md`, `skills/implement/SKILL.md`, and the templates `sdd-design.md`, `sdd-gaps.md`, `sdd-phase.md`, `sdd-plan.md` and `sdd-questions.md`. It also added `skills/implement/framing.md`. The base moved `agents/inspector.md` (from `agents/inspector.md` and `skills/verify/one-run-of-two.md`), `skills/agent-contract/SKILL.md`, `skills/core/SKILL.md`, `skills/verify/SKILL.md`, `skills/writing-style/SKILL.md` and `templates/records/sdd-inspection.md` (#700 items 3 and 4). | Each entry is taken from the side that moved it from the merge base's value. The entries both sides held at `0.50.3`, `skills/code-review/SKILL.md` and `skills/implement/fix-pass.md`, are the same on both sides. The entry for `docs/forms/the-inspection.md` was the base's alone and git merged it. The resolved file holds every entry of both sides. #545's command over it says "Nothing to weigh up to 0.50.3." of each text, as *Runs* states. |
| `apps/desktop/src/daemon/chain/judgments.ts` | The signature of `routePrompt`. This branch added `count: SmallChange | null` (phase 3); the base added `skeleton?: SkeletonName` (#349). | The signature takes both: `count: SmallChange | null; skeleton?: SkeletonName`. Git merged the docstring and the body, which uses `given.skeleton` for the routes offered and `given.count` for the count's lines. |
| `apps/desktop/src/daemon/stages-before-build.ts` | The call of `routePrompt` in `routeStage`. This branch computes `count` with `smallChangeAt` and passes it; the base passes `skeleton`, the parameter of `routeStage` that #349 added. | The call passes both, `count, skeleton`, after this branch's lines that compute the count. Git merged the docstring of `routeStage`, which names both. |

## Where both sides changed one text, and git merged it

`comm -12` of the paths each side changed since `eb825bcd` gives these files, besides the three above. Git merged each without a conflict. Each was read against both sides' diffs, to check that the merged text keeps both meanings.

- `apps/desktop/role-bundle/agents/crafter.md`, the rule on the read of the range against HEAD. This branch has a frame statement in a file the crafter does not write written as a departure where the round reads it, and the account of the read quote its commands. The base (#700 item 4) has the `git grep` of the sample run on each name and word a rule or a fact carries, as contract rule 19 states. The merged paragraph holds both.
- `apps/desktop/role-bundle/agents/orchestrator.md`, the route's rule. This branch replaced the "one pass" condition with the count, added the case for `direct` of a change no program or agent reads, and rewrote the delegated merge's sentence. The base (#349) has the routes come from the prompt's offer, with the choice of the offered route that runs the most, and has the fallback be the whole Owl Chain where it is offered and otherwise the inspection alone. The merged rule holds both, and no sentence of one side names a route the other's removes.
- `apps/desktop/role-bundle/README.md` and `apps/desktop/role-bundle/skills/implement/fix-pass.md`: the two sides changed different paragraphs.
- `scripts/suite-reads.mjs`: the list of readers of `apps/desktop/role-bundle` holds this branch's `role-bundle-frame.test.ts` and the base's `role-bundle-shared-skills.test.ts`.
- The test files `chain-command-stages.test.ts`, `chain-judgments-route.test.ts`, `chain-orchestrator.test.ts`, `role-bundle-app.test.ts`, `role-bundle-review.test.ts`, `role-bundle.test.ts` and `workflow.test.ts`: each ran in the set below.

## What a frame sentence says that the merge changed

- `frame/plan.md` *Overlap with the release*, the row on #349, says "Merges first: this work" and "this work changes the route's prompt first, so #349 builds on the count". #349 merged first, and this merge made `routePrompt` and `routeStage` take both the count and the skeleton, as the table above states. The resolution changed no behaviour of this work. The row is the frame's to amend, and this record does not amend it.
- The same table's row on items 3 and 4 of #700's split says "Merges first: this work". Both merged first. The row's other claims hold at the merge. Item 3's and 4's `taken.json` entries stand beside this work's. The two headings of `skills/implement/SKILL.md` that the bundle cites as `` `skills/implement/SKILL.md` *<heading>* `` on one line, *3. The SDD file set* and *4. The closing memo — only what the diff cannot show*, stand in the merged file. That search is a sample: it misses a citation broken across two lines. The citation cases in the set below passed.
- The table has no row on #768. #768 (#843 on the base) changed `apps/desktop/test/chain-command-stages.test.ts`, `chain-judgments-route.test.ts` and `workflow.test.ts`, which this work also changed. Git merged each, and each passed below. The row on #348 says "none". #348 merged before `eb825bcd`, so this merge does not bear on that row.

## Runs

- `pnpm run typecheck` in `apps/desktop`, on the resolved tree before `1a82a433` was committed: executed, exit 0. `1a82a433` holds that tree.
- `node scripts/agenticseal-changes.mjs --repo <scratch>/phase-2/agenticseal --to 0.50.3` from the repository's top, on the resolved tree: executed, exit 0. The clone is phase 2's, whose newest tag is `v0.50.3`. It lists 22 texts, and each says "Nothing to weigh up to 0.50.3.". Under *Files AgenticSeal added that no taken text records* it says "None stands.".
- `node apps/desktop/scripts/tests-reading.mjs` over the three paths of the remerge diff: executed, 102 test files. The same command over the paths both sides changed, without `scripts/suite-reads.mjs`, adds no file. That file adds 48 more, because its maps reach many readers. Its merged list is the two sides' entries side by side, so those 48 were not run.
- Those 102 files, through `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs <the 102 files>` in `apps/desktop`, on the tree of `1a82a433`: executed, exit 0. 100 files passed and 2 were skipped (1701 cases passed and 7 were skipped). The set holds eight built-app files: `adoptions-dialog.test.ts`, `daemon-restart.test.ts`, `decisions-and-questions.test.ts`, `gate-line-view.test.ts`, `role-bundle-app.test.ts`, `role-session.test.ts`, `screenshot-command.test.ts` and `screenshots.test.ts`. `role-session.test.ts` skipped whole because it starts a session on a real login. `screenshots.test.ts` skipped whole because it runs only when its variable is set. No fix followed, so this run is the last.
- The screenshot run: not owed. This work commits no shot.
- The broad gate: unverified. It is the orchestrator's to run (contract rule 2).

## What a review round should read

- The three paths of the remerge diff above. Read the `taken.json` entries against both sides' diffs from `eb825bcd`, and read `routePrompt`'s signature against `routeStage`'s call.
- The route's rule in `apps/desktop/role-bundle/agents/orchestrator.md`, from **The route is judged by who decides that the work is done** to the sentence on where you cannot tell. Git merged #349's offered routes into the paragraphs this work rewrote, and the merged rule is new to both sides.
- The paragraph of `apps/desktop/role-bundle/agents/crafter.md` on the read of the range against HEAD, where this work's departure sentences and item 4's search sentences now stand together.
