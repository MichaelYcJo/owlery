# Design: #76, the ledger can be read only inside the app, its first part: a person copies a repository's ledger out of the app as Markdown

## Grounding

The tree as read at `71175ee20`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *State lives in three places*, the row "The daemon" and the rule that opens "The daemon keeps the cost ledger in its run folder" | The ledger is the daemon's state and nothing of it is committed, and a deleted work item's entries stay because the ledger is published after its work items are merged and deleted. So the work reads the ledger where it stands, writes no cost into the repository (*Scope* out 5), and a work item the daemon no longer lists has a section (A5). |
| `docs/architecture.md` *State lives in three places*, the rule that opens "The inspection sheet is composed from the committed records and the ledger each time it is opened" | One function composes the sheet for the window and for the pull request's body, so both show one sum, and nothing of the sheet is stored. A section of the export is composed by that function and stored nowhere (A2, `frame/plan.md` *Alternatives considered* rows 1 and 5). |
| `docs/roadmap.md` *Open decisions*, the rows "Where the public ledger lives" and "Telemetry default" | Both rows are open and the owner's. The work decides neither: the place is `frame/questions.md` Q1, the document fits each of the row's three places (H1), and nothing leaves the machine unless a person presses for it (A11). |
| `docs/roadmap.md` *Done criteria*, the row "The ledger is public" | The published ledger shows, for each work item, the cost of each stage beside the defects caught. That is what a section holds (H1). |
| `docs/architecture.md` *Overall layout*, the rule that opens "Each subject of the code stands in a module of its own" | Each new subject of the work has a module of its own, named in *Scope*, and a request reaches its handler through the one table. |
| `docs/architecture.md` *Overall layout*, the rule that opens "The daemon's close leaves no git or `gh` it started at work" | The export starts git to read records, so the close ends or waits for it (A12). |
| `docs/architecture.md` *Overall layout*, the rule that opens "No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines" | G8, and the `left to the build` row of `frame/plan.md` *Alternatives considered* on the body's writer. |
| `docs/testing.md` *The runs of a work item* | The commands of each phase's *Verified by* cell. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | G9, and `frame/plan.md` *Alternatives considered* row 9. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens "A unit of work stays small enough to finish" | The issue is cut at its first part (*Scope* out 1 to 4). |

**G1. What keeps the ledger inside the app** (read). Four things keep it there, and the issue asks to change them, so the frame frames that change.

- The ledger is the file `ledger.jsonl` of the daemon's run folder, written for the user alone, and no code commits it (`apps/desktop/src/daemon/ledger.ts`).
- A client has one request for it: the ledger of one work item the daemon lists. The request for a deleted work item is refused (`apps/desktop/src/shared/protocol.ts`, `apps/desktop/src/daemon/daemon-role-sessions.ts`).
- The readings of a repository's entries serve the daemon's own judgments: the record of the models at routing, the expected spend, the cleared work items and the list of conversations. None answers a client with the entries (`apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/daemon-expected-spend.ts`, `apps/desktop/src/daemon/daemon-reads.ts`, `apps/desktop/src/daemon/daemon-conversations.ts`).
- One writer takes a cost out of the app: the inspection sheet's section of a pull request's body, for one work item, when the daemon sends its pull request (`apps/desktop/src/daemon/pull-request-send.ts`, `apps/desktop/src/daemon/github.ts`).

So no reading composes the work items of a repository for a person, and no request reaches the entries of a deleted work item.

**G2. The sheet's composition and its Markdown** (read: `apps/desktop/src/shared/inspection-sheet.ts`, `apps/desktop/src/daemon/github.ts`). The composition takes a work item's records and its entries and gives each round with its findings, the stages with their costs, and the sums. It never adds a converted cost to a charged one, a converted cost's text ends in the word `converted`, and where a converted cost is shown it gives the sentence that says such a cost is no charge. The body's writer writes the composition as Markdown: each round under a heading of level 3 with one line for each finding, one table of the stages, then the sums and the sentences. A stage's row of that table holds no session's id, no account's name, no document the stage was given and no folder.

