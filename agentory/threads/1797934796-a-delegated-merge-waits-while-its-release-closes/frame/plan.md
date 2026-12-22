# Implementation Plan: 1797934796-a-delegated-merge-waits-while-its-release-closes

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The release keeps a field of its own that says since when it holds (H1) | A close step that writes no field leaves the merge free. | chosen: the state `closing` starts after the settle, memory is lost at a restart, and a second field leaves every reader of the state as it is. |
| The hold begins at the settle's start, or at the release's pull request where no settle is owed | A delegated work item merges in the moment between the close's list of pull requests and the stored field. | chosen: it is where the roadmap's freeze begins, and `frame/grounding.md` F5 shows that such a merge moves the tip and starts the settle again. |
| The hold ends at `closed`, and is lifted only where a person closed the settle's or the release's pull request | The close stands still for days on a failure. | chosen: only those two acts say that the person stops the close. In every other case the work item says why it waits and how to go past it. |
| The close leaves out what the hold keeps back (H2) | A delegated work item of the release has not cleared when the settle starts. | chosen: without it neither the close nor the merge ends. The settle starts only once all the release's work has merged, so what is left out came after. |
| The press of "Merge" stays free | A person's press puts work into the tip after the settle. | chosen: it is the person's own merge. The close then reads the new tip, as it does today. |
| A release that holds refuses a take-on | A person hands over an issue during the settle. | chosen: the issue's work would be held, and ship in a later release than its milestone says. |
| The judgments stand in `apps/desktop/src/daemon/release-hold.ts` | A unit of the close and one of the watch each decide the hold, and differ. | chosen: it is one subject with three readers. |
| A held work item's line stays among the cleared ones and names the release (H4) | A person reads "Cleared" and does not see why it does not merge. | chosen: the issue asks the row to name the release, and nothing at the work item waits for the person. |
| The full text of the sentence, of the line's words after "Cleared" and of the take-on's refusal | Two texts name the hold in different words. | left to the build: *Scope* item 5, H4 and A14 state what each holds, and no program reads them by spelling. |
| How the daemon passes the end of the hold to the watch | A work item waits for its next read by the interval. | left to the build: *Scope* item 6 states the result, and nobody reads the way. |
| How the scene of the screenshot run stores the release and the work item, and which release it is | The daemon's read of the stand-in for `gh` drops the hold before the shot. | left to the build: *Rule changes* states what the shot shows. Each view that draws the sidebar or the inbox's list holds one line more. |
| Each further place outside `docs/` that states what the work changes, such as a comment that lists what the merge waits for | A comment still says that the close waits for every work item. | left to the build: the proofer reads which places were changed, in `trail/phases/phase-N.md` under `## What this phase found`. |
| A cause that stands beside the hold and that A1 to A15 do not name | Two conditions hold at once in an order no row states. | left to the build: the order of *Scope* item 4 decides it, so no reader meets a second answer. |

## Phases

The three phases ship in one pull request. Between phases 1 and 2 a held pull request stops the close, which phase 2 ends.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | A merge a person gave Owlery waits while its release closes, says so in the work item's view, and goes ahead once the tag stands or the person stops the close. *Scope* items 1 to 6; H1 and H3; A1 without its line, A2 for a close that no open work holds up, A3, A6 to A13 and A15. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with the files the change falls in, of the layers `logic` and `daemon`, among them `test/release-hold.test.ts`, `test/releases.test.ts`, `test/pull-request-owed.test.ts`, `test/watch-merge.test.ts` and `test/daemon-release-close.test.ts`. The issue's *Done when* items 1 to 3 run on the daemon with real git and a bare remote and with a stand-in for `gh`; their run on GitHub is Q1 of `frame/questions.md`. | c3269ef85 |
| 2 | H1 | The release closes to its tag beside the work it holds back, takes on no new issue meanwhile, and the documents state the hold. *Scope* items 7 and 8, and of item 10 the operations on `docs/architecture.md`, `docs/aicd.md` and `docs/roadmap.md`; H2; A2 whole, A4, A5, A6b and A14. | The same command with `test/release-hold.test.ts`, `test/release-close.test.ts`, `test/release-settle.test.ts`, `test/release-number.test.ts`, `test/daemon-release-close.test.ts`, `test/daemon-release-settle.test.ts`, `test/release-take-on.test.ts` and `test/daemon-releases.test.ts`. `node scripts/documents-check.mjs` at the top. For *Done when* item 4, a reading of the rule in both editions of `docs/architecture.md`, whose `check:` line names cases that stand. The run on GitHub is Q1. | 3dc79daab |
| 3 | H1, H3 | The inbox names the release a cleared work item waits for. *Scope* items 9 and 11, of item 5 the way past that closes a settle's pull request, and of item 10 the operations on `docs/product.md` and `docs/design.md`; H4; A1 whole; `user-flow.md`. | The same command with `test/line-state.test.ts`, `test/view-line-state.test.ts`, `test/last-look.test.ts` and `test/view-came-back.test.ts`. `node scripts/documents-check.mjs`. `pnpm --filter @owlery/desktop run screenshots`, whose view `inbox` is read in both appearances. For the row of *Done when* item 1, the built app of that run draws the stored work item. | ff30fa3f0 |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1760 with #1781 and #1761 | `docs/architecture.md` *Code runs the order, the orchestrator judges* and its Korean edition, in different paragraphs: that work changes what the rule on the broad gate says of processes an ended run left, and this one adds a paragraph and changes those on the release. Read on 2026-12-22: its branch held its route and no frame, so its files are read from the issues. | no order | Neither reads a sentence the other changes, and git merges separate paragraphs. The one that merges second merges the base. |
| #1786 | Perhaps the same section of `docs/architecture.md`. Read on 2026-12-22: its frame was a title with no scope, and its issue changes what a stage of the chain is asked. This work changes no prompt and no stage. | no order | No file of code was found that both change. A rule it adds there stands in another paragraph. |
| #1755 | None found. It concerns the case of a failed read in `apps/desktop/test/release-merge.test.ts` and the merge in `apps/desktop/src/daemon/release-merge.ts`, which this work calls through and does not change. Read on 2026-12-22: it had no branch. | no order | The cases of the close that this work adds run that merge with a stand-in for `gh`. Where #1755 changes when that merge returns, these cases gain from it and wait for nothing. |

