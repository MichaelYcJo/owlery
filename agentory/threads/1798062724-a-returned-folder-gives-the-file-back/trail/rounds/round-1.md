# Review round 1: 1798062724-a-returned-folder-gives-the-file-back

```aicd
target: 759e027d3 against origin/release/next
```

## Findings

### 1. A refusal stays for good where its ask went out before the lists told of the absence and its answer came after they told of the return

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/files-view.ts:181`, `apps/desktop/src/renderer/file-tree.ts:58`, `apps/desktop/src/renderer/workflow-edit.ts:221`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/workflow-edit.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts` with the cases P1, P2, R1 and R2 of `## Probes`
```

Why it matters: T2 asks that a refusal arriving after the list of the return is read again. It is, where the ask went out while the lists already said that the folder is gone: P1, P2 and R2 saw the tree, the file, an unsaved text and the loaders' reading each come back. The three comparisons look only at two moments, the ask and now. Where the ask went out while `handHeld` was still null, the lists then said "gone", and the folder came back before the refusal arrived, both moments read null and nothing asks again. R1 saw the tree, the file and the loaders' reading each still refused 8 seconds after the return, with the file otherwise free. Only "Refresh", a move of `changesKey` or another hold ends it.

This absence was told in two lists, so it is not the absence between two reads that `frame/design.md` *Out* leaves out. It needs a refusal that takes effect more than about 3 seconds after its ask. The daemon answers such an ask at once on a calm machine. A refusal of the file also waits while a menu in the file's head stands open (`apps/desktop/src/renderer/files-view.ts`, `takeFilesRefusal` through `fileDraws`). That path was read and not run.

T2 is held by no case, as the phase record says. The probe shows that a built-app case can hold it: `JSON.parse` in the page is wrapped so that each `error` message is kept back, and the kept messages are sent to the socket's listeners again once the lists give the file back.

The fix notes a change of the hold while the ask is on its way, in each of the three files. `showFiles` runs at each list the tab draws, so each list is compared.

```ts
// file-tree.ts: FolderHeld gains `moved: boolean`, "whether what holds the work item changed since that read was asked".
// askFolder sets `held.moved = false` beside `held.handHeld`, and the two literals of a new folder hold `moved: false`.
export function readRefusedFoldersAgain(): void {
  if (tree === undefined) return;
  const now = handHeldNow(tree.workItemId);
  for (const [path, held] of tree.folders) {
    if (held.handHeld !== now) held.moved = true;
    if (held.refusal !== null && held.request === null && held.moved) askFolder(path);
  }
}

// files-view.ts: FileShown gains `moved: boolean`; askFile and the two literals of `begin` set it false.
function readRefusedAgain(workItem: WorkItem, current: NonNullable<typeof tab>): void {
  readRefusedFoldersAgain();
  const { file } = current;
  if (file === null) return;
  if (file.handHeld !== workItem.handHeld) file.moved = true;
  if (file.refused && file.moved) readFileAgain(current);
}

