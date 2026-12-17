# Implementation Plan: the release the daemon opened says that its build waits as a draft (#1261)

## Technical context

The tree as read at `77ade5581`.

- `apps/desktop/src/renderer/view/release.ts`: what the dialog "Open a release" says of each release the daemon keeps. The row of a closed release reads no draft (`frame/design.md` G4).
- `apps/desktop/src/renderer/release-dialog.ts`: draws the dialog's release rows and their buttons, and is drawn again when the lists change (G3).
- `apps/desktop/src/shared/protocol-repository.ts` and `apps/desktop/src/shared/protocol-github.ts`: `Repository.drafts` and `DraftRelease`, which the join reads as they stand (G2).
- `apps/desktop/src/shared/protocol-release.ts`: `ListedRelease` and the tag name `v<version>` (G1, G5).
- `apps/desktop/src/renderer/drafts.ts` and `apps/desktop/src/renderer/view/drafts.ts`: the inbox's draft row, whose press the dialog's press does as it does, and whose words for that press the dialog may take.
- `apps/desktop/test/view-release.test.ts`, `apps/desktop/test/release-dialog.test.ts`, `apps/desktop/test/screenshots-release.ts`, `apps/desktop/test/screenshots-scene.ts` and `apps/desktop/test/fixtures/sample-gh/gh`: the cases and the screenshot scene of the dialog (G7).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| D1. The window joins each closed release to the drafts of its repository from the lists the daemon already sends. | The dialog shows a new draft only at the daemon's next read, as the inbox's group does (row A6). | chosen: the window holds every fact the join needs (G2), it is drawn again when the drafts change (G3), and the tag GitHub gives is the release's tag exactly (G1). These are the premises that keep #811's read as the one source of drafts, checked. |
| D1a. The daemon joins them and sends a field of the draft on each `ListedRelease`. | The releases' subject must hear of every read of drafts and send the releases again. The protocol then states one draft in two places, and a window of an earlier build ignores the field anyway. | rejected |
| D1b. The dialog replaces the drafts read with a read of its own: it asks the daemon, at each opening, for the GitHub Release of each closed release's tag, by one call of `gh` each. | Each opening costs a call of `gh` for each closed release, beside the read #811 already makes. A daemon of an earlier build does not know the request, so the dialog says `RELEASE_OLDER_SAYS` where it said nothing before. | rejected |
| D2. Only a release in state `closed` says the sentence and offers the press (row A4). | A draft a person makes by hand before the close tags the release is named in the inbox's group alone until the release closes. | chosen: the package workflow drafts a release only from a pushed tag (G6), and the release reads `closed` once the remote holds its tag on the merge commit (`apps/desktop/src/shared/protocol-release.ts`), so a closed release is the one whose build can wait as a draft. |
| D2a. A release in any state says the sentence where a draft of its tag stands. | An open release whose draft a person made by hand on GitHub says that its build waits to be published, where no tag and no build stand. | rejected |
| D3. The dialog says nothing of a failed read of drafts, and the row stands on the last read that succeeded (row A5). | Where reads keep failing after the person published the draft, the row keeps saying it waits, as the inbox's row does. | chosen: `docs/product.md` makes the inbox's group the place that says a read failed, and the dialog draws from the same drafts. |
| D3a. The row repeats the inbox's sentence of the failed read. | The window says one failure in two places, and the two drift when either is reworded. | rejected |
| D4. Where two drafts name the tag, the press opens the newest (row A2). | A person who made a second draft by hand on GitHub reaches the older one from the inbox's group only. | chosen: the package workflow makes one draft for a tag (G6), so a second one is a person's own on GitHub. |
| D4a. The row offers one press for each draft of the tag. | The row grows a button for each draft a person made by hand, with nothing to tell them apart but their age. | rejected |
| D5. The press opens the draft's page in the browser through the window's `openLink`, as the inbox's draft row does. | None found: the press writes nothing. | chosen: `docs/product.md` and `docs/architecture.md` leave publishing to the person (row A8). |
| D5a. The press publishes the draft. | Owlery would publish a release, which its policy forbids. #1259 holds a publish from the window with its own rule. | rejected |
| D6. The join and what the row says of the draft stand in `apps/desktop/src/renderer/view/release.ts`. | The file grows by a clause of its subject (G9). | chosen: the file's subject is what the dialog says of each release, and what a closed release says of its close already stands there. The draft is one more clause of that sentence, decided from the same row. |
| D6a. A module of its own, beside `apps/desktop/src/renderer/view/release.ts`, for the join. | One row's sentence is decided in two files, and the new module's one reader is the row it was taken from. | rejected |
| D7. The scene gives a closed release a draft through the releases the scene keeps, and the stand-in's answer to the drafts read stays (*Scope* item 4). | The scene keeps one release more than the drafts group's paragraph names, which no paragraph forbids. | chosen: `docs/design.md` *A pull request that changes the window carries its screenshots* states the stand-in's answer and the view `drafts`, and #1260 changes the stand-in too. |
| D7a. The stand-in's published `v0.1.0` becomes a draft. | The view `drafts` shows a fourth draft and loses the published release whose absence it shows, so a paragraph of `docs/design.md` and the shots of the view `drafts` change for a work that does not change the group. | rejected |
| D8. The press takes the form of "A button" of `docs/design.md`, as the row's "Continue" does, and the work writes no row of the dialog. | The dialog "Open a release" keeps standing without a row of its own (G12). | chosen: rule 8 of `docs/design.md` *Principles* asks for a row where a change needs a form the document does not state, and this change needs none. The missing row is drafted as a follow-up. |
| D8a. The work writes the row of the dialog "Open a release" in both editions of `docs/design.md`. | The work grows by a form #919 owed, covering every part of the dialog, which this issue does not touch. | rejected |
| L1. The words of the sentence, of the press's label and of what the press says to a pointer. | | left to the build: no other program reads them, the rule change states what they say and not their words, and the cases and the screenshot view the build writes hold them. |
| L2. Which closed release of the scene gets a draft of the stand-in, and whether the version the view `release` types moves to keep clear of it. | | left to the build: the scene is read by the screenshot run alone, and no paragraph of `docs/design.md` states the scene of the view `release` (D7). |
| L3. How the run on the real path of phase 1 keeps its checkout and its closed release in a run folder of its own. | | left to the build: the inspector stands on what that run showed, and reads it in `trail/phases/phase-1.md` under `## What this phase found`, with the row's text and the address the press holds. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The dialog "Open a release" says of a closed release whose GitHub Release waits as a draft that its build waits to be published, and offers a press that opens the draft on GitHub. *Scope* items 1, 2, 3 and 4; no handover. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/view-release.test.ts`, and each file that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>`, run at the repository's top, prints, each under its own suite's command as `docs/testing.md` *The runs of a work item* states; `pnpm run typecheck`; the built-app files in one batch, `OWLERY_BACKGROUND=1 pnpm run test:app`, through the runner's heavy command `test:app`, since the change touches `apps/desktop/src/` (G8); the screenshot run, the heavy command `screenshots`, whose view `release` is opened and compared and whose shots of it go under the work item's `screenshots/`. The *Done when* item, on the real path, by the crafter on this Mac, within 10 minutes: the built app started with `OWLERY_BACKGROUND=1` on a run folder of its own, holding a checkout whose remote is this repository on GitHub and a kept closed release of a version that `gh release list` reads `Draft` at the run (G10), with the person's own `gh` and no stand-in. Through Electron's debugging port, as `apps/desktop/test/release-dialog.test.ts` does, the run opens the dialog and reads the row's sentence and the address its press holds, and it presses nothing, since a press opens the person's browser. It proves only that the daemon's real read of GitHub joins a closed release by the tag GitHub gives; the suites hold the rest. It writes nothing to GitHub. | 910a0446f |