## Operational impact

No migration, no environment variable and no dependency. `releases.json` gains two optional fields, which an earlier build carries and does not read. After a return to an earlier build, delegated merges are no longer held. A release that reads `closing` when this build first starts holds the delegated merges into its branch from then on.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | What did the reading of the frame against the issue propose? 0 proposals: 0 agree, 0 agree with a change, 0 reject | The frame as the framer handed it back, in the commit that holds this row. *Done when* items 1 to 3 stand in *Scope* items 1 to 6 and 9, item 4 in *Scope* item 10. The hold starts at the settle, which the issue's *What to do* names, though the state `closing` starts after it. | AgenticSeal's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-22 | Which prefix the pull request's title takes: `feat:`, since the daemon holds a merge it made before. | The issue's title | the titles merged into the release branch |
| 2026-12-22 | Does a close that goes on past a settle's closed pull request hold? Yes, from the release's own pull request on. H1 said no in its letter, and the release would then ship beside merges it never numbered. Phase 2 builds it. | `trail/phases/phase-1.md`, the fourth gap | the issue's *What to do*: the hold runs to the tag |
| 2026-12-22 | Does the held work item's sentence offer to close the settle's pull request where the close needs nothing of that settle? No. It would name a way past that changes nothing (*Scope* item 5). Phase 3 corrects the words. | `trail/phases/phase-2.md` *Gaps of the frame* | A6b, A7 |
| 2026-12-22 | Do the four texts of `## Rule changes` that phase 2 wrote otherwise hold as written? Yes. The operations on `docs/architecture.md` and its Korean edition now give the paragraphs as they stand there, and `docs/aicd.md` carries one sentence made plain beside its operation. | `trail/phases/phase-2.md` | the code at `44da46d9d` |
| 2026-12-22 | Do phase 3's differences from the frame hold? Yes. The view `inbox` scrolls to the held line, so the parked line's words are read in the view `commits`, as `docs/design.md` now says. The other views gain the scene's one line and no change of their own, so their shots are not committed. | `trail/phases/phase-3.md`, and both committed shots opened | `docs/design.md` *A pull request that changes the window carries its screenshots* |
| 2026-12-22 | How does a hold end where every merged work item was archived? The hold is lifted, so the late work merges and the close goes on. Counting archived work in the close was the other way, and it changes a rule this issue does not set. | `trail/rounds/round-1.md`, finding 1 | A7, and the issue's second *Done when* item |
| 2026-12-22 | Is what lifted the hold stored? Yes, as `liftedBy`. Kept in memory, a restart let a release ship without the work a person had stopped it for, which no act takes back. It answers phase 1's second gap, and finding 3 with it. | `trail/rounds/round-1.md`, findings 2 and 3 | A6 |
| 2026-12-22 | Does the close wait for a work item whose committed routing keeps its merge with the person? Yes, as it did before this work: the watch never merges it, so nothing would tell the person that the release went without it. | `trail/rounds/round-1.md`, finding 4 | H2, `docs/aicd.md` *What holds for every workflow* |
