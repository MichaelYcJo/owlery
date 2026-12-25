# Implementation Plan: a stopped chain offers a way on (#927)

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` `## Alternatives dropped`.

| Approach | Failure scenario | Verdict |
|---|---|---|
| One rule, in the function the daemon and the window already share, offers a start of the chain wherever the chain neither runs nor waits for something named and a start may have a step to run (H1) | Where the records owe no stage, as on a branch whose frame is committed and whose build is the person's, a press starts a run that rests at once with its sentence | chosen: a start runs the step the records owe (`frame/grounding.md` F4), so every stopped state has the same way on, and the rule needs no read beyond the values the lists carry (F5). The rest with a sentence is what a retry of the pull request stage does already |
| The control gains a third wording, "Continue chain", on the request `startInspection` (H2) | A window of an earlier build draws no control in the new states | chosen: one request starts the chain whatever the words, so a daemon of either build judges a press by its own rule and answers with its own sentence (W12) |
| "Retry pull request" is kept, and the way-on control stands nowhere it stands | Two modules decide what a stopped chain offers, and H1 names the other | chosen: the premise that keeps it is that this one stopped state must run no other stage under its words, and that "Merge" and "Open pull request" read its offer. Both were read (`frame/grounding.md` F7) |
| A built head with no verdict offers "First inspection" with no pull request open, under a route that takes an inspection | A person presses it on a branch they meant to inspect later, and a round's session is spent | chosen: the branch has no other way to a first inspection from the window (`frame/grounding.md`, the clause of `docs/product.md` on opening a pull request). The press is the person's word, and Q1 offers the owner the narrowing |
| A chain that waits for something named offers nothing at the control, a lapsed inspection among it | A person whose chain rests on the usage limit reads no "New inspection" until the hold ends or they press "Start now" | chosen: one state has one way on, which is the edge between this work, #1248 and #1987 |
| The rule is stated once, in `docs/architecture.md`, and `docs/product.md` cites it | A reader of the product document follows a link for the three cases | chosen: the paragraph stands beside the holds it names |
| The views the screenshot run already takes of stopped work items carry the control, and no view is added | The shots of those views move for every work item that changes the view's foot | chosen: the scene already stores work items whose chain stopped, and their views are views of the run (`frame/grounding.md` F8) |
| Each further place outside `docs/` that states what the control offers or what `startInspection` starts, in words the search of R1 does not print, as the comments of `Chain` in `apps/desktop/src/shared/protocol-chain.ts` and of the start in `apps/desktop/src/daemon/daemon-chain-start.ts` do; and each further case whose fixture is a built head with no verdict and that reads the control's absence | — | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-1.md` under `## What this phase found` |
| Which views' shots the rule changes | — | left to the build: the orchestrator, which compares the shots at a merge of the base, and the inspector stand on it, and read it in `trail/phases/phase-2.md` under `## What this phase found` |

## Phases

The suites: `pnpm --filter @owlery/desktop run test:unit` runs the layers `logic`, `process`, `daemon` and `pty`, `pnpm --filter @owlery/desktop run test:app` the built-app files, and `pnpm --filter @owlery/desktop run screenshots` the screenshot run. `node scripts/documents-check.mjs` reads the documents. Which files of a suite a phase touches is the build's to find.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The work item's view offers a start of the chain where the chain stopped and on a built branch with no verdict, the daemon takes the press, and the policy says once which state has which way on. *Scope* items 1 to 3. H1, H2. R1. The items of `## Rule changes` and the rows of `## Removes` | `pnpm --filter @owlery/desktop run test:unit <the touched files>`, `pnpm --filter @owlery/desktop run test:app <the touched files>` and `node scripts/documents-check.mjs`. The issue's *Done when* has two halves. That the policy says it: a case that reads `docs/architecture.md` and `docs/design.md` in the tree and holds the control's three wordings there to the ones the window draws. That the view offers it where the policy says: one built-app file, which starts the built app and its own daemon on a run folder that stores a work item whose chain stopped where a stage failed, reads "Continue chain" at the view's foot, presses it and reads the chain stored `running` with that stage listed again, and reads the refusal under the button where the start is refused (W1, W9). The stand-in for the CLI serves this run, since the promise ends at the start and what a session then does is unchanged. Where the crafter's session cannot start the built app, the orchestrator takes this file, bounded at 15 minutes: the app's build, then the one file. No limit outside the repository bounds it, since no model and no GitHub is asked | |
| 2 | H2 | The pull request carries the shots of the views whose foot now shows the control, and the drawing of the person's flow. *Scope* item 4; `user-flow.md` once no round follows | `pnpm --filter @owlery/desktop run screenshots` once, and the shots of each view that differs, under the work item's `screenshots/` | |

