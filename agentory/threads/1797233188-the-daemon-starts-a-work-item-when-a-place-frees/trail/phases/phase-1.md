# Phase 1: 1797233188-the-daemon-starts-a-work-item-when-a-place-frees

## What this phase found

**The frame holds.** It was read against HEAD `a69bdd179` before the build. *Judgments of the run* holds no correction row: its one row records the orchestrator's reading of the frame and opens with no correction's words. #147 merged into the base before the build, so `record-blocks.ts`, `stages-before-build.ts` and the walk of `markdown-walk.ts` were read at HEAD and not as *Grounding* quotes them at `9e8bd0819`. What phase 1 stands on still holds there: `record-blocks.ts#read` takes a list of kinds and refuses a block of none of them, `issue-record.ts#readIssueRecord` gives an issue record's number, `stages-before-build.ts#recordFrame` reads the three frame files before it commits them, and `stages-before-build.ts#workItemsBeside` reads each other work item at its branch (G5, G6, G3). The phase adds no line to `apps/desktop/src/daemon/daemon.ts`, `daemon-chain-run.ts` or `chain-turn.ts`.

**What phases 2 and 3 build on.** These are the names and arguments that row 9 of `frame/plan.md` *Alternatives considered* leaves to this phase. Who reads it: the builders of phases 2 and 3, and the round.

