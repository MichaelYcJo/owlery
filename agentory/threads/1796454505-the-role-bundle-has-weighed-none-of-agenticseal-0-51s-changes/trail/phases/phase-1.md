# Phase 1: 1796454505-the-role-bundle-has-weighed-none-of-agenticseal-0-51s-changes

## What this phase found

**The frame holds for this phase.** It was read at `34625c51` before the build. `frame/design.md` *Grounding* fact 5 holds: `apps/desktop/role-bundle/skills/implement/framing.md` said "Two causes alone excuse the build from a run", and `agents/crafter.md` step 7 and `templates/records/sdd-plan.md` *Phases* named no later act. Fact 16 holds for this phase's texts: the pins of those sentences stood in `apps/desktop/test/role-bundle-frame.test.ts` (the case opening "leaves a run on the real path that only the person can take") and in `apps/desktop/test/role-bundle.test.ts` (the case opening "has the crafter read the frame one way"). H1's lead of `framing.md`, **A phase is verified by its suites, and each promise by a run on the real path.**, is kept word for word. The bundle's citation case passes with the crafter's new citation of that lead.

**Where each new sentence stands**, from the `left to the build` row on placement in `frame/plan.md` *Alternatives considered*:
- In `framing.md`, the later act's sentences close the paragraph whose lead H1 names, after the sentence on the person's run. That paragraph already holds the person's run, and the later act is defined beside it.
- In `agents/crafter.md` step 7, the later act's sentence follows the sentence on the person's run and comes before "A run the cell gives you that you cannot take". The phrase "a row of the same section" in that sentence then still points to `gaps.md` `## Not verified`, which the person's sentence names.
- In `templates/records/sdd-plan.md` *Phases*, the sentence follows the clause on the cause and the person, before "*Status* is Owlery's to write".

No reader breaks on any of these places, since every stage that loads one of these files reads it whole, and the crafter cites the framing paragraph by its lead.

**The words each sentence takes**, from the `left to the build` row on words. The proofer reads each against *Scope* items 2 to 4 and *The changes weighed*:
- **The old sentence is reworded.** "Two causes alone excuse the build from a run" became "Two causes give a run to the person and excuse the build from it". With a later act beside them, the word "alone" would be false. *Scope* item 2 calls the later act "a third" cause. The text names it beside the two and does not count it. AgenticSeal's own round 1 of #1830 (in `889cc22bd`) removed the same count from its paragraph, and contract rule 19 keeps counts out of a text that a later change can make false. Judged against `frame/design.md` *Scope* item 2 and `## Removes`, its second row.
- **"No stage of the work item can take it"** replaces AgenticSeal's "no party of the run can take it". In Owlery, the daemon's code runs a work item's stages in order (`docs/architecture.md` *Code runs the order, the orchestrator judges*). Judged against `frame/plan.md` *Alternatives considered*, the `chosen` row on Owlery's words.
- **AgenticSeal's last sentence is not taken.** That sentence says the inspector clears past the row. Owlery's inspector reads no row of `gaps.md` (`frame/design.md` *Grounding* fact 4), and *The changes weighed* leaves `agents/inspector.md` out. The framing paragraph says what the crafter writes and nothing about the inspector.
- **Why the frame holds no question row for the run.** The sentence reads "since no answer of the person's and no measurement closes it before the pull request". It uses two of the three values of `Who can answer` (`skills/implement/SKILL.md` *3. The SDD file set*). The third value, `the work`, does not apply, since the build does not take the run.
- **Why the crafter gives no `leaves:` block.** The sentence reads "since the act is no step the person takes for this work item". This follows *Scope* item 4 and *The changes weighed*, the row on the builder's row.

**Each case was seen red before the text was written.** At `34625c51` with the new cases in place, `caffeinate -s -i pnpm --filter @owlery/desktop run test test/role-bundle-frame.test.ts test/role-bundle.test.ts` exited 1. It failed in three cases:
- the rewritten pin at `role-bundle-frame.test.ts:182`, on "Two causes give a run to the person";
- the new case at `role-bundle-frame.test.ts:194`, on "A promise that a later act first applies";
- the crafter's case at `role-bundle.test.ts:292`, on "Nor do you take a run the cell gives to a later act".

After the texts were written, the same command exited 0 with 38 cases passed.

**Each new sentence was broken by mutation and read red.** The runs were made at `836a2612` with `agentic mutate`. Each `--tests` command was wrapped in `sh -c` so that each run's output went to a log, and each failing line was read in that log. The results were 11 mutants and 11 red:
- **`framing.md`, six mutants.** Four broke the four new sentences one at a time, and each failed at `role-bundle-frame.test.ts:194` on the sentence it broke. One added "Two causes alone excuse a run." after the paragraph and kept every pinned sentence. It failed only at line 195, the `not.toContain`, so that guard is held alone. One brought back "Two causes alone excuse". It failed at line 182 and at line 195.
- **`sdd-plan.md`, two mutants.** One cut the later act's definition and one cut the reading and the party. Each failed at `role-bundle-frame.test.ts:196`.
- **`agents/crafter.md`, three mutants.** One let the crafter take the run, one gave it a `leaves:` block, and one named the person in place of the act. Each failed at `role-bundle.test.ts:292`.

`git status --short` printed nothing after the runs.

**The phase-boundary runs.** `node apps/desktop/scripts/tests-reading.mjs` over the five paths of `git diff --name-only 34625c51 836a2612` listed 52 test files: 46 of the layers `logic`, `process` and `pty`, and 6 of the layer `app`.
- `caffeinate -s -i pnpm --filter @owlery/desktop run test <the 46 files>` exited 0: 46 files passed, 655 cases.
- `OWLERY_BACKGROUND=1 caffeinate -s -i pnpm run test:app` in `apps/desktop` exited 0: 28 files passed and 3 were skipped, 286 cases passed and 11 were skipped. Five of the six listed `app` files passed. `test/screenshots.test.ts` skipped itself, since it starts no app without `OWLERY_SCREENSHOTS`. The screenshot run is owed only where the diff changes a path of the `screenshots` entry of `Check inputs`, and this phase changes none.
- `caffeinate -s -i pnpm run typecheck` in `apps/desktop` exited 0.

The *Verified by* cell named the command of every suite that the files of this set belong to.

**The promises.** S2 and S3 are `executed` on their real path: the cases read `framing.md`, `sdd-plan.md` and `agents/crafter.md` in the tree. A framer or a crafter that acts under these texts would need a role session on a real login. No agent of this release starts one, so that part is `unverified`. It is the owner's, as `frame/questions.md` Q1 states, and it has its row in `gaps.md`.

**File sizes.** `apps/desktop/test/role-bundle.test.ts` grew from 848 to 850 lines. It stood past the 800-line guide of `scripts/file-sizes.mjs` before this phase and stays under the 1,000-line limit. `apps/desktop/test/file-sizes.test.ts` passed in the set. `apps/desktop/test/role-bundle-frame.test.ts` grew from 231 to 244 lines.