// workflow-edit.ts: `asked` and `refused` each gain `moved: boolean`; `ask` sets it false, and takeAnswer
// writes `current.refused = { handHeld: asked.handHeld, moved: asked.moved }`.
function askRefusedAgain(current: Reading): void {
  const last = current.asked ?? current.refused;
  if (last === null) return;
  if (last.handHeld !== handHeldNow(current.workItemId)) last.moved = true;
  if (current.asked === null && last.moved) ask(current);
}
```

The cases owed: one in `apps/desktop/test/file-edit.test.ts` for the tree and the file, and one in `apps/desktop/test/workflow-edit.test.ts` for the reading. Each sends its ask before the lists tell of the absence and gives the refusal after they tell of the return. The comments that say "is no longer what it was at the ask" then say "has changed since the ask": the heads of `files-view.ts` and `workflow-edit.ts`, and the comments of `readRefusedFoldersAgain`, `readRefusedAgain` and `askRefusedAgain`. `docs/product.md` already says "has changed since". In the frame, *Scope* item 3, T2 and the fourth row of *Alternatives considered* say "differs from its value at the ask", which the orchestrator corrects.

```aicd
verdict: fixed 7a4b1981c
answer: each folder, the file and the loaders' reading now note, at each list the tab draws, that the hold differs from its value at the ask, and keep that note until the next ask, so a refusal is asked for again also where the hold went and came back while the ask was on its way. The comparison of the ask and now stands and the note is added to it, so nothing it handled is dropped: a refusal that arrives while the hold differs, one that stood as the hold changed, and one the hold did not change under, which asks nothing. The two cases named "whose refusal comes once" hold it, one in `file-edit.test.ts` for the tree and the file and one in `workflow-edit.test.ts` for the reading. A new module of the tests, `late-refusals.ts`, holds the first actor in the window: it keeps the page's asks from the daemon while the real folder goes, the daemon's lists tell of it and of its return, and only then gives the refusals. Each case is red at that line with the three files, and with each file alone, as `9f25f72b6` holds them. No loop: in the same cases the hold changes twice under each ask on its way and the refusals keep coming, and one ask follows each refusal and none follows a refusal the hold did not change under. Mutants of the note's reset, of the guard on an ask on its way, of the guard on a refusal and of the note carried to the refusal are each red; the one that asks again under a reading's ask on its way survived the first run, and `64b80bafa` turns it red with the count of the readings asked for once the last ask is answered. A list that arrives while a mouse button is down is drawn at the release, so an absence that begins and ends within one press is not noted. The sentences of the frame that said "differs from its value at the ask" now say "has changed since the ask". The sentence of `trail/phases/phase-1.md` that T2 is held by no case was true of its commit and is not true of HEAD.
location: `apps/desktop/src/renderer/files-view.ts`, `apps/desktop/src/renderer/file-tree.ts`, `apps/desktop/src/renderer/workflow-edit.ts`, `apps/desktop/test/file-edit.test.ts`, `apps/desktop/test/workflow-edit.test.ts`, `apps/desktop/test/late-refusals.ts`
```

### 2. Tab puts the keyboard in a held text that shows neither a ring nor a caret

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:625`, `apps/desktop/src/renderer/diff-editor.ts:481`, `apps/desktop/test/file-edit.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts` with the case P5 of `## Probes`; read `docs/design.md:531`, `apps/desktop/src/renderer/index.html:629`
```

Why it matters: the change makes the held text a stop of Tab, which it was not. P5 pressed Tab from "Open in editor" while a session held the work item. The keyboard stood on the text, `:focus-visible` matched, and the page computed no outline on the text or its editor and a transparent caret. So a person who walks the window by the keyboard loses sight of it at that stop. `docs/design.md`, the row "The file being edited", gives the drawing the ring under *Focused by the keyboard*. The ring was already missing on a text that takes typing, where the caret shows the place. A held text has no caret, by the same row, so nothing shows it.

The tab stop itself is a `chosen` consequence of the plan, and stays.

```css
/* A held text has no caret, so the ring says that the keyboard is in it. */
#files .cm-editor:has(.cm-content[contenteditable="false"]:focus-visible) { outline: 2px solid var(--focus); outline-offset: -2px; }
```

The rule stands after the one that takes the outline from `.cm-focused`. The snippet was not run. Whether the ring also shows on a text that a press gave the keyboard before the hold is Chromium's choice of `:focus-visible`, and either answer is within the design's row. The case of K1 to K3 then reads the outline after a Tab into the held text. The comment above `.cm-content` in `index.html` stays true. `frame/grounding.md` F11 says that the ring is drawn on no text.

```aicd
verdict: fixed 2a3a3353f
answer: a held text that matches `:focus-visible` draws the ring in `--focus`. The paste-ready rule was run and not taken as it stood: the column of numbers covered the left edge of the outline, so the ring is drawn by a layer over the text that takes no pointer. Run in the built app in the dark and the light appearance of the first theme, and looked at in a picture of each: the ring is whole after Tab. A press on the held text brings no ring. A text that had the keyboard as it turned read-only draws it, also where a press had brought the keyboard, since Chromium matches `:focus-visible` on a text that takes typing whatever brought the keyboard, as it does for the window's fields; the caret goes at that moment and the ring says where the next letter lands. A text that takes typing draws its caret and no ring, as before. The case "shows the ring round a held text" of `file-edit.test.ts` holds each of these, red with `index.html` as `9f25f72b6` holds it, and mutants of the pseudo-class, of the read-only condition and of the layer's height are each red.
location: `apps/desktop/src/renderer/index.html`, `apps/desktop/test/file-edit.test.ts`
```

### 3. Sentences that do not hold in each case, and lists that lack the addition

```aicd
severity: should
kind: unforeseen defect
location: `docs/product.md:173`, `docs/product.md:175`, `docs/product.ko.md:173`, `docs/product.ko.md:175`, `docs/architecture.md:796`, `docs/architecture.ko.md:796`, `apps/desktop/src/renderer/files-view.ts:50`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/design.md`
evidence: executed `git grep -n -F "loses the person's keyboard" -- docs agentory/threads/1798062724-a-returned-folder-gives-the-file-back`, `git grep -n "The reading is taken again" -- docs`, `git grep -n "null otherwise" -- apps/desktop/src/renderer/files-view.ts`, and the case P3 of `## Probes`; read `apps/desktop/src/renderer/files-view.ts:153`, `apps/desktop/src/renderer/workflow-edit.ts:220`
```

Why it matters: these sentences are what a person and a later agent take as the rule of the tab. The searches on the words are a sample, and the rest was found by reading each sentence the diff adds and each list that names when the tab reads or who takes the keyboard.

- **`docs/product.md:173`, "Neither loses the person's keyboard".** P3 put the keyboard on a menu of a workflow file's head and started a session's turn. The menu turned disabled, and the keyboard was on the page during the hold and after it. The menu lost it before this change too. The sentence is new and says otherwise.
- **`docs/product.md:173`, "a file with nothing unsaved that is read again meanwhile".** A file the person opens while the folder is gone is read for the first time, and its place says the refusal too. The tree now stands through the absence, so a person can press a file in it then.
- **`docs/product.md:175`, "The reading is taken again as the text changes and where the branch's head moves".** The change adds an occasion, a refused reading once the hold has changed, and the list does not name it.
- **`docs/architecture.md:796`** names who takes the keyboard when the text of the open file is replaced, and says that where a control is gone no other takes it. The sentence of a refused read now takes it from the text, and the list does not say so.
- **`apps/desktop/src/renderer/files-view.ts:50`, "null otherwise".** `takeRead` keeps `cursor` as it was, so the line stands on after the text is drawn again.

The wording that holds, in each place:

```text
docs/product.md:173
  The same holds while the worktree's folder is gone, except for a file with nothing unsaved that is
  read meanwhile, as where the branch's head moved or the person opens it. Its place then says why the
  file cannot be read, until a later read draws it. Where the keyboard was in the text, neither takes it
  from the person, so typing goes on in the text once the file can be edited again, unless the person
  moved the keyboard meanwhile.

