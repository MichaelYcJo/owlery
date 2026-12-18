# Review round 1: 1797602920-an-unsaved-edit-is-lost-at-quit-or-reload

```aicd
target: 0ae662fa3 against origin/release/v0.10.4
```

This is the first round, so no fact was carried from an earlier one. Every verdict below was reached at `0ae662fa3`. The round read the code in the branch's worktree. It ran its probes and its break in `<clone>`, a `git clone --no-local` of the branch at `0ae662fa3` in the round's scratch directory, with the dependencies installed there by `pnpm install --frozen-lockfile`. The two merges of the base in the range, `5a339f128` and `3013abd75`, show no hunk resolved by hand (`git show --remerge-diff` printed none for either).

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` named one file, `apps/desktop/src/renderer/renderer.ts`, at 909 lines against 902 at the merge base. Its line is under `## Confirmations`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed one line: `unasserted apps/desktop/test/unsaved-edit-kept.test.ts:404`, the case that hands the same text over again after an undo. The case stands. It holds no `expect`, but it asserts through `kept` and `noneKept` (`apps/desktop/test/unsaved-edit-kept.test.ts:96-103`), which wait through `until` and throw where the daemon never keeps the text or never lets it go. Its title's behaviour is the check in `apps/desktop/src/renderer/unsaved-edits.ts:111` that takes no answer as kept while a letting go is on its way. Without that check the second hand-over compares equal to the stale kept text and is never sent, so `kept` times out. Phase 2 records the break "a kept answer taken during a letting go" as red under this file, which this round read as a claim.

## Findings

### 1. An archive whose removal git refused after removing part of the folder leaves the work item archived with its unsaved edit kept, and so does an archive that a daemon's start completes

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-archive.ts:294`, `apps/desktop/src/daemon/daemon-archive.ts:190`, `apps/desktop/test/daemon-unsaved-edits.test.ts`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_archive_part.test.ts` in `<clone>/apps/desktop`, at the target and again with the fix below applied; executed `git grep -n "archivedAt: [^n]" -- apps/desktop/src/daemon`; read `apps/desktop/src/daemon/daemon-archive.ts:173-197`, `apps/desktop/src/daemon/daemon-archive.ts:224-257`, `apps/desktop/src/daemon/daemon-archive.ts:271-298`, `apps/desktop/src/daemon/daemon-unsaved-edits.ts:63-69`, `apps/desktop/src/daemon/daemon-wiring-changes.ts:28`, `apps/desktop/src/daemon/daemon.ts:233-240`
```

Why it matters: `frame/design.md` U7 promises that the daemon keeps no edit of a work item once it was archived. The rule this change adds to `docs/architecture.md` *State lives in three places* says the same: "The edit goes ... with a work item that is archived or deleted." Two paths make a work item archived and never let its edit go.

- **An archive that removed part of the folder.** `removing` catches git's refusal and, where the store stands, marks the work item archived and sends the lists (`apps/desktop/src/daemon/daemon-archive.ts:294`). Then it throws. `archiveWorkItem` catches the throw and answers with the error, so the letting go at `apps/desktop/src/daemon/daemon-archive.ts:244` never runs. The probe ran this path in the built daemon with a git stand-in that removes `README.md` and refuses. The archive answered "Git removed the folder in part: ...". The lists then carried the work item in `archived` with `unsavedEdit: "README.md"`, the store's file `unsaved-edits/1.json` still stood, and `readUnsavedEdit` gave the edit back whole.
- **An archive that a daemon's start completes.** Where a daemon ended after an archive's store stood and before the work item stood archived, the next start's `recover` marks it archived (`apps/desktop/src/daemon/daemon-archive.ts:190`). The subject's own sweep of archived work items runs in its constructor (`apps/desktop/src/daemon/daemon-unsaved-edits.ts:63-69`). That constructor is built synchronously in `wireChanges` (`apps/desktop/src/daemon/daemon.ts:237`), and `recover` sets `archivedAt` only after `await recoverStores(...)`, so the sweep never sees that work item archived. The probe's second case wrote that state: the store of a done archive, `archivedAt` set back to null in `repositories.json`, and an edit's file. After the start, the lists carried the work item archived with `unsavedEdit: "README.md"`, the file stood, and the read gave the edit back.

In both cases, the text of the edited file, possibly an ignored file such as `.env`, stays in the run folder of a work item whose folder is gone. The lists name an edit for an archived work item. A restore later brings the edit back, which U7 says an archive lets go. The next start's sweep removes the file, because by then `archivedAt` is set.

Phase 1's account claimed: "The archive lets the edit go once the work item stands archived in the store ... An archive that fails before that keeps the edit" (`trail/phases/phase-1.md:16`). At `apps/desktop/src/daemon/daemon-archive.ts:294` the archive fails after the work item stands archived in the store, and it keeps the edit.

The class is every place that marks a work item archived. `git grep -n "archivedAt: [^n]" -- apps/desktop/src/daemon` lists the writes of a time to `archivedAt` through `setWorkItem`. It prints `apps/desktop/src/daemon/daemon-archive.ts:190`, `:242` and `:294`, and only `:242` is followed by the letting go. The search lists the writes in that spelling, and a write spelt otherwise would escape it. A read of `apps/desktop/src/daemon/repositories.ts:581` found that `setWorkItem` is the store's one writer of the field.

The fix lets the edit go at the two other writes. `letGoUnsavedEdit` on a work item that holds no edit does nothing (`apps/desktop/src/daemon/unsaved-edits.ts:142-147` returns false), and it touches no OS boundary beyond the removal of the store's own file, which `UnsavedEditsSubject.letGo` already logs where it fails. With this diff applied in `<clone>`, both probe cases printed `unsavedEdit: null`, no file, and a read of `null`:

```diff
--- a/apps/desktop/src/daemon/daemon-archive.ts
+++ b/apps/desktop/src/daemon/daemon-archive.ts
@@ recover
         if (held.item.archivedAt === null || held.item.ports !== null) this.store.setWorkItem(manifest.id, { archivedAt: held.item.archivedAt ?? manifest.archivedAt, ports: null });
