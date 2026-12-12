# Review round 1: 1797065818-a-work-items-files-cannot-be-opened-from-its-view

```iadd
target: 031123fb against origin/release/v0.7.0
```

This is the first round, so it carries no fact from an earlier one. Every reading below was taken at the target. The runs took place in a clone of the branch made with `git clone --no-local`, at `<round scratch>/clone`, with the worktree's two `node_modules` folders copied in. The manifests are the same at the target and at HEAD. The issue was read with `gh issue view 180`. The frame was read with its correction rows first: the row on *Scope* item 1 (the reads take a copy of the index) and the row on H2 (a side names a commit by 4 to 64 hex digits).

## Findings

### 1. The Files tab says a file differs from its commit, and from the index, where git says the file is unchanged

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/file-reads.ts:216`, `apps/desktop/src/daemon/file-reads.ts:217`, `apps/desktop/src/daemon/file-reads.ts:251`, `apps/desktop/src/shared/protocol-files.ts:35`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:76`, `apps/desktop/test/file-reads.test.ts:254`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_files.test.ts` in `apps/desktop` of the clone (row of `## Probes`); executed `git grep -n -F -e '--no-filters' -e "bytes differ" -e "where their bytes differ" -- apps docs agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame`; read `apps/desktop/src/daemon/file-reads.ts:206-221`
```

Why it matters: `differsFrom` hashes the file on disk with `git hash-object --no-filters` (`file-reads.ts:217`) and compares the hash with the side's blob. A blob holds the file as git cleans it. That means after the path's attributes have applied their filters and line endings. The disk holds the file as git checked it out. Where the two forms differ, an unchanged file reads as changed. This happens in a repository whose `.gitattributes` sets `eol=crlf` or a `filter`, such as a large-file store or an encryption filter.

The probe put `*.txt text eol=crlf` in a base commit with `notes.txt`. It then made a work item's worktree. The file stood on disk as `one\r\ntwo\r\n`, and `git status --porcelain` printed nothing. `readFolder` gave `notes.txt` no mark. `readWorktreeFile` against the head commit and against `"index"` both answered `differs: true`. So the head of the Files tab tells the person "the worktree's file differs from that one, so the line may stand elsewhere now" (`view/files.ts#differsSays`). Meanwhile the tree's own mark, which `git diff` reads with the filters, says the file did not change. A person who opens a finding's file in such a repository is told that the line may have moved when it has not.

The comment at `file-reads.ts:216` claims that `--no-filters` "hashes the bytes on disk, which is what a side's blob holds". The probe shows a blob does not hold those bytes. The build follows H2 word for word: H2 (`frame/design.md:76`) says `differs` is true "where the file's bytes differ". So the frame told the build to compare raw bytes, and the fix needs the orchestrator's correction row of H2 beside the code. The class is each read of `differsFrom` that compares a file with a blob: a commit side, a tree side and the index side. The link branch compares `readlink` with the blob's text and does not meet a filter. The search on the fact's words is a sample. It printed `file-reads.ts:216`, `file-reads.ts:251`, `protocol-files.ts:35` and `frame/design.md:76`. It also printed `worktree-archive.ts:543`, which writes blobs of another subject and is outside this class.

```ts
// apps/desktop/src/daemon/file-reads.ts, in differsFrom, in place of lines 216 and 217
    // Hashed as git cleans the path's file, through its attributes' filters and line endings, which is what a side's blob holds and what `git diff` compares.
    return isLink || (await run(worktree, ["hash-object", "--", path])).trim() !== held.oid;

// apps/desktop/src/daemon/file-reads.ts:251, in readWorktreeFile's comment
 * differs from a side's where git's cleaned form of it differs from the side's blob, or one of the two holds no

// apps/desktop/src/shared/protocol-files.ts:35
 * and null for anything else. `differs` is true where the file, as git cleans it, differs

// apps/desktop/test/file-reads.test.ts, a case in "the file the worktree holds"
  it("compares a file as git cleans it, so a file git checked out with CRLF and nobody changed differs from neither its commit nor the index (scenario 4)", async () => {
    const { repo, root } = repository();
    committed(repo, "line endings", { ".gitattributes": "*.txt text eol=crlf\n", "notes.txt": "one\ntwo\n" });
    const made = await branchedWorktree({ folder: repo, title: "Clean form", root });
    const place: DiffPlace = { worktree: made.worktree, branch: made.branch, baseCommit: made.baseCommit, baseBranch: made.baseBranch };
    expect(readFileSync(join(made.worktree, "notes.txt"), "utf8")).toBe("one\r\ntwo\r\n");
    const head = git(made.worktree, "rev-parse", "HEAD").trim();
    expect((await readWorktreeFile(place, "notes.txt", { commit: head })).differs).toBe(false);
    expect((await readWorktreeFile(place, "notes.txt", "index")).differs).toBe(false);
  });
```

