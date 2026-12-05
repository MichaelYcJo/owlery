# Review round 2: 1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work

```iadd
target: a1ccc165, fixes 5e94e4b4..a1ccc165
```

The round is the verifying round after round 1's fix pass. It reviews the commits after round 1's record `5e94e4b4` up to `a1ccc165`: the fix pass `5ec0cbc2`, `7ea26960`, `cfc4b131` and `77cbb912`, the close of round 1's findings `bcc709b7`, and the framer's fold `a1ccc165`. The range holds no merge of the base. The round read the work item's `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, round 1's record, and the whole diff of the range, code, cases, policy documents and records.

Carried from round 1 and not established again: the merge `35791388`'s resolution, H1 to H4 and H7 word for word in the protocol, and the class of places that choose a new worktree's folder (*Scope* item 7). The range changes none of those files. Every verdict below was reached at `a1ccc165`.

The fix pass's account was read as claims. It claims that `restoreFromStore` is reached only after `planRestore` in the same queued step: `apps/desktop/src/daemon/daemon-archive.ts:366-369` reads the plan and refuses a blocked one before it calls it, so the claim holds. It claims that the start's removals log a step that fails: `daemon-archive.ts:172` logs a step's rejection, and the folder's removal swallows its own failure (`apps/desktop/src/daemon/worktree-archive.ts:440`), as the old line 424 did. It claims that `takeArchivePlan` already tells a menu's press from the open dialog: `apps/desktop/src/renderer/removal.ts:380` does. It claims a screenshot run at `cfc4b131`; the round did not take the run, and no path the `screenshots` entry of `Check inputs` selects changed after that commit (finding 7's confirmation).

The cost the fold's framer named was weighed and is no finding. While the queue ends a store the start found cut before its removal began, or one with no manifest, `readArchive` finds the store's folder and refuses with "holds an archive of no work item Owlery lists" (`worktree-archive.ts:230`). That sentence is false of such a store, whose manifest names the work item. `frame/plan.md` *Alternatives considered* chooses this cost in its row of the start's removals in the queue of changes, and names it as that row's failure scenario. The dialog then offers "Keep the folder" alone, so no removal is sent on the false plan, and an archive that removes the folder reads the plan again inside the queue, behind the removal. Neither store holds a left-out folder unless the person checked its box, since `keepInStore` copies only the kept paths. The removal with no bound is the end of a cut removal of the folder, and its work item is archived, so `planArchive` refuses it before it reads a store (`daemon-archive.ts:205`).

One more case was weighed and is no finding. A store that holds `removing` and not `removed` is still read as a cut removal, so a worktree someone else made at its folder would be removed by the next start or by a restore. Git still lists the worktree such a removal left at that folder, so `git worktree add` there, and a creation of an earlier build, which takes no folder that stands, cannot make one until a person has removed that worktree by hand.

## Findings