+        // The subject's sweep at the daemon's start ran before this read archived the work item, so its edit goes here (U7).
+        this.letGoUnsavedEdit(manifest.id);
       }
@@ removing
       if (!existsSync(store)) this.stores.delete(id);
-      else if (this.store.setWorkItem(id, { archivedAt: manifest.archivedAt, ports: null })) this.broadcastInbox();
+      else if (this.store.setWorkItem(id, { archivedAt: manifest.archivedAt, ports: null })) {
+        // The work item stands archived with part of its folder gone, so its edit goes as at a whole archive (U7).
+        this.letGoUnsavedEdit(id);
+        this.broadcastInbox();
+      }
       throw error;
```

The regression case belongs in `apps/desktop/test/daemon-unsaved-edits.test.ts`. It hands an edit over and archives with a folder removal under a git stand-in that removes one file and refuses, as the first case of `apps/desktop/test/daemon-archive.test.ts` does. Then it reads that the lists carry `unsavedEdit: null` for the archived work item, that the store's file is gone, and that a read gives `null`. A second part writes the state of an archive the daemon's end cut, as the probe's second case does, and reads the same after the next start. The probe file `<clone>/apps/desktop/test/test_tmp_archive_part.test.ts` holds both setups with the helpers `repositoryWithSetup`, `withWorkItem`, `archivePlanOf`, `answerTo`, `withWork`, `standIn` and `asked`, each of which the probe imported and ran.

```aicd
verdict: fixed 56b521187
answer: Both writes of a time to `archivedAt` that the letting go did not follow now let the work item's edit go: `apps/desktop/src/daemon/daemon-archive.ts#ArchiveSubject.removing`, where git removed the folder in part, calls `letGoUnsavedEdit` before it sends the lists, and `#ArchiveSubject.recover` calls it for each work item a store belongs to, after its `setWorkItem`, as the round's diff gave them; neither adds a unit. The class is every write of `archivedAt` to the store, listed by its one writer: `git grep -n "setWorkItem(" -- apps/desktop/src` lists each call, and of those only `daemon-archive.ts` writes `archivedAt` (`daemon-work-items.ts#setWorkItem` takes only the fields `work-item-setting.ts#settingTaken` gives, which hold no `archivedAt`). Its members are `daemon-archive.ts:192` (`recover`, now followed by the letting go), `:244` (`archiveWorkItem`, followed by it before this pass), `:296` (`removing`, now followed by it), and `:329` and `:378`, which set `archivedAt` to null at a restore and owe none. The finding's own search, `git grep -n "archivedAt: [^n]" -- apps/desktop/src/daemon`, run again after the fix, prints `daemon-archive.ts:190`, `:244` and `:296`, each followed within two lines by `letGoUnsavedEdit` (`git grep -n -A2` showed `:192`, `:246` and `:298`), and three lines that write no work item: `daemon-chain-start.ts:580` and `last-look.ts:208` copy the field into a message, and `worktree-archive.ts:311` writes a store's manifest. The case `apps/desktop/test/daemon-unsaved-edits.test.ts` "lets a work item's edit go where git removed its folder in part at an archive, and where a daemon's start archives a work item ..." holds both paths. It was seen red against the code before the fix: `agentic red --from a4763e051 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts -t \"git removed its folder in part\"'" apps/desktop/src/daemon/daemon-archive.ts` printed `agentic red: red (exit 1 with the paths as a4763e051 holds them, exit 0 at HEAD 56b521187; 0 of 1 paths did not stand at a4763e051, and 0 files of HEAD's were taken out; 5.1s)`, failing at `expected 'README.md' to be null`. Each of the two calls was broken alone with `agentic mutate apps/desktop/src/daemon/daemon-archive.ts --replace <recover's call> "" --replace <removing's call> <nothing> --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts" --cwd apps/desktop --out <scratch>/mutants-daemon-archive`, which printed `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.2s)`; mutant 1 (recover) failed at `test/daemon-unsaved-edits.test.ts:200` and mutant 2 (removing) at `:185`, each `expected 'README.md' to be null`, so each failing line is the read after its own path. No mutant survived. `recover` runs at each daemon's start, so the runs on the real path of U2 and U3 cover it: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/unsaved-edit-kept.test.ts`, in `apps/desktop` at `56b521187`, exited 0 with `Tests  18 passed (18)`, the restart of the daemon (U3), the daemon killed under the page (U3, U9) and the quit and new start of the app (U2) among them. The change touches no seam of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*: it splits no module and removes, moves or narrows no case. The sentence of `trail/phases/phase-1.md:16` "An archive that fails before that keeps the edit" was false of its own commit, since the archive at `removing` failed after the work item stood archived and kept the edit; this pass writes no phase record, and HEAD now lets the edit go at that failure.
```

### 2. No case holds U14's second half: the subject's two checks of the daemon's close can be removed and every case passes

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-unsaved-edits.ts:78`, `apps/desktop/src/daemon/daemon-unsaved-edits.ts:87`, `apps/desktop/test/daemon-unsaved-edits.test.ts`
evidence: executed, in `<clone>/apps/desktop`, `node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts test/unsaved-edits.test.ts` with both checks removed (13 passed), and `node scripts/test-in-electron.mjs test/test_tmp_closed.test.ts` with both checks removed (failed) and at the target (passed); executed `git grep -n -e "isClosed" -e "after the close" -e "after its close" -e "no answer" -- apps/desktop/test/daemon-unsaved-edits.test.ts apps/desktop/test/unsaved-edits.test.ts apps/desktop/test/unsaved-edit-kept.test.ts` (no line); read `gaps.md:12`
```

Why it matters: `frame/design.md` U14 promises that a hand-over under way at the daemon's close leaves the file whole, "and no answer is sent after the close". `UnsavedEditsSubject.answer` keeps that promise with two checks of `isClosed`, one before the request is handled and one before the answer is sent (`apps/desktop/src/daemon/daemon-unsaved-edits.ts:78` and `:87`). The round removed both in `<clone>` and ran the two files that hold the store and the subject: all 13 cases passed. So a later edit can drop either check and nothing fails.

`gaps.md` *Not done* claims that "no case can watch for one", since the daemon's close ends each client's socket. That holds for a case that watches a socket. It does not hold for a case that builds the subject with its own `isClosed` and `send`, which `UnsavedEditsUses` takes by name. The case below failed in `<clone>` with both checks removed, at `expected [ [ { …(3) } ], 'README.md' ] to deeply equal [ [], 'README.md' ]`, and passed at the target.

The case goes in `apps/desktop/test/daemon-unsaved-edits.test.ts`, which already imports `ServerMessage`, `UnsavedEdit`, `ENV` and `README`. It needs these imports beside them:

```ts
import type { WebSocket } from "ws";
import { UnsavedEditsSubject } from "../src/daemon/daemon-unsaved-edits";
import type { Held } from "../src/daemon/repositories";
import { UnsavedEditStore } from "../src/daemon/unsaved-edits";

  it("does nothing at a request that arrives after the daemon's close, and sends no answer made after it (U14)", () => {
    let closed = false;
    const sent: ServerMessage[] = [];
    const edits = new UnsavedEditStore(undefined);
    const held = { item: { id: 1, archivedAt: null } } as unknown as Held;
    const subject = new UnsavedEditsSubject({
      store: { workItem: (id) => (id === 1 ? held : undefined) },
      edits,
      isClosed: () => closed,
      send: (_socket, message) => void sent.push(message),
      // The close lands while the hand-over is answered: after the store took the edit, and before the answer goes.
      broadcastInbox: () => {
        closed = true;
      },
    });
    const socket = {} as WebSocket;
    subject.keepUnsavedEdit(socket, { type: "keepUnsavedEdit", requestId: 1, workItemId: 1, ...README });
    expect([sent, edits.pathOf(1)]).toEqual([[], "README.md"]);
    subject.keepUnsavedEdit(socket, { type: "keepUnsavedEdit", requestId: 2, workItemId: 1, ...ENV });
    subject.dropUnsavedEdit(socket, { type: "dropUnsavedEdit", requestId: 3, workItemId: 1 });
    subject.readUnsavedEdit(socket, { type: "readUnsavedEdit", requestId: 4, workItemId: 1 });
    expect([sent, edits.pathOf(1)]).toEqual([[], "README.md"]);
  });