The orchestrator's correction row of H2, for `frame/plan.md` *Judgments of the run*, states: `differs` is true where the file, as git cleans it through the path's attributes, differs from the blob the side holds at the path.

```iadd
verdict: fixed a4d603d0bd7721a6de00e42a3be4778b91d1e3f3
answer: The correction row of H2 held against the code, and the probe's reading held: `differsFrom` now hashes the file with `git hash-object -- <path>`, so the path's attributes clean it as they do for `git diff`, and the comment of `file-reads.ts#readWorktreeFile` and the one of `protocol-files.ts#WorktreeFileRead` say so. The paste-ready case was written in the file's own style as one case of "the file the worktree holds" in `apps/desktop/test/file-reads.test.ts`, with one more assertion that a changed CRLF file differs. Shown red with only the flag `--no-filters` put back: it failed at `file-reads.test.ts:234` with "expected true to be false", the commit-side assertion on the unchanged file; green with the fix. What the replaced call handled: a file under no attribute (the same hash with or without the flag, held by the existing case of scenario 4 at its `same.txt`, `changes.txt` and `large.txt` assertions, which passed before and after), a file past the bound (its bound case stays green; with an attribute that applies a filter git reads the file whole to clean it, which the `--no-filters` form avoided, and no case holds that cost), a link (compared by `readlink`, not by this call, held by its own case) and a failed hash (null, unchanged). Phase 1's record (`trail/phases/phase-1.md`, the bullet naming `--no-filters`) states the old flag of its own commit and stands as it reads; HEAD holds the form without it. The evidence's command printed `file-reads.ts`, `protocol-files.ts`, `frame/design.md:76` and `worktree-archive.ts:543` before; `design.md` H2 was corrected by the orchestrator's commit `d9b0ec78`, `worktree-archive.ts:543` writes blobs of another subject and stands, and the one place that prints it now besides a phase record is none. The class was listed from the one function: a commit side, a tree side and the index side go through the same call.
```

### 2. A pane's tab now stands wholly past the strip's edge whenever a place's tab is in front in a view with an inspection sheet

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/work-item-view.ts:202`, `apps/desktop/src/renderer/index.html:434`, `apps/desktop/test/approval-line.test.ts:500`, `apps/desktop/test/diff-view.test.ts:196`, `apps/desktop/test/inspection-sheet-view.test.ts:220`
evidence: executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` in `apps/desktop` of the clone, with one line patched into its case of scenario 8 to print the strip's geometry, then restored (row of `## Probes`); read `apps/desktop/test/approval-line.test.ts:499-500`, `apps/desktop/test/diff-view.test.ts:195-196`, `apps/desktop/test/inspection-sheet-view.test.ts:219-220`, `gh issue view 1207`
```

Why it matters: this finding does not ask for #1207's fix. It names what this work adds to that issue. At the app's window of 1,440 px, with the Files tab in front, the strip measured 216 px wide. It drew "Inspection sheet" at -9 to 103 px, "Changes" at 103 to 170, "Files" at 170 to 216 and "Shell" at 216 to 277. So the pane's tab stood entirely outside the strip.

Before this work the sheet's and the Changes tabs ended at about 179 px, so the pane's tab started inside the strip. The cases that pressed it without a scroll passed then. The diff now scrolls the pane's tab into sight before each such press. Its own comment says why: "The strip of tabs holds more than its width at the app's window size, so the pane's tab is scrolled into sight first" (`approval-line.test.ts:499`, `diff-view.test.ts:195`, `inspection-sheet-view.test.ts:219`). The strip draws no scroll bar (`index.html:434`, `scrollbar-width: none`). So a person who presses "Files" or "Changes" in a view with a sheet no longer sees that a pane's tab exists. A mouse wheel that scrolls vertically cannot reach it. "Side by side" still brings the panes back.

#1207 names this exact width, so the release ships the defect knowingly. The orchestrator decides whether this work waits for #1207 or merges with it standing. That choice is what this finding asks for. The *Judgments of the run* row of #1207 weighed the strip as standing before this work. It did not weigh that this work moves a pane's tab from partly in sight to wholly out of sight.

```text
One of these, chosen by the orchestrator:
  (a) #1207's fix, a strip whose every tab is in sight or reachable by a control it
      draws, merges into the release branch before this work, and this branch takes
      it by merging the base; the scrolls the diff added to the cases then go, as
      #1207's third Done when item says.
  (b) This finding closes `deferred #1207`, its answer naming that the Files tab
      takes a view with a sheet from a pane's tab partly in sight to one wholly
      past the strip's edge, so #1207's pull request reads that as its baseline.
