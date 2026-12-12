# Review round 2: 1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited

```iadd
target: 06262dcdd, fixes 73e83847..06262dcdd
```

This is a verifying round. It reviewed the diff of round 1's fix pass, `7cec3aa11` to `9d6881277`, with the orchestrator's close commit `c7b6cb3a6` and its correction `06262dcdd`, and the code that diff calls. The range holds no merge of the base. Stage 1 read issue #1083 with its two comments, `routing.md` and the record of round 1, then the fix diff, before any other record of the work item. The round ran in a clone of the branch at the target, with the worktree's dependency folders copied in.

Carried from round 1, and not re-established: where the save, the worktree's turn and the chain's start live, and round 1's judgments of the lines the two commands of `CLAUDE.md` *Review* print for files the fix did not change. Every verdict below was reached at this target.

## Findings

### 1. A closing record named with a long s (U+017F) still reads as editable, and its save writes the record

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/hand-save.ts:80-100`, `apps/desktop/test/hand-save.test.ts:149-172`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts` in `apps/desktop` of the clone, and `node test_tmp_fold.mjs` in the round's scratch folder; read `apps/desktop/src/daemon/hand-save.ts:91-102`, `apps/desktop/src/daemon/chain/step.ts:282-285`
reopens: round-1#3
recurs: round-1#3
```

Why the close does not hold: the fix compares a path's parts with the names in their folder by `toLowerCase` after Unicode's composed form (NFC) (`hand-save.ts:98`). A Mac's volume does not compare names that way. It folds case by Unicode's case folding, and that folding maps the long s, U+017F, to `s`. The probe `test_tmp_fold.mjs` wrote `inspection.md` on the volume and read it back as `in` U+017F `pection.md`. The volume opened the file. The fix's comparison found no entry for that part at all, so it ends its check (`hand-save.ts:99`). The closing-record check after it compares letter for letter (`step.ts:284`) and does not match. The end-to-end probe made a work item whose `inspection.md` reads "Verdict: withheld". `editOf` of `agentory/threads/1-item/in` U+017F `pection.md` gave `readOnly: null, commits: true`. `saveFile` then wrote "Verdict: cleared" to `inspection.md`. Git refused only the commit's pathspec, and `git status` printed ` M agentory/threads/1-item/inspection.md`. That is round 1's outcome for `INSPECTION.md`, reached by another spelling.

E3 says a closing record is drawn read-only, and E20 says "An edit of a closing record is never saved". The correction row of 2026-12-13 in `frame/plan.md` *Judgments of the run* says finding 3 "compares a path with the closing records and `.git` as the volume compares names". The code repeats one part of the volume's folding by hand, and no list of letters written in the code covers the whole of it. Round 1's own paste-ready fix carried the same sample, so the defect stands in code that round asked for. The probe tried eleven spellings. Of the spellings outside ASCII, only the long s opened the file; U+0130, U+0131, U+200B, U+200C, U+FEFF and U+FF0E did not. That list is a sample, and the fix below does not depend on it, because it asks the volume.

The replaced loop handles four inputs, and the fix keeps each of them:

- a part whose name the folder holds in the same composed form, which goes on to the next part;
- a part the folder holds in other letters, which makes the file read-only;
- a part no entry answers, which ends the check;
- a folder that cannot be listed, which ends the check.

The fix changes only the second input. The volume decides it, through `lstat`, in place of `toLowerCase`.

```ts
// apps/desktop/src/daemon/hand-save.ts, whyReadOnly, in place of the loop over `parts`.
// Precondition: `lstat` is imported from "node:fs/promises" already. lstat does not follow a link at the part, which `linkAbove` and the read judge.
for (let at = 0; at < parts.length; at++) {
  const folder = join(worktree, ...parts.slice(0, at));
  const names = await readdir(folder).catch(() => null);
  if (names === null) break;
  const part = parts[at]!.normalize("NFC");
  if (names.some((name) => name.normalize("NFC") === part)) continue;
  // The folder lists no entry by these letters. Where the volume still finds one, it found it by its own folding, which no comparison written here repeats.
  const found = await lstat(join(folder, parts[at]!)).then(
    () => true,
    () => false,
  );
  if (found) return `\`${path}\` names \`${parts.slice(0, at + 1).join("/")}\` in other letters than its folder holds it by, so Owlery saves no file by that path`;
  break;
}
```

```ts
// apps/desktop/src/daemon/hand-save.ts, the docstring of whyReadOnly, in place of the sentences from "A volume that ignores case" to the end of the paragraph:
 * volume that ignores case, as a Mac's does, finds a file by other letters
 * too, by a folding of its own. So the first check holds each part to the
 * names its folder lists, in Unicode's composed form, which git on a Mac
 * prints, and reads a part that its folder lists by no such name, and that
 * the volume still finds, as named in other letters. A folder that cannot be
 * listed, or a part the volume does not find, ends that check, and the read
 * of the file says the rest.
