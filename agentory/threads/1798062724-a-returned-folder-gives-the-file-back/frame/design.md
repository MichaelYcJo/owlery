# Design: a returned folder gives the file back

The tree as read at `86f40ff06`.

Amended 2026-12-24 by the orchestrator, after phase 1: *Scope* item 3, T1, T2, T4 and the texts of `## Rule changes`; and in the fix passes of rounds 1 and 2, *Scope* items 1 and 3, the second item under *Out*, and T2. The first build read the whole tab again at each change of the hold, which took a file with nothing unsaved out of sight while its folder was gone.

## Scope

In:

1. **A text drawn to be edited can hold the keyboard while it takes no typing** (`apps/desktop/src/renderer/diff-editor.ts`). Turning it read-only no longer takes the keyboard from it, so nothing has to give the keyboard back (K1 to K5). A text that takes no typing has no caret, so it shows the ring that `docs/design.md` gives the drawing while the keyboard is in it, but, where a press on the held text brought it, only from the next key on. A drawing that is only ever read, in the Changes tab or of a file that cannot be edited, stays as it is.
2. **Where a refused read takes the place of the text, the sentence of the refusal holds the keyboard the text had** (`apps/desktop/src/renderer/files-view.ts`), and the text drawn after it takes the keyboard back (K6).
3. **What was refused is read again once the hold has changed, and what stands stays**: a folder of the tree, the file and the loaders' reading, each on its own, is asked for again where its last read was refused and `WorkItem.handHeld`, the daemon's reason that the work item is held, has changed since that ask, also where it changed and changed back while the ask was on its way (T1 to T4). No ask follows one on its way because of the hold, and at most one follows each refusal, so refusals that keep coming ask in no loop. The tab reads all again where `changesKey` moves, as before. `changesKey` in `apps/desktop/src/renderer/view/diff.ts` and the Changes tab stay as they are.
4. **The case S16 of `apps/desktop/test/workflow-edit.test.ts` loses the two presses it makes in the person's place**, as `## Removes` lists.
5. **The comments that state the old facts**: in `apps/desktop/src/renderer/files-view.ts`, when the tab reads again; in `apps/desktop/src/renderer/diff-editor.ts`, that a drawing that takes no typing holds no keyboard; and in `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/workflow-edit.test.ts`, that a click on such a drawing leaves the keyboard on the page and that the return needs a press.

Out:

- The Changes tab, which can also go on saying that the folder is gone (`frame/grounding.md` F7). #1301 changes that tab in this release, and the issue asks for the file and the tree alone.
- An absence of the folder that begins and ends between two reads of the daemon, about 3 seconds apart. No list then carries a new reason, so the window learns of no return. A read the person asked for in that time stays refused until "Refresh", as today. The same holds where the lists tell of it while the person holds the mouse's main button down, since they are drawn at the release.
- A file whose place says that it is binary, too large or gone from the worktree. The text is no longer there to type in, and the keyboard goes to the page as today.

## User scenarios & acceptance *(mandatory)*

"Held" means that the daemon's lists give a reason in `handHeld`: the folder is gone, or something runs in the work item.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| K1 the keyboard stays | Given the keyboard in the text of a file being edited, when the work item is held and then free again, then the keyboard is in the text with the cursor where it stood, and the next letter lands there with no press | the case S16 with its click taken out, for the folder; a built-app case that types after a session's turn ended, for another reason |
| K2 the person moved it | Given K1's hold, when the person puts the keyboard on another control, or presses a part of the window that takes no keyboard, and the work item is then free, then the keyboard stays where the person's act left it | a built-app case that moves it to a control during the hold |
| K3 keys while it is held | Given the keyboard in the held text, when the person types a letter, ⌘Z or ⌘S, then the text stays as it was and no save is sent | the same case, with a letter typed during the hold |
| K4 a syllable being composed | Given a Korean syllable open in the text, when the work item is held, then the syllable stands in the text once and its composition has ended, as today. Once free, the next letter lands after it | a built-app case that composes through the debugging port; a person's own input source is not read by it |
| K5 the file drawn again while held | Given the keyboard in the held text with nothing unsaved, when a commit changes the file, then the new text has the keyboard, with the cursor on the line of the same number or on the last line of a shorter text, and takes typing once the work item is free | a built-app case |
| K6 a refused read | Given the keyboard in the text with nothing unsaved, when the branch's head moves while the folder is gone and the file's place says the refusal, and the folder then comes back, then the file is drawn again with the keyboard in it, with the cursor by K5's rule. Where the person moved the keyboard meanwhile, K2 holds. No focus ring appears on the sentence | a built-app case that moves the branch's head while the folder is away |
| T1 the tree comes back | Given a folder of the tree, the file or, for a workflow file, the loaders' reading of it whose last read was refused because the folder is gone, when the daemon's list no longer gives that reason, then each of them is read again with no press | the case of K6, which waits for the refusal in the tree before the folder returns; the case E10 of `apps/desktop/test/file-edit.test.ts`, whose unsaved text stood over a refused read; S16 with its press of "Refresh" taken out, for the loaders' reading |
| T2 a refusal that comes late | Given a read sent while the folder was gone, or before a list told that it was, when its refusal arrives after the list that says the folder is back, then what was refused is read again, since the hold has changed since the ask. Where the hold goes on changing while the refusals keep coming, one ask follows each refusal | a built-app case for the tree and the file and one for the loaders' reading, which keep the reads on their way while the folder goes and comes back |
| T3 the Changes tab | Given the Changes tab in front, when `handHeld` alone changes, then the tab asks for no list and draws nothing again | the logic case of `changesKey` in `apps/desktop/test/view-diff.test.ts`, given a work item with another `handHeld` |
| T4 what stands stays | Given a file with nothing unsaved and a tree that were read, when the folder goes and comes back and nothing else of the work item moves, then neither is read or drawn again, and the text keeps its scroll, its selection, its undo and the keyboard. A daemon of an earlier build sends no `handHeld`, so there a refusal stays until `changesKey` moves or "Refresh" | a built-app case that takes the folder away and back; the earlier daemon read in review |
| T5 an unsaved text | Given an unsaved text through any of these reads, then the text and its mark stay, as today | the case S16, which holds one |