```

The item of `gaps.md` *Not done* that says U14's second half has no case then no longer holds, and the fix pass removes it in the same commit.

```aicd
verdict: fixed 56b521187
answer: The round's case stands in `apps/desktop/test/daemon-unsaved-edits.test.ts` as "does nothing at a request that arrives after the daemon's close, and sends no answer made after it (U14)", as the round wrote it, with its four imports; the file's opening comment now says the case calls the subject with a close of its own, since the close ends each client's socket. The case holds code that stood before this pass and passes against it, so its red is contract rule 15's, with each guard removed alone: `agentic mutate apps/desktop/src/daemon/daemon-unsaved-edits.ts --replace <the check before the request is handled> "" --replace "if (!this.uses.isClosed()) this.uses.send(socket, message);" "this.uses.send(socket, message);" --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts test/unsaved-edits.test.ts" --cwd apps/desktop --out <scratch>/mutants-daemon-unsaved-edits` printed `agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.6s)`. Mutant 1, the check before the request, failed at `test/daemon-unsaved-edits.test.ts:270` with `expected [ [], null ] to deeply equal [ [], 'README.md' ]`, the drop after the close taking the edit; mutant 2, the check before the answer, failed at `:266` with `expected [ [ { …(3) } ], 'README.md' ] to deeply equal [ [], 'README.md' ]`, the answer sent after the close. No other case failed under either, and no mutant survived. The item of `gaps.md` *Not done* that said no case can watch for an answer after the close is removed, and the section now reads `nothing`, so the fix went to `gaps.md` too, a path the finding names only in its evidence.
location: `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/gaps.md`
```

