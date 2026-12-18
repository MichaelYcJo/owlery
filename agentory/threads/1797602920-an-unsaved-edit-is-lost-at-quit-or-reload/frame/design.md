# Design: an unsaved edit of a file is lost when the app quits, the page reloads or the daemon restarts (#1205)

## Grounding

The tree as read at `180d4abe6`, which `refs/heads/main` and the release branch hold (executed: `git for-each-ref --format='%(refname)' --contains 180d4abe6`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/product.md` *File explorer and editor* | The rule of editing ends with the sentence that a reload of the page, a quit of the app and a restart of the daemon lose an unsaved edit. The issue's second *Done when* item asks that sentence replaced by what holds, which `## Rule changes` does. The same rule says a read never replaces an unsaved text and that a file changed on disk under an edit says so and offers to discard it, which U4 stands on. |
| `docs/architecture.md` *State lives in three places* | The daemon holds what changes often and is not committed, and it keeps each work item's pending line comments in its run folder, with a file it cannot read kept aside. The kept text of an unsaved edit is state of that kind, so it stands in the daemon's run folder (*Scope* item 1, `plan.md` *Alternatives considered*). |
| `docs/architecture.md` *Overall layout* | Each subject stands in a module of its own, and each kind of message reaches its handler through one table (*Scope* items 1 to 4). No file under `apps/desktop/src` or `apps/desktop/test` passes 1,000 lines, and a file stands around 800 (G9). A window of one build meets a daemon of another (U11, H2, H3). |
| `docs/architecture.md` *Memory design* | A feature holds nothing while nobody uses it, and it is built first and measured after. The frame sets no bound on what the daemon holds of a kept edit in memory. |
| `docs/architecture.md` *Measure before building* | A start of the app an agent makes runs in the background, where a close of the window quits the app. The quit of U2 goes through the main process's own quit, which a person's Quit runs too, so the build's case holds it and no run is left for a person (`plan.md` *Phases*). |
| `docs/testing.md` *The layers*, *One world per file* and *The runs of a work item* | Each new test file names its layer on its first line, a case that quits the app and starts it again stands in a file of its own, and a phase runs the files it changed and the files that read its change (H5, `plan.md` *Phases*). |
| The milestone `release: 0.10.4`, its description (read: `gh issue view 1205 --json milestone`) | The release is a patch: an issue fixes, within what exists, what does otherwise than a person expects, and adds no workflow. `plan.md` *Alternatives considered* weighs the issue's two ways against it. |

What produces the loss, and the facts the plan stands on:

- **G1, read.** `apps/desktop/src/renderer/file-edit.ts`: the text of an unsaved edit stands in the page's memory and nowhere else. The page holds the edit of the file the tab draws, and one unsaved edit for each work item whose Files tab is away. Nothing sends that text to the daemon or to the main process before a save. This single holder is what produces the loss, and it is what the issue asks to change.
- **G2, read.** The page ends, or loads anew, in these ways, listed from what ends a page and not from the issue's own list. A quit of the app: the menu's "Quit Owlery", "Quit Owlery Completely…" after its dialog, the restart into an update, and a quit the system or a signal makes (`apps/desktop/src/main/main.ts`, `apps/desktop/src/main/menu.ts`). A load of the page: the entries of the menu's "View" that reload it, the page's own reload one second after its socket to the daemon closes, whatever ended the daemon, and the page's own reload after "Restart Daemon…" (`apps/desktop/src/renderer/renderer.ts`, `apps/desktop/src/renderer/removal.ts`). A close of the window where a close does not hide it, which is every platform but macOS and every start in the background. An end of the page's process that nothing asked for.
- **G3, read.** Some of those ends start in the page, which can act before it asks for them: the press of the dialog before "Restart Daemon…" and before "Quit Owlery Completely…" (`apps/desktop/src/renderer/removal.ts`), and the person's second word of an update (`apps/desktop/src/renderer/update.ts`). The other ends give the page no moment the main process waits for: nothing in the main process asks the page anything before a quit (`apps/desktop/src/main/main.ts`).
- **G4, executed.** A probe ran once on 2026-12-18 in a clone of this tree at `180d4abe6`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_pagehide.test.ts --reporter=default` in `<clone>/apps/desktop`, `<clone>` being a `git clone --no-local` of the worktree in the framer's scratch folder. The probe's page sent a save of the ignored file `.env` from a `pagehide` listener and read the disk for 10 s. At a reload a text of 1,024 bytes arrived, at a reload a text of 2,000,000 bytes did not arrive, and at a quit of the app a text of 2,000,000 bytes arrived. Each reading is one run. So a message sent as the page hides is no place a promise can stand on, and the frame promises nothing of one (`plan.md` *Alternatives considered*).
- **G5, read.** `apps/desktop/src/daemon/line-comments.ts` and `apps/desktop/src/daemon/whole-file.ts`: the daemon already keeps a person's pending words in a file of its run folder, read at its start, written whole through a partial file and a rename with the mode `0o600`, and kept aside under another name where its build cannot read it. `apps/desktop/src/daemon/daemon-work-items.ts` drops a deleted work item's comments and sends each work item's count of them in the lists. The run folder is made with the mode `0o700` (`apps/desktop/src/main/main.ts`).
- **G6, read.** `apps/desktop/src/shared/protocol-files.ts`: a read of a file carries `edit.read`, a name of the bytes the text was decoded from, which a client compares for equality. `apps/desktop/src/shared/protocol-hand-git.ts`: a save sends the `read` its edit started from, and the daemon refuses the save where the disk no longer holds those bytes. `apps/desktop/src/daemon/hand-save.ts` refuses a text past `DIFF_FILE_BYTES` once encoded.
- **G7, read.** `apps/desktop/src/daemon/daemon-handlers.ts`: a daemon answers a request of a type it does not know with `{ type: "error", requestId, unknown: true, message }`, and drops one with no numeric `requestId`. `apps/desktop/src/renderer/renderer.ts`: a window lets go a message of a type it does not know, and its status line says where the daemon it attached to is of another build.
- **G8, read.** In `apps/desktop/src` the word "drafts" names a repository's draft releases (`apps/desktop/src/daemon/daemon-drafts.ts`, `apps/desktop/src/renderer/drafts.ts`). The issue's word "draft" for a kept edit would name two subjects, so this work's names say "unsaved edit" (H1 to H5).
- **G9, executed.** `node scripts/file-sizes-notice.mjs` at `180d4abe6` names `apps/desktop/src/renderer/renderer.ts` at 902 lines, past the guide of 800. `wc -l` reads `apps/desktop/src/renderer/file-edit.ts` at 423 lines and `apps/desktop/test/file-edit.test.ts` at 704. *Scope* items 3 and 5 place the new code and the new cases outside those files.
- **G10, executed.** `git grep -n -F "a restart of the daemon lose it" 180d4abe6 -- .` prints one line, of `docs/product.md`, and `git grep -n -F "데몬을 다시 시작하면 사라집니다" 180d4abe6 -- .` prints one line, of `docs/product.ko.md`. Each line is the sentence a `change` of `## Rule changes` rewrites. `git grep -n -F "the window alone holds" 180d4abe6 -- apps` prints one line, a comment of `apps/desktop/src/renderer/file-edit.ts` that `## Removes` names. These searches are a sample of the places that state the loss, as contract rule 12 calls one.
- **G11, read.** `docs/design.md` *The file being edited* gives the file's head one sentence that says what the daemon answered, a refusal in `--state-failed`. U12's sentence stands in that place in that form, so the work changes no rule of `docs/design.md`.
- **G12, read.** `apps/desktop/test/built-app.ts`: a case starts the built app on a folder of user data it names, so a second start of the app reads what the first left, and a case reloads the page through the harness. `apps/desktop/test/daemon-restart.test.ts` has the app quit through the main process and ends and starts a daemon under the app. U1 to U3 need no new part of the harness.
- **G13, unverified; the owner answers it through `questions.md` Q1.** The editors a person opens a work item in differ at a quit over an unsaved file: some ask whether to save, and some keep the unsaved text and bring it back at the next start, asking nothing. No such editor's code was read for this frame, so the frame rests no decision on which habit is the common one.

## Scope

In:

1. **The store of the unsaved edits**, in `apps/desktop/src/daemon/unsaved-edits.ts`, a module of its own: the files of H4, their reading at the daemon's start, their writing and their removal.
2. **The daemon's subject of the unsaved edits**, in `apps/desktop/src/daemon/daemon-unsaved-edits.ts`, a module of its own: the requests of H2, and what it gives the lists for H3. The messages' fields stand in `apps/desktop/src/shared/protocol-unsaved-edits.ts` (H1), and the requests join the daemon's one table of handlers. A work item that is archived or deleted loses its kept edit (U7).
3. **The window's keeping of an unsaved edit at the daemon**, in `apps/desktop/src/renderer/unsaved-edits.ts`, a module of its own: when the window hands a text over, what it does with the daemon's answer, the letting go, and the taking back of a kept edit after a load. What it decides without the page stands in `apps/desktop/src/renderer/view/unsaved-edits.ts`. The edit of the Files tab (`apps/desktop/src/renderer/file-edit.ts`) and the tab (`apps/desktop/src/renderer/files-view.ts`) call it, and `apps/desktop/src/renderer/renderer.ts` gains its answers' entries in the table of handlers and nothing else (G9). The results are U1 to U13.
4. **The hand-over before an end the person asks for in the window** (G3): the press that ends the daemon for a restart or for a complete quit, and the restart into an update (U10).
5. **The cases**, in the files of H5.
6. **The rule**, as `## Rule changes` states it, in both editions.

Out:

- **A question before the edit is lost.** The issue's other way, a dialog before a quit, a reload or a restart of the daemon, is not built (`plan.md` *Alternatives considered*; `questions.md` Q1 offers it to the owner).
- **A message sent as the page hides.** G4 shows it does not arrive for a large text at a reload, so the last moments of typing before an end that starts outside the page can be lost (U9).
- **The page loading anew when the daemon goes away.** The window still attaches to a new daemon by a load (`plan.md` *Alternatives considered*).
- **What an edit holds beside its text.** The undo history, the caret and the lines in sight, and the words typed in the message field do not outlive a load. They stand in the page's drawing, which a load ends. *What the daemon could do beyond the issue* names the message field.
- **A watch of the open file** (#1203) and **a comparison at a save refused for a changed file** (#1206). U4 uses the notice that stands.
- **The phone.** It reads the same lists, and no part of this work draws a kept edit there.

The work merges as one pull request. The daemon's half without the window's changes nothing a person sees, so no part of it is cut into an issue of its own.

## User scenarios & acceptance *(mandatory)*

"Kept" below means that the daemon answered a hand-over of the text (H2). "The edit comes back" means: the tab "Files" of the work item carries the unsaved mark once the window drew the daemon's lists, and the Files tab opens on the edit's file with the kept text, the unsaved mark in its head and "Save", and a save of it does what a save of any edit does.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| U1 A reload of the page | Given a kept edit of a file of a work item nothing holds. When the page loads again, then the edit comes back. | `apps/desktop/test/unsaved-edit-kept.test.ts` |
| U2 A quit of the app and a new start | Given a kept edit. When the app quits and leaves its daemon running, and the app starts again on the same folder of user data, then the edit comes back. | `apps/desktop/test/unsaved-edit-kept.test.ts` |
| U3 A restart of the daemon | Given a kept edit. When the daemon ends, a daemon starts in its place and the page loads again, then the edit comes back. It holds after a complete quit and a new start too, since the store is read at each daemon's start. | `apps/desktop/test/unsaved-edit-kept.test.ts` for the restart under the app; `apps/desktop/test/daemon-unsaved-edits.test.ts` for a daemon started on the run folder another left |
| U4 The file changed while the edit waited | Where the disk no longer holds the bytes the edit's `read` names, a file that is gone, binary or past the daemon's bound among it, the edit comes back with the kept text, the head says that the file changed on disk and offers to discard the edit, and "Save" waits, as for an edit the page held through such a change. | `apps/desktop/test/unsaved-edit-kept.test.ts`; `apps/desktop/test/view-unsaved-edits.test.ts` for the judgment |
| U5 The work item is held at the load | Where something holds the work item when the edit comes back, the file is drawn read-only with the kept text and the head says why, and it takes typing again once nothing holds the work item. | `apps/desktop/test/unsaved-edit-kept.test.ts` |
| U6 Another file of the work item | A press of another file of the work item, before or after the Files tab took the kept edit back, first opens the dialog that asks whether to discard the edit, and "Discard" lets the kept edit go at the daemon too. | `apps/desktop/test/unsaved-edit-kept.test.ts` |
| U7 Letting an edit go | The daemon keeps no edit of a work item once a save's answer leaves nothing unsaved, the person undid the text back to the text read, the person discarded the edit in the head or in the dialog, or the work item was archived or deleted. The mark leaves the tab "Files" at the person's act and not at the daemon's next lists, and a load after it brings no edit back. | `apps/desktop/test/unsaved-edit-kept.test.ts` for the window; `apps/desktop/test/daemon-unsaved-edits.test.ts` for an archive and a delete |
| U8 The hand-over | After a change of an unsaved text the window hands the whole text over with no act of the person, while the person goes on typing too, and one hand-over of a work item is on its way at a time. A second client reads the edit the daemon keeps and the path in its lists. | `apps/desktop/test/unsaved-edit-kept.test.ts`, whose cases wait for the daemon's lists and never for a time; `apps/desktop/test/view-unsaved-edits.test.ts` |
| U9 An end that gives no warning | Where the page or the daemon ends outside the ends of U10, the edit comes back with the text of the last hand-over the daemon answered, whole. What was typed after that hand-over is lost. | `apps/desktop/test/unsaved-edits.test.ts` for a file that is old whole or new whole; `apps/desktop/test/unsaved-edit-kept.test.ts` for a daemon killed under the page |
| U10 An end the person asks for in the window | At the press that ends the daemon for a restart or for a complete quit, and at the person's second word of an update, the window first hands over the text of each unsaved edit it holds and waits for the daemon's answers, then asks for the end. The end goes on where the daemon refuses, does not know the request or does not answer within the wait the build sets, since "Restart Daemon…" is what a person presses at a daemon that answers nothing. | `apps/desktop/test/unsaved-edit-kept.test.ts` for the restart from the dialog, with a text typed and the dialog's button pressed with no wait between them; `apps/desktop/test/view-unsaved-edits.test.ts` for the order and the end past an unanswered hand-over |
| U11 A daemon of an earlier build | Where the daemon answers the hand-over as a request it does not know, the edit is kept in the page as before this work, the file's head says nothing of it, and the status line's notice of a daemon of another build stands as it does today. A window of an earlier build sends no hand-over and reads no `unsavedEdit`. | `apps/desktop/test/view-unsaved-edits.test.ts` |
| U12 A hand-over the daemon refuses | Where the daemon refuses a hand-over it knows, as for a text past its bound or a file it could not write, the file's head says the daemon's sentence as a refusal, in the place that says what the daemon answered (G11), and the edit stays in the page. | `apps/desktop/test/daemon-unsaved-edits.test.ts` for the refusals; `apps/desktop/test/view-unsaved-edits.test.ts` for the sentence |
| U13 Two clients | The daemon keeps one edit for a work item, the one it took last, and each client's lists carry its path. A window that holds an edit of the work item in its page draws its own. | `apps/desktop/test/daemon-unsaved-edits.test.ts` |
| U14 The daemon's close | A hand-over under way when the daemon closes leaves the store's file holding the earlier edit whole or the new one whole, and no answer is sent after the close. | `apps/desktop/test/daemon-unsaved-edits.test.ts`; `apps/desktop/test/unsaved-edits.test.ts` |
| U15 A file of the store this build cannot read | A file that holds no JSON, or a shape this build does not read, as one a later build wrote, is kept aside under another name in the store's folder, its work item shows no unsaved edit, and the daemon starts. A folder that is absent reads as no edit. | `apps/desktop/test/unsaved-edits.test.ts` |
| U16 A Korean syllable composing at a hand-over | A hand-over reads the drawing's text as it stands and neither ends nor changes a composition, so the typed line reaches the file as it does today. | `apps/desktop/test/korean-file-edit.test.ts`, which passes with the hand-over in place |
| U17 The rule | `docs/product.md` *File explorer and editor* and its Korean edition say that the daemon keeps the edit, in place of the sentence that those ends lose it. | The searches of G10 for the two old sentences print no line of `docs/`; before the build each prints one, so each can fail |

## User flow

The work changes no flow a user follows: it adds no step, press or screen, and after a load the person reaches the edit by the steps that reach a file today, the work item's line and its tab "Files".

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | An unsaved edit as the daemon keeps it is `{ path: string; text: string; read: string }`, in `apps/desktop/src/shared/protocol-unsaved-edits.ts`. `path` is the file's path from the worktree's top, as a `readWorktreeFile` takes one. `text` is the whole unsaved text as a save would send it, each line break as the file holds it. `read` is the value `FileEdit.read` (G6) that a save of the edit would send: the one the edit started from, or the one read after its last save. | Phases 2 and 3; a daemon and a window of another build |
| H2 | The requests below, each answered through the path every refusal takes where the daemon refuses it (G7). `{ type: "keepUnsavedEdit"; requestId: number; workItemId: number; path: string; text: string; read: string }` replaces the work item's kept edit whole, whatever path it held, and is answered `{ type: "unsavedEditKept"; requestId: number; workItemId: number }` only once the store's file is written. The daemon refuses it, with nothing changed, for a work item it does not keep or that is archived, for a text past `DIFF_FILE_BYTES` once encoded, and where the write failed. `{ type: "dropUnsavedEdit"; requestId: number; workItemId: number }` lets the work item's kept edit go and is answered `{ type: "unsavedEditDropped"; requestId: number; workItemId: number }`, where none was kept too. `{ type: "readUnsavedEdit"; requestId: number; workItemId: number }` is answered `{ type: "unsavedEdit"; requestId: number; workItemId: number; edit: { path: string; text: string; read: string } \| null }`. A daemon of an earlier build answers each with `unknown: true`. | Phases 2 and 3; a daemon and a window of another build |
| H3 | Each work item of the lists, in every `ready` and `inbox`, carries `unsavedEdit?: string \| null`: the path of the file whose unsaved edit the daemon keeps for it, or null. A daemon of an earlier build sends no such field, and a client reads its absence as null. The daemon sends every client the lists where a work item's value changes, and not at a hand-over that leaves the path as it was. | Phases 2 and 3; a window of another build; the phone's framer |
| H4 | The store is the folder `unsaved-edits/` of the daemon's run folder, with one file for each work item that holds an edit, `unsaved-edits/<work item id>.json`, holding the JSON of H1's fields. A file is written whole, through a partial file and a rename, readable by the person alone (G5). A file this build cannot read is kept aside in the same folder under a name that no work item's file takes (U15). | A daemon of another build; the settle, which writes the rule of `## Rule changes` |
| H5 | The test files the check lines of `## Rule changes` name, each opening with its layer: `apps/desktop/test/unsaved-edits.test.ts` (`logic`), `apps/desktop/test/daemon-unsaved-edits.test.ts` (`daemon`), `apps/desktop/test/view-unsaved-edits.test.ts` (`logic`) and `apps/desktop/test/unsaved-edit-kept.test.ts` (`app`). | Phases 1 to 3; the reader of the check lines at the pull request, and the settle |

## What the daemon could do beyond the issue

The daemon now holds each unsaved edit, outlives the window and sees every work item, so it could do more with one than bring it back. Each item is outside this frame's *Scope*, and the orchestrator weighs which to take or file.

- **Keep the words of the message field with the edit.** A person who typed a commit's message and then lost the page types it again. It is one more field of H1 and one more change that starts a hand-over. It is the one item here that is cheap and inside the issue's subject.
- **Ask the page for its text before a quit that starts outside the page.** The main process could hold a quit until the page handed its edits over, as U10 does for the ends that start in the page. It closes U9's loss at a plain quit, and it is the piece the issue names as a pull request of its own.
- **Name the edit before an archive or a delete.** Both let a work item's unsaved edit go (U7). Their dialogs already name the sessions that would end, and the daemon now knows the file whose edit would go with them.
- **Tell a starting session or chain of the edit.** Where a chain or a session starts on a work item with a kept edit, the daemon could name the file in the session's first prompt, or say in the work item's line that an edit waits, so the person does not first meet the conflict as U4's notice.
- **Show the kept text against the disk.** Where U4 holds, the daemon has both texts and the Changes tab's drawing of a difference (#1206 asks the same at a refused save).
- **Mark the work item's line in the inbox.** The lists now say which work items hold an unsaved edit (H3), and the tab "Files" is drawn only inside a work item's view.

## Rule changes

- change
  file: docs/product.md
  section: File explorer and editor
  from: An unsaved edit is kept while another part of the view is in front, and a reload of the page, a quit of the app and a restart of the daemon lose it.
  to: An unsaved edit is kept while another part of the view is in front, and the daemon keeps its text too, handed over while the person types. After a reload of the page, a quit of the app or a restart of the daemon, the tab "Files" carries the unsaved mark again and the file opens with that text, unsaved, so such an end loses at most what was typed in the moments before an end that gave no warning. An end the person asks for in the window, "Restart Daemon…", "Quit Owlery Completely…" and the restart into an update, first hands the text over. Where the disk no longer holds the text the edit started from, the head says that the file changed on disk and offers to discard the edit. The edit goes when the person saves or discards it, and with a work item that is archived or deleted.
- change
  file: docs/product.md
  section: File explorer and editor
  from: check: apps/desktop/test/hand-save.test.ts apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/view-file-edit.test.ts apps/desktop/test/file-edit.test.ts
  to: check: apps/desktop/test/hand-save.test.ts apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/view-file-edit.test.ts apps/desktop/test/file-edit.test.ts apps/desktop/test/view-unsaved-edits.test.ts apps/desktop/test/unsaved-edit-kept.test.ts
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 저장하지 않은 글은 화면의 다른 부분이 앞에 있는 동안 남아 있고, 페이지를 다시 불러오거나 앱을 끝내거나 데몬을 다시 시작하면 사라집니다.
  to: 저장하지 않은 글은 화면의 다른 부분이 앞에 있는 동안 남아 있고, 데몬도 그 글을 보관합니다. 창은 사람이 치는 동안 그 글을 데몬에 넘깁니다. 페이지를 다시 불러오거나 앱을 끝내거나 데몬을 다시 시작한 뒤에는 탭 "Files"에 저장하지 않았다는 표시가 다시 서고, 파일은 그 글을 담은 채 저장하지 않은 상태로 열립니다. 그래서 그런 끝이 잃는 것은 많아야 예고 없이 끝나기 직전에 친 글입니다. 사람이 창에서 고른 끝, 곧 "Restart Daemon…", "Quit Owlery Completely…", 업데이트로 다시 시작하기는 먼저 그 글을 넘깁니다. 디스크가 고치기 시작한 때의 글을 더는 담고 있지 않으면 머리가 파일이 디스크에서 바뀌었다고 말하고, 고친 것을 버릴 길을 내놓습니다. 고친 것은 사람이 저장하거나 버릴 때, 그리고 작업 항목을 보관하거나 삭제할 때 함께 사라집니다.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: check: apps/desktop/test/hand-save.test.ts apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/view-file-edit.test.ts apps/desktop/test/file-edit.test.ts
  to: check: apps/desktop/test/hand-save.test.ts apps/desktop/test/daemon-hand-save.test.ts apps/desktop/test/view-file-edit.test.ts apps/desktop/test/file-edit.test.ts apps/desktop/test/view-unsaved-edits.test.ts apps/desktop/test/unsaved-edit-kept.test.ts
- add
  file: docs/architecture.md
  section: State lives in three places
  to: **The daemon keeps the text of each work item's unsaved edit of a file in `unsaved-edits/` of its run folder, one file for each work item, and none of it in the person's repository.** The window hands the text over while the person types, and the daemon answers once the file is written, so the text outlives the window's page, the app and the daemon. A file holds the path, the text and the name of the bytes the edit started from, and only the person can read it, since the text of a file git ignores, such as `.env`, stands there too. A file the daemon cannot read is kept aside under another name, as `line-comments.json` is, and its work item shows no unsaved edit. The file goes with the edit, at the acts [docs/product.md *File explorer and editor*](product.md#file-explorer-and-editor) names.
    check: apps/desktop/test/unsaved-edits.test.ts apps/desktop/test/daemon-unsaved-edits.test.ts
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **데몬은 작업 항목마다 저장하지 않은 파일 수정의 글을 실행 폴더의 `unsaved-edits/`에 작업 항목 하나에 파일 하나로 두고, 사람의 저장소에는 아무것도 두지 않습니다.** 창은 사람이 치는 동안 그 글을 넘기고, 데몬은 파일을 다 쓴 뒤에 답합니다. 그래서 그 글은 창의 페이지, 앱, 데몬이 끝나도 남습니다. 파일은 경로, 글, 고치기 시작한 때의 바이트를 가리키는 이름을 담고, 그 사람만 읽을 수 있습니다. `.env`처럼 git이 무시하는 파일의 글도 거기에 서기 때문입니다. 데몬이 읽을 수 없는 파일은 `line-comments.json`처럼 다른 이름으로 옆에 두고, 그 작업 항목은 저장하지 않은 수정이 없는 것으로 보입니다. 파일은 수정과 함께 사라지고, 언제 사라지는지는 [docs/product.ko.md *파일 탐색기와 편집기*](product.ko.md#파일-탐색기와-편집기)가 말합니다.
    check: apps/desktop/test/unsaved-edits.test.ts apps/desktop/test/daemon-unsaved-edits.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The rule's sentence that a reload of the page, a quit of the app and a restart of the daemon lose an unsaved edit | `docs/product.md` *File explorer and editor* | The first `change` of `## Rule changes` writes what holds in its place. |
| The same sentence of the Korean edition | `docs/product.ko.md` *파일 탐색기와 편집기* | The `change` of `## Rule changes` on that edition writes what holds in its place. |
| The comment's statement that the window alone holds the text of a kept edit | `apps/desktop/src/renderer/file-edit.ts#kept` | The daemon holds the text too once this work is built, and the module's comments say so where they describe the keeping. |

Framed 2026-12-18 by framer, before the build.
