# Design: a returned folder gives the file back

The tree as read at `86f40ff06`.

## Scope

In:

1. **A text drawn to be edited can hold the keyboard while it takes no typing** (`apps/desktop/src/renderer/diff-editor.ts`). Turning it read-only no longer takes the keyboard from it, so nothing has to give the keyboard back (K1 to K5). A drawing that is only ever read, in the Changes tab or of a file that cannot be edited, stays as it is.
2. **Where a refused read takes the place of the text, the sentence of the refusal holds the keyboard the text had** (`apps/desktop/src/renderer/files-view.ts`), and the text drawn after it takes the keyboard back (K6).
3. **The Files tab compares a key of its own**: what `changesKey` compares, and `WorkItem.handHeld`, the daemon's reason that the work item is held. It stands beside the tab's other words in `apps/desktop/src/renderer/view/files.ts` (T1 to T4). `changesKey` in `apps/desktop/src/renderer/view/diff.ts` and the Changes tab stay as they are.
4. **The case S16 of `apps/desktop/test/workflow-edit.test.ts` loses the two presses it makes in the person's place**, as `## Removes` lists.
5. **The comments that state the old facts**: in `apps/desktop/src/renderer/files-view.ts`, when the tab reads again; in `apps/desktop/src/renderer/diff-editor.ts`, that a drawing that takes no typing holds no keyboard; and in `apps/desktop/test/file-edit.test.ts` and `apps/desktop/test/workflow-edit.test.ts`, that a click on such a drawing leaves the keyboard on the page and that the return needs a press.

Out:

- The Changes tab, which can also go on saying that the folder is gone (`frame/grounding.md` F7). #1301 changes that tab in this release, and the issue asks for the file and the tree alone.
- An absence of the folder that begins and ends between two reads of the daemon, about 3 seconds apart. No list then carries a new reason, so the window learns of no return. A read the person asked for in that time stays refused until "Refresh", as today.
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
| T1 the tree comes back | Given a tree that says the folder is gone, when the daemon's list no longer gives that reason, then the open folders are listed again with no press, and so are the open file and, for a workflow file, the loaders' reading of it | the case of K6, which waits for the refusal in the tree before the folder returns; S16 with its press of "Refresh" taken out |
| T2 a refusal that comes late | Given a read sent while the folder was gone, when its refusal arrives after the list that says the folder is back, then the tree shows the later read's answer | the reads sent again let go of the ones before them; read in review |
| T3 the Changes tab | Given the Changes tab in front, when `handHeld` alone changes, then the tab asks for no list and draws nothing again | the logic case of `changesKey` in `apps/desktop/test/view-diff.test.ts`, given a work item with another `handHeld` |
| T4 the key | Given two lists that differ in `handHeld` alone, then the Files tab's key differs. Given two lists of an earlier daemon that sends no `handHeld`, the key differs only where `changesKey` does | a logic case in `apps/desktop/test/view-files.test.ts` |
| T5 an unsaved text | Given an unsaved text through any of these reads, then the text and its mark stay, as today | the case S16, which holds one |

## User flow

The work changes no flow a user follows. It adds no step and no control, and takes away two presses a person had to repair the window with.

## Data & interfaces

The work has no handover: it has one phase, and no message, stored format or protocol changes.

## Rule changes

- change
  file: docs/product.md
  section: File explorer and editor
  from: The tab reads again where the work item's head or changes move or a pane of it changes its state, and at its "Refresh",
  to: The tab reads again where the work item's head or changes move, a pane of it changes its state, or the reason that holds the work item changes, as where its folder went or came back, and at its "Refresh",
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 탭은 작업 항목의 헤드나 변경이 움직이거나 그 작업의 터미널 칸이 상태를 바꿀 때, 그리고 "Refresh"를 누를 때 다시 읽고,
  to: 탭은 작업 항목의 헤드나 변경이 움직이거나, 그 작업의 터미널 칸이 상태를 바꾸거나, 폴더가 사라지거나 돌아왔을 때처럼 작업을 붙드는 까닭이 바뀔 때, 그리고 "Refresh"를 누를 때 다시 읽고,
- change
  file: docs/product.md
  section: File explorer and editor
  from: and a file open when one of them starts turns read-only in place with any unsaved text kept.
  to: and a file open when one of them starts turns read-only in place with any unsaved text kept. The same holds while the worktree's folder is gone. Turning read-only does not take the keyboard from the text, so typing goes on in it once the file can be edited again, unless the person moved the keyboard meanwhile.
- change
  file: docs/product.ko.md
  section: 파일 탐색기와 편집기
  from: 파일이 열려 있을 때 그중 하나가 시작되면 파일은 그 자리에서 읽기 전용이 되고, 저장하지 않은 글은 그대로 남습니다.
  to: 파일이 열려 있을 때 그중 하나가 시작되면 파일은 그 자리에서 읽기 전용이 되고, 저장하지 않은 글은 그대로 남습니다. 작업 트리의 폴더가 없는 동안에도 같습니다. 읽기 전용이 되어도 글은 키보드를 잃지 않으므로, 그사이 사람이 키보드를 옮기지 않았다면 파일을 다시 고칠 수 있게 되었을 때 이어서 칠 수 있습니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| the click into the text after the folder's return, in the case S16 | `apps/desktop/test/workflow-edit.test.ts` | K1 makes it needless, and the case then holds K1 for the folder |
| the press of "Refresh" after the folder's return, in the case S16 | `apps/desktop/test/workflow-edit.test.ts` | T1 makes it needless. The case still waits for the tree's row. Whether the head moves while its folder is away is a matter of timing there, so the case of K6 is what holds T1 at each run |

## What the daemon could do beyond the issue

- **Watch the open folders and the open file, and tell the window what changed.** It would also tell of an absence between two reads, the second item under *Out*. #1203 holds it. Not taken, since it adds a watch and its limits to the daemon.
- **Name in the lists, as a fact of its own, that a worktree's folder is gone.** `handHeld` says it only as one sentence among other reasons. No open issue was found that asks for the field. Not taken, since the repair needs only that the reason changed.

Framed 2026-12-24 by framer, before the build.