**G3. Where a work item's records are read** (read: `apps/desktop/src/daemon/inspection-sheet-records.ts`, `apps/desktop/src/daemon/decision-record.ts`, `apps/desktop/src/daemon/daemon-reads.ts`). The records are read at a commit, through a folder git reads and the work item's directory. The directory is found from the files of the work item's worktree, by the branch a `routing.md` declares, and a listed work item's records are read at its branch's head. So a work item whose worktree is gone, and a work item the daemon no longer lists, give no directory by this path.

**G4. What an entry holds** (read: `apps/desktop/src/shared/protocol-ledger.ts`). An entry holds the absolute folder of the repository's main checkout, the session's own id, the account's name and the paths its launch was given, beside the branch, the stage, the times and the usage. It holds no title of a work item, no prompt and no content of a file.

**G5. A work item's number** (read: `apps/desktop/src/daemon/repositories.ts`). The store gives each new work item the next number of a count it keeps, so within one run folder a number names one work item.

**G6. A request the daemon does not know** (read: `apps/desktop/src/daemon/daemon-handlers.ts`). A request of a kind the table holds no handler of is refused at once with an `error` that carries `unknown: true`.

**G7. The menu, the clipboard and the status line** (read: `apps/desktop/src/renderer/view/menus.ts`, `apps/desktop/src/renderer/menus.ts`, `apps/desktop/src/main/clipboard.ts`, `apps/desktop/src/main/pick-folder.ts`, `apps/desktop/src/renderer/sidebar.ts`, `apps/desktop/test/terminal-pane.ts`). A repository's menu holds "Copy path", whose press puts a text on the clipboard through the channel the main process holds. An app started in the background keeps a clipboard of its own, which a built-app case reads, and opens no dialog of the system. The sidebar's status line says a sentence a part of the window hands it.

**G8. The size bound** (executed: `wc -l` at `71175ee20`, in `apps/desktop`). `scripts/file-sizes.mjs` names a file past 800 lines and refuses one past 1,000 under `apps/desktop/src` and `apps/desktop/test`. `src/daemon/github.ts` holds 800 lines, `src/renderer/renderer.ts` 909, `src/daemon/daemon-reads.ts` 501, `src/shared/protocol.ts` 386, `test/view-menus.test.ts` 306, `src/renderer/view/menus.ts` 218, `src/daemon/daemon-handlers.ts` 216 and `src/renderer/menus.ts` 149.

**G9. The screenshot run's views** (executed: `sed -n '580p' docs/design.md | grep -c "repository's menu"` at `71175ee20` printed `0`). The paragraph that lists the views of the screenshot run names no view of a repository's menu.

**G10. The places that state the repository's menu by its list** (executed: `git grep -n "Hide from sidebar" 71175ee20 -- apps docs`). The list and the comment above it stand in `apps/desktop/src/renderer/view/menus.ts`. `apps/desktop/test/view-menus.test.ts` and `apps/desktop/test/work-item-menu.test.ts` hold the menu by its whole list. `apps/desktop/test/menu-dialogs.test.ts` presses one entry and holds no list of the repository's menu. No document under `docs/` lists the entries.

**G11. A ledger written before the app starts** (read: `apps/desktop/test/screenshots-app.ts`). A built-app run writes lines of `ledger.jsonl` into the run folder before it starts the app, and the daemon reads them as its own.

**G12. Where this repository publishes a measurement** (read: `docs/roadmap.md` *Open decisions*, the row "Which scenes are measured and published beside the four-terminal one"). The first measurement is published as a file of the repository. That is the ground of Q1's default.

**G13. The policy root holds no index** (executed: `ls docs/README.md` at `71175ee20` named no such file). Each `file:` of `## Rule changes` is a document read in `docs/`.

**G14. No probe ran.** Each question the plan turns on was answered by a read of the tree, and none has a behaviour, a time or an output for its answer.

## Scope

In:

1. **The export's document.** A new module, `apps/desktop/src/daemon/ledger-export.ts`, makes H1's text from a repository's entries and what was read of each work item's records, and reads no file and no git. Its cases stand in `apps/desktop/test/ledger-export.test.ts` (A2 to A7, A9).
2. **The daemon's answer to the request.** A new module, `apps/desktop/src/daemon/daemon-ledger-export.ts`, answers H2's request: it reads the repository's entries in one reading of the ledger's file, reads the records of each listed work item among them as the sheet's reading does (G3), and sends the answer. Its cases stand in `apps/desktop/test/daemon-ledger-export.test.ts` (A1, A5, A8, A11, A12, A14).
3. **The request and its answer.** `apps/desktop/src/shared/protocol.ts` holds H2.
4. **The menu's entry.** `apps/desktop/src/renderer/view/menus.ts` lists "Copy ledger as Markdown" (A10), and the cases that hold the repository's menu by its whole list hold it with the entry (G10).
5. **The press.** A new module, `apps/desktop/src/renderer/ledger-export.ts`, sends H2's request at the press, puts the answer's document on the clipboard and hands the status line its sentence (A10, A13). The sentences stand in a new module, `apps/desktop/src/renderer/view/ledger-export.ts`. `apps/desktop/src/renderer/renderer.ts` gains the wiring of the answer and nothing else of it (G8). One built-app case presses the entry on a repository made with git and reads the clipboard (A1, A10, A11).
6. **The documents.** The operations of `## Rule changes`.
7. **The comments that state what this work changes.** The comment above the repository's menu in `apps/desktop/src/renderer/view/menus.ts` (G10), and each comment that lists the requests a client has for the ledger.

Out:

1. **Where the public ledger lives, and the roadmap's statement of it.** The issue's first *Done when* item is the owner's. Q1 offers it. It is part of what is left of #76.
2. **Publishing Owlery's own ledger at the place decided, and its cover of every work item Owlery inspected since release 0.0.2.** The issue's fifth *Done when* item stands on Q1's answer. It is part of what is left of #76.
3. **The findings of a work item the daemon no longer lists, or whose worktree is gone.** The reading of G3 finds no directory for either, and a merged work item's directory leaves the base at the settle of its release. Its section holds its stages and their costs and says that its records were not read (A5). Reading such a work item's records at a commit the repository still holds is part of what is left of #76, and the fifth *Done when* item needs it.
4. **A work item no entry of the ledger names.** A chain that ran wholly in a pane or in another tool left records and no entry, so the ledger holds no cost to set beside its findings. Whether the public ledger lists it is the cover of out 2.
5. **A file, a commit, a push and any send.** The document reaches the clipboard and nothing else. The daemon writes no file for it and starts no process that reaches the network for it (A11). Writing it at the place decided is out 2.
6. **A choice of work items, by a release or by a span of time, and a bound on the document's length.** A place may need either, as a release's notes do. Both stand on Q1's answer.
7. **One ledger from the ledgers of two machines.** Each daemon holds its own ledger, and the document is one daemon's.
8. **A view of the screenshot run.** `frame/plan.md` *Alternatives considered* row 9.
9. **Each part of *What the daemon could do beyond the issue*.**

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A listed work item's section | Given a repository whose listed work item holds committed round records with findings, and entries of its stages in the ledger. When a client sends H2's request. Then the answer's document holds that work item's section as H1 states it: each finding of each round, and the table of its stages with each stage's cost. | `apps/desktop/test/daemon-ledger-export.test.ts`, on a repository made with git; the built-app case of *Scope* item 5 |
| A2. One sum | Given a work item's records and entries. Then its section holds the rounds, the table of the stages, the sums and the sentences that the pull request's body would write for the same records and entries, and no round's list of findings gives way to a line that names its record. | `apps/desktop/test/ledger-export.test.ts`, which sets the section beside the body's writing of the same composition |
| A3. Nothing but the ledger and the committed records | Given entries that hold the repository's absolute folder, a session's id, an account's name and the paths a launch was given, and a work item whose title in the app stands in no record. Then the document holds none of them. A work item is named by its branch and by its directory's path from the repository's top. | `apps/desktop/test/ledger-export.test.ts` |
| A4. A converted cost | Given a stage whose usage is converted and a stage whose usage is charged. Then the converted cost's cell holds the word `converted`, the section holds the sentence that says a converted cost is no charge, and no sum adds the two. A section with no converted cost holds neither the word nor the sentence. | `apps/desktop/test/ledger-export.test.ts` |
| A5. Records that were not read | Given entries of a work item the daemon no longer lists; or of a listed work item whose worktree holds no directory of its own, or two; or whose branch's head git cannot name; or whose records git refuses to read. Then that work item's section holds one sentence that says its records were not read and why, then the table of its stages and the sums. Every other section is as it would be without that work item, and the request is answered. The rule holds for each cause that keeps the records from being read, the ones named here and any other. | `apps/desktop/test/ledger-export.test.ts`; `apps/desktop/test/daemon-ledger-export.test.ts` for a deleted work item and for a listed one with no directory |
| A6. Entries of an earlier build, and sessions outside the chain | Given an entry that lacks a field a later build added, and an entry that names no stage of a chain. Then the first reads as the sheet reads it, and the second enters the sentence on the sessions asked outside the chain and no row of the table. | `apps/desktop/test/ledger-export.test.ts` |
| A7. The sections' order and headings | Then the sections stand in the order of each work item's first entry in the ledger, and each is headed as H1 states. Two work items whose entries name one branch have two sections. A listed work item's section holds the entries the window's sheet shows for it, and an entry of its number that started before the work item was created stands in a section of its own, as a work item the daemon no longer lists. | `apps/desktop/test/ledger-export.test.ts` |
| A8. Nothing to export | Given a repository none of the ledger's entries names, or an id the daemon keeps no repository under. Then the daemon answers `error` with a sentence that says which, and no document. | `apps/desktop/test/daemon-ledger-export.test.ts` |
| A9. Lines of the ledger that were not read | Given a ledger whose file holds lines that are no entry. Then the document says once, above the first section, how many lines were not read, and no section says it. | `apps/desktop/test/ledger-export.test.ts` |
| A10. The press | Given a repository in the sidebar. Then its menu holds "Copy ledger as Markdown" directly after "Copy path", in that entry's group. When the person presses it and the daemon answers. Then the clipboard holds the answer's `markdown` and nothing else, and the status line says that the ledger was copied and of how many work items. | `apps/desktop/test/view-menus.test.ts`; the built-app case of *Scope* item 5 |
| A11. On purpose | Then nothing but that press sends H2's request, the daemon sends the document to the client that asked and to no other, and an export leaves the run folder's files, the repository's files and its git state as they were. Until the press the clipboard holds nothing of the ledger. | `apps/desktop/test/daemon-ledger-export.test.ts`, which reads the run folder and the repository before and after; the built-app case, which reads the clipboard before the press |
| A12. The daemon closes during an export | Given an export whose reads of the records are under way. When the daemon closes. Then it starts no further git for the export, the close waits until each git the export started has exited, and no answer is sent after the close. | `apps/desktop/test/daemon-ledger-export.test.ts` |
| A13. A refusal, and a daemon of an earlier build | Given a daemon that answers the request with `error`, as A8's does and as a daemon that does not know the request does (G6). Then the clipboard is left as it was, and the status line says the refusal: the daemon's sentence, or, for a request the daemon does not know, that a restart of the daemon brings it in. | a logic case of `apps/desktop/src/renderer/view/ledger-export.ts`; the built-app case for A8's refusal |
| A14. Two readings at once | Given a stage that ends while an export runs, and two exports asked at once. Then each document holds the entries of one reading of the ledger's file, and each request has its own answer. | `apps/desktop/test/daemon-ledger-export.test.ts` |

## User flow