### 1. A restore passes each intent-to-add entry to git as a pattern: a path with brackets adds other files, and an ignored path fails every restore

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/worktree-archive.ts:532`, `apps/desktop/src/daemon/worktree-archive.ts:132-134`, `apps/desktop/test/worktree-archive.test.ts`
evidence: executed `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round2_probe.test.ts test/worktree-archive.test.ts` in `apps/desktop` of the round's clone at a1ccc165, cases G and I (`## Probes`); executed `sh test_tmp_ita_git.sh`, case D, and `sh test_tmp_ita_fix.sh` in the round's scratch folder (`## Probes`); read `apps/desktop/src/daemon/worktree-archive.ts:116-137`, `apps/desktop/src/daemon/worktree-archive.ts:507-534`, `apps/desktop/src/daemon/daemon-archive.ts:356-387`
regression: round-1#5
recurs: round-1#1
```

Why it matters: the unit is the line of `restoreFromStore` that adds the intent-to-add entries again (`worktree-archive.ts:532`), which the fix of round 1's finding 5 added. H5 says the restore adds each path of `intentToAdd` again "with `git add --intent-to-add` once the staged entries are written", and the fix passes each path to that command as it stands. Git reads each argument after `--` as a pathspec, a pattern, and refuses a path that an ignore file covers. The defect comes from that reading of the arguments, which neither H5 nor the fix names. The function is `restoreFromStore`, where round 1's finding 1 also stood.

The probe ran the real code on three kinds of intent-to-add entry:

- **A path that holds brackets.** A folder named `app/[id]/`, as a web framework's dynamic route names it, held an intent-to-add entry, and the untracked file `app/i/page.tsx` stood beside it. At the archive `git status` printed ` A app/[id]/page.tsx` and `?? app/i/page.tsx`. After the restore it printed ` A` for both, since the pattern `[id]` matches `i`. The untracked file became an intent-to-add entry, so `git commit -a` now takes it.
- **A path that an ignore file now covers.** A person added `x.log` with its intent, then added `*.log` to `.gitignore`. At the restore `git add` exited 1 with "The following paths are ignored by one of your .gitignore files". `restoreFromStore` threw after the worktree and its files were back. The store kept `restoring`, and the plan read again was not blocked. A restore asked again removes that worktree (`leftByStore`) and fails the same way, so the work item can never be restored, though nothing is lost.
- **An entry whose file is gone.** `git status` prints ` D gone.txt` for an intent-to-add entry whose file was then deleted (`test_tmp_ita_git.sh`, case D). `sorted` reads it as a deleted path (`worktree-archive.ts:133`), and H5 names as intent-to-add only what `git status` marks ` A`. So the restore adds no entry, and `git status` prints nothing for the path where it printed ` D`. The entry holds no bytes. This part needs H5 to name it, so the fix pass names it to the orchestrator for a fold, or closes this part `deferred`.

The row *Restore byte for byte* of `frame/design.md` *User scenarios & acceptance* asks that `git status` print at the restore what it printed at the archive. The case of round 1's fix holds a plain path alone (`apps/desktop/test/worktree-archive.test.ts:493`). `git grep -n "intent-to-add" -- apps/desktop/src` finds one command that names the entries, line 532, and no other place passes them to git. The snippet covers the first two kinds. `test_tmp_ita_fix.sh` ran its command on both and `git status` printed what it printed at the archive.

```ts
// apps/desktop/src/daemon/worktree-archive.ts, restoreFromStore, in place of line 532.
// Each path is the path itself and no pattern (`--literal-pathspecs`), so `app/[id]/page.tsx` names no other file;
// and an entry that an ignore file the restore put back now covers is added as the index held it (`--force`).
// No OS precondition: the arguments go to git through execFile, with no shell.
if (manifest.intentToAdd.length > 0) await git(worktree, ["--literal-pathspecs", "add", "--intent-to-add", "--force", "--", ...manifest.intentToAdd]);
```

```ts
// apps/desktop/test/worktree-archive.test.ts, in "the store of an archive that removes a work item's folder":
it("gives back an intent-to-add entry whose path holds brackets, and one an ignore file now covers, each as the path itself", async () => {
  const made = repository();
  const place = await worktreeWithWork(made);
  const at = (path: string) => join(place.worktree, path);
  mkdirSync(at("app/[id]"), { recursive: true });
  mkdirSync(at("app/i"), { recursive: true });
  writeFileSync(at("app/[id]/page.tsx"), "dynamic\n");
  writeFileSync(at("app/i/page.tsx"), "other\n");
  writeFileSync(at("x.log"), "log\n");
  git(place.worktree, "add", "--intent-to-add", "--", ":(literal)app/[id]/page.tsx", "x.log");
  writeFileSync(at(".gitignore"), ".env\nnode_modules/\nbuild/\n*.log\n");
  const atArchive = [filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)];
  const store = join(made.archives, "7");
  const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
  const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
  await removeArchived(store, manifest, read.held);
  await restoreFromStore(store, manifest);
  expect([filesOf(place.worktree, ["build", "node_modules"]), ...gitSays(place.worktree)]).toEqual(atArchive);
});
```

```iadd
verdict: fixed cefa88d2
answer: The restore now adds the entries with `git --literal-pathspecs add --intent-to-add --force -- <paths>` (`cefa88d2`), so git reads each path of `intentToAdd` as the path itself and adds an entry an ignore file now covers as the index held it; the rule the line decides by is that every path the manifest names reaches git literally and is added whatever ignore file stands, so no list of shapes is kept. The case `apps/desktop/test/worktree-archive.test.ts` "gives back each intent-to-add entry as the path itself" archives an entry at `app/[id]/page.tsx` beside an untracked `app/i/page.tsx` and an entry `x.log` that `*.log` then ignores, and compares the files and `git status` after the restore with those at the archive. It was seen red against the code before the fix at the restore's throw ("The following paths are ignored by one of your .gitignore files"), and under `agentic mutate` each guard alone turns it red at its own line: without `--literal-pathspecs` the status line printed ` A app/i/page.tsx` in place of `?? app/i/page.tsx`, without `--force` the restore threw on `x.log`, and a guard `length > 1` in place of `> 0` turned it red too (3 mutants, 3 red; the file's hash `42ac1ce4` before and after). The class of the unit, `restoreFromStore`, as the `recurs:` line asks, read from its code at HEAD: the ways in are a folder nothing stands at ("keeps the files, the staged state and the commits in the store"), a worktree git lists at a folder that is gone (new in `9014db1f`, "restores where git still lists a worktree at the folder whose folder is gone", seen red with the removal of the listing taken out: "is a missing but already registered worktree"), the worktree a cut restore left ("keeps the store of a restore the daemon's end cut once the worktree came back", "keeps the store of a restore that failed once git put the worktree back"), the worktree a cut removal left, restored without a start between (`daemon-archive.test.ts` "leaves a work item as it was, its block held, where git refuses the removal"), a branch that moved ("plans a restore that the folder's path or a branch checked out elsewhere blocks"), a branch that is gone with its commit held or bundled, and no branch ("makes the branch again at the archived commit where it is gone"); the ways out are the store removed after the worktree holds everything (the cases above), a throw before `git worktree add` where the archived commit stands nowhere ("blocks the restore where the archived commit stands in no branch"), a throw after it with the store and `restoring` kept ("keeps the store of a restore that failed once git put the worktree back"), a staged object in the store that no longer hashes (new in `9014db1f`, "refuses to write a staged entry whose bytes in the store no longer hash", seen red with its guard inverted: "promise resolved instead of rejecting"), a cut removal of the store ("removes a store's manifest before the rest of it"), and the intent-to-add entries (the case above). No path's case showed a defect. The mutant that dropped the clause `lstatOrNull(worktree) === null` of the restore's removal survived: the restore writes `restoring` before it reads `leftByStore`, so that clause decided nothing, and `9014db1f` reduces the condition to whether git lists the folder, behaviour unchanged, its mutant red. The third kind of the finding, an intent-to-add entry whose file was deleted (` D`), is not built in this pass: H5 names as intent-to-add only what `git status` marks ` A`, giving it back needs the archive to tell it from a tracked file deleted in the worktree and the restore to add an entry for an absent file, a unit the frame does not name, and the entry holds no bytes, so no work is lost; `gaps.md` `## Not done` names it, and the orchestrator files the issue. What the frame must state: H5's restore adds each path of `intentToAdd` as the path itself, an ignored one too. Runs: at `9014db1f`, in `apps/desktop` under `caffeinate -s -i`: `node apps/desktop/scripts/tests-reading.mjs` over the paths the pass changed named 75 test files, and `node scripts/test-in-electron.mjs` over the 72 outside the layer `app` exited 0 (72 files, 1193 cases passed); `pnpm run typecheck` exited 0; `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs the 3 built-app files the listing names among its own, exited 0 (30 files passed, 3 skipped; 288 cases passed, 11 skipped). The broad gate is the orchestrator's.
```

### 2. `gaps.md` writes `closed` in the second cell of two rows of `## Not verified`, so the plugin's check reads both rows as open

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md:9`, `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md:10`
evidence: executed the plugin's `python3 skills/verify/scripts/unverified_check.py agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md` in the branch worktree at a1ccc165, which printed "4 open · 0 closed"; read the plugin's `skills/implement/SKILL.md` *4. The closing memo holds only what the diff cannot show* and `lib/gaps.py:16-20`
regression: round-1#7
```

