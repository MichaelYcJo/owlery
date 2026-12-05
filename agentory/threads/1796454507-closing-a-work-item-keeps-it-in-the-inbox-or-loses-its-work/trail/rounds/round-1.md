# Review round 1: 1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work

```iadd
target: 55662378 against origin/release/v0.5.0
```

The round reviews the branch at `55662378` against `origin/release/v0.5.0` at `72df6b26`, the merge base. It read the work item's `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole, the four phase records, issue #60, the diff of every path under `apps/desktop/`, and the resolution of the merge `35791388` (`git show --remerge-diff 35791388`). No earlier round exists, so no fact was carried from one: every coordinate below was opened at the target.

The builders' account was read as claims. Phase 4 claims `daemon-repositories.ts#RepositoriesSubject.mergeBase` needs no `taken`: `apps/desktop/src/daemon/daemon-repositories.ts:323-334` reads `defaultBase`, `remoteBases`, `localBases` and `defaultBranch` of the plan and never its folder, so the claim holds. Phase 3 claims no built-app case now archives at the menu's press with no dialog: that holds, and it is judged under *Confirmations*. Phase 4 claims `Daemon.listen` waits for the start's read of the stores: it does, at `apps/desktop/src/daemon/daemon.ts:644`, and finding 3 is what that wait costs. `gaps.md` *Not done* asks whether an intent-to-add entry needs a case: finding 5.

## Findings

### 1. A daemon's start, and a restore, force-remove any worktree git lists at the folder of a finished archive, with the person's files in it

```iadd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/worktree-archive.ts:424`, `apps/desktop/src/daemon/worktree-archive.ts:431-433`, `apps/desktop/src/daemon/worktree-archive.ts:494`, `apps/desktop/src/daemon/worktree-archive.ts:335-347`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:113`, `apps/desktop/test/worktree-archive.test.ts`
evidence: executed `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_archive_probe.test.ts` in the round's clone at 55662378, case A (`## Probes`); read `apps/desktop/src/daemon/worktree-archive.ts:335-347`, `apps/desktop/src/daemon/worktree-archive.ts:415-425`, `apps/desktop/src/daemon/worktree-archive.ts:431-433`, `apps/desktop/src/daemon/worktree-archive.ts:467`, `apps/desktop/src/daemon/worktree-archive.ts:494`, `apps/desktop/src/daemon/worktree-loss.ts:161-165`
```

Why it matters: `removeArchived` writes the mark `removing` before git removes the folder and never takes it away (`worktree-archive.ts:336`), as H5 states ("kept until the store goes", `frame/design.md:113`). So the store of every archive that ended holds `removing` and not `restoring`, the same marks as a removal the daemon's end cut. Three places read that pair as a cut removal:

- At every start, `recoverStores` runs `removeWorktree(manifest.repo, manifest.worktree, true)` for each such store (`worktree-archive.ts:424`). `removeWorktree` removes, with `git worktree remove --force`, whatever linked worktree git lists at that folder (`worktree-loss.ts:161-165`).
- `leftByStore` takes any linked worktree at the folder as one a cut step left wherever `removing` stands (`worktree-archive.ts:431-433`). So `planRestore` does not block (`worktree-archive.ts:467`).
- `restoreFromStore` then force-removes that worktree before it adds its own (`worktree-archive.ts:494`).

A worktree that nobody's archive left can stand there. The person may add one by hand with `git worktree add` at the path a conversation of theirs ran in. A daemon of an earlier build, which `frame/plan.md` *Operational impact* names, reads no store and passes no `taken`, so it gives that path to a new work item of the same title. The probe made the first case: after a finished archive it added a worktree on a branch of its own at the folder and wrote `mine.txt` in it. The restore's plan came back with `blocked` null, and one start removed the folder and `mine.txt`, unnamed. That breaks the row *Restore refused* ("the folder's path now holds a file or folder that no cut step of the store left ... a restore is refused with that sentence, and nothing changes"), the row *Nothing goes unnamed*, Done when 5 of #60, and `docs/product.md` *What we deliberately don't do* ("Owlery deletes nothing of a person's work without that person's word"). *Scope* item 10 asks the start to remove "what is left of the folder", which the code cannot tell from a new worktree, because H5 gives the store no mark of a removal that ended.

The fix adds a mark that a removal ended, so the start and the restore read `removing` as a cut removal only without it. That adds a file to the store H5 lists, so H5 and *Scope* item 10 need a fold, which the fix pass names to the orchestrator. The case belongs in `apps/desktop/test/worktree-archive.test.ts`.

```ts
// apps/desktop/src/daemon/worktree-archive.ts, beside REMOVING and RESTORING:
/** Written once git has removed the folder whole: a store that holds it left no worktree, so a worktree git lists at its folder is no step of the store's. */
const REMOVED = "removed";