```

```iadd
verdict: deferred #1207
answer: The orchestrator defers it to #1207, which owns the strip's layout and now carries this work's measure: with the Files tab in front, a pane's "Shell" tab stands at 216 to 277 px, wholly past the strip's 216 px edge, where before this work it stood partly in sight. Whether #1207 joins release 0.7.0 is the owner's, as the release's milestone is; until then the built-app cases that scroll a tab into sight stand.
```

### 3. A file the branch deleted opens to a sentence that tells the person to press Refresh, which changes nothing

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/files.ts:164`, `apps/desktop/src/renderer/view/files.ts:66`, `apps/desktop/test/view-files.test.ts:105`, `apps/desktop/test/files-view.test.ts:229`
evidence: executed `git grep -n -F -e "Refresh to read the folder again" -- apps agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view`; executed `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts` in `apps/desktop` of the clone, 9 passed; read `apps/desktop/src/renderer/view/files.ts:66-68`, `apps/desktop/src/renderer/view/files.ts:159-165`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/trail/phases/phase-3.md:12`
```

Why it matters: the tree lists a file the branch deleted with its mark D, and a press opens it (`opensAsFile`, `view/files.ts:66`). The read answers `text: null`, so the tab says "The worktree holds no file at `gone.txt` now. Refresh to read the folder again." (`view/files.ts:164`). The built-app case pins that sentence for the deleted `gone.txt` (`files-view.test.ts:229`).

A Refresh reads the folder again, and the folder still lists `gone.txt` with D. So the sentence sends the person to an act that answers nothing. The same sentence stands for "Open file" on a file the branch deleted in the right column, which has no status to hide the button by (`trail/phases/phase-3.md:12`). Only a path that went after the folder was read is answered by a Refresh, and that is the one case the sentence was written for (S6).

The comment at `view/files.ts:66` says a deleted entry opens "which says so", and the sentence does not say so. The search on the sentence's words printed the code and its two cases. It is a sample, since a statement in other words escapes it.

```ts
// apps/desktop/src/renderer/view/files.ts:164
  return `The worktree holds no file at \`${path}\` now: the work item deleted it, or it went after the folder was read.`;

// apps/desktop/src/renderer/view/files.ts:66
/** Whether an entry opens as a file in the tab's file place: a file or a link, ignored or not, and one deleted since the base, whose place says the worktree holds no file there. */

// apps/desktop/test/view-files.test.ts:105
    expect(fileNotDrawnSays("gone.txt", read)).toBe("The worktree holds no file at `gone.txt` now: the work item deleted it, or it went after the folder was read.");

// apps/desktop/test/files-view.test.ts:229
      ["gone.txt", "The worktree holds no file at gone.txt now: the work item deleted it, or it went after the folder was read."],