The two phases are one change to a person and merge together: `docs/design.md` has a pull request that changes the window carry its shots.

## Overlap with the release

Read on 2026-12-25. The frames of #1248 and #1987 were read in their worktrees, uncommitted that day, and the frame of #2004 on its branch. The frames of #1641, #1266 and #879 held no file that day, so they are read from their issues. Release 0.20.0 merges before this release, and this work takes it by merging the base.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1987 | The state a refused start is stored in. #1987 stores a start a wait refuses as that wait, which H1 reads as a chain that waits for something named. Until it merges, such a chain reads `stopped` and offers "Continue chain", whose press the request refuses with its sentence. Both may touch the comment of `Chain.state` in `apps/desktop/src/shared/protocol-chain.ts` | #1987 | It is one phase, and after it W1 meets real stops alone |
| #1248 | The edge of H1 (2): #1248 adds the control of a chain that rests on the work its build is built after, and a stop that stores a chain `stopped`, which then offers "Continue chain" by H1. Both change `docs/architecture.md` *Code runs the order, the orchestrator judges*, `docs/design.md` *Components and their states*, `apps/desktop/src/shared/protocol.ts` and the shots of a work item's view | #927 | A chain a person stopped needs this work's way on, and #1248's frame names this order too |
| #2004 | `apps/desktop/src/renderer/column.ts`, `apps/desktop/src/renderer/index.html`, `docs/design.md` *Components and their states*, each in another row or comment, and the shots of a work item's view | #2004 | It is the smaller change, and this work's screenshot run then takes its line into the same shots once |
| #1258 and #1094 of release 0.20.0 | `apps/desktop/src/shared/protocol.ts`, `docs/architecture.md`, `docs/design.md` and `docs/product.md`, in other paragraphs. Neither adds a rest of a chain (`frame/grounding.md` F9) | #1258, #1094 | Their release merges first |

#1641, #1266 and #879 with #1681 name no file or rule of this work in their issues. `docs/product.md` *The inspection* item 2 is one line of the file, so where #1266 or #1641 changes a sentence of it, the one that merges later keeps both changes.

## Operational impact

No migration, no new environment variable, no new dependency and no new request of the protocol. `inspectionStarted.offered` can carry the new value `chain` (H2). A window of this build on a daemon of an earlier one shows the control in the new states, and a press there is refused with that daemon's sentence (W12). This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. The policy documents say which heads offer a way to an inspection and whether a stopped chain restarts, and the view offers it, as the issue's *Done when* asks. Q1 keeps its default, which offers what the issue names. The build starts once #1987 stands, phase 2 follows #2004, and the work merges after the tag v0.20.0. The three parts of *What the daemon could do beyond the issue* that no issue holds are lines of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `feat:` | A person gains a control that sets a stopped chain going again | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
| 2026-12-26 | The build's reads of the frame against the tree after #1094, #1258, #1641 and #1987 merged: H1 stands as framed, and three statements of the frame are folded. The control stands in a fourth place, the head of a file edited in the Files tab. The rule's paragraph gains the cleared head whose chain did not stop, whose way on is in the pull request section, a merge GitHub refused among it (W15), and says "what the records hold as done does not run again", since a check that failed runs again though a record of the failure is committed. Its condition of "First inspection" now asks for no verdict in both its cases | `apps/desktop/src/renderer/file-edit.ts`, `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/shared/protocol-github.ts` `PersonHold`, `apps/desktop/test/chain-gate-failures.test.ts` | `docs/architecture.md` *Code runs the order, the orchestrator judges*; the plugin's `skills/implement/SKILL.md` *The frame is judged before it is built to* |