// removeArchived: after the try/catch, once git removed the folder whole.
export async function removeArchived(store: string, manifest: Manifest, held: string): Promise<void> {
  await writeFile(join(store, REMOVING), "");
  try {
    await removeWorktree(manifest.repo, manifest.worktree, true);
  } catch (error) {
    // ...unchanged...
  }
  await writeFile(join(store, REMOVED), "");
}

// recoverStores, in place of line 424: only a removal that did not end is ended.
if (removing && !restoring && !existsSync(join(store, REMOVED))) await removeWorktree(manifest.repo, manifest.worktree, true).catch(() => undefined);

// leftByStore: a cut restore, or a removal that did not end, left the worktree.
function leftByStore(store: string, listed: string, worktree: string): boolean {
  const cutRemoval = existsSync(join(store, REMOVING)) && !existsSync(join(store, REMOVED));
  return (existsSync(join(store, RESTORING)) || cutRemoval) && linkedAt(listed, worktree) !== undefined;
}
```

```ts
// apps/desktop/test/worktree-archive.test.ts, in "the store of an archive that removes a work item's folder":
it("leaves a worktree the person made at the folder of a finished archive: the restore's plan is blocked, and a start removes nothing", async () => {
  const made = repository();
  const place = await worktreeWithWork(made);
  const store = join(made.archives, "7");
  const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
  const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
  await removeArchived(store, manifest, read.held);
  git(made.repo, "worktree", "add", "--quiet", "-b", "mine", place.worktree);
  writeFileSync(join(place.worktree, "mine.txt"), "the person's own work\n");
  expect((await planRestore(store, manifest)).blocked).toBe(`${place.worktree} holds a file or folder now, so the worktree cannot come back there.`);
  expect(await recoverStores(made.archives)).toEqual({ stores: [manifest], unread: [] });
  expect(readFileSync(join(place.worktree, "mine.txt"), "utf8")).toBe("the person's own work\n");
});
```

```iadd
verdict: fixed 5ec0cbc2
answer: `removeArchived` now writes the empty file `removed` into the store once git removed the folder whole, and the two readers of a cut removal take `removing` as one only without it: `recoverStores` gives a removal to end only for a store holding `removing` and neither `restoring` nor `removed`, and `leftByStore` reads a cut removal the same way, so a worktree git lists at the folder of a finished archive blocks the restore's plan with the sentence of the row *Restore refused*, and no start removes it. The third place, `restoreFromStore`, is reached only through `daemon-archive.ts#ArchiveSubject.restoreRemoved`, which reads `planRestore` in the same queued step and refuses a blocked plan, so it is not changed. The fix adds a guard and replaces no mechanism. The case `apps/desktop/test/worktree-archive.test.ts` "leaves a worktree someone made at the folder of an archive whose removal ended" was seen red against the code before the fix at its line on `planRestore`'s `blocked` (null received). `agentic mutate` over `worktree-archive.ts` turned red each of the mutants that writes no `removed`, drops it from the start's condition, and drops it from `leftByStore` (10 mutants of the file, 10 red, none survived). The mark is a unit the frame does not name: the orchestrator's prompt had this pass build it and fold the frame after, which `skills/implement/fix-pass.md` *A fix that needs a unit the frame does not name waits for the fold* orders the other way round. What the fold must now state: H5 lists "the empty file `removed`, written once git removed the folder whole and kept until the store goes"; *Scope* item 10 has the start end a removal only of a store that holds `removing` and neither `restoring` nor `removed`, and takes a worktree git lists at the folder of a store holding `removed` for no step of the store's, which the restore's plan blocks and nothing removes. `trail/phases/phase-1.md` line 17 ("ends the removal where `removing` stands alone") is false of HEAD, where the start ends it only where `removed` and `restoring` are absent too, after the daemon listens (finding 3).
```

### 2. The two new dialogs and the delete dialog's new head reach `docs/design.md` only at the settle, which principle 8 forbids

```iadd
severity: must
kind: acted-on record
location: `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:149-158`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:199-214`, `docs/design.md:483`, `docs/design.ko.md:483`
evidence: executed `git diff --stat origin/release/v0.5.0..55662378 -- docs`, which printed nothing; read `docs/design.md:18`, `docs/design.ko.md:18`, `docs/design.md:483`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:149-158`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:199-214`, `apps/desktop/src/renderer/view/removal.ts:219-221`
```

