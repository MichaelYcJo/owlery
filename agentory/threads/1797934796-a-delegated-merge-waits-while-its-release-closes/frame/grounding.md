# Grounding: 1797934796-a-delegated-merge-waits-while-its-release-closes

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker*, the bullet on what merges into `main` | The freeze runs from the settle's pull request to the tag, and a cleared pull request that waits keeps its inspection. So the hold begins at the settle and not at the state `closing` (H1), and no act on the work item is owed while it waits. |
| `docs/aicd.md` *What holds for every workflow*, item 7 | The press of "Merge" is the person's own merge, and only the conditions the item names hold it. So *Scope* item 2 leaves the press free. The item also lists what the daemon's own merge waits for, so *Rule changes* adds the hold there. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rules on a release's close, its settle and its number | Each step of the close waits for every work item of the release to be merged and for no open pull request into the branch. *Scope* item 7 changes that reading. Each step holds where it is already done, so the hold's field is written the same way at a repeated read. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule on a hand-over from an open release's milestone | An open release takes issues on, and the close would no longer wait for one taken on late. *Scope* item 8 stands on it. |
| `docs/architecture.md` *Overall layout* | A new subject takes a file of its own, and a file under `apps/desktop/src` and `apps/desktop/test` holds at most 1000 lines. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | *Scope* item 11. |

## Facts