```

The case at `apps/desktop/test/hand-save.test.ts:149` also reads `${DIRECTORY}/inſpection.md` as read-only with the sentence that names it, and its save as refused with `inspection.md` unchanged on disk. `git grep -n -e "case aside" -e "toLowerCase() === part" -e "in other letters than its folder"` over `apps` and the work item's records, the round records aside, printed `hand-save.ts:86` and `:98`, `protocol-files.ts:38`, `hand-save.test.ts:149` and `:151`, and `changelog.md:5`. The fix owes the first two. The other four state the read-only reason, which stays as written. That search is a sample, since a sentence that states the comparison in other words does not match it.

```iadd
verdict: fixed 950315d34
answer: `hand-save.ts#whyReadOnly` no longer rebuilds the volume's comparison: a part its folder lists by no name equal in Unicode's composed form, and that `lstat` still finds, reads as named in other letters, so the volume's own folding decides, the long s's among it; the paste-ready loop and docstring were read against E3, E8, E20 and the two callers (`editOf`, reached from `file-reads.ts#readWorktreeFile`, and `saveFile`, both handed only paths `insideWorktree` takes, so no part is empty, `.` or `..`, which `lstat` would find as the folder) and taken, with the precondition comment left out and the note on links moved into the loop's comment. The rule the guard decides by: a part is held to the names its folder lists, and a part listed by no such name that the volume finds is refused; it lists no letters. The replaced lines handled, read from them and from what `readdir` returns: a part its folder lists in the same composed form, kept; a part the folder lists in other letters, kept and now decided by the volume; a part no entry answers, kept (`lstat` fails, the check ends); a folder that cannot be listed, kept; each held by the case "reads a path that names a file or a folder in other letters than its folder holds it by as read-only, ... (E3, E8)" of `hand-save.test.ts`, which passed at the round's target (round 2's narrow run) and passes at HEAD (`한글.txt` written decomposed, `INSPECTION.md`, `AGENTORY`, `.GIT` and `폴더/A.TXT`, `gone/.git/config`, `unlisted/latin.txt`). Two items the old lines handled are dropped: the long s and any other letter the volume folds and lowering of case does not, which is the defect; and, on a volume that tells case apart, a part that differs from a listed name in case alone and names no file, which the old lines refused and which now ends the check, since the volume finds no file by it, so the read sends no `edit` and a save is refused as no file. An entry made between the listing and `lstat` reads as other letters, a refusal on the safe side that the next read clears. Paths into and out of `whyReadOnly` at HEAD, each with its case of `hand-save.test.ts`: entered from `editOf` through the read and directly, and from `saveFile`; it ends at named in other letters (the case above, its long s among it, and its saves of `INSPECTION.md` and of the long s spelling refused with `inspection.md` unchanged), a `.git` part and a closing record, a repository inside the worktree, bytes not UTF-8, and mixed line breaks (each in "reads a closing record of the work item's directory, ... (H2, E3)"), and null (`routing.md` in that case, and "says a save of a file the head, the index and the disk hold alike commits, ... (H2, E4)"). Seen red: `agentic red --from 0180f3712 --tests "node scripts/test-in-electron.mjs test/hand-save.test.ts --testNamePattern='as the volume finds it|only the volume'" src/daemon/hand-save.ts` in `apps/desktop` printed `agentic red: red (exit 1 with the paths as 0180f3712 holds them, exit 0 at HEAD 950315d34; 0 of 1 paths did not stand at 0180f3712, and 0 files of HEAD's were taken out; 2.2s)`, failing at `hand-save.test.ts:163`, the long s's read-only sentence (expected the sentence, received null). `agentic mutate src/daemon/hand-save.ts` with three replacements (`if (found) return` made `if (false) return`, the found arm made `false`, the not-found arm made `true`), `--tests "node scripts/test-in-electron.mjs test/hand-save.test.ts"`, printed `agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.5s)`; no mutant survived. Round 2's nit on `gaps.md`: phase 3's *Verified by* cell gives E15's runs to the build, so the deletion is now run on the real path: `eb8619ad5` adds the case "lets go the unsaved text kept for a work item once it is deleted, so the page holds none of it (E15)" to `file-edit.test.ts`, and `d9603a0aa` lets it run alone; it reads the page's memory through `Runtime.queryObjects`, as `inspection-sheet-view.test.ts` reads the page's sockets, finds one map whose entry under the work item's id holds that work item's edit, deletes the work item through the case's client, and finds none; the archive case's request helper moved to the describe so both cases use it. Shown red with `agentic mutate` in `apps/desktop`, `--replace '  forgetEdits(held.workItems);' ''` on `src/renderer/renderer.ts` and `--replace '  for (const id of keptGo(kept.keys(), listed)) kept.delete(id);' ''` on `src/renderer/file-edit.ts`, each with `--tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts --testNamePattern=once.it.is.deleted"`, each printing `red: the cases failed against the mutation (exit 1)`, failing at `file-edit.test.ts:694`, the read after the delete (expected 0, received 1). `gaps.md` closes the deletion's row by that run, and keeps the row of "Close Window" in the app as it ships with the orchestrator, now saying why no case reaches it: a case could start the app as it ships through `BuiltApp.start`'s `keepBackground`, but its window would take the focus and keys of the person at the machine, and `docs/architecture.md` *Measure before building* has every start an agent makes set `OWLERY_BACKGROUND=1` and leaves what only a person's start shows to a person. Executed in `apps/desktop` at `d9603a0aa`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts test/korean-file-edit.test.ts test/korean-file-edit-run.test.ts test/hand-save.test.ts test/daemon-hand-save.test.ts`, 5 files passed, 73 cases and 1 skipped, which is the real path of phases 2 and 4 over the changed save; `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`, 18 cases passed; `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/hand-save.test.ts`, 18 cases passed; `pnpm run typecheck`, exit 0. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/daemon/hand-save.ts apps/desktop/test/hand-save.test.ts` names the daemon's and the built app's readers, which the broad gate runs. The evidence's search, run again at HEAD over `apps` and the work item's records with the round records aside, prints `hand-save.ts:88`, `:100` and `:105`, the new wording; `protocol-files.ts:38`, `hand-save.test.ts:149` and `:151`, and `changelog.md:5`, which state the read-only reason and stand as written; it prints no "case aside" and no `toLowerCase() === part`. `trail/phases/phase-3.md` stands as of its commits where it says no case of the app reaches the loop of `forgetEdits` at an archive or a deletion; at HEAD the archive's case and the deletion's case reach it.
location: `apps/desktop/src/daemon/hand-save.ts`, `apps/desktop/test/hand-save.test.ts`, `apps/desktop/test/file-edit.test.ts`, `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md`
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `daemon-chain-start.ts#ChainStartSubject.beginChain` (`:211-230`) now runs `whyNoChain` and the entry into `chains` inside the worktree's turn, and a refused start lets the turn go. The round read every writer of that turn at the target: `HandGitSubject.inTurn` (save, stage, unstage, commit, push), `WordSubject.tryWord` and `inWorktree`, `WorkItemsSubject.commitWord` and `beginChain`. The callers of `inWorktree` are the route's commit, the send of line comments, a stage's commit and `chainDirectory`. No caller of `beginChain` runs inside a turn. Each caller comes through `queueChange`, and the send of line comments starts the chain after its `inWorktree` has resolved (`daemon-line-comments.ts:280-301`). None of the reads `whyNoChain` hands `whyNoStart` waits for the turn, `chainBase` among them (`daemon-chain-run.ts:430-434`). So nothing deadlocks. The chain's own first commit through `chainDirectory` waits behind the tail the start set, and that tail resolves once the chain is marked running, without waiting for the run. The waits that grow are the acts queued behind a start: they now wait for the start's local git reads. The daemon's close waited for those reads before too, through `this.changing` (`daemon.ts:860`). Three acts are now refused or held where they ran before. A save, a stage, an unstage or a commit asked during the checks is refused as one asked while the chain runs. A word's commit or a route change tried then waits for a session, as it does while a chain runs. A send of line comments that lands then is refused before it commits its batch, where before it committed the batch and its own start was refused as running. Each is the hold E11 and E20 ask for. The push reads nothing of what runs, so it still runs, now after the checks. Executed: the race's case `daemon-hand-save.test.ts:187` passed in the narrow run, and `agentic mutate` of the refused start's release turned 10 cases red in `chain-start-stopped.test.ts` and `daemon-new-inspection.test.ts` (`## Probes`).

```iadd
confirms: round-1#2
```
What holds: `hand-save.ts:315-317` reads the bytes again after git's reads and the environment's read, just before `writeWhole`, and refuses a changed or a removed file. The case `hand-save.test.ts` "refuses, with nothing written, a save whose file another writes or removes while the save's git reads run" passed in the narrow run, and its `core.fsmonitor` stand-in opens the window it names. The changelog bullet names the span still open between that read and the rename.

```iadd
confirms: round-1#4
```
What holds: the environment is read before the write (`hand-save.ts:306-309`). A message holding NUL is refused where the save would commit (`:304`). A `git commit` that cannot start is answered as a commit that did not happen (`:250`). `headOf` cannot reject, since `gitIn` hands `execFile`'s failure to its callback (`worktree-git.ts:37-41`). So no step after the write throws, as the docstring of `saveFile` says. Its case passed in the narrow run.

```iadd
confirms: round-1#5
```
What holds: `korean-file-edit.ts` holds no `SAID`, and `case-candidates.mjs` prints no line for it at the target.

```iadd
confirms: round-1#6
```
What holds: the cases at `file-edit.test.ts:573` and `:597` hold the close and show of the window, and the archive, over a kept edit. The run of the file with `OWLERY_BACKGROUND=1` passed 17 cases, those two among them. The deletion releases the edit by the same two lines as the archive (`renderer.ts:372`, `file-edit.ts:389`), since `keptGo` lets go each id the lists no longer hold. The fix pass's mutation of each of those two lines turned the archive's case red.

What matched: whether the change does what the issue asks. The fix diff keeps both *Done when* items as round 1 read them. It adds two refusals a person can meet: a path in other letters, and a message holding NUL or an environment that cannot be read. Finding 1 is the one gap in them.

What matched: whether what worked before still works. Executed in `apps/desktop` of the clone: `hand-save`, `daemon-hand-save`, `chain-start`, `chain-start-stopped`, `daemon-resume`, `daemon-new-inspection`, `daemon-hand-git`, `daemon-line-comments`, `daemon-word` and `daemon-route-commit` passed, 10 files and 132 cases. The waits and refusals the turn's change adds are read under the confirmation of round-1#1.

What matched: whether the tests protect the change, apart from the case finding 1 owes. The fix diff splits no module and removes, moves or narrows no case. The seam it adds is the turn's wiring into `beginChain`, and the probe of its release turned cases red.

Round 1's judgments carry for the three files `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` names at this target: `index.html` at 1740 lines, `renderer.ts` at 840 and `screenshots-views.ts` at 959. Their counts are those round 1 judged, and the fix diff changes none of the three.

The fix changed one file that `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` names: `korean-file-edit.ts`. It took out `SAID` and its words in the comment. The file's other `unreached` lines name the same exports as at round 1's target, and those after line 26 stand one line earlier. Round 1's judgment of each carries. No line names a case the fix added.

The suite's label is honest. `gaps.md` *Not verified* still gives the whole suite to the orchestrator's first broad gate, and no record of the fix pass calls it passed.

## Nits

| What differs | Location |
|---|---|
| The two rows the fix pass opened, the press of "Close Window" in the app as it ships and the deletion of a work item with an edit kept, name the orchestrator. Phase 3's *Verified by* cell gives E15's runs to the build and names no other party for them | `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md:9`, `:11` |
| The correction row of 2026-12-13 on `## Rule changes` says "a save and a person's git act wait for the chain". The build has them wait for the start's checks and then refuses each while the chain runs, and the push runs beside it. The rule's `to` says "wait for the same turn", which the build holds | `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck at the target | `agentory/config.json` *Broad gate* | the orchestrator, at the first broad gate |
| A press of "Close Window" in the app as it ships, over a kept edit | `agentory/threads/1797068262-a-file-opened-from-a-work-items-view-cannot-be-edited/gaps.md:9` | the orchestrator, or a person it leaves the run to |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/hand-save.test.ts test/daemon-hand-save.test.ts test/chain-start.test.ts test/chain-start-stopped.test.ts test/daemon-resume.test.ts test/daemon-new-inspection.test.ts test/daemon-hand-git.test.ts test/daemon-line-comments.test.ts test/daemon-word.test.ts test/daemon-route-commit.test.ts`, in `apps/desktop` of the clone at the target | 10 files passed, 132 cases, exit 0 |
| `agentic mutate src/daemon/daemon-chain-start.ts`, replacing the refused start's release `started.then(() => undefined, () => undefined)` with `started`, with `--tests` over `chain-start`, `chain-start-stopped`, `daemon-new-inspection`, `daemon-hand-save`, `daemon-hand-git` and `daemon-resume` | `red: the cases failed against the mutation (exit 1)`: 9 cases of `chain-start-stopped.test.ts` "a start that is refused" and the press case of `daemon-new-inspection.test.ts` failed |
| `node test_tmp_fold.mjs`, run once in the round's scratch folder: `inspection.md` and `.git/config` written, then read by other spellings | The volume opened `INSPECTION.md` and `in` U+017F `pection.md`. It did not open U+0130 or U+0131 in place of `i`, a U+200B, U+200C or U+FEFF before `.md`, or U+FF0E in place of the dot of `.git`. The fix's comparison called `INSPECTION.md` other letters and found no entry for the long s spelling |
| `node scripts/test-in-electron.mjs test/test_tmp_round2.test.ts`, run once in `apps/desktop` of the clone, on a work item made by `branchedWorktree` whose `inspection.md` reads "Verdict: withheld" | `editOf` of `INSPECTION.md` gave the read-only reason. `editOf` of `in` U+017F `pection.md` gave `readOnly: null, commits: true`. Its save answered `commit: null` with git's pathspec error, `inspection.md` read "Verdict: cleared", and `git status` printed ` M agentory/threads/1-item/inspection.md` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/file-edit.test.ts`, in `apps/desktop` of the clone at the target | 1 file passed, 17 cases, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the worktree's top | `index.html` 1740 from 1710, `renderer.ts` 840 from 836, `screenshots-views.ts` 959 from 954, each past the guide of 800 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the worktree's top | 2 `gated` lines and 15 `unreached` lines, none for `SAID` |
