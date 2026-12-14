# Implementation Plan: the inbox does not show a release whose GitHub Release still waits as a draft (#811)

## Technical context

The tree as read at `877072f2`.

- `apps/desktop/src/daemon/issues.ts` and `apps/desktop/src/daemon/github.ts`: how the daemon runs the person's `gh` in a folder, ends a call at its time limit or at the daemon's close, and tells a failure apart. The new read of `frame/design.md` *Scope* item 1 runs its call the same way. What the opening comment of `github.ts` lists is G10.
- `apps/desktop/src/daemon/daemon-clients.ts`: the hello, the `readLists` and `lists()`, which build every `Repository` through `apps/desktop/src/daemon/daemon-repositories.ts` (G12). The new subject of *Scope* item 2 is asked from the reads of a look there.
- `apps/desktop/src/daemon/daemon.ts`: the root that wires each subject and the daemon's options. Its size against its limit is G9.
- `apps/desktop/src/daemon/main.ts`: the daemon's entry, which gives the options a running daemon takes (H3).
- `apps/desktop/src/shared/protocol-repository.ts` and `apps/desktop/src/shared/protocol-github.ts`: the message types of H1.
- `apps/desktop/src/renderer/list.ts`: the inbox, the history and the archived screens, where the inbox appends the group of *Scope* item 4. `apps/desktop/src/main/links.ts` opens a row's address (G11).
- `apps/desktop/test/fixtures/sample-gh/gh` and `apps/desktop/test/screenshots-app.ts`: the scene's stand-in `gh` (G13).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| 1. A group of drafts after the states' groups of the inbox, outside the lines' keys | A person who reads only the top of a long inbox sees the group later than the work items. | chosen: the inbox shows what the person has yet to act on, and a draft waits on the owner's publish; after the states' groups it pushes no work item that needs the person down, and a draft is no work item, so it takes no state, no preview and no place among the lines J and K move through (`frame/design.md` *Grounding*, the clause of `docs/product.md`). |
| 1a. The drafts in the history | The history lists the work items whose agent finished, the one that finished last first; a draft that waits on the person stands among finished work, and a person who looks at the inbox for what waits never sees it. | rejected |
| 1b. Each draft as a line among the work items, with a state | A draft has no worktree, no session, no record and no preview, so the selection, the preview, the filter of states and the bell, which each read a work item, would each need a case for a line that is none. | rejected |
| 1c. A mark on the repository's row of the sidebar, as the check's mark stands there | The issue names the inbox or the history; a mark says a count and no release, and needs a second press to reach a draft. | rejected |
| 2. One `gh api graphql` call per repository that gives the permission and the drafts with their pages (H2, G4) | GitHub changes the schema's field names; the read then fails as D7 states and the rows of the last read stay. | chosen: one point per read (G4, G7), and the permission comes with the drafts at no second call. |
| 2a. `gh release list --json` | It gives no page address and no permission (G5), so a press could not open the draft, and a second call would read the permission. | rejected |
| 2b. GitHub's REST list of releases with a second call for the permission | Two calls a read where one does; the REST list gives no permission. | rejected |
| 3. Read the drafts from GitHub for every repository the daemon keeps | A repository whose releases the daemon never opened still shows its drafts; that is the point. | chosen: the drafts before #919, and those of a tag pushed by hand, were opened by no daemon. |
| 3a. Read the releases #919's daemon keeps in its `releases.json` and ask GitHub only for their tags | Each draft before #919, and each of a repository whose releases a person opens by hand, is missed; this work would also wait for #919's merge. | rejected |
| 4. Read at each hello, each `readLists` and each repository's adding, and every 15 minutes while a client is connected | A draft made while no window is open shows at the window's next connection, which reads it then. | chosen: a draft is read for the person's eyes, so a read while nobody looks buys nothing, and the pull request watch's timer runs on the same condition (`docs/architecture.md`, *Grounding*). |
| 4a. A timer that runs from the daemon's start, whether or not a client is connected | The daemon outlives the window for days, and every read made while no window is open is spent for nothing on the person's limit (G7). | rejected |
| 4b. Read only when a window connects and at the refresh | A window left open for hours never shows the draft that a tag's package run made in the meantime (G2). | rejected |
| 5. The timer's interval is 15 minutes | A draft made a minute after a read waits up to 15 minutes to show while a window stays open; the refresh shows it at once. | chosen: a read costs 1 point of the person's 5,000 an hour (G7), so a repository read every 15 minutes costs 4 points an hour, and 25 repositories 100, beside the pull request watch's up to 120 an hour for each pull request whose checks run (G8). A draft waits days for the owner (G3, four drafts on 2026-12-14), so a lag of 15 minutes after a package run of about two minutes (G2) changes nothing the person does. The limits that bound it are GitHub's 5,000 points an hour shared by every use of the person's login, 2,000 points a minute, and 100 requests at once (G7); the reads run one at a time, so they reach neither of the last two. |
| 5a. An interval of 1 minute | 60 points an hour for each repository, spent on the limit the person's own `gh` and the watch share, for drafts that wait days. | rejected |
| 5b. An interval of 1 hour | A draft the owner waits for after a tag stays unseen for up to an hour while the window is open. | rejected |
| 6. A read that fails keeps the drafts of the last read that succeeded, and the group says when GitHub was last read and why the read failed (D7) | A draft published while `gh` stays logged out keeps its row, with the sentence that says the read fails. | chosen: a read that failed says nothing of the drafts, so the last known ones stand, marked as old. |
| 6a. A read that fails takes the repository's drafts away | One failed read hides drafts that still wait, and the person reads no row as no draft. | rejected |
| 7. The drafts are held in memory alone | A daemon that starts again shows none until the window's first hello reads them, which follows a start at once. | chosen: no file to keep in step with GitHub, and nothing an earlier or a later build reads. |
| 7a. A file of drafts in the run folder | It can show a draft published while the daemon was down, and adds a format two builds must read. | rejected |
| 8. The read runs only in a daemon whose options turn it on (H3) | A new entry of the daemon that forgets the switch reads no draft; the case of D1 on the built app holds the entry's switch. | chosen: the suite's daemons are given a stand-in `gh` that answers no call (G13), and a read at every hello of every daemon case would start a process for each repository of each case, a load the suite's own run would make. |
| 8a. The read always on | Every daemon case with a repository starts a `gh` at each hello for nothing it asserts. | rejected |
| 9. The drafts ride on `Repository` (H1) | A change of a draft sends the whole `inbox`, as every change of the lists does. | chosen: an older window ignores the fields, and the drafts reach every client wherever a repository does. |
| 9a. A message of its own for the drafts | A message type the client and the daemon must both know, and an older window answers it with nothing, for lists that already travel in `inbox`. | rejected |
| 10. Which lines leave `apps/desktop/src/daemon/daemon.ts` so that the wiring of the new subject fits under the limit of G9 | | left to the build: no other person, program or later phase breaks on which wiring moves to a module beside the root; the root still wires and decides nothing, and the round's proofer judges each grown file by `node scripts/file-sizes-notice.mjs --grew <base>`. |
| 11. The words of the group's head, of a row's second line and of the sentence of D7 | | left to the build: no program reads them, the build writes them into the forms of *Scope* item 5 in `docs/design.md` under *The voice of the window's words*, and the round reads the shot against that row. |
| 12. The spelling of the call of H2 and the name of the switch of H3 | | left to the build: phase 2 stands on them, its stand-in `gh` answers the call by its arguments, and its built app starts with the switch on; phase 1 writes both in `trail/phases/phase-1.md` under `## What this phase found`, where phase 2's crafter reads them. |
| 13. Whether the inbox's shot shows the group in the existing view or in a view of its own | | left to the build: no program reads the views' names, and the round reads the committed shots; a view of its own grows `apps/desktop/test/screenshots-views.ts`, which G9 shows near its limit. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon reads each repository's draft releases through the person's `gh` and sends them to every window with the repositories: the read and its failures, when it reads and what it holds, the switch the daemon's entry turns on, and the comment that lists the calls of `gh`. *Scope* items 1, 2, 3 and 7. Delivers H1, H2 and H3. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with the test files `node apps/desktop/scripts/tests-reading.mjs <the phase's paths>` prints, `apps/desktop/test/draft-releases.test.ts` and `apps/desktop/test/daemon-drafts.test.ts` among them, each added file of the layers `process` and `daemon` once more under `OWLERY_TEST_SLOW=1`, and `pnpm run typecheck`. The *Done when* item on the real path: a probe under the crafter's scratch folder starts the daemon this phase built, with the switch on and the person's `gh`, adds a clone of this repository, connects as a client, and reads the `drafts` of the repository in the `ready` or the `inbox` it sends, which names the drafts `gh release list` lists at that time.  b9cf7e3b1 |
| 2 | H1, H2, H3 | A person sees in the inbox each draft that waits to be published, and opens it on GitHub with a press: the group after the states' groups, its rows, its sentence where a read failed, the forms in both editions of `docs/design.md`, and the scene's stand-in that answers the read so the shots show the group. *Scope* items 4, 5 and 6. | In `apps/desktop`: `node scripts/test-in-electron.mjs` with the listed test files, `apps/desktop/test/view-drafts.test.ts` and the built-app file of D1 and D2 among them, each added file of the layer `app` once more under `OWLERY_TEST_SLOW=1`, `pnpm run typecheck`, and `pnpm --filter @owlery/desktop run screenshots`, each heavy command through the runner where the session has one. The *Done when* item on the real path: the built app started in the background as the screenshot command starts it, on a clone of this repository with the person's `gh` and its daemon's switch on, with its inbox's page captured; the capture shows a row for each draft `gh release list` lists at that time. |  50cf6a1f2 |

## Overlap with the release

Read on 2026-12-14. The frames of #919, #266, #917, #147, #1242, #1230 and #1228 were read on their branches; #70, #73 and #135 had no committed frame that day, so their rows stand on their issues.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1228 | No file in common. It carries the release's version move. | #1228 | It is the release's first pull request, and nothing of this work reads its change. |
| #919 | Both change the sentence of `docs/architecture.md` and `docs/architecture.ko.md` *Code runs the order, the orchestrator judges* that lists the calls of `gh`, in `## Rule changes`, and both wire a subject into `apps/desktop/src/daemon/daemon.ts`, which G9 shows at its limit. Its `ready` and `inbox` carry `releases` beside the `Repository` fields of H1, and this work reads none of them. | #811 | The smaller diff is likelier cleared first; #919's build merges the base and meets the root's limit with this work's lines in it, as its own row on that file leaves. The settle joins the two operations on the sentence, each `to` adding its call. |
| #266 | No file in common. It reads published releases without a login, and this work reads drafts with one; neither read feeds the other. | either | Neither reads the other's change, so the order costs nothing. |
| #70 | Both read GitHub through the person's `gh` while a client is connected and spend the same limit (G7); both change what `inbox` carries and the reads of a look in `apps/desktop/src/daemon/daemon-clients.ts`, and both add calls of `gh` to the sentence of `docs/architecture.md`. | #811 | The smaller diff is likelier cleared first, and #70's frame can then state its own interval against the reads this work adds, which G7 and *Alternatives considered* row 5 count. |
| #917 | Both change `apps/desktop/src/daemon/github.ts` and `apps/desktop/src/shared/protocol-github.ts`, and both wire into `apps/desktop/src/daemon/daemon.ts` (G9). | #811 | This work's changes to those two files are a comment and one type, which #917's build meets in its merge of the base. |
| #1242 | Both change `apps/desktop/src/daemon/main.ts`: it changes where the daemon reads its files from, and this work turns on the switch of H3. | either | The two edits stand in different options of the entry, and whichever merges second meets one line in its merge of the base. |
| #147, #1230 | Each wires into `apps/desktop/src/daemon/daemon.ts` (G9), and #147 also writes an operation on `docs/architecture.md` *Code runs the order, the orchestrator judges*, which the settle joins. | either | The second to merge meets the root's limit after its merge of the base and moves lines as *Alternatives considered* row 10 leaves. |
| #73, #135 | Not framed on 2026-12-14. #73 shows each account's usage in the window and may change the inbox or the sidebar; #135 changes the creation of a worktree and meets no file of this work's *Scope*. | #811 before #73 | Where #73 changes `apps/desktop/src/renderer/list.ts`, this work adds one call there, which #73's build meets in its merge of the base. |

## Operational impact

No migration, no new environment variable and no new dependency. The daemon makes one more call of the person's `gh` for each repository on GitHub when a window connects and at the refresh, and every 15 minutes for each repository whose person can push to it while a window is connected (`frame/design.md` *Grounding* G7). This pull request carries no version move.

The texts of the follow-up issues of `frame/design.md` *What the daemon could do beyond the issue* stand in the framer's scratch folder, for the orchestrator to file.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-14 | What did the orchestrator's reading of the frame against the issue at the spawn propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. The one *Done when* item stands in phases 1 and 2, in the inbox. | The frame at `dc938a604`; issue #811's *Done when*. | The plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*. |