- **F1, the daemon's paths to a merge** (`executed` at `0aeade92a`: `git grep -n -E 'mergePullRequest\(cli|"pr", ?"merge"|\["merge"' -- apps/desktop/src`). GitHub is asked for a merge from `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts` and `apps/desktop/src/daemon/release-merge.ts`. The last one serves the settle's pull request and the release's. The other lines merge a base into a work item's branch, or end such a merge. The table of *Scope* item 2 is built from this list.
- **F2, the watch reads nothing of a release** (`executed`, a probe in a clone at `0aeade92a`: the judgment of the watch's merge, called with a cleared, checked, delegated pull request into `release/next`, answered that the merge is owed once GitHub's reads hold, and it takes no input that names a release). This is what produces what the issue reports.
- **F3, the close and a held merge would wait for each other** (`executed`, the same probe). With one merged work item and one open late one, the close's judgment answered "Waits for the work to merge" where the late one belongs to the release, and "Waits for the pull requests open into `release/next` to merge or close" where it belongs to none. The settle's step answered that it does nothing while another pull request stands open beside the settle's. A work item made after the close began was given to the closing release. *Scope* item 7 stands on this.
- **F4, the state `closing` starts late.** A release leaves `open` once its pull request into the default branch is opened or taken (`apps/desktop/src/daemon/daemon-release-close.ts`). During the settle, which holds a settler's session and a pull request with its checks, it reads `open`.
- **F5, no delegated merge is under way when the hold begins.** The close starts a settle, and opens the release's pull request, only where its list of open pull requests into the branch is empty, and it reads that list before it fetches the tip (`apps/desktop/src/daemon/daemon-release-close.ts`). A pull request that opens and merges after that read moves the tip. The settle's commit then no longer stands on the tip and is not merged, and the next read starts from the new tip. So storing the hold takes no turn of the merges.
- **F6, a release's entry keeps a field it does not know.** `apps/desktop/src/daemon/releases.ts` lays a changed close over the stored one, so an older build carries H1's field through. A `releases.json` that does not read is set aside with a notice, and then no release is known.
- **F7, a closed pull request already stops the close.** Where the release's pull request or the settle's for the tip reads closed without a merge, the close stops with a sentence and starts nothing for that tip (`apps/desktop/src/daemon/release-close.ts`, `apps/desktop/src/daemon/release-settle.ts`). The release keeps the state `closing`. A hold read from the state alone would then have no end.
- **F8, the watch can be asked to read a pull request at once.** It reads an open pull request at an interval and holds a list of those due (`apps/desktop/src/daemon/daemon-pull-request.ts`). *Scope* item 6 uses it.
- **F9, a pull request's hold is stored and dropped at each read**, with a second field beside it for a request for changes (`apps/desktop/src/shared/protocol-github.ts`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts`). H3 is a third field of the same kind. Today the hold's sentence is shown in the work item's view and not on its line.
- **F10, the entry of the daemon turns the close on**, in `apps/desktop/src/daemon/main.ts`, as an option a case can leave off.
- **F11, the sizes** (`executed` at `0aeade92a`: `wc -l`; the limit is 1000 and `scripts/file-sizes.mjs` holds it). `apps/desktop/src/daemon/daemon-pull-request.ts` holds 934 lines, `apps/desktop/src/daemon/daemon-release-close.ts` 454, `apps/desktop/src/daemon/releases.ts` 421 and `apps/desktop/test/watch-merge.test.ts` 480. `apps/desktop/test/daemon-pull-request.test.ts` holds 957 and `apps/desktop/test/chain-pull-request.test.ts` 984, so neither has room for a new group of cases.
- **F12, the checks that read the documents.** `scripts/documents-check.mjs` counts the headings and table rows of each document against its Korean edition. *Rule changes* adds and changes prose alone, in both. The pull request check reads each `check:` line of *Rule changes* against the tree, and refuses the two of the rule on the hold until `apps/desktop/test/release-hold.test.ts` stands, which phase 1 writes (`executed`: its reader of the section, run on this design, read 18 operations and refused those two lines alone).
- **F13, other statements of what changes** (`executed` at `0aeade92a`: `git grep -n -i -E 'freeze|동결|#1739' -- . ':!agentory'`). It prints the bullet of `docs/roadmap.md` *Releases and the tracker* and the row of release 0.15.0 in the same document, with their Korean editions. The row records a published release and stands.

No run took a close on GitHub: `frame/questions.md` Q1 holds that.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Read the hold from the state `closing` alone | A delegated work item merges while the settle's pull request runs its checks (F4). | The settled tree then changes before the release, which is what the freeze keeps out. |
| Move a release to `closing` at its settle | The state has readers that take it to mean that the release's pull request stands: the release's row, the number and the person's word on it. | A field of its own changes none of them. |
| Keep the hold in the daemon's memory | The daemon ends during the settle and starts again, and the watch reads first. | It merges what was held. |
| Hold the merge and leave the close as it is | A delegated work item opens its pull request during the close. | The close waits for the merge and the merge for the close (F3). |
| Hold the press of "Merge" too | A close stands for days, and an urgent fix waits. | It is the person's own merge (`docs/aicd.md` *What holds for every workflow*), and the hold would lose its first way out. |
| End the hold after a time | A person merges the release's pull request a day later. | The delegated work merges into the release just before its tag. A time names no event of the close. |
| Lift the hold at any failure of the close | One read of GitHub fails during the settle. | The held work merges, the settled tip is lost, and the settle runs again. |
| Hold until the tag even where a person closed the close's pull request | The person abandons the release. | The release stays `closing` with no next step (F7), and the work waits for good. |
| Put the close's own sentence into the work item's | The close's next read says something else. | The work item keeps the old one until its own next read, so the sentence points to the release's row. |
| Let an open release that holds take issues on, as now | A person hands an issue over during the settle, on a route that gives Owlery the merge. | Before this work the close waited for it. With *Scope* item 7 the release would ship without an issue its milestone names. |
| Leave out the pull requests of person-kept work too | A person-kept pull request of the release stands open. | The release would ship without work the person has not decided to hold back. |
| Add the judgments to `apps/desktop/src/daemon/release-close.ts`, and the watch's part to `apps/desktop/src/daemon/daemon-pull-request.ts` | The watch, the close and the take-on each need the same judgment. | The first file answers what the close owes, and the second stands near its limit (F11). |
| Show the held work item as one that needs the person, or as one at work | A close runs overnight with several held work items. | Nothing waits for the person at the work item, and nothing works on it. |
