# Review round 1: 1798314455-a-submodules-files-are-seen

```aicd
target: 504779e31ee933c249182593a975a82149ff1b85 against origin/release/next
```

`scratch` below is the round's scratch directory, and each probe there runs functions of `apps/desktop/src/daemon`, bundled from a clone at the target and from a clone at the base `51caadb8e`, over real git 2.54.0.

## Findings

### 1. The delete of a clean submodule at a commit no branch of its clone reaches names the remote's own commits as work that would be lost, and waits for "Force delete"

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/submodule-look.ts:421`, `apps/desktop/src/daemon/submodule-loss.ts:86`, `apps/desktop/src/daemon/worktree-loss.ts:181`, `apps/desktop/src/daemon/daemon-work-items.ts:553`, `apps/desktop/test/submodule-loss.test.ts:75`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md:51`, `docs/architecture.md:159`, `docs/architecture.ko.md:159`
evidence: executed `node scratch/test_tmp_2.cjs` (cases A, A2 and A3), executed `git rev-list --ignore-missing --all --not --remotes --tags <base pointer>` in the submodule of case A
```

Why it matters: `git submodule update --init` fetches a commit by its hash where the clone's branches do not reach it. That is so for each submodule with `shallow = true` in `.gitmodules`, whose clone holds the newest commit of the default branch alone, and for one whose branch was deleted or rewritten on the remote. No remote branch in the clone then holds the commit the folder stands at. In case A nobody had touched the submodule. The loss held two commits, "sub: the pinned commit upstream" and "sub: first", both on the remote's `main`. The dialog heads them "2 commits no other branch, no remote and no tag holds", says "A delete would lose the work named below", and keeps "Delete" off. That is false of both commits, and every work item of such a repository asks for the force.

D5 of `frame/design.md` promises no force where nothing would be lost. D2 adds "A commit the remote gave by its hash alone is among them", and `test/submodule-loss.test.ts:99` pins that for a commit fetched by hand during the work item, which is right. The commit the work item's own base already named is another case. `modules` belongs to this worktree alone, so a commit that the base commit's tree names at the submodule's path can only have come from the remote. `StoredWorkItem.baseCommit` holds that base. A commit that a later pointer names is still listed, which errs on the side that loses nothing. So do not take the pointer of a remote's branch or of a merged base: a person can have pushed that pointer and never the submodule's commit.

```
1. worktree-loss.ts: readLoss and readLossToRemove take the work item's `baseCommit`
   (string or null) and hand it to submodulesLost. daemon-work-items.ts passes
   held.item.baseCommit at both of its calls, the read for the dialog and the read for the act,
   so the two stamps stay the same.
2. submodule-loss.ts: read the gitlinks of that commit once, by
   `git --git-dir <directory> ls-tree -r -z <baseCommit>`, as path -> commit (mode 160000).
   Where the commit is null or git cannot read it, no pointer is known.
3. submodule-look.ts: commitsHeld(place, known: string | null) adds, for a whole hash,
   rev-list --ignore-missing ... --all <stash> --not --remotes --tags <known> --
   Precondition: `--ignore-missing` has git pass over a pointer the clone never fetched.
   A submodule inside a submodule keeps its answer as today, since the base names no pointer of it.
4. A case in submodule-loss.test.ts: a submodule added with `submodule.sub.shallow` true, or whose
   commit is on no branch of the remote, at the base's pointer: no commit named, `losesWork` false.
   With one commit made on top of it, that commit alone is named.