```

```iadd
verdict: fixed a4d603d0bd7721a6de00e42a3be4778b91d1e3f3
answer: Held: the tree lists a deleted file with D and a press opens it, so a Refresh answers nothing. `view/files.ts#fileNotDrawnSays` now says "The worktree holds no file at `<path>` now: the work item deleted it, or it went after the folder was read.", and the comment of `opensAsFile` says the place says the worktree holds no file there. Both cases that pin the sentence carry the new text: `view-files.test.ts` for the function and `files-view.test.ts` for the deleted `gone.txt` in the built app, which passed (9 passed). `git grep -n -F "Refresh to read"` over `apps` and the work item prints none now; `apps/desktop/src/renderer/view/diff.ts:122` holds the Changes tab's own sentence on another subject (a source that no longer changes a file) and stands. The shots under `screenshots/` show no deleted file's place, so none was taken again.
```

### 4. The protocol's comment on `readWorktreeFile` states refusals the daemon does not make, and a side by its whole hash alone

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/protocol.ts:188`, `apps/desktop/src/daemon/diff-request.ts:45`, `apps/desktop/src/daemon/diff-reads.ts:47`
evidence: executed `git grep -n -F "COMMIT_HASH" -- apps/desktop/src`; executed `node scripts/test-in-electron.mjs test/view-files.test.ts test/diff-request.test.ts test/file-reads.test.ts test/daemon-diffs.test.ts` in `apps/desktop` of the clone, 44 passed; read `apps/desktop/src/shared/protocol.ts:186-188`, `apps/desktop/test/file-reads.test.ts:174`, `apps/desktop/test/file-reads.test.ts:211-212`, `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/plan.md:82`
```

Why it matters: #1083's framer reads H2 and the protocol that carries it. The comment on the request in `protocol.ts:188` states the request's refusals in three ways the daemon does not keep.

1. It refuses "each refusal of a `readFolder` but the bound on entries". That covers "a folder that neither the disk, git's index nor the base holds", but a path that holds nothing is answered with `text` null, not refused (`file-reads.test.ts:174`).
2. The same clause covers a `readFolder`'s link among its parts, the last part included. But a link at the path is answered with the path it names, as the comment's own next sentence says.
3. It refuses "a `since` that is no side `protocol-diff.ts#DiffSide` names with a whole hash". The correction row of H2 (`frame/plan.md:82`) and the code take a commit by 4 to 64 hex digits (`file-reads.test.ts:211-212`).

A client written to that comment handles a missing file as an error, and refuses to send a round's shortened commit. That is the very case the correction row was made for.

The pattern a commit's name is read by is written twice: in `diff-request.ts:45` and in `diff-reads.ts:47`, which `commitOf` reads. `sideNamed` accepts by one copy and `heldBy` resolves through `commitOf` by the other. Where one copy changes, a side the first accepts reads as gone and `differs` turns null, with nothing said.

```ts
// apps/desktop/src/shared/protocol.ts:188
  // Asks for the file a work item's worktree holds at a path, as the disk holds it now, and whether it differs from the file `since` holds there, `since` null where the window asks for no comparison (`protocol-files.ts#WorktreeFileRead`). The daemon answers with a `worktreeFile`, and with an `error` for an id it lists no work item under, a worktree that is gone, a path refused as a `readDiffFile`'s path is or with a link among the folders above it, and a `since` that is no side `protocol-diff.ts#DiffSide` names: a commit by its hash of 4 to 64 hexadecimal digits that git reads as no ref, or a tree by its whole hash. A path that holds no file, or a folder, is answered with `text` null, and a link at the path is never followed: its answer names the path it holds. A daemon of an earlier build answers with an `error` whose `unknown` is true.

// apps/desktop/src/daemon/diff-reads.ts:47
export const COMMIT_HASH = /^[0-9a-f]{4,64}$/iu;

