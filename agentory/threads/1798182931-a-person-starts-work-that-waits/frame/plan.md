# Implementation Plan: a person starts work that waits (#1248)

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` `## Alternatives dropped`.

| Approach | Failure scenario | Verdict |
|---|---|---|
| The plan's `build-after:` block stays the one source of the hold, and the control changes it in a commit | A person who takes an issue out cannot put it back from the window, and edits the plan by a commit of their own | chosen: the hold reads the plan at the head and nothing else, read in `apps/desktop/src/daemon/daemon-prerequisites.ts` (`frame/grounding.md` F3), so a branch another machine takes over waits or starts by the same block. The replacement, a list of freed issues in the daemon's store, is the first row of *Alternatives dropped*. |
| The person's word is one line of `routing.md` under *Why this way*, written by the writer of a route's change, in the commit that changes the block (H3) | A person who reads `decisions.md` alone does not meet it | chosen: the inspector reads `routing.md` at every audit, and the line is prose it acts on as a record of the run and not as an item the tree must do |
| The press is committed at once in the worktree's turn, or refused with the reason | A person whose pane works in the worktree presses again after it ends | chosen: the chain rests, so the daemon's own stages hold nothing, and a person at the window reads the refusal |
| The press starts no chain: after its commit it asks for the hold's turn, which starts the chain where nothing holds the build | The chain starts one turn of the repository's queue later than the commit | chosen: one place starts a chain that rests on this hold (`frame/grounding.md` F4), so a merge that ends the wait beside the press starts the chain once |
| The word is refused where `frame/plan.md` or `routing.md` holds a change no commit holds | A person with an unfinished edit of the plan commits or removes it first | chosen: the commit holds the daemon's change alone |
| "All of them" is each issue the place lists, which is each that holds the build, and an issue of the block that merged stays in it (S3) | The block goes on naming work that merged | chosen: a merged issue holds nothing, and the build still merges the base where its head lacks that issue's merge commit, which a block emptied of it would skip |
| A stop stores the chain `stopped` | Until issue #927's way on stands in the base, the window starts a chain a person stopped no more than any other stopped chain | chosen: a stopped chain already starts at no wait's end (`frame/grounding.md` F7), and one state has one way on |
| The request's hold takes the stop and no start past it | A person who wants one work item built while the request's others frame still waits for them | chosen: the issue's comment names the stop, and the hand-over's rule gives the whole request one answer |
| The list travels as a member of the chain, written with the rest's sentence (H1) | The store keeps a list that the next read of the hold replaces | chosen: the window reads no meaning out of the sentence's words, and the list and the sentence cannot differ |
| The scene of the screenshot run takes one more work item for the view | The count of the scene's work items moves, and each other work item that adds one meets it | chosen: no shot of another view changes but by one line of the list |
| Each further place outside `docs/` that states a fact of `frame/design.md` `## Statements of a rewritten fact`, or that says which chains a wait's end starts and what `stopped` covers, as the comments of `Chain.state` and `Chain.waits` do | — | left to the build: the proofer stands on it, and reads it in `trail/phases/phase-N.md` under `## What this phase found` of the phase that rewrites it |
| The ids of the page's elements that the view of phase 4 presses and reads | — | left to the build: phase 4 stands on them, and reads them in `trail/phases/phase-3.md` under `## What this phase found` |
| Where a file the work adds to would pass the 1,000 lines of `scripts/file-sizes.mjs`, as `apps/desktop/src/renderer/renderer.ts` stands near them (`frame/grounding.md` F11), which unit moves to which file | — | left to the build: the proofer stands on it, through the notice of `scripts/file-sizes-notice.mjs`, and reads it in the phase record of the phase that makes the cut |

## Phases

The suites: `pnpm --filter @owlery/desktop run test:unit` runs the layers `logic`, `process`, `daemon` and `pty`, `pnpm --filter @owlery/desktop run test:app` the built-app files, and `pnpm --filter @owlery/desktop run screenshots` the screenshot run. `node scripts/documents-check.mjs` reads the documents. Which files of a suite a phase touches is the build's to find.

