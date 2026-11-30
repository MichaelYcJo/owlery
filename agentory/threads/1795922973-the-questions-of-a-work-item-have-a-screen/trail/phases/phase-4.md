# Phase 4: 1795922973-the-questions-of-a-work-item-have-a-screen

## What this phase found

### The frame against the tree

The frame was read at `e368e203`, the branch's head as the phase began. *Scope* item 8, *Data & interfaces* (*The protocol*, *The store*, *The window's words*) and *User scenarios* row 11 hold against that tree, with one exception. The store's `request` and `nextRequestId` already stand from phase 1 (`repositories.ts#RepositoryStore.newRequest`, and the case *keeps the request a creation hands a work item* of `test/repositories.test.ts`), so this phase adds no case to that file and runs it as the row's cell asks.

The exception is the cap. *Scope* item 8 says the daemon "refuses the creation before making anything where the worktrees would pass their cap, with "The N work items would pass the cap of C worktrees by D."". *User scenarios* row 11 says the same ("Given a cap the two would pass, it refuses before making either"). Policy states the opposite: `docs/architecture.md` *Creating a work item warns where the disk would not hold its worktree or the worktrees are at their cap, and creates it on the person's word* ends "It refuses nothing, since the person may know what they are about to remove". No operation of the design's *Rule changes* touches that section. Policy outranks the frame (`skills/implement/SKILL.md` *1. Read the documents that outrank the code first*), so the phase built no refusal. It built what that section asks of a creation of several instead: the form's warning counts every worktree the creation makes (`shared/machine.ts#planWarning`, given the count by `view.ts#planLine`), and "Create N work items" can still be pressed under it. A person who wants a refusal at the cap decides it as a rule change of that section, which is the owner's.

### Decisions made while building

- **A creation of several is answered with `done`, after the lists that hold its work items.** *Data & interfaces* names no answer for it. `workItemCreated` carries one work item and the pane the creation opened, and a creation of several opens none. The window closes the form on that `done` and stays where it was. Judged against `frame/design.md` *Scope* item 8 ("the creation opens no pane") and the protocol's `done`, which answers a request that changed what the next lists carry.
- **Every issue is read before any worktree is made.** *Scope* item 8 says the daemon makes each work item as #50 makes one. A read that `gh` refuses then makes nothing, and leaves nothing to undo. A failure at a later step names its issue in one sentence: "Issue #8 could not be handed over, so no work item was created: " followed by what failed. Judged against *Scope* item 8 ("answers with the sentence and the issue it failed at").
- **The undo of a creation is one function, `daemon.ts#undoCreation`.** `Daemon#recordPicked` already removed its own worktree and branch on a failure. A creation of several needs the same removal for each work item made before the step that failed, last made first. The removal moved out of `recordPicked` into that function, and both call it.
- **A picked issue stands under the field, and the field stays empty for more words.** *Scope* item 8 says each picked issue "stands in the field as its number and title with a button that takes it out". #50's field showed one pick as its own read-only text, so no word could be typed after a pick. The flow of *Grounding*, *The flow, against the tools of every day*, picks one issue with Return and then adds two with ⌘Return, which needs the field to take words after a pick. So the picks stand in a list under the field, `#work-item-issue-picks`, each with a quiet button "Remove". #50's built-app cases that read the field's text after a pick now read that list.
- **An issue picked is marked "Picked" in the list and joins the pick once.** *Scope* item 8 says ⌘Return "adds the highlighted issue". It does not say what ⌘Return does on an issue already picked. `view.ts#issuePick` adds no issue twice, and the row says "Picked", as the row of an issue another work item carries says so.
- **Return replaces the pick and closes the list, and ⌘Return keeps both the list and the words typed.** The person who adds with ⌘ is still choosing, so the list stays as it was, with the row just added marked.
- **One pick fills "Name" whenever the pick holds exactly one issue.** #50 filled the name at a pick. A pick of two that loses one to "Remove" is a pick of one again, so the name takes the remaining issue's title.
- **With two issues or more, the place under the name names no branch and no folder.** *Scope* item 8 hides "Name", "Branch" and "Open". The place under the name stated the plan's one branch and one folder, which none of the work items gets, so `view.ts#planLine` gives neither for a count of two or more and keeps the setup and the warning.
- **A creation of several reads no `title`, `name`, `branch` or `kind`.** `daemon.ts#checkFolder` checks the folder alone where `checkNaming` checked a title too, and the branch's type is not read. The daemon case sends a title, a name and a branch, and asserts that none was used.

### Departures in where the cases stand