5. The statements that follow: D2 of frame/design.md ("... but for a commit the work item's base
   commit already named there"), the rule of docs/architecture.md and docs/architecture.ko.md that
   opens "What goes with a submodule is named before a delete", the comment of `commits` in
   apps/desktop/src/shared/protocol-work-item.ts, the comments of commitsHeld and
   SubmodulesLost.commits, and changelog.md (finding 3).
```

```aicd
verdict: fixed d6569d8ae
answer: The loss reads the pointers of the work item's base commit once and has git pass over the commit named there for the submodule and what stands before it; both reads of the daemon hand that commit over, so the two stamps stay equal. A pointer the branch took later, a merged one among them, is taken for nothing, and `gaps.md` *Not done* says so. `--ignore-missing` stands after the refs, so a ref that names a missing commit still fails the read. Cases over real git hold a shallow submodule, one whose branch the remote deleted, a commit a person made on top of either, a clone that lacks the base's commit, and a base commit that is unknown or gone; a daemon case holds the delete without force. D2 and D5 of `frame/design.md` follow in 3f28ed4bc. Cases that drive another program: `apps/desktop/test/daemon-submodule-delete.test.ts` "runs so too where the submodule stands at the commit the work item started with": the delete stands on the loss, shown reached by `lossOf`, and the read of the disk on the delete's end, shown reached by the wait for `done`; none in `apps/desktop/test/submodule-loss.test.ts`, `apps/desktop/test/submodule-worktrees.ts`: the daemon's functions over real git, each awaited to its end
location: `apps/desktop/src/shared/protocol-work-item.ts`, `apps/desktop/test/daemon-submodule-delete.test.ts`, `apps/desktop/test/submodule-worktrees.ts`, `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md`
```

### 2. A repository that tells git to ignore what builds write into its submodule is stopped at each start and after each broad gate

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/commit-reads.ts:209`, `apps/desktop/src/daemon/submodule-look.ts`, `apps/desktop/test/submodule-changes.test.ts`, `agentory/threads/1798314455-a-submodules-files-are-seen/changelog.md:19`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/plan.md`
evidence: executed `node scratch/test_tmp_2.cjs` (case C), read `apps/desktop/src/daemon/stage-records.ts:72-112`, read `apps/desktop/src/daemon/stage-commit.ts:301-317`, read `apps/desktop/src/daemon/chain-start-refusal.ts:197-207`
```

Why it matters: a repository whose build writes into a vendored submodule sets `ignore = untracked` or `ignore = dirty` for it, since it cannot add an ignore file to somebody else's repository. With that setting and one built file, `uncommittedPaths` gives `sub/build/x.o` at the target and nothing at the base, and a plain `git status` prints nothing. The broad gate then runs the build, finds the file after it, and records no run (`recordGate`). The next start is refused with "commit the change or remove it first". Neither helps: the file is a build's, and the next gate writes it again. The submodule's `info/exclude` ends it for one worktree only, since each work item has its own `modules`.

`frame/plan.md` *Alternatives considered* knows of it: "it stopped before 0.21.0 unless a setting hid it", and "the person commits it or has the submodule ignore it". These repositories are the ones a setting kept going, in every release until now, and a person who never touches the submodule meets the stop. That the file `.gitmodules` cannot be the one to decide holds, since a branch can write it (`docs/aicd.md`). The repository's own configuration can: `role-grants.ts` refuses a crafter's command each write of it, it holds for each worktree of the repository, and it takes the person one command, once.

```
1. commit-reads.ts#uncommittedPaths, and no other caller of lookInside: read
   `submodule.<name>.ignore` from the repository's configuration alone
   (`git config --null --get-regexp '^submodule\..*\.ignore$'`, which reads no `.gitmodules`), with the
   names mapped to paths by submodule-look.ts#pathsByName. Of a submodule set to `untracked`, leave out
   its changes that git does not track; of one set to `dirty` or `all`, leave out each change inside it.
   A moved commit is git's own entry and stays. The tabs and the delete dialog go on naming all of it.
2. A case in submodule-changes.test.ts: with the setting in the repository's configuration the built
   file is no path and a changed tracked file still is one under `untracked`; with the same line in
   `.gitmodules` alone both are named.
3. changelog.md, under "What to know":
   - The chain also stops at files a build wrote into a submodule, even where `.gitmodules` says
     `ignore = untracked`, since a branch can write that line itself. To have the chain pass over them,
     run `git config submodule.<name>.ignore untracked` once in the repository. The Changes tab and the
     delete dialog still name them.
4. frame/plan.md: the row of the paths no commit holds, and *Operational impact*, name the setting.

If the orchestrator keeps the code as it is, changelog.md still owes the stop and its one way out for
every worktree, a pattern in the person's own `core.excludesFile`:
   - The chain now stops at files a build wrote into a submodule, even where the submodule's `ignore`
     setting hides them from `git status`. Put the pattern into your own list of ignored files
     (`~/.config/git/ignore`), or into the `info/exclude` of the submodule in each worktree.
```

```aicd
verdict: fixed 474a3cb95
answer: The paths no commit holds pass over what `submodule.<name>.ignore` has git ignore, read by `git config`, which reads no `.gitmodules`; the tabs and the loss go on naming the files. The read stands in a module of its own, since `commit-reads.ts` is past the guide of lines. The three refusals that said to commit the change or remove it first now also name the submodule to commit it in and the command `git config submodule.<name>.ignore untracked`; a case runs that command and the chain then starts. `frame/plan.md` and C1, H7 and *Rule changes* of `frame/design.md` follow in 3f28ed4bc. Two rows of `trail/phases/phase-3.md`, on the chain's start and on the broad gate, give the sentence and the ways out as they were before this. Cases that drive another program: none in `apps/desktop/test/submodule-changes.test.ts`: the daemon's functions, the chain command and a shell's command, each run to its end before the next; `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/comment-send.test.ts`: units over reads the case gives
location: `apps/desktop/src/daemon/submodule-loose.ts`, `apps/desktop/src/daemon/chain-start-refusal.ts`, `apps/desktop/src/daemon/chain-command-setup.ts`, `apps/desktop/src/daemon/comment-send.ts`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/daemon-line-comments.ts`, `apps/desktop/test/chain-start-refusal.test.ts`, `apps/desktop/test/comment-send.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md`
```

### 3. Sentences of the changelog and the user flow say more than the tree holds, and one sends a person to a pull request nobody can check out

```aicd
severity: must
kind: acted-on record
location: `agentory/threads/1798314455-a-submodules-files-are-seen/changelog.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/user-flow.md`
evidence: executed `node scratch/test_tmp_4.cjs`, executed `grep -n "" changelog.md`, read `apps/desktop/src/renderer/view/removal.ts:285-318`, read `apps/desktop/src/daemon/file-reads.ts:159-190`, read `apps/desktop/src/daemon/chain-start-refusal.ts:198-207`, read `apps/desktop/src/daemon/worktree-archive.ts:176-191`
```

Why it matters: the changelog becomes the release note, and a person acts on it. Each sentence of both files was read against the code. The ones not listed here hold.

| Sentence | What the tree does |
|---|---|
| line 3, "could not be deleted from the window at all" | At the base a delete with "Force delete" removed such a worktree, and one whose submodule was never made ready was deleted with no force (both run). Only a delete that lost nothing was stuck |
| line 5, "It also names what you would lose there: each changed, new or ignored file", then "If something would, the dialog waits" | An ignored file alone asks for no force (run) |
| line 7, "marks a submodule with M when a file inside it changed" | One the branch added keeps A (`submodule-changes.test.ts:122`) |
| line 8, "A chain does not start" | A start that goes on from the files of a stage that ended half way is not refused |
| line 8, "Commit it inside the submodule, then commit the submodule in the worktree" | The branch then names a commit that stands in this worktree alone. The pull request's checkout of the submodule fails, and a delete of the work item takes the commit. Owlery says nothing at the push |
| line 9, "the Files tab marks the submodule with `?`" | Only where it knows of no change there and the commit did not move |
| line 12, "To read a submodule, Owlery starts none of the programs" | The archive's plan ran the submodule's `core.fsmonitor` (run), as `docs/architecture.md` says of the archive |
| line 20, "An archive still keeps the folder of a worktree that holds a submodule" | One whose submodule was never made ready is removed (run), which is what a new worktree holds until somebody makes it ready |
| `user-flow.md`, the nodes `dialog` and `lost` | The same as line 5 on the ignored file; and a commit under a tag is not named either |
| `user-flow.md`, the node `commit` | The same as line 8 on the push |

```
changelog.md, line 3, last sentence:
A work item whose worktree held a submodule that was made ready could not be deleted while nothing in it would be lost: git removes such a worktree only by force, and the window offered "Force delete" only where something would be lost.

line 5, from "It also names":
It also names what is in there: each changed or new file, each ignored one, and each commit of the submodule that Owlery finds on no remote's branch and under no tag. If the dialog names no commit, no changed file and no new one, "Delete" is enough. Otherwise it waits for "Force delete", as it does for the rest of the worktree.
(With finding 1 fixed, add after "under no tag": "and that the work item did not start with".)

line 7, first two sentences:
**The Files tab marks a submodule with M when a file inside it changed.** Before, it did so only when the submodule's commit had moved. A submodule that the branch itself added keeps its A.

line 8, from "A chain does not start":
A chain does not start, and no broad gate runs, while such a file is not committed. A start that goes on from the files an unfinished stage left still does. The message names the file. Commit it inside the submodule and push that commit to the submodule's own remote, then commit the submodule in the worktree, or undo the change. Owlery does not push a submodule's commit, and nobody else can check out your branch without it.

line 9, second sentence:
The delete dialog and the Changes tab give the reason. The Files tab marks the submodule with `?` where it knows of no change there.

line 12, first sentence:
To say what changed inside a submodule, Owlery starts none of the programs that the submodule's own git settings name. The archive dialog alone still has git look inside, and git then starts them.

line 20:
- An archive still keeps the folder of a worktree whose submodule was made ready, or whose submodule's folder holds a file.

user-flow.md, node dialog:
dialog["The dialog names the submodules that go with the folder, with their changed, new and ignored files and each commit on no remote's branch and under no tag"]
node lost:
lost{"Does it name a commit, a changed or new file, or something Owlery could not look at?"}
node commit:
commit["Commit the file inside the submodule and push it to the submodule's remote, then commit the submodule in the worktree, or undo the change"]
```

```aicd
verdict: fixed 3f28ed4bc
answer: Each sentence of the table is rewritten by the round's text, adapted to the fixes of 1 and 2. In place of the round's list of when the chain stops, the note says that it stops at such a file as at any other file that is not committed, which holds for a start from an unfinished stage too. The four nits are fixed in the same commit
location: `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md`, `agentory/threads/1798314455-a-submodules-files-are-seen/frame/plan.md`
```

### 4. The Changes tab counts a submodule with changed files as "1 file, +0 −0"

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/view/diff.ts:118`, `apps/desktop/test/view-diff.test.ts:72`, `docs/design.md:487`, `docs/design.ko.md:487`
evidence: read `agentory/threads/1798314455-a-submodules-files-are-seen/screenshots/night-watch-light-submodule.png`, read `apps/desktop/src/renderer/view/diff.ts:118-125`
```

Why it matters: the committed shot shows "1 file, +0 −0" over a submodule with one changed and one new file. No file count of the tree is one there, and "+0 −0" says that no line changed. A person who reads that line first takes the change for an empty one. Owlery counted no line inside the submodule, and the count over the files can say so as it already does for one it did not look inside.

```ts
export function filesSays(files: readonly DiffFileEntry[]): string {
  const of = (state: DiffFileEntry["submodule"]): number => files.filter((file) => file.submodule === state).length;
  const [changed, unread, own] = [of("changed"), of("unread"), of(undefined)];
  const sum = (side: "added" | "removed"): number => files.reduce((all, file) => all + (file[side] ?? 0), 0);
  const parts = [
    ...(own === 0 ? [] : [`${counted(own, "file", "files")}, ${lineCounts(sum("added"), sum("removed"))}`]),
    ...(changed === 0 ? [] : [`${counted(changed, "submodule", "submodules")} changed inside`]),
    ...(unread === 0 ? [] : [`${counted(unread, "submodule", "submodules")} not looked inside`]),
  ];
  if (own + changed === 0) return parts.length === 0 ? "No file changed." : `No file changed, ${parts.join(", ")}`;
  return parts.join(", ");
}
// docs/design.md, "and the count over the files names the submodule apart": say it of a submodule that
// changed inside too, and docs/design.ko.md the same. The assertion of view-diff.test.ts:72 becomes
// "1 file, +3 −1, 1 submodule changed inside, 1 submodule not looked inside".
```

```aicd
verdict: fixed 0a470eb0e
answer: The bar counts a submodule as a file only where its commit moved, and says apart how many of the others changed inside and how many were not looked inside; one alone reads "1 submodule changed inside". Both editions of `docs/design.md` say so. The bar stands in all four committed shots, behind the dialog in the two of `submodule-delete`, so the orchestrator takes them again. Cases that drive another program: none in `apps/desktop/test/view-diff.test.ts`: the window's words from a value
```

## Confirmations

What matched: does the change do what the issues ask. For #2019: a clean submodule, one with a changed file under each setting that hides it, one deinitialized, one inside another, one whose folder is gone, and one that cannot be read, each deleted or named as D1 to D6 say (`submodule-loss.ts:52-105`, `daemon-work-items.ts:548-564`, and `submodule-loss.test.ts`); finding 1 is the exception. For #2066: a changed, a new and a deleted file, a clean submodule and one not read, each in the Changes tab, the Files tab and the paths no commit holds, with no program run at any of them (probe, a planted `core.fsmonitor`).

What matched: does what worked before still work. A submodule never made ready costs one `git ls-files` and is in no list; a nested one, one with ignored output, one whose folder is a link, one with a sparse index and one of 40,000 files read clean where git does. #2114's case is the same at the base and at the target: `sub` alone, named by git's own status, before and after this work, and one whose base removed the submodule reads `sub/` at both. This work did not make it worse. Finding 2 is the exception.

What matched: do the tests protect the change. The seams the diff touches are the force between the loss and the removal, the paths inside in `uncommittedPaths`, `leavesOut`, the entry and the body of the source `unstaged`, the refusal of a stage, the marks of a folder, and the archive's two reasons. A break of each stands in the phase records with the case that failed, and reading the cases settles each claim, so the round broke none again. Findings 1, 2 and 4 name the cases their fixes owe.

What matched: does the window offer a press by the reading the act refuses by. "Force delete" and the daemon's `lossChecked` decide by one function, `losesWork`, over one stamp that covers the submodules, and the loss is read again after the last wait. The force the daemon adds comes from that last read. "Stage file" stands by `DiffFileEntry.submodule`, and `changeIndex` refuses by the body's `submodule` with no hunk: both come from `lookInside` and git's own diff, and a submodule that changed between the two is refused with a sentence. "Remove the folder" and the archive decide by one `readArchive`.

What matched: the build's choices past the frame. The field `folder` replaces a sentence that said a standing submodule was gone, and either side reads its absence as before. The mark A agrees with the marks against the base. No mark above a `?` and none with no base commit say nothing false: nothing is known to have changed, and the bar says that nothing is marked. The archive's sentence in `docs/architecture.md` agrees with its Korean edition and with `readArchive`, which refused an untracked and a tracked folder git cannot open.

What matched: an older daemon and an older window. Each new field is optional and read as absent, an older window's "Stage file" on such a submodule is refused in words, and its dialog lists the files and the commits.

What matched: both editions of `docs/architecture.md` and `docs/design.md` say one thing in each changed paragraph, and each row of `## Rule changes` stands there. The searches of R1 to R4 leave no statement of an old fact.

What matched: the two commands of `CLAUDE.md` *Review*. `case-candidates.mjs --new` prints two lines. `gated apps/desktop/test/submodule-look.test.ts:146` stands, since macOS's file system alone tells two such names apart in no way, and the release runs there. `unreached apps/desktop/test/screenshots.ts:13 VIEWS` stands, since the base holds the same export and the run's own list reads it.

Cases that drive another program:

- `apps/desktop/test/submodule-window.test.ts` "names a clean submodule under a head of its own": the submodule made ready stands on the worktree, shown reached by the wait in `create` (line 30); the reads of the dialog stand on the loss in it, shown reached by the wait for a section in `opens`; the reads of the disk and of the branch (line 61) stand on the end of the delete, shown reached by the dialog closed and by the wait of line 60
- `apps/desktop/test/submodule-window.test.ts` "names a file changed inside a submodule": the reads of the dialog (lines 71 and 76) stand on the loss, shown reached by the wait in `opens`; the read of the button (line 78) stands on the press of the box, which the window takes in the same turn; the read of the disk (line 82) stands on the end of the delete, shown reached by the waits of lines 80 and 81
- `apps/desktop/test/submodule-window.test.ts` "shows on the changes not staged a submodule whose file alone changed": the choice of the source (line 98) stands on the tab, shown reached by the wait of line 97; the reads of the place (lines 104 to 106) stand on it drawn with nothing left to read, shown reached by the wait of line 99; the read of the row (line 116) stands on its mark, shown reached by the wait of line 111; each press of a control (line 131) stands on the hunk and the control, shown reached by the wait of line 127; the read of the index (line 133) stands on the daemon's answer, shown reached by `answered` (line 131); the read of the sentence (line 147) stands on it drawn, shown reached by the wait of line 146
- `apps/desktop/test/daemon-submodule-delete.test.ts` "runs without the person's force where nothing would be lost": the delete (line 33) stands on the loss, shown reached by `lossOf` (line 31); the reads of the disk (line 35) stand on its end, shown reached by `done` (line 34)
- `apps/desktop/test/daemon-submodule-delete.test.ts` "is refused where a file inside the submodule changed": each delete stands on the loss or the refusal before it, shown reached by the messages awaited at lines 40, 43, 44 and 47; the read of the disk (line 51) stands on `done` (line 50)
- `apps/desktop/test/turn-bounds-path.test.ts` "bounds a Claude Code pane's turn": the submodule added (line 141) stands on the turn's end, shown reached by `run.ended` (line 135); the reads of both sources (lines 143 to 146) stand on the daemon's answers, shown reached by `run.turn` and by the message with the request's id
- `apps/desktop/test/screenshots-submodule.ts`, the views `submodule` and `submodule-delete`: each click stands on what the wait before it names (lines 48, 50 and 56), each shot on the waits of lines 52 and 59, and the removal of the submodule (line 68) on the dialog closed, shown reached by line 65
- none in `apps/desktop/test/submodule-look.test.ts`, `apps/desktop/test/submodule-loss.test.ts`, `apps/desktop/test/diff-submodules.test.ts`, `apps/desktop/test/submodule-changes.test.ts`, `apps/desktop/test/submodule-pointers.test.ts`, `apps/desktop/test/submodule-worktrees.ts`, `apps/desktop/test/file-reads.test.ts`, `apps/desktop/test/index-copy.test.ts`, `apps/desktop/test/planted-gitlinks.test.ts`, `apps/desktop/test/worktree-archive.test.ts`, `apps/desktop/test/worktree-loss.test.ts`: the daemon's functions over real git, each awaited to its end; `apps/desktop/test/view-diff.test.ts`, `apps/desktop/test/view-files.test.ts`, `apps/desktop/test/view-hand-git.test.ts`, `apps/desktop/test/view-removal.test.ts`: the window's words from a value; `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`: the list of the views and which file draws each

One subject: `apps/desktop/src/daemon/commit-reads.ts` the lines added join the paths inside a submodule to the one read of the paths no commit holds, and the look itself stands in its own module.

One subject: `apps/desktop/src/renderer/index.html` the four lines added style the place of a submodule beside the styles of the tab it stands in, and the page holds every style of the window.

One subject: `apps/desktop/test/screenshots-views.ts` the line added imports a type that leaves the two new views out of this file, which holds the ways to the run's other views.

## Nits

| What differs | Location |
|---|---|
| No row holds the rule that an archive keeps the folder of a worktree that holds a folder git cannot open, which the diff wrote into both editions of `docs/architecture.md`. The row, for `docs/architecture.md` and `docs/architecture.ko.md`: "An archive keeps the folder of a worktree that holds a folder git cannot open and does not ignore, and says which" | `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md` *Rule changes* |
| No handover holds the field `folder` of `WorktreeFileRead`, which the daemon sends and the window reads: true where a folder stands at the path, absent from an earlier daemon, and the window then says as before that no file stands there | `agentory/threads/1798314455-a-submodules-files-are-seen/frame/design.md` *Data & interfaces* |
| "where release 0.21.0 went on" leaves out that a repository whose submodule sets `ignore` went on in every release (finding 2) | `agentory/threads/1798314455-a-submodules-files-are-seen/frame/plan.md` *Operational impact* |
| The item on an ignored folder git cannot open says that the removal ends in part, and not what follows: the restore is refused until a person moves the folder away | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not done* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite, the lint and the typecheck pass at the head that merges | `agentory/threads/1798314455-a-submodules-files-are-seen/gaps.md` *Not verified*, whose label is honest | the orchestrator's broad run |
| Whether a person's own filter such as Git LFS's reads a changed file well through the git directory of the look | `apps/desktop/src/daemon/submodule-look.ts` | the orchestrator: no such program was run here, and `frame/plan.md` chose it |

## Probes

| Command | Result |
|---|---|
| `node scratch/test_tmp_2.cjs`, case A: a submodule with `shallow = true` at a commit behind the remote's branch, clean | the loss names two commits of the remote's `main`; the same with a full clone (A2) names none; with the branch deleted on the remote (A3) it names the commit |
| the same, case C: `ignore = untracked` in `.gitmodules` and a built file inside | target `sub/build/x.o`, base none, plain `git status` none |
| the same, case D: processes of git and milliseconds of one read with 0, 1, 10 and 40 clean submodules at `third_party/libs/`, the base's in brackets | the paths no commit holds: 2, 5, 32, 122 processes and 63, 187, 844, 3138 ms (1 process, 31 to 89 ms); "Not staged": 4, 7, 34, 124 (3); the Files tab with the two folders above them open: 9, 36, 117, 387 and up to 9977 ms (8 with one folder, 24 with three, up to 918 ms); the loss: 7, 16, 88, 328 and up to 10563 ms (5) |
| the same, case E: an empty folder `modules` in the worktree's git directory | the archive offers the removal, whose git has the force |
| the same, case F: one submodule of 40,000 files | 5 processes, 389 ms, clean; a plain `git status` in it 121 ms |
| the same, case G: a base that moved the submodule merged in, and then one that removed it | `at the base:` `sub`, then `sub/`, `at the target:` `sub`, then `sub/`; the loss names both and asks for the force |
| the same, cases L and H: a sparse index, and a repository nobody added inside the submodule | clean; `sub/nested/` as a new file |
| `node scratch/test_tmp_3.cjs`: the archive of a worktree with a folder of mode 000, ignored, deeper inside an ignored one, or tracked, and one of mode 555 | the tracked one: refused, with the folder named. The two ignored ones and the one of mode 555: offered, "Git removed the folder in part", git lists no worktree, and the restore is refused while the folder stands; the store holds every file the plan said it keeps |
| the same: a forced delete with an untracked folder of mode 000 | the loss names the folder; git takes its entry, fails, and leaves `.git`, `a.txt` and the folder on the disk; the next loss names the branch alone |
| `node scratch/test_tmp_4.cjs`: the sentences of finding 3 | at the base a forced removal takes a worktree with a submodule made ready, and an unforced one a worktree whose submodule never was; at the target the archive offers the removal of the second; a planted `core.fsmonitor` ran for the archive's plan, and for neither the loss nor the paths no commit holds; an ignored file alone gives no commit, no changed and no new file |
| `git rev-list --ignore-missing --all --not --remotes --tags <base pointer>` in case A's submodule | prints nothing, exit 0; with a hash the clone lacks it prints the two commits |