Why it matters: `docs/design.md` principle 8 (line 18, since #178) reads "The pull request that draws the form writes its row, in both editions of this document, and leaves none to the release's settle: a row the settle writes arrives after the form shipped, and by then another work item may have rewritten the row it was to change." This pull request draws the archive dialog, the restore dialog, the line's "Folder removed" and a new head of the delete dialog. The diff changes no file under `docs/`. `## Rule changes` holds those forms as four `add` operations (rows of *The archive dialog* and *The restore dialog*, in both editions) and two `change` operations of the delete dialog's row, which the settle would write. The settle, acting on them, writes the rows after the forms shipped, the case the principle forbids. The rows' text also needs two corrections against the code. `archiveAsks` opens the dialog where a session waits for the machine too (`view/removal.ts:219-221`), and the row says "runs". The restore dialog says what the setup copies before its command, and the row does not name that sentence.

The fix writes the six rows into `docs/design.md` and `docs/design.ko.md` in this pull request, and removes the six operations from `## Rule changes`. The `## Rule changes` operations of `docs/product.md` and `docs/architecture.md` stay for the settle.

```text
docs/design.md, Components and their states:
- In the row "The delete dialog", replace
    A section that would hold the branch and the folder names them in its head: "The branch and the folder removed from disk".
  with the `to` of frame/design.md:153.
- After the row "The delete dialog", add the row of frame/design.md:202 (The archive dialog), with
    "or where a session or the chain of the work item runs"
  read as
    "or where a session of the work item runs or waits for the machine, or its chain runs",
  and the row of frame/design.md:206 (The restore dialog), with this sentence before "The setup's command stands last":
    "Where the main checkout holds a `.worktreeinclude`, a sentence says the setup copies the ignored files it names from the main checkout, and where a command stands, "Then runs:" follows it."
docs/design.ko.md, 부분과 그 상태: the same three edits, from frame/design.md:158, :210 and :214, the first row's opening condition read as
    "작업의 세션이 돌거나 기계를 기다리거나 체인이 돌 때".
frame/design.md ## Rule changes: remove the operations at lines 149-158 and 199-214.
```

```iadd
verdict: fixed 7ea26960
answer: Both editions of the design document now hold the forms in this pull request: the delete dialog's row names "The branch and the archive's folder removed from disk", and the rows "The archive dialog" and "The restore dialog", with the two corrections the finding names (the archive dialog opens where a session of the work item runs or waits for the machine, or its chain runs, as `view/removal.ts#archiveAsks` decides, and the restore dialog's sentence of what the setup copies with "Then runs:", as `view/restore.ts#restoreDialog` gives it). The class was listed from the window's new parts, `git diff origin/release/v0.5.0 HEAD -- apps/desktop/src/renderer/index.html` and its new ids and classes, which are the two dialogs' and the line's `folder-removed`, all now in a row. The same section's list of the screenshot run's views gains the archive dialog and the restore dialog, in both editions, as its sentence "The pull request that adds a view to the run adds it to this list" asks of the views phase 3 added. The evidence command `git diff --stat origin/release/v0.5.0..HEAD -- docs` now prints `docs/design.ko.md` and `docs/design.md`. The operations the fold removes from `frame/design.md` `## Rule changes`: the `change` of `docs/design.md` *Components and their states* (lines 149-153), the `change` of `docs/design.ko.md` *부분과 그 상태* (lines 154-158), the two `add` operations of `docs/design.md` (lines 199-206) and the two of `docs/design.ko.md` (lines 207-214); those of `docs/product.md`, `docs/product.ko.md`, `docs/architecture.md` and `docs/architecture.ko.md` stay for the settle.
```

### 3. A daemon whose predecessor was cut during an archive can take longer to listen than the app waits for it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:644`, `apps/desktop/src/daemon/daemon-archive.ts:107`, `apps/desktop/src/daemon/daemon-archive.ts:164-187`, `apps/desktop/src/daemon/worktree-archive.ts:424`
evidence: read `apps/desktop/src/daemon/daemon.ts:642-646`, `apps/desktop/src/daemon/daemon-archive.ts:107`, `apps/desktop/src/daemon/worktree-archive.ts:395-428`, `apps/desktop/src/main/daemon-client.ts:87-117`, `apps/desktop/src/daemon/main.ts:117-127`
```

Why it matters: phase 4 made `Daemon.listen` await `ArchiveSubject.recovered` (`daemon.ts:644`), the whole of `recover`. `recover` runs `recoverStores`, which ends a cut removal with `git worktree remove --force` at the store's folder (`worktree-archive.ts:424`). That removal deletes what is left of the folder, a `node_modules/` among it, which `frame/design.md` *Grounding* measures at 435,260 KB in this repository. No bound limits it. The app's `ensureDaemon` waits 10 seconds for a daemon it started to answer, then throws "the daemon did not start" (`main/daemon-client.ts:87`, `:106-116`). The daemon writes `daemon.json` only after `listen` returns (`daemon/main.ts:117-127`). So a start after a cut archive of a large folder should show the person that the daemon did not start, while it is still removing files and then listens. *Scope* item 13 needs only the ownership of the stores before `portsAtStart`, not the end of the removal.

The fix resolves `recovered` once the stores are read and owned, and queues the end of each cut removal behind it, so a restore or a creation still waits for it in the queue of changes.

```ts
// apps/desktop/src/daemon/worktree-archive.ts: recoverStores ends no removal itself, and names the stores whose removal it must end.
export async function recoverStores(archives: string): Promise<{ stores: Manifest[]; unread: string[]; cut: Manifest[] }> {
  // ...as now, with line 424 in the form finding 1 gives, replaced by:
  //   if (removing && !restoring && !existsSync(join(store, REMOVED))) cut.push(manifest);
}

/** Ends a removal of a store's folder that the daemon's end cut. */
export async function endRemoval(manifest: Manifest): Promise<void> {
  await removeWorktree(manifest.repo, manifest.worktree, true).catch(() => undefined);
}

// apps/desktop/src/daemon/daemon-archive.ts, in recover(), after the loop over the stores:
for (const manifest of cut) void this.queueChange(() => endRemoval(manifest));
```

```iadd
verdict: fixed 5ec0cbc2
answer: `recoverStores` now decides each store and removes nothing itself: it gives each removal it finds owed as a step in `ends`, and `ArchiveSubject.recover` queues each step behind the read in the queue of changes, logging a step that fails, so `Daemon.listen` waits only for the read and the stores' ownership, and a creation, an archive, a restore or a delete queued after waits for the removals. The class was listed from `recoverStores`'s code: the three removals with no bound it made before the daemon listened, the incomplete store's, the removal of a store whose removal never began and whose folder git lists, and what a cut removal left of the folder. All three are steps now. No decision of the replaced lines changed, and each item they handled is held by a case: the three removals by `apps/desktop/test/worktree-archive.test.ts` "finds at a start a store the daemon's end cut, and leaves each removal to the steps it gives the daemon", which asserts the store or the folder standing before the steps run and gone after; the swallowed failure of the folder's removal stays in its step. The window's wait is held by `apps/desktop/test/daemon-archive.test.ts` "listens before it ends a removal its predecessor's end cut", whose stand-in git holds `worktree remove` until the case releases it, which holds the start inside the removal while the hello is answered; it was seen red under the mutant that runs each step inside the read (`agentic mutate` over `daemon-archive.ts`, 2 mutants, 2 red), where the hello came only after the removal and found the folder gone. `trail/phases/phase-4.md` line 26 ("Now the daemon listens only once the read has ended") still holds of HEAD in its words, but the read it names no longer holds the removals: the daemon listens once the read and the ownership end, before the removals the read gives. What the fold must now state: *Scope* item 10's removals run in the queue of changes after the daemon listens, and *Scope* item 13 waits only for the stores' read.
```

### 4. No case restores a work item where no block of ports is free, though the row *Ports across an archive* asks for one

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-archive.test.ts:373`, `apps/desktop/src/daemon/daemon-archive.ts:367-369`
evidence: executed `git grep -n -e "noBlockSaid" -e "pool:" -- apps/desktop/test/daemon-archive.test.ts apps/desktop/test/worktree-archive.test.ts`, which printed nothing (exit 1); read `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:102`, `apps/desktop/src/daemon/daemon-archive.ts:367-369`
```

Why it matters: the row *Ports across an archive* says "when it is restored where no block is free, it is restored holding none, the daemon's log says so, and the next start gives it a block where one is free". Its *Verifiable how* cell names "the restore with no free block with a pool the case narrows, as #59's row S9 does". The code keeps it (`daemon-archive.ts:367-369`), and phase 4's record names the gap it filled. No case narrows the pool in either test file of the archive, so no case would fail if the restore threw, wrote another block, or logged nothing where no block is free. The case belongs in the describe block at `daemon-archive.test.ts:373`, in the form of S9 in `apps/desktop/test/daemon-creation-ports.test.ts:85-104`.

```ts
// apps/desktop/test/daemon-archive.test.ts, in "the ports a work item holds across an archive"; imports `vi` from vitest,
// `noBlockSaid` from ../src/daemon/worktree-ports and `PORTS_FREE` from ./daemon-run.
it("restores a work item holding no block where every block is held, says so in the daemon's log, and gives it a block at the next start where one is free", async () => {
  const made = repositoryPrintingPorts();
  const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
  const pool = { first: 41000, last: 41000 };
  const { daemon: d, c, url, runDir, workItem } = await withWorkItem(made, { setupCommandFor: withPorts, ports: { ...PORTS_FREE, pool } });
  const plan = await archivePlanOf(c, workItem.id);
  expect(await answerTo(c, { type: "archiveWorkItem", id: workItem.id, running: await runningOf(url, workItem.id), removeFolder: { stamp: plan.stamp, keep: [] } })).toMatchObject({ type: "done" });
  // A second work item takes the one block the archive freed.
  c.send({ type: "createWorkItem", requestId: 730, repo: made.repo, title: "Second name", kind: "shell", cols: 80, rows: 24 });
  expect((await c.message("workItemCreated", (m) => m.requestId === 730)).workItem.ports).toEqual(FIRST_BLOCK);
  const restore = await restorePlanOf(c, workItem.id);
  expect(await answerTo(c, { type: "restoreWorkItem", id: workItem.id, stamp: restore.stamp, setupCommand: PRINTS_PORTS, cols: 80, rows: 24 })).toMatchObject({ type: "started" });
  const restored = await c.message("inbox", (m) => m.workItems.some((w) => w.id === workItem.id));
  expect(restored.workItems.find((w) => w.id === workItem.id)?.ports).toBeNull();
  expect(logged.mock.calls.map((call) => call[0])).toContain(noBlockSaid(workItem.id, pool));
  await d.close();
  const again = await daemon({ runDir, worktreesRoot: made.root, commandFor: silent, ports: { ...PORTS_FREE, pool: { first: 41000, last: 41010 } } });
  expect((await (await client(again.url)).message("ready")).workItems.find((w) => w.id === workItem.id)?.ports).toEqual(SECOND_BLOCK);
});
```

```iadd
verdict: fixed 5ec0cbc2
answer: The case the finding gives stands in `apps/desktop/test/daemon-archive.test.ts`, in the describe of the ports, with the daemon's log read through `logged` in place of a spy: a pool of one block, the archive with the folder removed, a second work item taking the freed block, the restore with the command shown holding no block, the log's `noBlockSaid` line, and the next start with a wider pool giving the work item `SECOND_BLOCK`. It was seen red under the mutant that drops the log line of `restoreRemoved` (`agentic mutate` over `daemon-archive.ts`, mutant 2).
```

### 5. A file added with `git add --intent-to-add` comes back from a restore as a plain untracked file, so `git status` prints another line than at the archive

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-archive.ts:111-131`, `apps/desktop/src/daemon/worktree-archive.ts:518-530`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/design.md:113`, `apps/desktop/test/worktree-archive.test.ts`
evidence: executed `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_archive_probe.test.ts` in the round's clone at 55662378, case B (`## Probes`); executed `git grep -n "intent-to-add" -- apps/desktop/test apps/desktop/src`, which printed nothing (exit 1); read `apps/desktop/src/daemon/worktree-archive.ts:111-131`, `apps/desktop/src/daemon/worktree-archive.ts:518-530`
```

Why it matters: `gaps.md` *Not done* claims such an entry "should come back as a plain untracked file" and asks the round whether it needs a case. `git status --porcelain=v1` marks an intent-to-add entry ` A`, in its worktree column alone. `sorted` keeps it among the changed paths and keeps no staged entry for it (`worktree-archive.ts:123-128`), and `restoreStaged` writes back only the entries the index column marked (`:518-530`). The probe's status read ` A ita.txt` at the archive and `?? ita.txt` after the restore. The file's bytes come back, but the index no longer holds the entry. `git diff` stops showing the file, and `git commit -a` stops taking it. The row *Restore byte for byte* asks that `git status` print what it printed at the archive. `frame/plan.md` chose to give back the staged state because "a restore that unstages it loses the person's choice of what to commit", and an intent-to-add entry is such a choice. No case holds the entry. H5 names no field for it, so the fix adds one to the manifest and needs a fold of H5.

```ts
// apps/desktop/src/daemon/worktree-archive.ts
// Manifest, after `staged` (H5 gains the field):
  /** The paths the index held as intent-to-add entries, which `git status` marks ` A`: the restore adds each again with `git add --intent-to-add`. */
  intentToAdd: string[];
// sorted(): where x === " " and y === "A", the path is kept as changed and also pushed to `paths.intentToAdd`.
// restoreFromStore, after restoreStaged:
  if ((manifest.intentToAdd ?? []).length > 0) await git(worktree, ["add", "--intent-to-add", "--", ...manifest.intentToAdd]);
// readManifest: a manifest with no `intentToAdd` reads as one with none, so a store this build's earlier commits wrote still reads.
```

```iadd
verdict: fixed 5ec0cbc2
answer: The manifest holds `intentToAdd`, the paths `git status` marks ` A`, which `sorted` lists beside the changed path whose bytes the store keeps; `restoreFromStore` adds them again with `git add --intent-to-add` after the staged entries, and `readManifest` reads a manifest without the field as one that names none. The case `apps/desktop/test/worktree-archive.test.ts` "gives back a file added with `git add --intent-to-add` as one" was seen red against the code before the fix at the status line (` A intended.txt` at the archive, `?? intended.txt` after the restore); the reading of a manifest without the field came in `cfc4b131`. `agentic mutate` over `worktree-archive.ts` turned red the mutants that list no entry, add none back, write none into the manifest, and drop the default for a manifest without the field. The bullet of `gaps.md` *Not done* that asked whether such an entry needs a case is removed. The field is a unit the frame does not name, built at the orchestrator's prompt before the fold: H5's manifest must now name `intentToAdd: string[]`, "the paths the index held as intent-to-add entries, which the restore adds again".
```

### 6. A window of this build cannot archive at all through a daemon of an earlier build, which can archive with the folder kept

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/removal.ts:366-372`, `apps/desktop/src/renderer/removal.ts:406-412`
evidence: read `docs/architecture.md:79`, `apps/desktop/src/daemon/daemon-handlers.ts:148-150`, `apps/desktop/src/renderer/renderer.ts:590-611`, `apps/desktop/src/renderer/view/connection.ts:23`, `apps/desktop/src/renderer/removal.ts:366-412`
```

Why it matters: `docs/architecture.md` *An update of the app ends no session* keeps a daemon of an earlier build running after an update while it runs anything, and says "Until its daemon is replaced, the newer build shows what the older daemon can do". A press of "Archive" now sends `planArchive` and nothing else until the plan arrives (`removal.ts:366-372`). A daemon of 0.4.x answers a request it does not know with an `error` carrying `unknown` (`daemon-handlers.ts:148-150`). `takeArchivePlanRefused` then says the window's sentence in the status line, "Owlery's background process is from another build and does not know this request. Choose "Restart Daemon…"" (`removal.ts:406-412`, `view/connection.ts:23`), and archives nothing. That daemon archives with the folder kept, as the window of 0.4.x had it do. So a person who updated while a session ran can archive no work item until they end every session with "Restart Daemon…". The frame's row *Older builds* covers a window of an earlier build and not this direction.

```ts
// apps/desktop/src/renderer/removal.ts
// The archive a menu's press asked a plan for, kept until the answer, so a refusal from a daemon that does not know `planArchive` archives as that daemon does.
let archivePressed: number | undefined;

export function archive(workItemId: number): void {
  // ...as now, and:
  archivePressed = workItemId;
}

/** Takes the daemon's refusal of a read of an archive's plan. Where a daemon of an earlier build does not know the read, a menu's press archives with the folder kept, as that daemon does: at once where no session runs, and otherwise after the dialog that names them with no choice of the folder. */
export function takeArchivePlanRefused(requestId: number, refusal: string, unknown: boolean): boolean {
  if (archivePlanAsked?.requestId !== requestId) return false;
  const { id } = archivePlanAsked;
  archivePlanAsked = undefined;
  if (unknown && !sessionsDialog.open && archivePressed === id) {
    const plan: ArchivePlan = { linked: false, removable: refusal, kept: { changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 }, leftOut: [], leftOutCount: 0, freesKilobytes: null, chain: false, stamp: "" };
    return takeArchivePlan(requestId, plan); // NAME NOT IN TREE: takeArchivePlan reads archivePlanAsked, so set it back to { requestId, id } before this call
  }
  if (sessionsDialog.open) SESSIONS.error.textContent = refusal;
  else tell(refusal);
  return true;
}
// apps/desktop/src/renderer/renderer.ts:611 passes `message.unknown === true` as the third argument.
```

```iadd
verdict: fixed 5ec0cbc2
answer: `takeArchivePlanRefused` takes whether the daemon does not know the request, from the refusal's `unknown` (`renderer.ts` passes `message.unknown === true`), and takes such a refusal as `view/removal.ts#keptFolderPlan(refusal)`, a plan that keeps the folder with the window's sentence as why, through `takeArchivePlan`: the archive is sent at once with the folder kept where nothing of the work item runs, and the dialog opens on "Keep the folder" with that sentence where a session runs. No `archivePressed` is needed, since `takeArchivePlan` already tells a menu's press from the open dialog. A daemon of an earlier build knows no `chain`, and the plan names none, as the window of that build sent none. The cases: `apps/desktop/test/view-removal.test.ts` "reads, where a daemon of an earlier build does not know the plan, one that keeps the folder", seen red under the three mutants of `keptFolderPlan` (`agentic mutate`, 3 red), and the built-app case `apps/desktop/test/archive-earlier-daemon.test.ts` (in `cfc4b131`), a stand-in daemon that refuses `planArchive` as unknown, where the menu's "Archive" sends `archiveWorkItem` with no removal and opens no dialog, seen red under the mutant that drops the branch ("the archive the window sends never came"). `keptFolderPlan` is a unit the frame does not name, built at the orchestrator's prompt before the fold: the row *Older builds* must now state that a window of this build archives through a daemon of an earlier build with the folder kept.
```

### 7. `gaps.md` says the commits after the screenshot run changed nothing the shots draw, while the merge of the release branch changed two paths the screenshot run reads

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md:9`
evidence: executed `git diff --stat 81f99f45 55662378 -- apps/desktop/src/renderer apps/desktop/src/shared apps/desktop/src/main docs/design.md apps/desktop/test/screenshots.ts apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots-scene.ts apps/desktop/test/screenshots-app.ts apps/desktop/test/screenshots-views.ts apps/desktop/src/daemon/chain/says.ts`, which printed `apps/desktop/src/renderer/view/facts.ts`, `apps/desktop/src/shared/protocol-work-item.ts` and two test files whose change is comments; executed `git log --oneline 81f99f45..55662378 -- apps/desktop/src/renderer/view/facts.ts apps/desktop/src/shared/protocol-work-item.ts`, which printed `d84d1ae6`, `35791388` and `72df6b26`
```

Why it matters: the row *The screenshot run* of `gaps.md` `## Not verified` says phase 3 ran the shots at `81f99f45`, "whose tree the later commits change only in test cases, in the comments of the run's own test files and in records". The orchestrator answers the row, and it decides from it whether the committed shots stand for the head. The merge `35791388` brought #59's `72df6b26` in, which adds the fact "Ports" to a work item's view (`apps/desktop/src/renderer/view/facts.ts`) and changes `apps/desktop/src/shared/protocol-work-item.ts`. Both are paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. By `CLAUDE.md` *Work items across sessions and machines*, a merge of the base whose diff touches those paths has the screenshot run again for the views whose shots the work item commits, `archive` and `restore` here. An orchestrator acting on the row's sentence would skip that run. The archive shot shows a work item's view behind the dialog, which the new fact can change.

```markdown
| The screenshot run. ...as now, up to "and in both appearances.", then: The merge `35791388` of the release branch brought in #59's `72df6b26`, which changes `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, both paths the `screenshots` entry of `Check inputs` selects, and phase 4 changed a comment of the second. So the views `archive` and `restore`, whose four shots the work item keeps in `screenshots/`, are owed a run at the head, and no other shot was compared with a run before the work item. | the orchestrator, which takes the run and closes this row as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* states |
```

```iadd
verdict: fixed 77cbb912
answer: The fix pass ran the screenshot run at `cfc4b131`, the head that holds its code fixes, with `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots caffeinate -s -i pnpm run screenshots` in `apps/desktop`, whose run takes its turn in the launcher: exit 0, 1 file and 1 case passed, 96 shots. `git diff --stat 81f99f45 HEAD` over the paths the `screenshots` entry of `Check inputs` selects names `apps/desktop/src/renderer/view/facts.ts` and `apps/desktop/src/shared/protocol-work-item.ts`, which the merge `35791388` brought, the window's files this pass changed (`renderer/removal.ts`, `renderer/renderer.ts`, `renderer/view/removal.ts`), `docs/design.md`, and two test files of the run whose change is comments. The four shots of `archive` and `restore` in both appearances were compared with the kept ones pixel by pixel, through `sips -s format bmp` and a byte compare of each row, and each pair was opened. Every differing pixel lies in data the run makes anew: the fixture's commit hashes ("Commit 8ebe458 took c5208c2" against "Commit 3cf50af took 12390d0") and the relative times ("1 min" against "less than a minute") in the list behind the archive dialog, and the random suffix of the temporary folder in the restore dialog's path. Neither dialog, nor the view behind it, draws otherwise, and no fact "Ports" shows behind the archive dialog in either run. So no kept shot changed in what it draws, and the pass commits none again. `77cbb912` rewrites the row *The screenshot run* of `gaps.md` to name the merge, the paths this pass changed, the run and the comparison, and closes the row `executed`.
```

## Confirmations

What matched: H1 to H4 and H7 hold word for word in the protocol. `ArchiveKept`, `ArchivePlan` and `RestorePlan` (`apps/desktop/src/shared/protocol-work-item.ts:87-129`) carry each field of H1's `archivePlan` and H4's `restorePlan`. `archiveWorkItem` and `restoreWorkItem` take H2's and H4's optional fields (`apps/desktop/src/shared/protocol.ts:119-126`). `WorkItem.folderRemoved` is H3's (`protocol-work-item.ts:214-215`), and `WorkItemLoss.archive` is H7's (`protocol-work-item.ts:59-60`). The daemon refuses as H2 and H4 state (`apps/desktop/src/daemon/daemon-archive.ts:214-293`, `:352-383`). H5's files and manifest are `worktree-archive.ts:30-69` and `:285-313`. Read.

What matched: *Scope* item 7. The class of places that choose a new worktree's folder is `apps/desktop/src/daemon/worktrees.ts#folderFor`, which `planWorktree` (`worktrees.ts:189`) and `createWorktree` (`worktrees.ts:267`) call, listed with `git grep -n -e "folderFor(" -e '"worktree", "add"' -- apps/desktop/src`. Each creation passes `taken` (`daemon-creation.ts:249`, `:343`, `:500`), and the one call without it, `daemon-repositories.ts:323`, reads no folder of the plan. Executed and read.

What matched: the merge `35791388` kept both sides in `daemon-creation.ts`: #59's `portsFor` before each `createWorktree`, and this work's `taken: this.takenPath` in each call (`git show --remerge-diff 35791388`). Executed.

What matched: each `from` of `## Rule changes` that names `docs/product.md`, `docs/product.ko.md` and the delete dialog's row stands once in its file. Each `from` that names `docs/architecture.md` and `docs/architecture.ko.md` stands in #59's `to` at `origin/release/v0.5.0` (`git show origin/release/v0.5.0:agentory/threads/1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own/frame/design.md`, lines 117-123, read through `grep -F`). Executed.

What matched: the four shots under `screenshots/` read against the rows of `## Rule changes` for `docs/design.md`. The archive dialog stands on "Remove the folder" with its lead, "Keeps 3 ignored files.", the row of `node_modules/` with its size in the face of facts and "Keep" at the row's end, "Frees about 53 KB.", "Keep the folder", and "Running sessions that end". The restore dialog names the folder in the fixed-width face, "Puts back 1 untracked file and 1 ignored file.", the setup's sentence and `pnpm install` last. The archived line ends in "Folder removed" in the faint ink. Both appearances keep the contrast of the dialogs around them. Read; whether the rows stand in `docs/design.md` is finding 2.

What matched: the menu's archive at one press, where `archiveAsks` is false, has no built-app case, as phase 3 says. The decision is `archiveAsks` (`apps/desktop/src/renderer/view/removal.ts:219-221`), and what the press sends is `archiveRequest(plan, false, …)` (`view/removal.ts:213-216`). The view's cases hold both, in `apps/desktop/test/view-removal.test.ts`. The built-app case `apps/desktop/test/archive-dialogs.test.ts` holds the send of `archiveRequest` from the dialog. The one branch no case runs is the line in `removal.ts#takeArchivePlan` that sends at once. It joins two functions that cases hold, so the round opens no finding on it. A built-app case could reach it with a work item whose folder was removed by hand, which no longer lists as a linked worktree. Read.

What matched: `planWorktree` at `daemon-repositories.ts:323` passes no `taken`, and `mergeBase` reads only `defaultBase`, `remoteBases`, `localBases` and `defaultBranch` of the plan (`daemon-repositories.ts:323-334`), none of which depends on the folder. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the daemon's root, which builds each subject once and wires them, and its growth from 886 to 909 lines is the archive subject's field, its construction, its row in the handler table, the three uses the work items' subject and the creation read of it, and the wait in `listen`, all wiring of that one subject.

One subject: `apps/desktop/src/renderer/index.html` is still the window's one document, the markup and the styles of every view and dialog, and its growth from 1476 to 1517 lines is the markup and the styles of the archive dialog's choices, the restore dialog and the archived line's mark.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `claude --resume` from a pane of a restored folder finds the conversation the pane held before the archive | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/questions.md` Q1 | the owner |
| The whole suite, the typecheck and the broad gate at the head; the round ran one probe file and nothing broad | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md` `## Not verified` | the orchestrator, after the rounds settle, then its broad run and the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |
| The screenshot run at the head for the views `archive` and `restore` | finding 7 | the orchestrator |
| How long a start takes to end a cut removal of a folder of the size `frame/design.md` *Grounding* measures; finding 3 rests on the 10-second wait and on a removal with no bound, and the round timed no removal, as the machine ran other work items' tests | `apps/desktop/src/daemon/worktree-archive.ts:424` | the orchestrator, where the fix pass rejects finding 3 |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_archive_probe.test.ts`, in `apps/desktop` of the round's clone at 55662378, run once; the file holds two cases on a temporary repository through `worktree-archive.ts` | exit 0, 2 cases passed, as the probe asserts nothing and prints. Case A, a finished archive whose folder the probe then made a worktree of its own on the branch `mine`, with `mine.txt` in it: `PROBE A plan.blocked=null`, then after `recoverStores`: `folder stands=false mine.txt stands=false branch mine=mine`. Case B, a file added with `git add --intent-to-add`, archived with its folder removed and restored: `PROBE B before=" A ita.txt\u0000" after="?? ita.txt\u0000"` |