- **No case is new in `test/repositories.test.ts`**, for the reason under *The frame against the tree*.
- **Phase 2's change of the creation's commit reached `test/work-item-form.test.ts` here.** Its case *lists the open issues once the Issue field has the focus* still read the commit as `issue.md` and `routing.md`. Since phase 2 the commit also holds `decisions.md`, which `gaps.md` *Not verified* named as unrun in the built app. The file failed on that line at its first run in this phase, and the case now reads the three files.
- **The counted warning is held in `test/view.test.ts` through `planLine`**, beside the warning's other cases, and not in a file of `shared/machine.ts`, which holds no case of `planWarning`.

### Seen red

- The source files of the phase set aside by `git stash push -- <files>` (`daemon.ts`, `protocol.ts`, `view.ts`, `machine.ts`, `issue-field.ts`, `renderer.ts`, `index.html`), then `git stash pop` once `git stash list` showed the top stash was this branch's:
  - `test/view.test.ts`: *picks the highlighted issue at Return in place of the pick, adds it at ⌘Return*, red at `{ act: 'pick' }` for `{ act: 'add' }` (line 5550); *names, with two issues or more picked, no branch and no folder*, red at the plan's branch (line 3352); *gives the numbers of the issues picked*, red at `issue` for `issues` (line 3141); and the four changed cases of `issueSays`, red where the old function read the empty pick as one.
  - `test/daemon-work-items.test.ts`: *hands over two issues in one creation* and *undoes a hand-over of two issues*, red where no `done` and no `error` came, since the old daemon read no `issues` and made one work item with no issue; every case that sends `issues: [7]` red with them.
- The built-app case *adds an issue to the pick at ⌘Return and at a ⌘ press* takes its red from the mutations F1 to F5 and R1 to R6 below, not from a stashed run: a run of the built app builds the whole tree, and each mutation removes the one guard its line names.

### Mutations

`agentic mutate`, after the commit `23bca237`, one command for each file with one `--replace` pair for each unit. Every verdict is `red`, except V6 at its first run:

- `view.ts`, over the view's issue, plan and fields cases: ⌘Return adds (V1), an issue joins the pick once (V2), two picks are several (V3), no branch and no folder for several (V4), the warning given the count (V5), the sentence of every closed issue picked (V6), the numbers in the order picked (V7), and Return in place of the pick (V8). V6 survived: the case picked the closed issue first, so the first issue's sentence alone held it. The case now picks an open issue first (`824ba253`), and V6 ran again red.
- `machine.ts`, over the plan cases: the room for every worktree (W1), the cap passed by the count (W2), and the sentence of the worktrees' numbers (W3).
- `daemon.ts`, over `-t "two issues|refuses an issue that is no whole number"`: an issue named twice (D1), a value that is no list (D2), two issues as several (D3), the undo of the work items made before the failure (D4), the issue named in the failure (D5), the `done` (D6), one request for every work item (D7), "clear the issues" in the direct route's refusal (D8), and each work item named by its issue's title (D9).
- `issue-field.ts`, over the whole built-app file: ⌘ given to `issueKey` (F1), ⌘ read at a press (F2), the press of "Remove" that keeps the keyboard in the field (F3), the mark "Picked" (F4), and the list that a pick in place of the pick closes (F5). F3 is the defect the case first met: without it the blur of the field redraws the button between its press and its release, and "Remove" does nothing.
- `renderer.ts`, over the whole built-app file: "Name" hidden (R1), "Open" hidden (R2), "Create N work items" (R3), "Branch" hidden (R4), the form closed at `done` (R5), and the name filled by a pick of one (R6).

### The phase boundary

Run in `apps/desktop`, one command at a time, each after `ps -axww` showed no `agentic gate`, screenshot run, vitest or built app of another worktree:

- `node scripts/test-in-electron.mjs test/repositories.test.ts test/view.test.ts`: 2 files, 724 passed, before the commit `23bca237` and again at `824ba253`.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items.test.ts`: 141 passed. The cell names the file without `OWLERY_BACKGROUND=1`; the spawn asked it for every pty file, and the file is one.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts`: first 2 failed and 17 passed, at the commit's three files and at "Remove" (above); after both were fixed, 19 passed.
- `node scripts/documents-check.mjs` from the repository's top: "The documents' leg passed: 8 documents, each with its Korean twin."

The changed files were typechecked with a tsconfig of their own that extends `apps/desktop/tsconfig.json`, over `daemon.ts`, `renderer.ts`, `issue-field.ts`, `view.ts`, `machine.ts` and the three test files, with no error. The cell's `OWLERY_BACKGROUND=1 pnpm run test:app` was not run, since the spawn excluded it (`gaps.md` *Not verified*).