Why it matters: the unit is the row *The screenshot run* (`gaps.md:9`), which the fix of round 1's finding 7 rewrote in `77cbb912`. The plugin's `skills/implement/SKILL.md` *4* closes a row of `## Not verified` with an Item cell that "opens with the word `closed`, lower case, then the item", and `lib/gaps.py` reads that cell alone. The fix wrote `closed: executed by the fix pass of round 1` at the head of the second cell, and left the Item cell opening with "The screenshot run.". So the check reads the row as open, and prints the fix pass's account in the place of the party that must answer it. The orchestrator answers the open rows before the inspection. Acting on the check, it would take the screenshot run as owed again, which `CLAUDE.md` *Work items across sessions and machines* has run only where its input changed, and no input changed after `cfc4b131`.

The row *What the delete dialog and the repository's removal dialog show in the built app* (`gaps.md:10`) has stood in the same form since phase 3, outside the fix's diff. It is the same defect, so the fix owes it too. The method that lists the class is the check itself: it printed all four rows of the memo as open, and of those, the two above carry `closed` in their second cell. The other two are open and are the owner's and the orchestrator's.

```markdown
| closed the screenshot run. Phase 1 changes ...as now, up to "No other shot was compared with a run before the work item." | executed by the fix pass of round 1, which ran ...as now, from "`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=..." to "...so the work item commits none again." |
| closed what the delete dialog and the repository's removal dialog show in the built app ...as now, up to "and it passed in phase 3's `test:app` run." | executed by phase 3's build, which took this scope into its row ...as now, to "(`trail/phases/phase-3.md`)" |
```

```iadd
verdict: fixed c0972b1a
answer: The rows *The screenshot run* and *What the delete dialog and the repository's removal dialog show in the built app* of `gaps.md` `## Not verified` now open their Item cell with `closed`, and their second cell says what closed them, as `lib/gaps.py` reads a closed row (`c0972b1a`). The class was listed by the check itself: the plugin's `python3 skills/verify/scripts/unverified_check.py` over the work item's `gaps.md`, run again after the fix, prints "2 open · 2 closed", and the two open rows are the owner's Q1 and the orchestrator's broad gate, which no party has closed. The same commit names round 2's pass in the broad gate row and adds the `## Not done` bullet of finding 1's third kind. The pass's range was read with `agentic range agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work --fix-pass --from a1ccc165 --out <scratch>/fix-2/range.txt` (`a1ccc165..9014db1f`, 436 lines), each line read; the sample `git grep -n -e "git add --intent-to-add" -e "literal-pathspecs" -e "holds nothing" -e "folder that is gone" -- <the work item's directory> docs apps/desktop/src` printed no statement HEAD contradicts. H5's sentence that the restore adds each path "with `git add --intent-to-add` once the staged entries are written" still holds.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `removeArchived` writes `removed` once git removed the folder whole (`apps/desktop/src/daemon/worktree-archive.ts:355`). Each reader of a cut removal takes `removing` as one only without that mark: the start (`worktree-archive.ts:440`) and `leftByStore` (`worktree-archive.ts:447-450`). `restoreFromStore` reads the latter (`worktree-archive.ts:512`). `grep` for `REMOVING`, `REMOVED` and `RESTORING` over `apps/desktop/src/daemon` lists no other reader of the marks. The fix adds a guard and replaces no mechanism. Round 1's probe A, written again as case A of this round's probe, found the restore's plan blocked with the sentence of the row *Restore refused*, no removal given to the start, and `mine.txt` standing. The case `apps/desktop/test/worktree-archive.test.ts` "leaves a worktree someone made at the folder of an archive whose removal ended" passed in the same run. Its `seen red` claim was read: before the fix, `leftByStore` took `removing` alone, so `planRestore` gave `blocked` null at the case's first assertion. Executed and read.