// apps/desktop/src/daemon/diff-request.ts, in place of lines 44 and 45
import { COMMIT_HASH } from "./diff-reads";
```

The `import` belongs with the module's other import at its top. `diff-request.ts` then states no pattern of a commit's name of its own.

```iadd
verdict: fixed a4d603d0bd7721a6de00e42a3be4778b91d1e3f3
answer: Held on all three. The comment of `readWorktreeFile` in `apps/desktop/src/shared/protocol.ts` was written in the fix pass's words, not pasted whole, to state what the daemon does: an error for an id it lists no work item under, a gone worktree, a path refused as `readDiffFile`'s is or with a link above it, and a `since` that is no side (a commit by 4 to 64 hex digits that git reads as no ref, or a tree by its whole hash); a path with no file or a folder answers `text` null; a link at the path is not followed. `COMMIT_HASH` now stands once, exported from `diff-reads.ts`, which `diff-request.ts` imports in place of its copy; the import stands with the module's other import. `git grep -n -F COMMIT_HASH -- apps/desktop/src` prints the definition, its use in `commitOf` and the import and use in `sideNamed`. The cases of `diff-request.test.ts` (a shortened commit) and `file-reads.test.ts` (a shortened commit, and a name git reads as a ref) hold the pattern and passed. The two copies were the same string, so no case turns red on the removal of the copy and none was written; the unit is a moved constant. The record's nit on `frame/design.md:135` is the frame's text, which this pass does not write, and it stands for the orchestrator.
```

## Confirmations

What matched: whether the change does what #180 asks in its *Done when* items 3 and 4. A work item's view has a tab "Files" that lists the worktree as a tree. The files changed from the base are marked: committed, staged, not staged, untracked and deleted, and a folder that holds a change is set apart. A file opens read-only from the tree, from "Open file" on a changed file of the right column, from "Open file" on a file's head of the Changes tab, which serves a commit's diff (#62) at the selection's line, and from "Open file" on a finding's file at the finding's lines. The finding's file is reached from the inspection sheet's place. The press of the place keeps its view, which `frame/plan.md:38` chose (executed: `files-view.test.ts`, 9 passed at the target in the clone; read: `file-reads.ts`, `files-view.ts`, `file-tree.ts`, `diff-view.ts#openFromHead`, `finding-view.ts#showFinding`, `shared.ts#detail`).

What matched: whether what worked before still works. The diff moves the sheet's and the Changes tab's flags into one value, `screens.ts#placeInFront`. The four built-app files that press the view's tabs ran at the target: `diff-view.test.ts`, `inspection-sheet-view.test.ts`, `approval-line.test.ts` and `pane-tabs.test.ts`, 32 passed. The four files of the reads ran too: `view-files.test.ts`, `diff-request.test.ts`, `file-reads.test.ts` and `daemon-diffs.test.ts`, 44 passed. `git grep -w -e changesFront -e setChangesFront -e backFront -e setBackFront -- apps/desktop docs` printed nothing, exit 1 (executed). Finding 2 is the one change a person meets that the tabs' cases now scroll around.

What matched: whether the tests protect the change, with the seams the diff touches broken. The diff moves the place in front out of `sheet.ts` and `diff-view.ts` into `screens.ts`, so each call of `putInFront` that replaced a flag's setter is a seam.

- Removing `putInFront("back")` from `sheet.ts#pickPlace` turned the case of #425 in `approval-line.test.ts` red.
- Removing the guard `if (!backed && placeInFront === "back") putInFront(null)` from `work-item-view.ts#showView` turned no case of four built-app files red.
- Removing `putInFront(null)` from `work-item-view.ts#takeStarted` turned no case of five built-app files red.

The last two lines are moves of `if (!backed) setBackFront(false)` and of `setBackFront(false); setChangesFront(false)`, with the same behaviour for the two places they named. A move owes no case written new (`skills/code-review/SKILL.md` *Probes and regression tests*, the *Regression test* row), so neither break is a finding. The breaks ran over a sample of the built-app files, not all of them (rows of `## Probes`, executed).

What matched: the daemon's reads leave the worktree's index, its lock and its refs as they were. The read of a folder runs its one `git diff` on a copy of the index, as the correction row of *Scope* item 1 states. The case of a stale stat in `file-reads.test.ts` compares the index's bytes, the status and the refs before and after (executed, among the 44 passed; read `file-reads.ts#onIndexCopy`).