### 3. The rule of the daemon's store and the rule of editing each state when a kept edit goes, so the fact has two homes

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/design.md:110`, `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/design.md:129`, `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/design.md:134`, `docs/architecture.md:352`, `docs/architecture.ko.md:352`
evidence: executed `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.10.4 --root <root> --worktree`, `<plugin>` being the plugin's root; executed `git grep -n -F "The edit goes when the person saves or discards it, and with a work item that is archived or deleted." -- docs agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload` and `git grep -n -F "사람이 저장하거나 버릴 때, 그리고 작업 항목을 보관하거나 삭제할 때 함께 사라집니다" -- docs agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload`; read `docs/product.md:163`, `docs/product.ko.md:163`
```

Why it matters: the chain check printed two notices at the frame's `## Rule changes`:

> agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/design.md:110  this `to` repeats a passage of `docs/architecture.md`: 7 of its runs of 15 words stand there, one of them "edit. the edit goes when the person saves or discards it, and with a work"

> agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/design.md:129  this `to` repeats a passage of `docs/product.md`: 8 of its runs of 15 words stand there, one of them "edit. the edit goes when the person saves or discards it, and with a work"

Phase 3 wrote both operations, so both documents now keep the passage. The English search printed `docs/product.md:163`, `docs/architecture.md:352` and the frame's lines 110 and 129. The Korean search printed `docs/architecture.ko.md:352`, `docs/product.ko.md:163` and the frame's lines 120 and 134. In each edition, the rule of editing and the rule of the store both end with the sentence that the edit goes when the person saves or discards it and with a work item that is archived or deleted. `skills/core/SKILL.md` *The rule a mechanism is kept against* gives a fact one source, and every other place links to it. Here the next change of when an edit goes would have to find and amend both rules, each under its own `check:` line. The rule of editing is the home of what a person sees, so the rule of the store keeps the file's lifetime by a link. The searches are a sample of the statements of this fact, since a sentence that says it in other words escapes them. A read of both rules found no other such sentence.