```iadd
confirms: round-1#2
```
What holds: both editions of `docs/design.md` hold the rows "The archive dialog" and "The restore dialog" and the delete dialog's head of the archive's folder. `git diff --stat origin/release/v0.5.0..a1ccc165 -- docs` printed `docs/design.ko.md` and `docs/design.md`. `frame/design.md` `## Rule changes` holds no operation on either edition (`grep -c "file: docs/design"` printed 0). The rows say what the code does: the archive dialog opens where a session runs or waits for the machine, as `view/removal.ts#archiveAsks` decides. The restore dialog's sentence of what the setup copies, with "Then runs:", is `view/restore.ts:42`. The delete dialog's head is `view/removal.ts:298-302`. Executed and read.

```iadd
confirms: round-1#3
```
What holds: `recoverStores` removes nothing itself and gives each removal as a step in `ends` (`apps/desktop/src/daemon/worktree-archive.ts:410-443`). `recover`, itself a step of the queue, queues each step behind its own (`apps/desktop/src/daemon/daemon-archive.ts:107`, `:172`), so `recovered`, which `Daemon.listen` waits for (`apps/desktop/src/daemon/daemon.ts:644`), ends with the stores' ownership and before the removals. The fix replaced a mechanism, and its answer lists what the replaced lines handled: the incomplete store's removal, the removal of a store whose removal had not begun and whose folder git lists, and the end of a cut removal. All three are steps now, each held by the case "finds at a start a store the daemon's end cut, and leaves each removal to the steps it gives the daemon", which asserts the store or the folder standing before the steps and gone after. The old code's failure of one store's removal stopped the read of every later store. A step's failure now stops nothing, which the fix did not owe and which loses nothing. The case that opens the window is "listens before it ends a removal its predecessor's end cut": its stand-in git holds `worktree remove`, and the hello is answered while the folder still stands. `portsAtStart` runs outside the queue (`apps/desktop/src/daemon/daemon-creation.ts:387-401`), so *Scope* item 13 waits for none of the removals. A creation, an archive that removes the folder, a restore and a delete go through `queueChange`, behind the removals (`daemon.ts:225`, `daemon.ts:786-790`). Read. `worktree-archive.test.ts` was executed in this round's run; `daemon-archive.test.ts` was read and not run.