## Overlap with the release

Read on 2026-12-17. The branches of #1260 and #1377 then held their `routing.md` alone, and #1260's worktree held `frame/design.md` as an uncommitted skeleton with no scope, so both rows stand on the issues. The other open issues of the milestone, #1373, #1374, #1375, #1257, #1101, #1100 and #1082, were judged from their titles: they change the daemon's reading of checks, the pull request stage, the records' configuration, the usage meter and a document, and none of them meets this work.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1260, a tag whose package run failed shows in the inbox's group of drafts | #1260 changes the daemon's read behind `Repository.drafts`, which this work's join reads as drafts alone (G2). Both likely change the screenshot scene, `apps/desktop/test/screenshots-scene.ts` or `apps/desktop/test/fixtures/sample-gh/gh`. | #1261 | This work changes the window alone and no protocol, so its diff is the smaller and the likelier to clear first. #1260 then meets the join when it merges the base. Where #1260 puts anything but a draft into `Repository.drafts`, its build keeps the dialog's join to drafts in the same change, inside rounds it spends anyway. |
| #1377, a dialog taller than the window cuts its buttons off | #1377 changes how every dialog fits the window, and this work adds a line and a press to a release's row of the dialog "Open a release". | #1261 | #1377's rule reads each dialog's content, so it merges after the content it bounds, and its shots then show the dialog with the new row. #1377's issue names the dialogs' layout in `docs/design.md` and the Machine dialog's case, and this work changes neither. |

## Operational impact

None. The work adds no migration, no environment variable, no dependency and no field of the daemon's messages. A window of this build beside a daemon of an earlier build, which sends no `drafts`, shows the rows as before (row A3). This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-17 | Which prefix the pull request's title takes: `feat:`, and the pull request carries `Closes #1261` | The work adds a sentence and a press to the dialog of releases, which the dialog did not have. The issue's one *Done when* item, a closed release whose tag's GitHub Release is a draft says its build waits to be published, with a press that opens the draft, is built and held by the built-app case of `test/draft-releases-view.test.ts` and by the crafter's run on the real path (`trail/phases/phase-1.md`). The count of merged work items the issue's opening names is outside its *Done when* and stands as #1393 on Q1's default. | `skills/commit-pr-convention/SKILL.md`, the prefixes; the issue's *Done when* |