## User flow

The work changes no flow a user follows. It adds no step and no control, and takes away two presses a person had to repair the window with.

## Data & interfaces

The work has no handover: it has one phase, and no message, stored format or protocol changes.

## Rule changes

- change
  file: docs/architecture.ko.md
  section: 화면 프레임워크: Electron
  from: Files 탭에 연 파일의 글에 키보드가 있을 때, 저장하지 않은 편집이 없고 커밋이 그 파일을 바꾸면 새 글이 키보드를 받고, 커서는 같은 번호의 줄에, 글이 더 짧아졌으면 마지막 줄에 섭니다.
  to: Files 탭에 연 파일의 글에 키보드가 있을 때, 저장하지 않은 편집이 없고 커밋이 그 파일을 바꾸면 새 글이 키보드를 받고, 커서는 같은 번호의 줄에, 글이 더 짧아졌으면 마지막 줄에 섭니다. 그 읽기가 거절되면 거절을 말하는 문장이 글의 키보드를 받아 두었다가, 사람이 키보드를 옮기지 않았다면 나중에 읽혀 고칠 수 있게 그려진 글에 같은 방식으로 돌려줍니다.
- change
  file: docs/architecture.md
  section: Screen framework: Electron
  from: Where the text of the file open in the Files tab has the keyboard and a commit changes that file with nothing unsaved, the new text takes it, with the cursor on the line of the same number, or on the last line of a shorter text.
  to: Where the text of the file open in the Files tab has the keyboard and a commit changes that file with nothing unsaved, the new text takes it, with the cursor on the line of the same number, or on the last line of a shorter text. Where that read is refused, the sentence of the refusal takes the keyboard from the text, and gives it the same way to the text that a later read draws for editing, where the person did not move it.
- change
  file: docs/design.ko.md
  section: 부분과 그 상태
  from: 고치는 동안 디스크에서 바뀐 파일은 `--state-waiting`으로 그렇다고 말하고, 주 단추가 아닌 단추 "Discard edit and read again"을 내놓습니다. | — | "Save"가 `--pressed` | — | 그림, 칸, 단추에 고리가 생깁니다.
  to: 그래서 키보드가 그 글에 있으면 글을 두르는 고리가 그렇다고 알리고, 그 글을 눌러서 키보드가 간 뒤에는 다음 키를 칠 때까지 고리가 없습니다. 고치는 동안 디스크에서 바뀐 파일은 `--state-waiting`으로 그렇다고 말하고, 주 단추가 아닌 단추 "Discard edit and read again"을 내놓습니다. | — | "Save"가 `--pressed` | — | 칠 수 있는 글에는 캐럿이, 읽기 전용으로 붙들린 글과 칸과 단추에는 고리가 생깁니다.