Replace the last sentence of the added rule in `docs/architecture.md:352` and of the `to` at `frame/design.md:129` with:

```markdown
The file goes with the edit, at the acts `docs/product.md` *File explorer and editor* names.
```

Replace the last sentence of the added rule in `docs/architecture.ko.md:352` and of the Korean `to` at `frame/design.md:134` with:

```markdown
파일은 수정과 함께 사라지고, 언제 사라지는지는 `docs/product.ko.md` *파일 탐색기와 편집기*가 말합니다.
```

The rule of editing, `docs/product.md:163` and `docs/product.ko.md:163`, and its `to` values at `frame/design.md:110` and `:120` stay as they stand. The frame's two `to` values of the store's rule change by a correction row of `frame/plan.md` *Judgments of the run*, which the orchestrator writes, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives a change of a committed frame. After the edit, the chain check prints neither notice for that sentence. Where it still prints a notice for another run the two rules share, the fix pass weighs that run the same way.

```aicd
verdict: fixed 56b521187
answer: The last sentence of the store's rule in `docs/architecture.md` *State lives in three places* now reads "The file goes with the edit, at the acts [docs/product.md *File explorer and editor*](product.md#file-explorer-and-editor) names.", and in `docs/architecture.ko.md` *상태는 세 곳에 둡니다* "파일은 수정과 함께 사라지고, 언제 사라지는지는 [docs/product.ko.md *파일 탐색기와 편집기*](product.ko.md#파일-탐색기와-편집기)가 말합니다." The words are the round's; the pass wrote each reference as a link, the form the other cross-document references of both editions take, where the round wrote it as a path in code. The rule of editing, `docs/product.md:163` and `docs/product.ko.md:163`, stands as it was. The finding's searches, run again after the fix: `git grep -n -F "The edit goes when the person saves or discards it, and with a work item that is archived or deleted." -- docs agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload` prints `docs/product.md:163`, the home that stays, `frame/design.md:110`, the `to` of that home, `frame/design.md:129`, and `trail/rounds/round-1.md:112`, this finding's own evidence; the Korean search prints `docs/product.ko.md:163`, `frame/design.md:120`, `frame/design.md:134` and `trail/rounds/round-1.md:112`. `frame/design.md:129` and `:134` stand because the `to` values of the store's rule are the orchestrator's to correct with a correction row of `frame/plan.md` *Judgments of the run*: each `to`'s last sentence is now the one above for its edition. `chain_check.py --baseline origin/release/v0.10.4 --root <root> --worktree` run after the fix still prints both notices, at `frame/design.md:110` and `:129`, since the check reads the frame's `to` at `:129` as a passage of the policy in force; a correction row changes no text of `frame/design.md`, so the orchestrator reads whether they stand after its row. The searches are a sample of the statements of the fact, as the finding says, and a read of the range's hunks and of `git grep -n -e "archived or deleted" -- apps docs <the work item's directory>` found no other statement the rewording leaves false.
```

## Confirmations

What matched: the change does what #1205 asks, by the issue's first way. The window hands the whole text to the daemon after each change of an unsaved text (`apps/desktop/src/renderer/file-edit.ts:241-266`, `apps/desktop/src/renderer/unsaved-edits.ts:69-73`). The daemon answers only once the work item's file of `unsaved-edits/` is written whole through a partial file and a rename with the mode `0o600` (`apps/desktop/src/daemon/unsaved-edits.ts:132-139`, `apps/desktop/src/daemon/whole-file.ts:25-38`). The lists name the path (`apps/desktop/src/daemon/daemon-work-items.ts:552`). After a load, the tab "Files" takes its mark from the lists (`apps/desktop/src/renderer/file-edit.ts:108-111`), and the tab reads the kept edit back and draws it unsaved (`apps/desktop/src/renderer/files-view.ts:72-134`, `apps/desktop/src/renderer/file-edit.ts:200-214`). The daemon outlives a quit of the app, and its store is read at each start (`apps/desktop/src/daemon/unsaved-edits.ts:63-82`), so a reload, a quit and a restart each bring the edit back, short of what was typed after the last answered hand-over. `docs/product.md` *File explorer and editor* and its Korean edition now say this in place of the sentence that the three ends lose the edit, which is the issue's second *Done when* item. Read.

What matched: what worked before still works. The page still holds the edit of a tab that is away with its drawing and history (`apps/desktop/src/renderer/file-edit.ts:449-461`). `dropEdit` lets an unsaved edit go at the daemon only where the tab drops it. The round followed each caller: `drawEdited` for another file, reached only through `askBeforeOpening`'s dialog; `drawFile` for a file that is refused, gone or waiting, where a refused or textless read of an unsaved file never redraws (`apps/desktop/src/renderer/files-view.ts:265-283`, `apps/desktop/src/renderer/file-edit.ts:366-377`); and `drawTakenBack`, where the page holds no edit. `editTakes` keeps its three answers, and its only change reads a missing base as a changed disk. The ends of the window, `endDaemon` and the update's `restart`, keep their order after the bounded wait of `beforeEnd`, which settles at the answers or at 3,000 ms and never rejects (`apps/desktop/src/renderer/view/unsaved-edits.ts:52-57`, `apps/desktop/src/renderer/removal.ts:458-471`, `apps/desktop/src/renderer/update.ts:91-96`). Read.

What matched: the tests protect the change, except for the two gaps of the findings above. The diff splits no module and removes, moves or narrows no case's behaviour: the changed cases of `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts` and `apps/desktop/test/daemon-run.ts` add the new field and assert everything they asserted before. So it touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, and the round owed no break of its own. The wiring calls the change adds are held by the build's breaks in `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, which this round read as claims. The round's own run of the guard break in finding 2 is the one place it found a guard no case fails on.