```iadd
confirms: round-1#4
```
What holds: `apps/desktop/test/daemon-archive.test.ts:466-484` narrows the pool to one block and restores holding `ports: null`. It finds `noBlockSaid` in the daemon's log, and gets `SECOND_BLOCK` at the next start. Round 1's command `git grep -n -e "noBlockSaid" -e "pool:"` over the two test files of the archive now prints the case's three lines. Executed and read.

```iadd
confirms: round-1#5
```
What holds: for an entry that `git status` marks ` A` at a plain path, `sorted` lists it in `intentToAdd` (`apps/desktop/src/daemon/worktree-archive.ts:132`), the manifest holds it, `readManifest` reads a manifest without the field as one that names none (`:374-375`), and `restoreFromStore` adds it again (`:532`). Round 1's probe B, written again as case B of this round's probe, printed ` A ita.txt` at the archive and after the restore. The case `worktree-archive.test.ts` "gives back a file added with `git add --intent-to-add` as one" passed in the same run. The close holds for the entry it names. Finding 1 is the defect its new line brings for other paths. Executed.

```iadd
confirms: round-1#6
```
What holds: `takeArchivePlanRefused` takes a refusal whose `unknown` is true as `keptFolderPlan(refusal)` through `takeArchivePlan` (`apps/desktop/src/renderer/removal.ts:406-409`, `apps/desktop/src/renderer/view/removal.ts:218-221`), and `renderer.ts:611` passes `message.unknown === true`. The class of ways a daemon of an earlier build answers `planArchive` was listed from the daemon's handling of an unknown request: from `v0.0.5` it answers with an `error` that carries `unknown` (`git show 3d6b5be9:apps/desktop/src/daemon/daemon-handlers.ts`, lines 143-147). A daemon before it leaves the request unanswered, and then the window's own wait refuses with no `unknown` (`view/connection.ts:68-96`). But no daemon before `v0.0.5` knows `archiveWorkItem` (`git show v0.0.5:apps/desktop/src/shared/protocol.ts | grep -c archiveWorkItem` printed 0), so none of them can archive at all. The view's case and the built-app case `apps/desktop/test/archive-earlier-daemon.test.ts` hold both branches of `archiveAsks`, and the archive that the menu sends. Executed and read; the built-app case was read and not run.

```iadd
confirms: round-1#7
```
What holds: the row *The screenshot run* names the merge, the paths the fix pass changed, the run at `cfc4b131` and the comparison. `git diff --stat cfc4b131 a1ccc165` over the paths the `screenshots` entry of `Check inputs` selects printed nothing, so no later commit is owed a run. The row's `closed` mark stands in the wrong cell, which is finding 2. Executed; the run itself was read and not taken.