No run on the real path is given to the orchestrator. Each *Done when* item of the issue ends at what the window shows, at the daemon's commit or at the chain's start, and the built-app file of phase 3 shows each with the app as it is built, its own daemon and git, and the presses a person makes. The session that the started chain then begins is past every item.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon lists what a waiting build waits for, and takes a person's word to start the build without some of it: it changes the plan's block, writes the word into `routing.md`, commits both and has the wait read again. *Scope* items 1 and 2, and the two daemon files of item 6. H1, H2, H3. R1. The rows of `## Rule changes` on `docs/architecture.md` and `docs/architecture.ko.md` but each edition's rule of the stop, and the rows on `docs/aicd.md` and `docs/aicd.ko.md`. | `pnpm --filter @owlery/desktop run test:unit`; `node scripts/documents-check.mjs`. S1's list, and S2 to S9, by the cases of `apps/desktop/test/wait-word.test.ts`, `apps/desktop/test/daemon-wait-word.test.ts` and `apps/desktop/test/prerequisite-hold.test.ts`. *Done when* item 3, that the inspector reads the record: a case that reads `apps/desktop/role-bundle/agents/inspector.md` in the tree and holds that its first step reads `routing.md`. | |
| 2 | H1 | A person's word stops a chain that waits for its request or for the work its build is built after, and the end of that wait then starts nothing. *Scope* item 3. H4. The rule of the stop in each edition of `docs/architecture.md`. | `pnpm --filter @owlery/desktop run test:unit`; `node scripts/documents-check.mjs`. S10 and S11, by the cases of `apps/desktop/test/wait-word.test.ts` and `apps/desktop/test/daemon-wait-word.test.ts`. | |
| 3 | H1, H2, H4 | The work item's view shows what its chain waits for, with "Start without…" and its dialog and with "Stop". *Scope* item 4, and `apps/desktop/test/view-wait.test.ts` and `apps/desktop/test/wait-app.test.ts` of item 6. The rows of `## Rule changes` on *Components and their states* of `docs/design.md` and `docs/design.ko.md`. | `pnpm --filter @owlery/desktop run test:unit`; `pnpm --filter @owlery/desktop run test:app`; `node scripts/documents-check.mjs`. S1 and S12 by `apps/desktop/test/view-wait.test.ts`. The run on the real path for *Done when* items 1, 2 and 3 is `apps/desktop/test/wait-app.test.ts`: it starts the built app on a repository whose work item rests on the wait, reads the listed issues in the view, takes one out with grounds through the dialog, reads the commit's two files and the line of `routing.md` with git, then takes the other out and reads that the chain started. | |
| 4 | H1, and the ids phase 3's record names | The screenshot run takes the view of a work item whose build waits, with the dialog open. *Scope* item 5. R2. The rows of `## Rule changes` on *A pull request that changes the window carries its screenshots* of `docs/design.md` and `docs/design.ko.md`. The shots of the view `build-waits` under the work item's `screenshots/`. | `pnpm --filter @owlery/desktop run screenshots`, which is the run on the real path for *Done when* item 4 and S13; `node scripts/documents-check.mjs`. | |

## Overlap with the release

Read on 2026-12-25. The frames of issues #927, #1641, #1266, #1987 and #879 held a title alone that day, so their rows are read from their issues. Of release 0.20.0, which merges before this release, the diffs of issues #1258 and #1094 were read against the integration branch, and the other work items of that release were not.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #927 | The state `stopped`: this work's stop (H4) leaves a chain in it, and #927 decides which stopped chains start again and how. Expected in both: `docs/architecture.md` *Code runs the order, the orchestrator judges*, `docs/design.md` *Components and their states*, `apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/renderer/index.html`, and the scene's count of R2 where it adds a work item to the screenshot run. | #927 | A chain a person stopped needs #927's way on. This work then meets it in rounds it spends anyway, and its stop adds no way on of its own. |
| #1987 | The state `rested` with `waits: "request"`: #1987 stores a chain whose start its request refused in it, where it reads `stopped` today. The place of *Scope* item 4 then shows such a chain with "Stop", with no change here. A chain a person stopped holds no `waits`, so a start of the chains that rest on the request's hold passes it over. | #1987 | It is the smaller change, in the request's turn, which this work reads and does not change. |
| #2004 | `apps/desktop/src/renderer/index.html` and `docs/design.md`, where each adds to the work item's view. | #2004 | Its frame names itself first among the work items that change the view, as the smallest. |
| #1641 | Expected: `docs/design.md` *Components and their states* and the work item's view, for a merge that waits for the person. A merge's wait is no rest of a chain, so no rule meets. | either | The two add different rows, and the later one merges the base. |
| #1258 of release 0.20.0 | `apps/desktop/src/renderer/view/facts.ts`, where the foot's sentence is left empty while a place says it, `apps/desktop/src/renderer/index.html`, `docs/design.md` and `docs/architecture.md`. Its wait for disk space is a session's in the queue, and no rest of a chain (`frame/grounding.md` F2). | #1258 | Its release merges first. |
| #1094 of release 0.20.0 | `apps/desktop/src/shared/protocol.ts`. It adds no wait of a chain (`frame/grounding.md` F2). | #1094 | Its release merges first. |

Issues #1266 and #879 with #1681 are not expected to meet this work: the first raises notifications and could take the first part of *What the daemon could do beyond the issue*, and the second changes cases of a pane's links.

## Operational impact

No migration, no new environment variable and no new dependency. The daemon sends one new optional member of a chain (H1) and takes two new messages (H2, H4). A window against a daemon of an earlier build draws the view as before (S12), and a daemon of an earlier build that loads a store this build wrote drops the list. This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-25 | What the reading of the frame against the issue proposed: nothing. The issue's four items stand in the frame, and its comment is read as the stop it asks for. The build starts once #927 and #1987 stand, whose states it meets, and merges after the tag v0.20.0. Two parts of *What the daemon could do beyond the issue* met a condition and became one issue; the third is a line of #2006 | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-25 | Which prefix the pull request's title takes: `feat:` | A person gains a control in the window that starts or stops work that waits | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