docs/product.ko.md:173
  다만 저장하지 않은 글이 없는 파일을, 브랜치의 헤드가 움직였거나 사람이 그 파일을 열어서 그동안 읽게 되면,
  나중에 다시 읽혀 그려질 때까지 읽지 못한 까닭이 그 자리에 나옵니다. 키보드가 글에 있었다면 어느 쪽이든
  그 키보드를 빼앗지 않으므로, 그사이 사람이 키보드를 옮기지 않았다면 파일을 다시 고칠 수 있게 되었을 때
  글에 이어서 칠 수 있습니다.

docs/product.md:175
  The reading is taken again as the text changes and where the branch's head moves, and one that was
  refused also once the reason that holds the work item has changed since, and a refusal holds no save.

docs/product.ko.md:175
  글이 바뀔 때와 브랜치의 머리가 움직일 때 다시 읽고, 읽지 못했다면 작업을 붙드는 까닭이 그 뒤로 바뀌었을
  때에도 다시 읽으며, 거절은 저장을 막지 않습니다.

docs/architecture.md:796, after "or on the last line of a shorter text."
  Where that read is refused, the sentence of the refusal takes the keyboard from the text, and gives it
  the same way to the text a later read draws, where the person did not move it.

docs/architecture.ko.md:796, after the sentence that ends "마지막 줄에 섭니다."
  그 읽기가 거절되면 거절을 말하는 문장이 글의 키보드를 받아 두었다가, 사람이 키보드를 옮기지 않았다면
  나중에 읽혀 그려진 글에 같은 방식으로 돌려줍니다.

apps/desktop/src/renderer/files-view.ts:50
  and the line the cursor was on where the sentence of the last refusal took the text's place with its
  keyboard, null where none did.
```

`frame/design.md` `## Rule changes` quotes the first two in its `to:` lines, and takes an item for each other document sentence changed.