- `apps/desktop/src/daemon/record-blocks.ts#PREREQUISITES_BLOCK` is the kind of H1's block. Its one key is `build-after:`, and its own check refuses an issue named twice. No check of `pr-check/` reads it.
- `apps/desktop/src/daemon/prerequisites-record.ts#readPrerequisites(text, own)` gives the issues the plan's block names, in the block's order, and `[]` for `build-after: none` and for a plan with no block. `own` is the number of the work item's own `issue.md`, or null where the work item holds none. It throws `PrerequisitesUnread`, with `line` and `why`, for a refused block, for a second block, and for a block that names `own`. `BUILD_AFTER` is the key. Phase 2's read at the step `build` (P10) can call it as the frame's commit does, with the plan at the head.
- `apps/desktop/src/daemon/prerequisite-hold.ts#prerequisiteHold(named, own, base, held)` gives `{ waits: false, commits }` or `{ waits: true, says }`. `named` is what the reader gave and `own` the same number. `base` is a `HoldBase`, `{ name, local }`: the name the sentence gives, and whether the base is a local branch, which the daemon does not fetch (P16). `held(issue)` gives the work items of the issue that phase 2 looks up, each a `Prerequisite`. Its fields are `title` (the issue's title as the work item's `issue.md` holds it), `archived`, `chain` (`state`, `says`, `atEnd`), `opensPullRequest` (whether the route sends the work to a pull request), `pullRequest` (`number`, `state` and the `mergeCommit` of H4, which phase 2 adds to the stored pull request), `baseHolds` (whether the base, as read after the fetch, holds that merge commit) and `after` (the issues that work item's own plan names, `[]` where its plan names none or does not read). The function reads `held` for each named issue, and for each issue the ring's walk reaches where `own` is a number. `commits` holds the merge commit of each named issue that names one, in the block's order. Phase 3 reads from it whether the branch's head holds each commit (*Scope* item 7).
- `apps/desktop/src/daemon/stages-before-build.ts#Beside` gains `issue`, the number the other work item's `issue.md` names at its branch, or null.

**Choice taken from row 14: the states of a prerequisite that P5 and P6 do not name.** Who reads it: the round's proofer. The judgment sorts each work item of a named issue into one of seven states. Of an issue's work items it reads the first in this order, and the earlier in the caller's order between two in one state.

1. Merged: its pull request reads `merged` and the base holds the merge commit, or the pull request names none, as one an earlier build stored (P19). It passes the hold.
2. Merged and not held: the base does not hold the merge commit. The design names this state for a local base alone (P16). The sentence says "`#12 (<title>) merged as <7 hex>, which `<base>` does not hold yet`". Of a local base it says "`#12 (<title>) merged as <7 hex>, which the local branch `<base>` does not hold: Owlery fetches no local branch, so it waits until that branch is brought up to hold it`" (P16).
3. Waiting: none of the states below holds. A chain that runs, is parked, rests before its end, rests at the end of a route that opens a pull request, or does not stand yet is in this state, and so is a pull request that reads `open` or does not stand. The sentence says "`#12 (<title>) has not merged into `<base>``". The design names none of these but an open pull request (P3).
4. Archived without a merged pull request: "`#12 (<title>) was archived without a merged pull request`".
5. Its pull request closed: "`#12 (<title>)'s pull request #40 was closed without a merge`".
6. Its chain stopped: "`#12 (<title>) stopped: <its sentence, less its full stop>`".
7. At the end of a route that opens no pull request: the chain rests with `atEnd`, and the route opens no pull request. "`#12 (<title>) rests at the end of a route that opens no pull request`".

Where several of 4 to 7 hold of one work item, the first named holds. An issue with no work item says "`Owlery holds no work item for #34 on `<base>``" (P6). The wait's sentence is "`The build waits for the work it is built after: `" and each issue's part in the block's order, joined by `; ` (P7). A merged work item outranks a waiting one so that P6's "one merged pull request among them passes the hold" holds. A waiting one outranks one that stopped because it may still merge.

**Choice taken from row 14: the ring.** Who reads it: the round's proofer. The ring's walk starts at the work item's own issue and follows the `after` of each work item of an issue that has not merged. A merged work item ends the walk at its issue, so a merge breaks a ring. The sentence opens with "`This work item is built after #12, which is built after #34, which is built after this work item's #917, so none of #917, #12 and #34 can start.`" (P8). The wait's sentence follows it for each other named issue that has not merged, and leaves out the issue the ring goes through first. A ring the work item stands outside, as two work items that wait for each other and that this one waits for, reads as a wait for the issue it names. A work item with no issue of its own stands on no ring, since no plan can name it.

**Choice taken from row 10: the sentences stand in `prerequisite-hold.ts`.** Phase 1's *Delivers* cell gives it "what the wait says", so the sentences were written in this phase, and `apps/desktop/src/daemon/chain/says.ts` is unchanged. No screenshot run is owed for that file by this phase. Who reads it: the orchestrator. Row 10 names `trail/phases/phase-2.md` as the record it reads, so phase 2's record has to say this again or name this one.

**Decision: which refusals of the block reader are the block's.** `record-blocks.ts#read`, given the one kind, also refuses an `iadd` block of another kind, an empty block, a line that opens an HTML comment, a fence that never closes and a fence line the walk cannot place. A plan with no block starts its build as before (P9), and the daemon reads no other part of the plan (H1). So the reader counts a refusal only where it refused a block whose first line, stripped, opens with `build-after:`, and passes over every other one. A plan of an earlier framer that holds an HTML comment then still reads as naming no prerequisite. A block whose line is `build-after:#12`, with no space, is the block's and is refused. Judged against H1 and P9, and against `plan-record.ts#readPhases`, which reads a plan that holds a comment.

**Departure: a block under a fence that never closes is read.** H1 says the reader takes the block "wherever it stands outside every other fence". `markdown-walk.ts#walk` reads the opener of a fence that never closes as an ordinary line, as every reader of the records does, so a block under such an opener is read, though a renderer hides it inside the fence. The reader follows the walk and does not refuse it. Who reads it: the round's proofer, and the framer at a reframe, where it wants the reader to refuse such a plan.

**Decision: the frame's commit takes its own issue from the head's `issue.md`.** `recordFrame` reads the head's `issue.md` once, for the batch as before and for the block. Where the record holds no issue block the reader reads, the block may name any issue. The refusal names the plan and the line: "`<directory>/frame/plan.md does not name the work its build waits for: line <N>: <why>`". It stands after the mark's checks and before the check of the worktree's loose paths, and holds a reframe's commit too. Judged against P1 and G6.

**Decision: what the frame stage's prompt adds.** Each other work item's line gives "`issue #<N>, `" before its directory where its branch's `issue.md` of that directory reads, and nothing where it does not. The issue's record is read only where the branch's head holds the directory's `routing.md`, as the read of its `frame/design.md` is. After the paragraph of the other work items, which ends with `TAKES_NO_UNMERGED_WORK`, one paragraph asks for the block whether or not any other work item stands. The framer may name an issue no work item of the daemon holds (P6). Judged against P2 and H2. `chain/prompts.ts#framePrompt` is the function #919's branch also changes. Its change adds a field and a line to the same function, so the second of the two to merge meets a conflict there.

**Decision: the framer's texts.** `role-bundle/agents/framer.md` holds the rule that opens **A frame names the work its build waits for.**, which states H2 and the block's form. The rule on the mark adds the block to what Owlery's commit of the frame reads. `role-bundle/skills/implement/framing.md` *Order of work* step 2 sends the judgment to that rule, and step 7 has the report name the block. `role-bundle/templates/records/sdd-plan.md` *Overlap with the release* holds the block after its table as `build-after: none`, which the reader reads as naming none. The bundle ships to every repository Owlery runs, so the texts name Owlery and no structure of this repository. Judged against `docs/iadd.md` *The record blocks* and the framer's rule **Each new subject of the work stands in a module of its own.**, which names no repository's structure.

**Each new case was seen red.** The units the phase adds were each broken through `agentic mutate`, each mutant's break standing in for the code before the unit stood. The commands were typed in `apps/desktop`, and `<cases X>` is `node scripts/test-in-electron.mjs test/X`. The mutants broke the block's value shape and its check of an issue named twice; the reader's choice of its own refusals, its second block, its `none`, its own issue and its issue numbers; each state, the order of the states, the ring's walk and its stops, the commits, the local sentence and the full stop of the hold; the frame's commit's read of the plan and of its own issue; the read of each other work item's issue; and the prompt's issue number and the block's ask.

```
agentic mutate src/daemon/record-blocks.ts --replace … (2 pairs) --tests "<cases prerequisites-record.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.8s)
```

```
agentic mutate src/daemon/prerequisites-record.ts --replace … (5 pairs) --tests "<cases prerequisites-record.test.ts>"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

```
agentic mutate src/daemon/prerequisite-hold.ts --replace … (17 pairs) --tests "<cases prerequisite-hold.test.ts>"
agentic mutate: 17 mutants, 17 red, 0 SURVIVED, 0 with no verdict (13.3s)
```

```
agentic mutate src/daemon/stages-before-build.ts --replace … (2 pairs) --tests "<cases stages-before-build.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (33.1s)
```

```
agentic mutate src/daemon/stages-before-build.ts --replace … (2 pairs) --tests "<cases frame-batch.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (2.9s)
```

```
agentic mutate src/daemon/chain/prompts.ts --replace … (2 pairs) --tests "<cases chain-prompts.test.ts>"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
```

The daemon's case of the frame stage's prompt and the bundle's case of the framer's texts hold code and text that stood before the phase, so each was seen red against `a69bdd179`. The first failed on the prompt's line of the other work item, and the second on the framer's rule.

```
agentic red --from a69bdd179 src/daemon/stages-before-build.ts src/daemon/chain/prompts.ts --tests "node scripts/test-in-electron.mjs test/chain-frame.test.ts -t 'P2 of #917'"
agentic red: red (exit 1 with the paths as a69bdd179 holds them, exit 0 at HEAD 33a474b7c; 0 of 2 paths did not stand at a69bdd179, and 0 files of HEAD's were taken out; 4.9s)
```

```
agentic red --from a69bdd179 role-bundle/agents/framer.md role-bundle/skills/implement/framing.md role-bundle/templates/records/sdd-plan.md --tests "node scripts/test-in-electron.mjs test/role-bundle-frame.test.ts -t 'H1 and H2 of #917'"
agentic red: red (exit 1 with the paths as a69bdd179 holds them, exit 0 at HEAD 33a474b7c; 0 of 3 paths did not stand at a69bdd179, and 0 files of HEAD's were taken out; 1.8s)
```

**The phase's runs, at `33a474b7c`, in `apps/desktop`.** `<paths>` is the list of the paths `git diff --name-only a69bdd179 33a474b7c` printed, and `<files>` the files of the layers `logic`, `process`, `daemon` and `pty` among those `node apps/desktop/scripts/tests-reading.mjs <paths>` printed, typed at the repository's top: 247 of its 298 files. The other 51 are the files of the layer `app`, which `test:app` ran. The 2 files the first run skipped are `test/pane-memory.test.ts` and `test/pane-first-start.test.ts`, and the 7 the last run skipped are gated by a variable of their own.

```
pnpm exec tsc --noEmit -p .
exit 0
```

```
node scripts/test-in-electron.mjs <files>
Tests  2977 passed | 5 skipped (2982)
```

```
OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/chain-frame.test.ts test/stages-before-build.test.ts
Tests  25 passed (25)
```

```
OWLERY_BACKGROUND=1 pnpm run test:app
Tests  340 passed | 13 skipped (353)
```