The work adds a flow a user follows: a person opens a repository's menu, presses "Copy ledger as Markdown", reads in the status line what was copied or why nothing was, and pastes the document where they publish it. The work owes `user-flow.md`.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The document.** Markdown, in this order, with one empty line between two blocks and one line break at its end. (1) The line `# Ledger`. (2) One paragraph that says what each section holds. (3) Where the reading of the ledger's file refused lines, one sentence with their count (A9). (4) One section for each work item of the repository that an entry names, in the order of A7. A section opens with a heading of level 2: the branch between backticks, as the newest of the work item's entries that names a branch names it, or `Work item with no branch` where none names one. Under the heading stands one line: where the records were read, the work item's directory by its path from the repository's top between backticks and the commit they were read at; otherwise the sentence of A5. Under it stand the parts the inspection sheet's section of a pull request's body holds for the same records and entries (G2), in that section's order and Markdown, with a round's heading at level 3: the head's sentences, each round with its findings, the table of the stages under that section's columns, the sums with the sentences on a converted cost and on the limit used, the sessions outside the chain, the refused calls and the lines of the records not read. A section holds neither that section's two marker lines nor its heading "Inspection sheet", and no count of the ledger's lines not read. A section reads whole alone: it stands on no line of another section and on no line above the first. The document names no repository and holds no time of the export. | A person who reads the pasted document without the app; phase 2's built-app case; the part of #76 that publishes the document at the place Q1 decides, which may take any of its sections alone |
| H2 | **The request and its answer**, in `apps/desktop/src/shared/protocol.ts`. `{ type: "exportLedger"; requestId: number; repoId: number }` asks the document of the repository `repoId`. The daemon answers `{ type: "ledgerExport"; requestId: number; repoId: number; markdown: string; workItems: number }`, where `markdown` is H1's document and `workItems` the count of its sections, or `error` with a sentence (A8). | Phase 2's press; a client of a later build |
| H3 | **The test files `## Rule changes` names on check lines.** `apps/desktop/test/ledger-export.test.ts` and `apps/desktop/test/daemon-ledger-export.test.ts`, which phase 1 writes, and `apps/desktop/test/view-menus.test.ts`, which stands. | Phase 2, which writes the operations once each file stands; the documents' leg of the broad gate, which reads each check line's paths |

## What the daemon could do beyond the issue

The daemon outlives the window and holds the ledger, the cleared work items and each release's close. None of the parts below is inside this first part.

- **Read a merged work item's findings at the commit its inspection cleared.** `model-outcomes.jsonl` keeps that commit for each cleared work item, and the repository holds it until git prunes it. With a reading of the directory at a commit, a section of a deleted work item would hold its findings (*Scope* out 3). The issue's fifth *Done when* item needs it.
- **Publish at a release's close.** The daemon's close of a release knows the release's work items, so it could write their sections at the place Q1 decides, once, when the release closes.
- **Totals over the work items.** The daemon could head the document with what a caught defect cost by model and by stage, from the ledger and `model-outcomes.jsonl`.
- **What came back from the pull request.** The window's sheet shows each earlier inspection with what its way back cost and what came back on it, and the body's section does not. A section could hold them.

## Rule changes