```aicd
verdict: fixed 8a1e11b27
answer: each sentence the finding names is reworded in both editions, near the wording it gives; the comment of `files-view.ts` came with `7a4b1981c`. Two differ from it: the reading's sentence is cut in two, so "a loader's refusal holds no save" is not read of a refused reading, and the architecture's says that the sentence of the refusal gives the keyboard to a text drawn for editing, since a text drawn read-only does not take it. The menu of a workflow file's head stays as it is and the sentence speaks of the text alone: a disabled menu cannot hold the keyboard, and one that keeps it while it takes no choice needs a new way of holding a menu. `changelog.md` had the same claim in "the keyboard is in a file you edit" and now says "in the text of a file". Of the finding's three searches, the first still prints the `to:` line of `frame/design.md` `## Rule changes`, which the orchestrator writes again from the documents, and the round's own record; the second prints `docs/product.md:175`, which now names the refused reading; the third prints nothing.
location: `docs/product.md`, `docs/product.ko.md`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/design.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/plan.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/frame/grounding.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/changelog.md`, `agentory/threads/1798062724-a-returned-folder-gives-the-file-back/pr.md`, `apps/desktop/src/renderer/files-view.ts`
```

## Confirmations

What matched: whether the change does what the issue asks. A file that turned read-only with the keyboard has it again and the person's own move stands, and the tree is listed again with no press, by reading `apps/desktop/src/renderer/diff-editor.ts:481`, `apps/desktop/src/renderer/files-view.ts:178` and `apps/desktop/src/renderer/file-tree.ts:55`, and by the probes P1, P2 and R2. The case of finding 1 is the exception.

What matched: whether what worked before still works. No text typed was lost and none was written while held, in P2, P5 and P6 and by reading the editor's guards on a read-only state. A refusal starts no loop: an unreadable folder was asked for no more in 7 seconds, and a folder that stayed gone was asked for once at the change of the hold and no more in 10 seconds. A refusal unrelated to the folder is asked for once at each change of the hold, and otherwise comes back at "Refresh" or a move of `changesKey`, as before.

What matched: whether the tests protect the change. The seams the diff touches are each named by a break of the phase record, except the late refusal of finding 1 and the ring of finding 2. Each new case waits for a state the page or the daemon sets before its next act.

What matched: the two reaches beyond the issue. The loaders' reading was read again by the first build with the whole tab, and is asked for on its own now, so leaving it out would keep "is gone" in the head of a file whose tree came back. The refused read behind an unsaved text gives the head "changed on disk" and leaves the text and its undo, seen in P2.

One subject: `apps/desktop/src/renderer/index.html` it is the window's one page, and the change adds one rule and its comment to the styles of the Files tab.

One subject: `apps/desktop/test/file-edit.test.ts` each of its cases, the new ones among them, acts on the edit of one file in the Files tab through one set-up.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a syllable of macOS's own Korean input source ends whole at the start of a hold | `frame/questions.md` Q1 | a person |
| Whether the screenshot run is owed. The diff touches a path the `screenshots` entry of `agentory/config.json` selects, and finding 2 adds a ring that no present view shows | `frame/plan.md` *Operational impact* | the orchestrator |
| The desktop suite, the repository-wide lint and the typecheck at this commit | `gaps.md` | the broad run |

## Probes

The probe file held the set-up of `apps/desktop/test/file-edit.test.ts` with a workflow file and a folder added to its repository. It ran in a clone at the target, from `apps/desktop`. Its first runs failed on the probe's own set-up and its way of keeping messages back, and settled nothing. The results are of the runs after those were corrected.

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_held.test.ts`, P1: nothing unsaved, the head moved while the folder was gone, the refusals given after the return | the tree listed and the file drawn, with the keyboard in the text |
| the same, P2: an unsaved text, and the file written on disk while its folder was gone | the text stood, the tree was listed, and the head said that the file changed on disk |
| the same, P3: the keyboard on a menu of a workflow file's head as a session's turn starts | the menu disabled, and the keyboard on the page during the hold and after it. The rest of P3 did not run, since its click met another element, and R1 and R2 took its place |
| the same, P4: a folder with no permission to read it, then the worktree's folder gone for 10 seconds | no ask in 7 seconds. Then one ask for each open folder and one for the file, and after the return all of them read |
| the same, P5: Tab into the held text, then a press on its last line, then a letter once free | the text had the keyboard with `:focus-visible`, no outline and a transparent caret, and the letter landed where the press was |
| the same, P6: three steps of a composed syllable, the hold, then another composition and an insertion while held | the syllable stood once, nothing was written while held, and the next letter landed after the syllable |
| the same, R1: the asks sent before the lists told of the absence, the refusals given after the return | the tree, the file and the loaders' reading still refused 8 seconds later |
| the same, R2: the loaders' ask sent while the lists said that the folder is gone, its refusal given after the return | the reading made again |