- change
  file: docs/design.md
  section: Components and their states
  from: A file held read-only says why in the head in `--state-waiting`, and has no caret. A file changed on disk under an edit says so in `--state-waiting`, with "Discard edit and read again", a button and not the main button. | — | "Save" on `--pressed` | — | The ring on the drawing, the field or a button.
  to: A file held read-only says why in the head in `--state-waiting`, and has no caret, so the ring round its text says that the keyboard is in it, but not where a press on that text brought it, until the next key. A file changed on disk under an edit says so in `--state-waiting`, with "Discard edit and read again", a button and not the main button. | — | "Save" on `--pressed` | — | The caret in a text that takes typing, and the ring on a text held read-only, the field or a button.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 탭은 작업 항목의 헤드나 변경이 움직이거나 그 작업의 터미널 칸이 상태를 바꿀 때, 그리고 "Refresh"를 누를 때 다시 읽고, 다른 부분이 앞에 오면 사람이 고치고 저장하지 않은 파일의 글 말고는 아무것도 붙들지 않습니다.
  to: 탭은 작업 항목의 헤드나 변경이 움직이거나 그 작업의 터미널 칸이 상태를 바꿀 때, 그리고 "Refresh"를 누를 때 다시 읽습니다. 폴더나 파일을 읽지 못했다면, 작업 트리의 폴더가 돌아왔을 때처럼 작업을 붙드는 까닭이 그 뒤로 바뀌었을 때 읽지 못한 것만 다시 읽습니다. 다른 부분이 앞에 오면 사람이 고치고 저장하지 않은 파일의 글 말고는 아무것도 붙들지 않습니다.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 파일이 열려 있을 때 그중 하나가 시작되면 파일은 그 자리에서 읽기 전용이 되고, 저장하지 않은 글은 그대로 남습니다.
  to: 파일이 열려 있을 때 그중 하나가 시작되면 파일은 그 자리에서 읽기 전용이 되고, 저장하지 않은 글은 그대로 남습니다. 작업 트리의 폴더가 없는 동안에도 같습니다. 다만 브랜치의 헤드가 움직였거나 사람이 파일을 열어서 저장하지 않은 글이 없는 파일을 그동안 읽게 되면, 나중에 다시 읽혀 그려질 때까지 읽지 못한 까닭이 그 자리에 나옵니다. 키보드가 글에 있었다면 어느 쪽이든 그 키보드를 빼앗지 않으므로, 그사이 사람이 키보드를 옮기지 않았다면 파일을 다시 고칠 수 있게 되었을 때 글에 이어서 칠 수 있습니다.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 거절은 저장을 막지 않습니다.
  to: 글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 읽지 못했다면 작업을 붙드는 까닭이 그 뒤로 바뀌었을 때에도 다시 읽습니다. 읽는 쪽의 거절은 저장을 막지 않습니다.
- change
  file: docs/product.md
  section: File explorer and editor
  from: The tab reads again where the work item's head or changes move or a pane of it changes its state, and at its "Refresh", and once another part comes in front it holds nothing but the text of a file the person edited and has not saved.
  to: The tab reads again where the work item's head or changes move or a pane of it changes its state, and at its "Refresh". Where the read of a folder or of the file was refused, the tab reads that one again once the reason that holds the work item has changed since, as where the worktree's folder came back. Once another part comes in front it holds nothing but the text of a file the person edited and has not saved.
- change
  file: docs/product.md
  section: File explorer and editor
  from: - **A person edits and saves a file in the Files tab while nothing changes the work item, and a save of a tracked file is a hand commit.** While the work item's chain runs, a session of it works, or a pane's stage or the worktree's broad gate stands, a file is drawn read-only and its head says why, and a file open when one of them starts turns read-only in place with any unsaved text kept.
  to: - **A person edits and saves a file in the Files tab while nothing changes the work item, and a save of a tracked file is a hand commit.** While the work item's chain runs, a session of it works, or a pane's stage or the worktree's broad gate stands, a file is drawn read-only and its head says why, and a file open when one of them starts turns read-only in place with any unsaved text kept. The same holds while the worktree's folder is gone, except for a file with nothing unsaved that is read meanwhile, as where the branch's head moved or the person opens it. Its place then says why the file cannot be read, until a later read draws it. Where the keyboard was in the text, neither takes it from the person, so typing goes on in the text once the file can be edited again, unless the person moved the keyboard meanwhile.
- change
  file: docs/product.md
  section: File explorer and editor
  from: The reading is taken again as the text changes and where the branch's head moves, and a refusal holds no save.
  to: The reading is taken again as the text changes and where the branch's head moves, and one that could not be made is asked for again also once the reason that holds the work item has changed since. A loader's refusal holds no save.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the click into the text after the folder's return, in the case S16 | `apps/desktop/test/workflow-edit.test.ts` | K1 makes it needless, and the case then holds K1 for the folder |
| the press of "Refresh" after the folder's return, in the case S16 | `apps/desktop/test/workflow-edit.test.ts` | T1 makes it needless. The case still waits for the tree's row. Whether the head moves while its folder is away is a matter of timing there, so the case of K6 is what holds T1 at each run |

## What the daemon could do beyond the issue

- **Watch the open folders and the open file, and tell the window what changed.** It would also tell of an absence between two reads, the second item under *Out*. #1203 holds it. Not taken, since it adds a watch and its limits to the daemon.
- **Name in the lists, as a fact of its own, that a worktree's folder is gone.** `handHeld` says it only as one sentence among other reasons. No open issue was found that asks for the field. Not taken, since the repair needs only that the reason changed.

Framed 2026-12-24 by framer, before the build.