- add
  file: docs/architecture.md
  section: State lives in three places
  to: **A person copies a repository's ledger out of the app as one Markdown document, from the repository's menu, and that press is the only way the ledger of a whole repository leaves the app.** A pull request's body carries the costs of its one work item alone, in the inspection sheet's section, as the rule that opens "The inspection sheet is composed from the committed records and the ledger" states. "Copy ledger as Markdown" asks the daemon for the document and puts it on the clipboard. The daemon writes no file for it and sends it to no place but the client that asked. The document holds one section for each work item of the repository that the ledger holds an entry of, a deleted work item among them, in the order of each one's first entry, headed by the branch its entries name. A section is composed by the function that composes the inspection sheet and written as the pull request's body writes the sheet, so the window, the body and the document show one sum: the findings of each round beside one table of the stages with each stage's cost, and a converted cost carries the word `converted` with the sentence that says it is no charge. A section reads whole alone, so the same document fits a file of the repository, a release's notes and a web page (the row "Where the public ledger lives" of [Open decisions](roadmap.md#open-decisions)). The daemon reads a work item's records at its branch's head, as the sheet does. The section of a work item the daemon no longer lists, or whose records it could not read, says so and holds the stages and their costs alone. The document names a work item by its branch and its directory, and holds no folder outside the repository, no session's id, no account's name and nothing the person named in the app, since it is written to be published.
    check: apps/desktop/test/ledger-export.test.ts apps/desktop/test/daemon-ledger-export.test.ts apps/desktop/test/view-menus.test.ts
- add
  file: docs/architecture.ko.md
  section: 상태는 세 곳에 둡니다
  to: **사람은 저장소 메뉴에서 그 저장소의 장부를 Markdown 문서 하나로 앱 밖에 복사하고, 저장소 하나의 장부 전체가 앱 밖으로 나가는 길은 그 누름뿐입니다.** PR 본문은 검수 시트의 구역에 그 PR의 작업 하나의 비용만 싣습니다. "검수 시트는 열 때마다 커밋된 기록과 장부로 짜고"로 여는 규칙이 그렇게 말합니다. "Copy ledger as Markdown"은 데몬에 문서를 묻고, 받은 문서를 클립보드에 둡니다. 데몬은 그 문서를 파일로 쓰지 않고, 물은 클라이언트 말고는 어디에도 보내지 않습니다. 문서에는 장부에 항목이 있는 그 저장소의 작업마다 구역이 하나씩 있고, 지운 작업도 들어갑니다. 구역은 작업의 첫 항목이 장부에 놓인 차례로 서고, 구역의 머리는 그 작업의 항목들이 밝힌 브랜치입니다. 구역은 검수 시트를 짜는 함수로 짜고 PR 본문이 시트를 쓰는 대로 쓰므로, 창과 본문과 문서가 같은 합계를 보입니다. 회차마다의 지적 옆에 단계의 표 하나가 놓이고, 표에는 단계마다의 비용이 있으며, 환산한 비용에는 `converted`라는 말과 그 값이 청구액이 아니라고 말하는 문장이 함께 놓입니다. 구역은 하나만 떼어 읽어도 온전하므로, 같은 문서를 저장소의 파일에도, 릴리스의 노트에도, 웹 페이지에도 둘 수 있습니다([결정을 남겨 둔 것](roadmap.ko.md#결정을-남겨-둔-것)의 "공개 장부를 두는 곳" 행). 데몬은 작업의 기록을 시트가 읽는 대로 브랜치의 head에서 읽습니다. 데몬이 더는 목록에 두지 않는 작업과 기록을 읽지 못한 작업의 구역은 그렇다고 말하고, 단계와 그 비용만 담습니다. 문서는 작업을 브랜치와 작업 디렉터리로 부르고, 저장소 밖의 폴더, 세션의 id, 계정의 이름, 사람이 앱에서 붙인 이름은 담지 않습니다. 공개하려고 쓰는 문서이기 때문입니다.
    check: apps/desktop/test/ledger-export.test.ts apps/desktop/test/daemon-ledger-export.test.ts apps/desktop/test/view-menus.test.ts
- change
  file: docs/roadmap.md
  section: Open decisions
  from: The daemon holds the ledger ([State lives in three places](architecture.md#state-lives-in-three-places)), so publishing needs an export.
  to: The daemon holds the ledger, and a person copies a repository's ledger out of the app as one Markdown document whose sections each read whole alone, so the same document fits each of the three places ([State lives in three places](architecture.md#state-lives-in-three-places)).
- change
  file: docs/roadmap.ko.md
  section: 결정을 남겨 둔 것
  from: 장부는 데몬이 갖고 있으므로([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)) 공개하려면 내보내기가 필요합니다.
  to: 장부는 데몬이 갖고 있고, 사람은 저장소의 장부를 Markdown 문서 하나로 앱 밖에 복사합니다. 문서의 구역은 하나만 떼어 읽어도 온전하므로, 같은 문서를 세 곳 어디에나 둘 수 있습니다([상태는 세 곳에 둡니다](architecture.ko.md#상태는-세-곳에-둡니다)).

## Removes

- nothing
  why: the work adds a reading, a request and a menu entry, and takes no code, case, rule or record out of the tree.

Framed 2026-12-19 by framer, before the build.
