# Implementation Plan: a handed comment is the one the person saw (#2044, #2053)

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| One function of the window and the daemon puts a sign in the place of each run of unseen characters, in what an agent is given and in what the person picks from (H1) | A text that needs such a character reads badly. H1 names the ones that stay, and S2 holds them | `chosen`: the person sees that something was hidden, the agent never reads it, and one function keeps the two texts one |
| The function stands in `apps/desktop/src/shared/`, in a module of its own | none | `chosen`: what a person cannot see is a subject of its own, and the window's module for a setup's command cannot be imported by the daemon |
| The setup's showing takes its characters and its sign from that module and keeps its own way of showing | The window signs a setup's text and a comment in two ways: each character, and each run | `chosen`: an approval of a command needs each character, and keeping its result keeps what #2004 decided |
| The daemon's store and run folder keep GitHub's text as it came | A later caller hands a kept text without H1. The rule of `docs/architecture.md` says who owes it | `chosen`: an edit is told by comparing with the text as it came |
| A hand carries the texts the window showed, and the daemon refuses one that changed (H2) | A comment edited between the read and the press costs the person a second press | `chosen`: without it a comment edited after the tick is handed as the text nobody approved, which is the issue's harm by another way |
| The view's pull request section calls the part of the comments for every work item | none | `chosen`: the part already hides, empties and lets the picks go, and the early return is what left it standing |
| The dialog "Shared workflows" is in the work | The work meets one more file of the window | `chosen`: it is the same approval of an unseen text, and one call mends it |
| The names inside the new module but for `seenText`, and how the pattern is written | none | `left to the build`: S2, S12 and S13 hold its results, and no other program imports it |
| The words of S7's and S8's sentences, and of the sentence that says what a sign stands for | none | `left to the build`: a person and an agent read them as prose, and no program compares them |
| Whether the window or its view module holds the text a pick was made on | none | `left to the build`: S7 and S9 hold the result |
| Each further statement of R1 to R5 outside `docs/` | A comment or a case keeps the old fact | `left to the build`: the proofer reads each the build rewrote in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | What Owlery gives an agent of another person's text holds a sign in the place of what nobody can see: a comment, a review, a failed check, an issue, a release's changes and its milestone. *Scope* items 1 and 2, and the first four rows of *Rule changes*. Delivers H1 and H3. Rewrites R1, R2 and R4 | In `apps/desktop`: `node scripts/test-in-electron.mjs <files>`, the files `node apps/desktop/scripts/tests-reading.mjs <changed paths>` prints from the repository's top, each file of the layers `process`, `daemon`, `pty` and `app` whose case it adds or changes once more with `OWLERY_TEST_SLOW=1`; `pnpm run typecheck`; `node scripts/documents-check.mjs`. The run on the real path is phase 2's, since it takes both halves | 1efd3fd5b |
| 2 | H1 | The person sees that sign before they hand a comment over, hands the text they picked and no later one, and a work item's view shows nothing of another one's pull request. *Scope* items 3 to 6, and the last two rows of *Rule changes*. Delivers H2. Rewrites R3 and R5, and draws the screenshots | The same commands for this phase's paths, the built-app files among them, and `pnpm --filter @owlery/desktop run screenshots` for the views `pull-request-comments` and `batch`. #2053's promise is S11's case in the built app, whose stand-in for `gh` answers for GitHub alone. The run on the real path of #2044's promises is the orchestrator's, since a hand starts the crafter. Its bound is 40 minutes. Its stages: build the app; in a private repository made for the run, open an issue whose title, body and comment hold unseen characters, a joined emoji and a Persian word; make a work item from it and read its `issue.md`; open a pull request whose workflow fails a check that prints such characters and writes a comment that holds them as `github-actions`, a login other than the person's; read the signs in the view and under "Show output"; hand both over; read the batch's record and the crafter's prompt, and stop the session once the prompt stands; open a second work item with no pull request after it and see no part of the first. Its time stands within GitHub's queue and start of a hosted runner, the 5,000 requests an hour of the person's `gh`, and the start of one Claude Code session | c0a28ad12 |

## Overlap with the release

Read on 2026-12-27. The frames of the items below were not written yet, so each row stands on the item's issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| Item 5, #2013 | What the window says of a work item whose pull request was merged by hand: `docs/product.md` and `docs/design.md`, and `apps/desktop/src/renderer/view/facts.ts` where that work changes the view's words | #2044 | #2053's change is one call in the section those words stand in, and #2013's rounds then read the section as it stands |
| Item 1, #2016 and #996 | The sentences under the pull request section, if that work adds one there, and `docs/architecture.md` in other paragraphs | #2016 | It takes no rule or format from this work and this work none from it, and this work's second phase retakes screenshots, which a new sentence in the section would have it take again |

Item 2 (#2017), item 3 (#1744, #2010), item 4 (#2021, #2022), item 7 (#2054, #2055, #2050) and item 8 (#2015) meet this work in no file, rule or check their issues name. Either order holds.

## Operational impact

- No migration, no environment variable and no dependency. A record an earlier build committed keeps its text.
- The message `handPullRequestComments` gains an optional field (H2). A window or a daemon of an earlier build works beside this one (S10).
- This pull request does not carry the version's move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-27 | What did the reading of the frame against the issues propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-27 | Which frame statement this corrects: `frame/design.md` *Rule changes*, first row, that the window shows the same text before the person hands it over. It holds for a pull request's comments and its failed checks. An issue is handed over from a list that shows its title alone, and the document says so | the build of phase 2 | `docs/architecture.md` as `c4bcc6c8a` writes it |
| 2026-12-27 | Which frame statement this corrects: `frame/design.md` *Rule changes*, last row, "after its author edited it". It reads "after its text was edited", since GitHub lets others than the author edit a comment | the build of phase 2 | `docs/design.md` |
| 2026-12-27 | Which frame statement this corrects: `frame/plan.md` phase 2, *Verified by*, that names the view `batch` for the screenshots. That view draws a request's questions and nothing this work changes, so the work commits no shot of it | the build of phase 2 | `trail/phases/phase-2.md` |
