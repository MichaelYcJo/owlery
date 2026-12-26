# Phase 1: 1798182929-a-stopped-chain-offers-a-way-on

## What this phase found

**The frame held, and four statements of it are folded.** Two rows of `frame/plan.md` *Judgments of the run*, dated 2026-12-26, give each fold and its grounds. The control stands in a fourth place, the head of a file edited in the Files tab. The rule's paragraph names the cleared head whose chain did not stop, and a merge GitHub refused there (W15). It says "what the records hold as done does not run again", since a failed check runs again though its failure is committed. A press is refused while a pane runs a stage of its own chain (W16). Each case with a W number in its name, or in the comment beside it, holds that row.

**What the control offers after GitHub refused a merge (#1641): nothing.** The head is cleared and the chain rested at the end of its route, so the records owe no stage. The way on is "Merge" in the pull request section. Two cases of `apps/desktop/test/new-inspection.test.ts` hold it, one for the call GitHub refused and one for the base git cannot merge. "Merge" that takes a press at a cleared head never has the control beside it, because `apps/desktop/src/renderer/view/merge-pull-request.ts` gives it no way back. Where the chain stopped at that head at another stage than the pull request's, "Continue chain" stands at the view's foot and in the Changes and Files tabs, and "Merge" in its section. Where "Merge" stands disabled or the branch is a hotfix one, the control stands beside it, and its words name the chain or the inspection, not the merge. Judged against `docs/architecture.md` *Code runs the order, the orchestrator judges*. The places were read, not run together in one window.

**Q1 keeps its default.** A built head with no verdict offers "First inspection" with no pull request open.

**Choices the frame left open.**

- A chain that rests with a value of `Chain.waits` this build does not know is read as one that waits. A daemon of a later build could name a new hold, and an offer beside it would start what the hold keeps.
- `buildCommits` absent or null reads as no build, as H1 states. The comment in `apps/desktop/src/shared/protocol-work-item.ts` now says so.
- The title of "First inspection" names the steps the records owe, since a branch may owe a phase of its build before its first round.
- The refusals for a chain that waits, for a stopped pull request stage and for nothing to offer are this phase's words, in `apps/desktop/src/shared/new-inspection.ts`.

**The `left to the build` row on further places.** These state what the control offers or what `startInspection` starts, outside `docs/`, and R1's search does not print them. Each is rewritten: the headers and comments of `apps/desktop/src/shared/protocol-chain.ts`, `apps/desktop/src/shared/pull-request-offer.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/daemon-handlers.ts`, `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/renderer/commit-bar.ts`, `apps/desktop/src/renderer/open-pull-request.ts`, `apps/desktop/src/renderer/file-edit.ts`, `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/renderer/view/merge-pull-request.ts`, `apps/desktop/test/chain-run.ts` and `apps/desktop/test/chain-start-refusal.test.ts`. One case read the control's absence at a built head with no verdict: "keeps the control pressable beside the refusal's sentence" of `apps/desktop/test/open-pull-request-view.test.ts`. It now reads "First inspection" there and the sentence without the pane's chain.

Left standing, each still true: `docs/product.md` where "Open pull request" and "Merge" name "the way back to a cleared inspection", and the comment on `lapsed` in `apps/desktop/src/daemon/chain/prompts.ts`, whose round does follow a lapsed inspection. The searches:

```
git grep -n -E 'New inspection|First inspection|offers no inspection|new inspection or a first|way back to a cleared inspection|새 검수나 첫 검수|검수를 내놓' -- . ':(exclude)agentory/threads'
git grep -n -i "way back to a" -- apps/desktop/src docs
```

**A change of two documents now runs a case.** `apps/desktop/test/view-new-inspection.test.ts` holds the button's three wordings in `docs/architecture.md` and `docs/design.md`, both editions, to the ones the window draws (W14). `scripts/suite-reads.mjs` names it as their reader.

**What phase 2 needs.** The foot of every built work item with no verdict now holds "First inspection", and the foot of a stopped one "Continue chain", so the shots of those views move.

**The run on the real path.** `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/new-inspection-view.test.ts`, run in `apps/desktop`, starts the built app and its own daemon. Its new case stores a work item whose chain stopped at its broad gate, reads "Continue chain" at the foot, reads the refusal under the button while the worktree holds a change no commit holds, and at the next press reads the chain `running` with that stage listed again. It passed.

**The cases fail without the rule.** `T` stands for `node scripts/test-in-electron.mjs`, `N` for `apps/desktop/src/shared/new-inspection.ts`, and each command ran with `--cwd apps/desktop`.

```
agentic mutate N <one --replace for each arm of the rule and each condition in one, eleven in all> --tests "T test/new-inspection.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (33.7s)
```

The other mutants, each red:

| Mutant | Cases that failed |
|---|---|
| `N` without the refusal of a chain that waits; without the arm `if (stopped)`; with a built head offering no first inspection | `test/daemon-new-inspection.test.ts -t #927` |
| `N` without the arm `if (stopped)` | `test/chain-gate-failures.test.ts -t handed` |
| `N` without the arm `if (stopped)`; with a built head offering no first inspection | `test/new-inspection-view.test.ts` and `test/open-pull-request-view.test.ts`, built app |
| `apps/desktop/src/daemon/daemon-chain-start.ts` handing on no pane's stage | `test/daemon-new-inspection-pane.test.ts` |
| `apps/desktop/src/daemon/chain-start-refusal.ts` without the refusal | `test/chain-start-refusal.test.ts` |
| `apps/desktop/src/renderer/view/new-inspection.ts` with the words of another start; with the commit bar's place deaf to the offer; with "Go on" for "Continue chain" | `test/view-new-inspection.test.ts` |
| `docs/design.md` with the words of the merge button's row as they stood | `test/view-new-inspection.test.ts` |

**What was run.** `node apps/desktop/scripts/tests-reading.mjs` gives near the whole suite, since the change touches `apps/desktop/src/shared/`. This phase ran each test file it changed and the files below that press or draw the control, open or merge a pull request, or read a path it changed. The broad run takes the rest. Fifteen files of the layers `process`, `daemon` and `pty` passed, 192 cases, and nineteen built-app files, 174 cases. One of those failed first, the case above on the control's absence, and its file passed once the case was folded.