What matched: the security axis on a crafted path. `pathNamed` refuses an empty, absolute, `.` or `..` part. `linkAmong` refuses a link among the folders above the path. A link at the path is answered by `readlink` and not followed, and a pipe or a socket is no file, since `fileOf` opens only what `lstat` calls a file (read `diff-request.ts:19-21`, `file-reads.ts:49-56`, `file-reads.ts:224-244`, `file-reads.ts:255-268`; executed the refusal cases of `daemon-diffs.test.ts` over the socket). The race between that walk and the `open` is a row of `## Not judged`.

What matched: the daemon's close waits for a read of a folder under way. `readFolder` and `readWorktreeFile` both answer through `DiffsSubject#answer`, which adds each read to `reading`. The case of scenario 12 holds a `git diff` of the read and shows the close waiting (executed, among the 44 passed; read `daemon-diffs.ts:61-73`, `daemon-diffs.ts:139-153`).

What matched: each place the frame gave a subject holds its logic. The reads stand in `file-reads.ts` (*Scope* item 1). The tab, the tree and its words stand in `files-view.ts`, `file-tree.ts` and `view/files.ts` (*Scope* item 4). The openers stand where *Scope* item 5 puts them: `diff-view.ts#openFromHead` with `selectionStart`, `finding-view.ts#showFinding` and `shared.ts#detail`, each calling `files-view.ts#openFile`. `shared.ts#openFileButton` and `diff-editor.ts#drawText`'s two new methods are the parts those places draw with, and no second module imports CodeMirror (executed `git grep -n "@codemirror" -- apps/desktop/src`; read the diff).

What matched: each case of the diff that drives the built app waits for the state its next act stands on (`skills/code-review/when-a-case-acts.md`). Each press goes through `BuiltApp#click` or `BuiltApp#key`, which wait until the element stands, is enabled and holds still, and `key` waits until the element holds the keyboard. Each read after an act follows an `until` on a state the page sets from the daemon's answer, such as the drawn path with a `.cm-line`, a row's mark, or the folder's rows. The one `evaluate(...).click()` on a commit's row in `files-view.test.ts:345` acts on a row that `openView` drew with the view's title (read `files-view.test.ts`, `built-app.ts:618-629`, `built-app-presses.ts:286-291`).

What matched: each line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0` printed, run from the repository's top (executed).

- `gated` `files-view.test.ts:284`: the case stands. Its act opens the editor chosen in Settings, which needs an editor the main process lists on the machine. `diff-view.test.ts:332` and `pane-links.test.ts:531` hold the same gate for the same act, and the case ran and passed here among the 9.
- `paired` `diff-view.test.ts:344` and `files-view.test.ts:310`: both stand. Each holds one tab's place for the daemon's refusal of a gone worktree, through two routes: `renderer.ts` sends the refusal to `takeChangesRefusal` or to `takeFilesRefusal`. Phase 2's mutant that removed the second route went red on the Files tab's case alone.
- `paired` `daemon-diffs.test.ts:197` and `daemon-diffs.test.ts:214`: both stand. The new case holds that `DiffsSubject#readFolder` answers through `answer`, which adds the read to `reading`. A `readFolder` written around `answer` keeps the old case green and turns the new one red.
- `unreached` `screenshots.ts:12` `VIEWS`: the line stands as it was. The diff adds two views to the list, and `shots` in the same module reads it. `screenshot-command.test.ts` counts the 390 files it gives. That the list is exported though no other file imports it is older than this diff.

One subject: `apps/desktop/src/renderer/index.html` the window's one page with its style sheet, which grew by the Files tab's rules and its section, each a rule of the page's look.

One subject: `apps/desktop/src/renderer/renderer.ts` the window's root, its screens and the table that sends each of the daemon's messages to its handler, which grew by the two answers' entries, their import and one line of the refusal's route.

One subject: `apps/desktop/src/renderer/shared.ts` what the window's parts share, which grew by `openFileButton`, a part three places draw with, and the right column's row that holds it.

One subject: `apps/desktop/test/screenshots-views.ts` how the screenshot run brings each view to the front, which grew by the two views of the Files tab.