One subject: `apps/desktop/src/renderer/renderer.ts` still holds the window's connection, its screens and the table that takes each kind of the daemon's messages to its handler; the change adds one import, three entries of that table and one line of its refusal entry, which route the new answers to `apps/desktop/src/renderer/unsaved-edits.ts`, as *Scope* item 3 asks.

## Nits

| What differs | Location |
|---|---|
| The cell of phase 3 says "No run of this phase is the orchestrator's", while `gaps.md` *Not verified* gives the orchestrator two runs of that phase's ends: the restart into an update through Electron's updater, and "Quit Owlery Completely…" with an unsaved edit. | `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The cost of a hand-over of the whole text after each change of a text near the bound of 2 MiB: the renderer builds the whole text at each change, and the daemon writes it whole at each answered hand-over. The `chosen` row says `docs/architecture.md` *Memory design* has the cost measured after the build, and no phase record shows a measurement. The round measured nothing. | `agentory/threads/1797602920-an-unsaved-edit-is-lost-at-quit-or-reload/frame/plan.md` *Alternatives considered*, the row of the hand-over while the person types | the orchestrator |
| The suite as a whole, the repository-wide lint and the typecheck at the target: `unverified`. The round ran only its probes and its break. | the broad run of `node scripts/gate.mjs` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_archive_part.test.ts`, in `<clone>/apps/desktop` at `0ae662fa3` | 2 passed. The archive that removed part of the folder answered "Git removed the folder in part: fatal: refused by the stand-in ...", and the lists then carried the work item archived with `unsavedEdit: "README.md"`, its store's file standing, and a read giving the edit back. After a start whose `recover` archived the work item, the lists carried it archived with `unsavedEdit: "README.md"`, the file standing, and the read giving the edit back. |
| The same command with finding 1's diff applied to `apps/desktop/src/daemon/daemon-archive.ts` in `<clone>`, then restored | 2 passed. Both cases printed `unsavedEdit: null`, no file, and a read of `null`. |
| `node scripts/test-in-electron.mjs test/daemon-unsaved-edits.test.ts test/unsaved-edits.test.ts`, in `<clone>/apps/desktop`, with both `isClosed` checks of `apps/desktop/src/daemon/daemon-unsaved-edits.ts` removed | 13 passed, none failed: no case fails on the break. |
| `node scripts/test-in-electron.mjs test/test_tmp_closed.test.ts`, in `<clone>/apps/desktop`, holding finding 2's case, with both checks removed and then with the file restored to the target | Failed with the checks removed, at `expected [ [ { …(3) } ], 'README.md' ] to deeply equal [ [], 'README.md' ]`. 1 passed at the target. |