What matched: the fold `a1ccc165` states what the fix pass built. H5 names `removed` and `intentToAdd` as `worktree-archive.ts:36-39` and `:70` hold them. *Scope* item 10's marks and its steps after the daemon listens match `recoverStores` and `recover`. *Scope* item 13's start gives blocks without waiting for the removals, as `daemon.ts:644-645` does. The row *Older builds* matches `keptFolderPlan` and `takeArchivePlanRefused`. The five new pairs of rows in `frame/plan.md` *Alternatives considered* hold what the code chose. The changelog's new lines say the same. Read.

What matched: the new cases each cover something their group did not. `archive-earlier-daemon.test.ts` is the one built-app case of a daemon that does not know `planArchive`. `archive-dialogs.test.ts` runs the real daemon. The new cases of `daemon-archive.test.ts` hold the start's wait and the restore with no free block, and the new cases of `worktree-archive.test.ts` hold the marks and the intent-to-add entry. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the daemon's root, which builds each subject once and wires them; its growth from 886 to 909 lines is the archive subject's field, its construction and uses, its rows in the handler table and the wait in `listen`, all wiring of that one subject, and the range changes no line of it.

One subject: `apps/desktop/src/renderer/index.html` is still the window's one document, the markup and the styles of every view and dialog; its growth from 1476 to 1517 lines is the markup and the styles of the archive dialog's choices, the restore dialog and the archived line's mark, and the range changes no line of it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `claude --resume` from a pane of a restored folder finds the conversation the pane held before the archive | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/questions.md` Q1 | the owner |
| The whole suite, the typecheck and the broad gate at the head, and the runs of `apps/desktop/test/daemon-archive.test.ts`, `apps/desktop/test/view-removal.test.ts` and the built-app case `apps/desktop/test/archive-earlier-daemon.test.ts`; the round ran its probe file and `apps/desktop/test/worktree-archive.test.ts` alone | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md` `## Not verified` | the orchestrator: after the fix pass of this round's findings and the round that reads it, its runs on the real path, then its broad run, then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round2_probe.test.ts test/worktree-archive.test.ts`, in `apps/desktop` of the round's clone at a1ccc165, run once; the probe file runs `worktree-archive.ts` on temporary repositories and prints | exit 0, 2 files and 20 cases passed: the probe's 4 cases, which assert nothing, and the 16 cases of `worktree-archive.test.ts`. Case A, round 1's probe A written again: `blocked` was the sentence "... holds a file or folder now, so the worktree cannot come back there.", `ends=0`, `mine.txt stands=true`. Case B, round 1's probe B written again: `before=" A ita.txt\u0000" after=" A ita.txt\u0000"`. Case G: `intentToAdd=["app/[id]/page.tsx"]`, `before=" A app/[id]/page.tsx\u0000?? app/i/page.tsx\u0000"`, `after=" A app/[id]/page.tsx\u0000 A app/i/page.tsx\u0000"`. Case I: `before=" M .gitignore\u0000 A x.log\u0000"`, the restore threw "The following paths are ignored by one of your .gitignore files:", `store stands=true restoring=true plan again blocked=null`, and the worktree stood with `" M .gitignore\u0000"` |
| `sh test_tmp_ita_git.sh`, in the round's scratch folder, run once; plain git on temporary repositories | Case D: an intent-to-add entry whose file was deleted printed ` D gone.txt` in `git status --porcelain=v1`. Case I: `git add --intent-to-add -- x.log` of a path `*.log` covers exited 1. Case G's setup added both files with the pattern itself, so its line is no result; `test_tmp_ita_glob.sh` and case G above took it again |
| `sh test_tmp_ita_glob.sh`, in the round's scratch folder, run once; plain git | `at archive:  A app/[id]/page.tsx\|?? app/i/page.tsx\|`; after `git add --intent-to-add -- 'app/[id]/page.tsx'`: `A app/[id]/page.tsx\| A app/i/page.tsx\|`; after the same with `--literal-pathspecs` and `--force`: `A app/[id]/page.tsx\|?? app/i/page.tsx\|` |
| `sh test_tmp_ita_fix.sh`, in the round's scratch folder, run once; plain git, the command of finding 1's snippet | `at archive:  A app/[id]/page.tsx\| A x.log\|?? .gitignore\|?? app/i/page.tsx\|`; the snippet's command exited 0; `after restore:` printed the same four entries |