## Nits

| What differs | Location |
|---|---|
| The `## Rule changes` row of the Files tab for `docs/design.md` puts the sentence that the file differs before "Open in editor" in the head. The page draws that sentence on a line of its own under the path and "Open in editor" (`index.html`, `#files .file-differs { flex-basis: 100%; order: 1 }`). | `agentory/threads/1797065818-a-work-items-files-cannot-be-opened-from-its-view/frame/design.md:135` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether S10's "It reads no file whose real path stands outside the worktree" must hold against a folder above the path swapped for a link between `linkAmong`'s walk and `fileOf`'s `open`, which follows a link. Neither the frame nor a case names that race, and the round did not weigh whether an agent of the work item is a party S10 guards against. | `apps/desktop/src/daemon/file-reads.ts:258`, `apps/desktop/src/daemon/file-reads.ts:226` | the orchestrator |
| Whether the gated case `files-view.test.ts:284` runs in `check` on GitHub's runner, which may list no editor of `installedApps`. | `apps/desktop/test/files-view.test.ts:284` | the orchestrator, at `check` |
| The suite, the typecheck and the broad gate stay `unverified` here. This round ran the narrow files named in `## Probes` and no other. | `apps/desktop` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0`, at the repository's top | exit 0, four lines: `index.html` 1710 from 1675, `renderer.ts` 836 from 830, `shared.ts` 812 from 797, `test/screenshots-views.ts` 954 from 931, each past the guide of 800 |
| `node scripts/case-candidates.mjs --new origin/release/v0.7.0`, in `apps/desktop`, the form the spawn prompt gave | exit 1: `ENOENT` on `apps/desktop/apps/desktop/test`, since the script reads its paths from the repository's top |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, at the repository's top, the form `CLAUDE.md` *Review* gives | exit 0, four lines, judged under `## Confirmations` |
| `node scripts/test-in-electron.mjs test/view-files.test.ts test/diff-request.test.ts test/file-reads.test.ts test/daemon-diffs.test.ts`, in `apps/desktop` of the clone | 4 files, 44 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, in `apps/desktop` of the clone | 9 passed, the gated case among them |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/diff-view.test.ts test/inspection-sheet-view.test.ts test/approval-line.test.ts test/pane-tabs.test.ts`, in the clone | 4 files, 32 passed |
| The same launcher over `test/diff-view.test.ts test/inspection-sheet-view.test.ts test/approval-line.test.ts test/files-view.test.ts`, with the line `if (!backed && placeInFront === "back") putInFront(null);` of `work-item-view.ts#showView` removed by `Edit`, then restored by `git checkout` in the clone | 4 files, 33 passed: no case failed |
| The same launcher over `test/pane-tabs.test.ts test/inspection-sheet-view.test.ts test/diff-view.test.ts test/files-view.test.ts test/approval-line.test.ts`, with `putInFront(null);` of `work-item-view.ts#takeStarted` removed, then restored | 5 files, 41 passed: no case failed |
| The same launcher over `test/approval-line.test.ts test/inspection-sheet-view.test.ts`, with `putInFront("back");` of `sheet.ts#pickPlace` removed, then restored | 1 failed, 16 passed: the case of #425 in `approval-line.test.ts` failed |
| `node scripts/test-in-electron.mjs test/test_tmp_files.test.ts`, in `apps/desktop` of the clone: a base commit with `.gitattributes` `*.txt text eol=crlf` and `notes.txt`, a work item's worktree made from it | the file stood as `one\r\ntwo\r\n`, `git status --porcelain` printed nothing, `readFolder` gave `notes.txt` no mark, and `readWorktreeFile` answered `differs: true` against the head commit and against `"index"` |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/files-view.test.ts`, with one line in its case of scenario 8 that printed the strip's box and each tab's left and right edge from the strip's left, before the case's scroll, then restored | 9 passed; the strip 216 px wide at an outer width of 1440, scrolled 9 px, the tabs at "Inspection sheet" -9 to 103, "Changes" 103 to 170, "Files" 170 to 216, "Shell" 216 to 277 |
