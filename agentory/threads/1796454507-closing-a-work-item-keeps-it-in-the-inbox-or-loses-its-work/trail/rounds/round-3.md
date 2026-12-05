# Review round 3: 1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work

```iadd
target: f48c1ad8, fixes 70ed8382..f48c1ad8
```

The round is the verifying round after round 2's fix pass and a merge of the base. It reviews the commits after round 2's record `70ed8382` up to `f48c1ad8`. The branch's own commits are the fix pass `cefa88d2`, `c0972b1a` and `9014db1f`, the close of round 2's findings `3ba9d360`, and the orchestrator's fold `8e39e330`, read with `git log --no-merges -p 70ed8382..f48c1ad8 ^0f038009`. The merge `f48c1ad8` of `origin/release/v0.5.0` at `0f038009`, which holds #61's merge (#896), was read by its resolution, `git show --remerge-diff --ignore-submodules=none f48c1ad8`, as the plugin's `skills/code-review/merge-round.md` states. #61's side was read with `git show f48c1ad8^2:<path>`, and none of its text was reviewed as this work's. The round read the work item's `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md` and `changelog.md` whole at the target, and rounds 1 and 2.

Carried from rounds 1 and 2 and not established again: H1 to H4 and H7 word for word in the protocol, since the merge changed `apps/desktop/src/shared/protocol.ts` only in the comment over `removeRepository` and around #61's new messages; and the earlier merge `35791388`'s resolution. Re-established at the target, because the merge touched the file: each `createWorktree` and `planWorktree` call of `apps/desktop/src/daemon/daemon-creation.ts` still passes `taken: this.takenPath` (lines 253, 348 and 505), and `daemon-repositories.ts:323` still reads no folder of its plan (*Scope* item 7). Every verdict below was reached at `f48c1ad8`.

The fix pass's and the orchestrator's accounts were read as claims. The pass claims that `9014db1f` reduced the restore's removal to whether git lists the folder, with no change of behaviour. That holds: `restoreFromStore` writes `restoring` before it reads `leftByStore` (`apps/desktop/src/daemon/worktree-archive.ts:510`), so the removed clause decided nothing. Finding 1 is about the behaviour that both forms share. The orchestrator claims that the merge kept both sides in its seven conflicted files and set `screenshot-command.test.ts`'s count to 300. Both claims hold. The merge base of the two sides, `72df6b26`, held 46 views (276 shots). Each side added 2 views: this work added `archive` and `restore`, and #61 added `resume` and `conversations`. The merged `VIEWS` holds 50 views, and 50 views in 6 looks make 300 shots. A word-by-word comparison of each resolved long line with both sides (`python3 linecheck.py`, `## Probes`) found both sides' insertions whole in `docs/design.md`, `docs/design.ko.md` and the comment and list of `apps/desktop/test/screenshots.ts`.

What the orchestrator asked of the merge holds, and each part was executed or read:

- **An archive that removes the folder keeps #61's pane records, and the offer reads "archived".** No step of `daemon-archive.ts` takes out a record. `ResumeSubject.offerOf` reads `archivedAt` before it reads whether the folder stands (`apps/desktop/src/daemon/daemon-resume.ts:148-149`), so a work item whose folder an archive removed offers `{ can: false, why: "archived" }` and not `folder-gone`. After a restart, `ArchiveSubject.recover` sets `archivedAt` on each work item a store belongs to (`daemon-archive.ts:184`) before the daemon listens (`daemon.ts:681`). `offerOf` is read at each listing, so the order of `resume.restore()` (`daemon.ts:676`) and the read of the stores decides nothing.
- **A restore brings the resume back.** `restoreRemoved` clears `archivedAt` once `restoreFromStore` put the folder back (`daemon-archive.ts:369-373`). `offerOf` then finds the folder standing. A resume and a bring-in read `whyNoRun`, which refuses while an archive is under way or the work item is archived (`daemon-work-items.ts:351`, `daemon-resume.ts:226`, `daemon-conversations.ts:192`). The merge's case `daemon-resume.test.ts` "keeps a pane's record at an archive that removes the work item's folder (#60)" holds all three points and passed in this round's run.
- **#61's `dropPaneRecords` on a reused id and this work's store-belonging rule agree.** Each one reads a work item that takes an earlier work item's id as another work item. #61 drops the earlier records where a creation gives the id (`daemon-creation.ts:266`, `:523`). This work leaves a store whose manifest's repository or worktree is not the new work item's, and owns it to no work item (`daemon-archive.ts:177-180`). That new work item cannot have the store's worktree, because `holdsPath` keeps a left store's path from a creation. A delete and a repository's removal drop the records through `WorkItemsSubject.dropWorkItems` (`daemon-work-items.ts:386`), where the store's own rules already stand.
- **Both works' design rows stand in both editions.** `git diff 0f038009 f48c1ad8 -- docs/design.md docs/design.ko.md` adds this work's rows "The archive dialog" and "The restore dialog" and the delete dialog's new head, and #61's row of the conversations dialog stands unchanged beside them.

## Findings

### 1. A restore removes a worktree git lists at the folder of a finished archive where that worktree's folder is gone, though *Scope* item 10 has its plan blocked and nothing remove it

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/worktree-archive.ts:484`, `apps/desktop/src/daemon/worktree-archive.ts:461`, `apps/desktop/src/daemon/worktree-archive.ts:511-513`, `apps/desktop/test/worktree-archive.test.ts:542-559`
evidence: executed `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round3_probe.test.ts test/worktree-archive.test.ts test/daemon-resume.test.ts test/daemon-archive.test.ts` in `apps/desktop` of the round's clone at f48c1ad8, case K (`## Probes`); executed `git grep -n -e "folder is gone" -e "nothing removes it" -e "no cut step of the store left"` over `apps/desktop/src/daemon/worktree-archive.ts`, `apps/desktop/src/daemon/daemon-archive.ts`, the two archive test files, the work item's `frame/` and `changelog.md` and `docs`; read `apps/desktop/src/daemon/worktree-archive.ts:446-450`, `apps/desktop/src/daemon/worktree-archive.ts:467-488`, `apps/desktop/src/daemon/worktree-archive.ts:508-513`
reopens: round-1#1
recurs: round-2#1
```

Why it matters: round 1's close of finding 1 says that the fix "takes a worktree git lists at the folder of a store holding `removed` for no step of the store's, which the restore's plan blocks and nothing removes". The fold put the same rule into *Scope* item 10 (`frame/design.md:67`): such a worktree, "as one a person added there by hand or one a daemon of an earlier build, which reads no store, gave a new work item", is one that "nothing removes", and "it blocks the restore's plan". The close does not hold where that worktree's folder is gone. `planRestore` blocks only where something stands at the folder (`worktree-archive.ts:484`: `lstatOrNull(worktree) !== null && !leftByStore(...)`). `restoreFromStore` then force-removes any worktree git lists there (`worktree-archive.ts:513`). The fix pass's `9014db1f` kept this behaviour, wrote it into the comment at `:511`, and pinned it with a new case (`apps/desktop/test/worktree-archive.test.ts:542`), whose name says that "the listing goes". The units are `planRestore` and `restoreFromStore`. `restoreFromStore` is where round 2's finding 1 stood.

Case K of the probe made the frame's own example. After an archive whose removal ended, a worktree was added at the folder on a branch `mine`, and then its folder was removed by hand. The plan's `blocked` was null, and the start gave no removal. The restore then removed git's listing of `mine`'s worktree and put this work item's worktree there. The branch `mine` stayed.

No file is lost, since the folder was already gone. The defect is the state it leaves in the frame's second example. A daemon of an earlier build takes the folder's path for a new work item B, because it reads no store. If B's folder is then removed by hand, a restore of the archived work item A goes through. Git then lists only A's worktree at the path, and B is still listed in Owlery with that path as its worktree. `whyNoRun` finds B's folder standing again, so B's panes, a resume of B's pane and B's chain would run in A's checkout on A's branch. The restore dialog says nothing of this, because its plan is not blocked.

The statements of the rule were listed by the `git grep` above. This search finds only those wordings, so it is a sample under contract rules 12 and 19. It printed *Scope* item 10 (`frame/design.md:67`), the row *Restore refused* (`frame/design.md:92`), `planRestore`'s docstring (`worktree-archive.ts:461`) and the case at `worktree-archive.test.ts:542`. Reading the code found the comment at `:511`, and reading `changelog.md` found its line 29 ("A worktree someone else made at that path stays as it is: the restore is refused"). The snippet below keeps the frame's rule and changes the code, so each of those statements is true after it, except the case and the comment, which it rewrites. Suppose the orchestrator judges instead that a listing whose folder is gone may go. Then the fold owes *Scope* item 10, the row *Restore refused* and `changelog.md:29`, and the code stays as it is. The fix replaces no mechanism: it adds one condition to the plan.

```ts
// apps/desktop/src/daemon/worktree-archive.ts, planRestore, in place of line 484.
// A worktree git lists at the folder that no cut step of the store left blocks the restore, whether or not its folder stands (Scope item 10).
// No OS precondition: lstat and git's listing are read as today.
const leftHere = leftByStore(store, listed, worktree);
if (lstatOrNull(worktree) !== null && !leftHere) blocked = `${worktree} holds a file or folder now, so the worktree cannot come back there.`;
else if (own !== undefined && !leftHere) blocked = `Git lists another worktree at ${worktree}, whose folder is gone, so the worktree cannot come back there until git prunes it (git worktree prune).`;
```

```ts
// apps/desktop/src/daemon/worktree-archive.ts, planRestore's docstring, line 461: "...where a file or a folder stands at the worktree's folder
// that no cut step of the store left, or git lists a worktree there that none left, where another worktree has the branch..."
// restoreFromStore, the comment at line 511:
// `git worktree add` refuses a folder git lists until its worktree goes. The plan the caller read blocks a worktree git lists here that no step of the store left, whether or not its folder stands, so one listed here now is one a cut step of the store left.
```

```ts
// apps/desktop/test/worktree-archive.test.ts, in place of the case at line 542:
it("blocks the restore where git still lists, at the folder of an archive whose removal ended, a worktree someone made whose folder is gone, and removes nothing of it", async () => {
  const made = repository();
  const place = await worktreeWithWork(made);
  const store = join(made.archives, "7");
  const read = await readArchive(made.repo, place.worktree, { store, sizes: false });
  const manifest = await keepInStore(store, read, [], { ...ABOUT, repo: made.repo });
  await removeArchived(store, manifest, read.held);
  git(made.repo, "worktree", "add", "--quiet", "-b", "mine", place.worktree);
  rmSync(place.worktree, { recursive: true, force: true });
  expect((await planRestore(store, manifest)).blocked).toBe(`Git lists another worktree at ${place.worktree}, whose folder is gone, so the worktree cannot come back there until git prunes it (git worktree prune).`);
  expect(git(made.repo, "worktree", "list", "--porcelain")).toContain(place.worktree);
  // Once git prunes the listing, the restore goes on as for a folder nothing stands at.
  git(made.repo, "worktree", "prune");
  expect((await planRestore(store, manifest)).blocked).toBeNull();
});
```

```iadd
verdict: deferred #898
answer: The finding stands at the third finding of the chain `round-1#1`, `round-2#1`, `round-3#1`, which `chain_check.py --baseline origin/release/v0.5.0 --worktree` named at `10752411`, so under `CLAUDE.md` *Review* no fix pass takes this `should`: #898 carries it, with the round's proposed change to `planRestore` and its case. So that no record promises what the code does not do, `f8cba6c2` writes into *Scope* item 10 (`frame/design.md`), the row *Restore refused* and `changelog.md` that a worktree git lists at the folder whose folder is gone is not blocked and loses git's listing until #898 changes it; the judgment stands in `frame/plan.md` *Judgments of the run*.
```

### 2. `gaps.md` keeps the screenshot run closed at `cfc4b131`, while the merge `f48c1ad8` changed paths the screenshot run reads

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md:9`
evidence: executed `git diff --name-only 8e39e330 f48c1ad8 --` over the paths the `screenshots` entry of `Check inputs` in `agentory/config.json` selects, in the round's clone; executed the plugin's `python3 skills/verify/scripts/unverified_check.py` over the work item's `gaps.md` in the branch worktree at f48c1ad8, which printed "2 open · 2 closed"; read `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A heavy check runs where its input changed**
```

Why it matters: the row *The screenshot run* (`gaps.md:9`) is closed by the fix pass of round 1's run at `cfc4b131`, and says "No kept shot changed in what it draws, so the work item commits none again". `CLAUDE.md` *Work items across sessions and machines* has the screenshot run run again after a merge of the base where the merge's diff touches the paths of the `screenshots` entry. It also opens and compares only the views whose shots the work item commits, here `archive` and `restore`. The merge `f48c1ad8` changes, against its first parent `8e39e330`, these paths of that entry:

- in `apps/desktop/src/renderer/`: `conversations-dialog.ts`, `index.html`, `renderer.ts`, `stage.ts`, `view/accounts.ts`, `view/conversations.ts`, `view/pane.ts`, `view/stage.ts` and `work-item-view.ts`;
- in `apps/desktop/src/shared/`: `protocol-conversations.ts`, `protocol-sessions.ts` and `protocol.ts`;
- in `apps/desktop/test/`: `screenshots.ts`, `screenshots-app.ts` and `screenshots-views.ts`;
- `docs/design.md`.

The run of the two views is therefore owed at the merge. The check reads the row as closed, and no other row names the run. So the orchestrator, which answers the open rows before the inspection, and the inspector, which reads the memo, would both take the shots as compared at the head. This is the same kind of defect as round 1's finding 7, at a merge that came after that close. That close and round 2's finding 2 held when they were made.

The row stays closed, since a row of `## Not verified` is ended by its `closed` mark and is not reworded. The memo gains an open row:

```markdown
| The screenshot run after the merge of the base `f48c1ad8`, which brought #61's changes to `apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-views.ts` and `docs/design.md`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. The views whose shots the work item commits, `archive` and `restore`, are opened and compared with the kept ones, as `CLAUDE.md` *Work items across sessions and machines* states. | the orchestrator, which takes the run and closes this row |
```

```iadd
verdict: fixed f8cba6c2
answer: The screenshot run after the merge was already executed by the merge's builder on the resolved tree committed as `f48c1ad8` (`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/merge/shots pnpm run screenshots` in `apps/desktop`, exit 0, 100 shots), with the `archive` and `restore` views compared pixel by pixel against the kept shots: only the fixture's commit hash line and the temporary folder's name differ. `f8cba6c2` writes it as a closed row of `gaps.md` `## Not verified`, naming the merge and the paths it changed, and the orchestrator opened the new `night-watch-dark-restore.png`. No kept shot changed in what it draws, so none is committed again. The change touches the work item's records alone, which the inspector reads.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `restoreFromStore` adds the intent-to-add entries with `git --literal-pathspecs add --intent-to-add --force --` (`apps/desktop/src/daemon/worktree-archive.ts:534`), as H5 now states. Round 2's probe cases G and I were written again as this round's cases G and I and run at the merged tree. G printed ` A app/[id]/page.tsx` and `?? app/i/page.tsx` both at the archive and after the restore. I restored with no throw, printed ` M .gitignore` and ` A x.log` at both, and left no store. The case `worktree-archive.test.ts` "gives back each intent-to-add entry as the path itself" passed in the same run. The close's answer lists the paths into and out of `restoreFromStore` that its `recurs:` line owes, each with a case. The path "a worktree git lists at a folder that is gone" is listed and held by a case, and that case pins a removal *Scope* item 10 forbids, which is finding 1. The answer's mutation claim was read and not run again: the blob `42ac1ce4` it names is the file's blob at `cefa88d2` (`git show cefa88d2`). The fix adds two arguments to one command, and it replaces no mechanism and closes no race. Executed and read.

```iadd
confirms: round-2#2
```
What holds: the rows *The screenshot run* and *What the delete dialog and the repository's removal dialog show in the built app* open their Item cell with `closed` (`gaps.md:9-10`). The plugin's `unverified_check.py` printed "2 open · 2 closed", and the two open rows are the owner's Q1 and the orchestrator's broad gate. The row that the merge made stale is finding 2, a new defect of the merge and not of this close. Executed.

What matched: the fold `8e39e330` states in H5 the command `restoreFromStore` runs (`worktree-archive.ts:534`), and the ` D` entry that is not kept, filed as #897. `gaps.md` `## Not done` names the same entry. Read.

What matched: the fix pass's new cases each cover something their group did not. "gives back each intent-to-add entry as the path itself" holds paths with brackets and ignored paths, which the earlier intent-to-add case does not. "refuses to write a staged entry whose bytes in the store no longer hash" is the one case of the hash check. The merge's case in `daemon-resume.test.ts` is the one case of a pane record across an archive that removes the folder and a daemon's restart. The group's case "keeps it at an archive" archives with the folder kept and does not restart. Read; all ran green in this round's run.

What matched: the merge's resolution of `daemon-handlers.ts`, `daemon-work-items.ts`, `daemon.ts` and `protocol.ts` keeps both sides. The handler table holds this work's four rows and #61's three (`daemon-handlers.ts:79-81`, `:121-124`). `WorkItemsUses` holds `dropPaneRecords` beside this work's three store uses. `runDir`'s comment names `panes.json` and `archives/`, and its "first eleven" counts the eleven files it lists before `heavy-runs.jsonl`. The comment over `removeRepository` keeps the store `archives/<id>/` among what stays. `screenshot-command.test.ts` passed at 300 in this round's run. Executed and read.

One subject: `apps/desktop/src/daemon/daemon.ts` is still the daemon's root, which builds each subject once and wires it, and its growth past the merge base, from 923 to 946 lines, is the archive subject's import, field, construction, uses in the work items' wiring, handler entry and wait in `listen`, all wiring of that one subject.

One subject: `apps/desktop/src/renderer/index.html` is still the window's one document, the markup and the styles of every view and dialog, and its growth past the merge base, from 1512 to 1553 lines, is the markup and the styles of the archive dialog's choices, the restore dialog and the archived line's mark.

Weighed and no finding: `gaps.md` `## Not done` says of the ` D` intent-to-add entry that "The orchestrator files the issue", which H5 names as #897. A reader of the pull request body finds the issue in H5, and the bullet's reader files nothing it acts on wrongly, so the difference is the wording of a record. The order in `restoreRemoved` that clears `archivedAt` before `beginSetup` copies the included paths (`daemon-archive.ts:373-377`) is phase 1's and outside this range. Since #61, a resume can reach that window only by a request sent before the lists name the pane as able to resume, and the round leaves it unjudged as code outside the fix diff.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether `claude --resume` from a pane of a restored folder finds the conversation the pane held before the archive | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/frame/questions.md` Q1 | the owner |
| The whole suite, the typecheck, `test:app` and the broad gate at the head; the round ran its probe file, `worktree-archive.test.ts`, `daemon-resume.test.ts`, `daemon-archive.test.ts` and `screenshot-command.test.ts` alone | `agentory/threads/1796454507-closing-a-work-item-keeps-it-in-the-inbox-or-loses-its-work/gaps.md` `## Not verified` | the orchestrator: after the fix pass of this round's findings, and the round or the inspector's confirmation that reads it, its runs on the real path, the screenshot run of finding 2 among them, then its broad run, then the inspector's spawn, in the order the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives |

## Probes

| Command | Result |
|---|---|
| `caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_round3_probe.test.ts test/worktree-archive.test.ts test/daemon-resume.test.ts test/daemon-archive.test.ts`, in `apps/desktop` of the round's clone at f48c1ad8, run once; the probe file runs `worktree-archive.ts` on temporary repositories, asserts nothing and prints | exit 0, 4 files and 54 cases passed: the probe's 4, `worktree-archive.test.ts`'s 19, `daemon-resume.test.ts`'s 15 and `daemon-archive.test.ts`'s 16. Case A, round 2's case A written again: `blocked` was the sentence "... holds a file or folder now, so the worktree cannot come back there.", `ends=0`, `mine.txt stands=true`. Case G: `intentToAdd=["app/[id]/page.tsx"]`, `before=" A app/[id]/page.tsx\u0000?? app/i/page.tsx\u0000"`, `after` the same. Case I: `before=" M .gitignore\u0000 A x.log\u0000"`, `restore="restored"`, `store stands=false`, `after` the same as `before`. Case K: `listedBefore=true blocked=null startEnds=0`, and after the restore git listed at the folder only the worktree on `refs/heads/owlery/work`, with `mine branch="mine"` |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/screenshot-command.test.ts`, in `apps/desktop` of the round's clone at f48c1ad8, run once | exit 0, 1 file and 8 cases passed |
| `python3 linecheck.py` in the round's scratch folder, run once: for the long lines of `docs/design.md` and `docs/design.ko.md` that list the screenshots' views, and the comment and the list `VIEWS` of `apps/desktop/test/screenshots.ts`, it compared the words of each side, `8e39e330` and `0f038009`, with their merge base `72df6b26` and with the merge `f48c1ad8` | each resolved line holds both sides' insertions whole: this work's archive and restore views and #61's resume and conversations views, in each of the four lines |
