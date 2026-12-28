# Review round 1: 1798314458-a-renamed-branch-keeps-its-work-item

```aicd
target: 44dedeeec against origin/release/next
```

## Findings

### 1. After the rename, the next push from Owlery makes a second branch on the remote and leaves the pull request behind

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/pull-request-find.ts:161`, `apps/desktop/src/daemon/daemon-branch-follow.ts:219`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts` and `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts`, probes Q1 and P3 of `## Probes`
```

Why it matters: `docs/product.md:67` says that the work item "keeps its records and its pull request", and `changelog.md:13` says that "Owlery goes on with the pull request there". Both hold only where the branch had an upstream and the remote-tracking branch of that upstream holds the work item's `routing.md`. `frame/grounding.md` F5 states the first condition and not the second. `upstreamOf` gives up an upstream of another name where `BranchRefs.recorded` does not hold the branch. Before the rename the upstream bore the branch's own name, so that rule never applied. The rename itself makes it apply.

In two ordinary cases a push from the Changes tab then goes to a new name. The probe pushed a branch, renamed it, committed and called `pushWorkItem`. The remote held `owlery/first-name` and `owlery/second-name` afterwards, and the new name was written as the upstream.

- The work item has no records, and its branch was pushed with an upstream. Owlery's own push writes one, so this is each work item without records that Owlery pushed.
- The work item has records, and a person pushed its branch without `-u`.

In both cases `pushedAs` gives no name after the rename, so the look for a pull request no longer finds one that the store does not hold yet. A stored pull request stays shown, and the new commits do not reach it. A rename in the window never comes here, because `apps/desktop/src/daemon/worktrees.ts#planBranchRename` refuses a branch that has an upstream or whose name a remote holds. At the base the push was refused, since the branch was gone.

The fix below is described in sentences, because the read of a branch's earlier names is not in the tree. No run tried it. It makes the sentences of `docs/product.md`, `docs/product.ko.md`, `changelog.md` and `user-flow.md` true, so none of them changes.

```text
pull-request-find.ts, branchRefs:
  For a branch that `recorded` does not hold, and whose remote-tracking branch of its own name does not
  stand on the push remote, read the names it bore before: the lines "Branch: renamed refs/heads/<from> to
  refs/heads/<to>" of the branch's own log, followed back from its name. Pass over a line older than the
  work item, as renamed-branch.ts does.
  Give them as BranchRefs.bornBefore.            NAME NOT IN TREE

pull-request-find.ts, upstreamOf:
  - An upstream of another name counts also where bornBefore holds that name.
  - Where the branch has no upstream, and the push remote holds a remote-tracking branch of a name in
    bornBefore, that remote and that name are the answer.
  The base stays refused by isBase, as today. An upstream that is neither recorded nor an earlier name of
  the branch stays another's, as #1473 asks.

Cases owed, over a real remote, each red on this target:
  1. No records, pushed with -u, renamed, one more commit, pushWorkItem: the remote holds one branch, the
     old name, at the new commit.
  2. Records, pushed without -u, renamed, one more commit: the same.
  3. pushedAs gives the old name in both.
```

```aicd
verdict: fixed f8f1218f0
answer: A push, the chain's sending and the look for a pull request all read `upstreamOf`, which now gives the remote's branch of a name the branch bore before (`boreOn`, `BranchRefs.bore`). It takes the latest such name whose remote-tracking branch stands on the push remote and whose commit, or the one this clone last pushed to it, the branch holds. It passes over a name another local branch bears, one another work item stores, the base, one from before the work item, and every one where the remote holds the new name. Your three cases stand in `apps/desktop/test/hand-push.test.ts` at 379, over a real remote with a stand-in for gh that lists one open pull request, and three of its four rows fail with the rule taken out; the fourth, records with an upstream, passed before the fix and is kept. Where no open pull request stands on the old name, the push makes a branch of the new one, which is #1473's rule and is pinned at 390. So the promise is narrower than the finding's title, and `changelog.md` says so. F5 is corrected in a row of `frame/plan.md` *Judgments of the run*. The record's name `bornBefore` is not used. Mutants: each break of `boreOn`, `namesBefore` and `earlierOf`'s use failed a case. Cases that drive another program: none in `apps/desktop/test/hand-push.test.ts`, `apps/desktop/test/pull-request-send-head.test.ts`: git and the stand-in for gh, each run to its end before the next line, and the push the case awaits; `apps/desktop/test/pull-request-find.test.ts`: functions of the module
location: `apps/desktop/src/daemon/push-name.ts`, `apps/desktop/src/daemon/hand-push.ts`, `apps/desktop/src/daemon/pull-request-send.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `frame/plan.md`, `changelog.md`
```

### 2. A work item goes on under another branch that bore its name, or is told to

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/renamed-branch.ts:62`, `apps/desktop/src/daemon/renamed-branch.ts:92`, `apps/desktop/src/daemon/daemon-branch-follow.ts:219`, `docs/architecture.md:457`, `docs/architecture.ko.md:457`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts`, probes P2 and P6 of `## Probes`; executed `git grep -n -F "says that it was renamed to" -- apps docs`
```

Why it matters: scenario S6 of `frame/design.md` says that what is no rename of this branch takes no work item with it. `branchBecame` compares names and times alone. A line of git's log that tells of an earlier branch of the same name, written within the work item's life, reads as the rename of this one.

- **P2, stored.** A person's branch `login` was renamed to `login-old`. The work item's own branch was then `login`, and it ended by `git switch -c better` and `git branch -D login`. With no records, the work item was stored on `login-old`, which holds the person's other work. The lists then read that branch, a push sends it, and where `ownsBranch` is true a delete of the work item removes it.
- **P2, with records.** Nothing is stored. The sentence says that git's log "says that it was renamed to login-old" and that the work item can go on "once the worktree stands on login-old". The first is false, and the second leads the person to the wrong branch.
- **P6, with records.** The branch was put aside as `backup`, a new branch of the old name took newer work, and it was then left by `git switch -c newest` and a delete. The sentence sends the person to `backup`, which holds the older work.

`trail/phases/phase-1.md` *Limits* names the case and says that git's log holds "a name and no other sign of which branch it was". It does hold one: each line also has the commit the branch was at (`%H`). In a scratch repository that repeats P2 with git alone, the line of `login-old` stands at a commit that the log of the worktree's `HEAD` does not hold. `changelog.md` does not name the limit.

The fix is described in sentences, because it needs a value `Missed` does not carry. No run tried it. The `git grep` printed line 92, `apps/desktop/test/renamed-branch.test.ts:161` and `apps/desktop/test/view-decisions.test.ts:246`, and the fix pass owes the two cases the new words. A statement of the fact in other words escapes that search.

```text
renamed-branch.ts, branchBecame:
  Take the last commit known of the work item's branch:
    - the head the daemon last read of it (daemon-reads.ts holds it), where this daemon read one;
    - otherwise, from the log of the worktree's HEAD, the commit of its last line written while HEAD stood
      on the branch.
  Keep a candidate only where its own log or its history holds that commit. A rename keeps the log, so a
  real rename passes, after an amend too.
  Where neither commit is known, as after a restart with the folder gone, name the candidates in the
  sentence and take none, unless the frame decides otherwise: S2 has a rename with the folder gone followed.

renamed-branch.ts, branchGoneSays, for one name:
  `The branch ${branch} is gone, and git's log tells of a branch ${branch} that was renamed to ${name}.`
Where every candidate was dropped:
  `The branch ${branch} is gone, and git's log leads to no branch that stands and holds its work.`

docs/architecture.md:457 and its Korean edition, after "A line older than the work item, a copy of the branch
and a branch made beside it are no rename of it.":
  Neither is a line of another branch that bore the name, which the last commit known of the work item's
  branch tells.

Cases owed: P2 with and without records, and P6, each red on this target.
```

```aicd
verdict: fixed 122abb7fe
answer: A candidate is kept only where its history or its own log holds the last commit known of the work item's branch: the head the daemon last read, or the later one the log of the worktree's `HEAD` tells of (`headOn`, `holds`). An amend, a rebase, a rebase given up or a reset before the rename changes nothing. Where neither is known, a candidate is taken only where its own `routing.md` names the old branch and the base's does not (`recordsTell`); otherwise the sentence names it, and the old name is the one way on. S2 and S6 say so, with the orchestrator's leave. P2 with records and without stands in `apps/desktop/test/branch-follow.test.ts` at 182, the unknown commit at 194 and 215, P2's and P6's logs in `apps/desktop/test/renamed-branch.test.ts` at 117, the same with no commit of the branch's own at 144, the rewritten history at 165. The comparison of names and times stays and its cases pass, so nothing it handled is dropped. Where every candidate is dropped the sentence stays "tells of no rename of it to a branch that stands", which is true of this branch, in place of the record's wording, since it carries the command. The sentence of `trail/phases/phase-1.md` *Limits* on git's log was false of its own commit and is corrected. The `git grep` of the evidence prints nothing in `apps` and `docs`. Mutants: one break survived, the reading of a rebase's lines, and the case at 165 now fails on it. Another, the name kept beside the head last read, showed a needless check, which is taken out. Cases that drive another program: none in `apps/desktop/test/renamed-branch.test.ts`, `apps/desktop/test/branch-follow.test.ts`: git and a shell, each run to its end before the next line, and the module, whose promise the case awaits; `apps/desktop/test/view-decisions.test.ts`: a function of the window's code
location: `apps/desktop/src/daemon/renamed-routing.ts`, `frame/design.md`, `trail/phases/phase-1.md`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. A change of `routing.md` that stands in the index alone is lost at the follow

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/renamed-routing.ts:261`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts`, probe P7 of `## Probes`
```

Why it matters: `docs/product.md:67` says that Owlery "leaves every other change of the person's as it stood", and `docs/architecture.md` says that Owlery waits while `routing.md` holds a change that no commit holds. `routingToFollow` compares the file in the worktree with `HEAD` and never reads the index. Where a person staged a change and then put the file back, `git status` reads `MM` and the two texts are equal. The follow takes the name, and its commit (`worktree-stands.ts#commitPaths`) runs `git add` on the file, which writes over the staged text. The probe called the look and then that commit: the status was empty, and the commit did not hold the staged line. No commit, file or index holds it any more.

The snippet repairs finding 4 as well. With it in the clone, the look waits on P7's staged change and follows P5's rename, and the cases of `renamed-routing.test.ts`, `branch-follow.test.ts` and `daemon-branch-follow.test.ts` pass. It owes a case of each to `apps/desktop/test/renamed-routing.test.ts`. `fileAt` with an empty commit reads `:<path>`, which is the index. A file taken out of the index reads as a change too.

```ts
    // What the row names is Owlery's to commit, so each text is read with one name in it, and with the line endings git writes into a commit, since `core.autocrlf` turns them at a checkout. The index is read beside the file: `git add` of the row would write over a change that stands there alone.
    const beside = (text: string | null): string => withBranch((text ?? "").replaceAll("\r\n", "\n"), to);
    if (!of.ownChange && committed !== null && declaredBranch(committed) !== null && [repositoryFileText(here.file), await fileAt(worktree, "", path)].some((text) => beside(text) !== beside(committed))) return { why: `${path} holds a change beside the branch's name that no commit holds`, once: "that change is committed" };
```

```aicd
verdict: fixed 122abb7fe
answer: The snippet is in, with one guard: a text that declares no branch, as a file taken out of the index gives, is compared as it stands, since `withBranch` throws on it and the look then said that git could not read the records. The case at 215 of `apps/desktop/test/renamed-routing.test.ts` holds a staged change with the file put back, and the file taken out of the index. It fails where the index is not read, and where the worktree's file is not. The replaced comparison handled a change in the worktree, a row Owlery itself owes and a file no commit holds, and the file's cases of each still pass. Cases that drive another program: none in `apps/desktop/test/renamed-routing.test.ts`: git, run to its end before the next line, and the module, whose promise the case awaits
```

### 4. With `core.autocrlf`, a rename is never followed, and the view names a change that does not exist

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/renamed-routing.ts:261`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts`, probe P5 of `## Probes`
```

Why it matters: with `core.autocrlf=true` git checks `routing.md` out with CRLF line endings and holds it with LF. `git status` prints nothing, and the comparison of the two texts still reads a change. The view says that `routing.md` "holds a change beside the branch's name that no commit holds" and that the work item can go on "once that change is committed". There is nothing to commit, so the way the sentence gives does not exist. The old name given back is the only way on. An `eol=crlf` attribute should do the same, which no run tried.

```ts
    // The snippet of finding 3 repairs this one: both texts are compared with the line endings git writes into a commit.
    const beside = (text: string | null): string => withBranch((text ?? "").replaceAll("\r\n", "\n"), to);
```

```aicd
verdict: fixed 122abb7fe
answer: Both texts are compared with the line endings git writes into a commit. The case at 228 of `apps/desktop/test/renamed-routing.test.ts` runs with `core.autocrlf` and with an `eol=crlf` attribute, which the round had not tried. Each is found, and waits once a person's line stands beside the row. It fails without the replacement. Its line on cases that drive another program is finding 3's.
```

### 5. The view draws the command of the sentence between raw backticks, and a selection copies them

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/shared.ts:614`, `apps/desktop/test/branch-owed-window.test.ts`
evidence: read `apps/desktop/src/renderer/shared.ts:614`, `apps/desktop/src/renderer/shared.ts:200`, `apps/desktop/src/daemon/renamed-branch.ts:89`; executed `git grep -n "branch-owed\|branchOwedSays" -- apps/desktop/test apps/desktop/src`
```

Why it matters: the sentence of a branch with no rename carries its only way forward as a command in backticks, and line 614 draws it with `part`, as plain text. The window draws a command elsewhere through `withCode`, in a `code` element without its fence: in the sheet, the Changes tab, the commit bar and the adoptions. A person who selects the command here with its fence and pastes it into a shell runs it as a command substitution. The branch is renamed, and the shell then tries to run what git printed, which is nothing.

The search printed no case that holds the draw of this sentence. `view-decisions.test.ts` holds the text as a value, and `branch-owed-window.test.ts` holds the draw of the two older sentences in the built app. This also answers whether the run on the real path owes a committed case. It owes no new file: `daemon-branch-follow.test.ts:212` holds that the lists carry the sentence, that its command works and that the sentence goes. What is left is the draw, which one more list of the stand-in in `branch-owed-window.test.ts` holds.

```ts
  // The sentence of a branch that is gone, or that git did not finish making, stands above those of the commits, since no word is committed before the branch stands. Its command is drawn in the fixed-width face, and git's words in it are text, never markup.
  const unmade = branchOwedSays(entry.workItem);
  if (unmade !== null) parts.push(withCode("word-owed branch-owed failed", unmade));

  // branch-owed-window.test.ts: one more list of the stand-in, its work item with
  //   branchGone: branchGoneSays(LOGIN.branch, null)
  // and, in the case, that `#view-detail .branch-owed code` reads `git branch -m 'owlery/login'` as shellQuote spells it,
  // and that the text of `.branch-owed` holds no backtick.
```

```aicd
verdict: fixed d75e10cda
answer: The sentence is drawn by `withCode`, and `renamed-branch.ts` fences the command with `codeSpan`, so a name that holds a backtick is drawn whole. `apps/desktop/test/branch-owed-window.test.ts` holds the draw and that a selection of the command copies it without a backtick, and it fails with `part` in place. In the built app, a branch left by `git switch -c` and a delete was given back by the text of that selection run in a shell. Cases that drive another program: `apps/desktop/test/branch-owed-window.test.ts` "says in the work item's view that its branch was not made": the reads at 99, 100 and 102 stand on the lists of a branch that is gone, shown reached by `until` at 97
location: `apps/desktop/src/renderer/index.html`, `docs/design.md`, `docs/design.ko.md`
```

### 6. No case holds that the follow runs in the queue of the repository's changes

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-wiring-work-items.ts:180`, `apps/desktop/test/daemon-branch-follow.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/daemon-branch-follow.test.ts test/daemon-branch-rename.test.ts test/daemon-branch-name.test.ts test/daemon-archive.test.ts test/daemon-work-items-archive.test.ts` with line 180 broken, the seam break of `## Probes`
```

Why it matters: *Scope* item 2 of `frame/design.md` says that the follow "runs in the queue of the repository's changes, as a rename in the window does". The queue is all that keeps a look out of a rename in the window: `openOf` reads the archive, the delete, the removal and the chain, and not the set of the work items being renamed. With the queue replaced by a direct call, all 61 cases of the five files pass. A later change of the wiring could then let a look store a name and commit the row while the window's rename is between git and its own store, or while it puts the old name back. The code at the target queues the look, so nothing is wrong for a person today.

```ts
  // daemon-branch-follow.test.ts. The names of the hook's helper are the ones of daemon-branch-rename.test.ts's cases of a hook that does not end.
  it("looks for nothing while a rename in the window is under way (Scope item 2)", async () => {
    // 1. A `reference-transaction` hook holds the window's rename once git took the old name away.
    // 2. more(reads, 3): the looks counted by watchedLooks stay 0.
    // 3. The hook is released: the name is the window's, with one commit of the row.
  });
```

```aicd
verdict: fixed 59af81dc8
answer: The case the finding sketches cannot fail on this. With the queue bypassed it passed, since `daemon-reads.ts#readBranch` drops a read of a work item whose rename in the window is under way. What the queue alone keeps out is a look beside another change of the repository. So the case has the delete of another work item hold the queue in a hook, renames this branch in git meanwhile, and expects no look until the hook ends and the follow after it. With the follow's `queueChange` calling its step at once, it fails. Cases that drive another program: `apps/desktop/test/daemon-branch-follow.test.ts` "is not looked for while another change of the repository is under way": the rename at 247 stands on git held in the hook of the other work item's delete, shown reached by `until` at 246; the reads at 249 stand on reads of the branches that began after it, shown reached by `more` at 248; the read at 253 stands on the commit of the row, shown reached by `followed` at 252
```

## Confirmations

What matched: a rename in the worktree, from another folder, twice before a read, back and forth, and while no daemon ran is followed, and a copy, an older line and a name another work item holds are not. I read the cases of `apps/desktop/test/renamed-branch.test.ts` and `apps/desktop/test/daemon-branch-follow.test.ts:93`, `:109`, `:121` and `:200` for it. The probes add the reftable backend (P4) and `git branch -M` over a branch that stood (P8), both followed.

What matched: `git switch -c` with a delete of the old branch, and a log that does not stand, are followed nowhere, and the view then gives the command (`apps/desktop/test/daemon-branch-follow.test.ts:212`).

What matched: the commit holds `routing.md` alone, and the person's staged, changed and new files beside it stay as they were (`apps/desktop/test/daemon-branch-follow.test.ts:93`). A hook that refuses, a held lock and the retry are those of `apps/desktop/src/daemon/daemon-word.ts#WordSubject.tryWord`, which the diff changes nowhere. The one change that is lost is finding 3's.

What matched: each wait ends by itself, and what is judged is read again after git's last answer and before the write (`apps/desktop/src/daemon/daemon-branch-follow.ts:201`). A half-way bisect waits as a worktree on no branch and is followed after `git bisect reset` (P8). An edit of `routing.md` made between the row's write and its commit goes into the commit, as after a rename in the window.

What matched: with an upstream and records, the push and the look for the pull request keep the old name on the remote (P3). A cleared inspection lapses by the commit of the row, and a merge given to Owlery waits for a new one (`apps/desktop/test/daemon-branch-follow.test.ts:267`). The pull request's check reads the same findings and exits the same with the head's old name and with the new one, since it judges each `routing.md` the pull request changes.

What matched: the three gap fillings of `trail/phases/phase-2.md` tell nothing false: no sentence with the folder gone and no name found, a failed look that drops what an earlier one found, and the reworded end of a name another work item holds. Of the limits, a person meets two. While a session works, the sentence can name a branch that was renamed again since. A branch made again after two looks that found no line is not found until the old name stands or the daemon starts again.

What matched: two cases the frame leaves out run as it says. With another branch of the old name made before the read, the work item reads that one and nothing is written. After an archive that removed the folder and a rename meanwhile, the restore's plan says that the branch is gone, and the restore makes the old name again at the archived commit beside the renamed one.

Two seams the breaks reached have no case, and neither gives a wrong result on its own: the read of the branch right after a follow, which the next read makes good, and the drop of what is known at an archive that removed its folder in part (`apps/desktop/src/daemon/daemon-archive.ts:370`).

On a disk that folds letter case, `git branch -M Owlery/first-name` beside a branch `owlery/other` leaves git listing the old spelling (P1). The work item then stays as it was, and nothing false is said.

Cases that drive another program:

- `apps/desktop/test/daemon-branch-follow.test.ts` "has its work item go on under the name `git branch -m` gave it": the read at 103 stands on the followed rename and the commit of its row, shown reached by `followed` at 102; the read of the status stands on the index git writes after the commit, shown reached by `until` at 105
- `apps/desktop/test/daemon-branch-follow.test.ts` "is followed once a daemon starts and a window connects": the renames at 112 and 113 stand on no daemon running, shown reached by `d.close` at 111; the reads at 118 stand on the commit of the row, shown reached by `message` at 116 and `until` at 117
- `apps/desktop/test/daemon-branch-follow.test.ts` "is followed where the routing names the new branch already": the rename at 124 stands on no daemon running, shown reached by `d.close` at 123; the reads at 130 stand on the commit of the row, shown reached by `message` at 128 and `until` at 129
- `apps/desktop/test/daemon-branch-follow.test.ts` "waits, with nothing written and nothing stored": the reads at 140 stand on looks that began after the state the case made, shown reached by `more` at 139; the acts at 152, 156 and 158 stand on the same looks, shown reached by `waits` at 150, 153 and 157; the reads at 160 stand on the commit of the row, shown reached by `followed` at 159
- `apps/desktop/test/daemon-branch-follow.test.ts` "waits for a session that works in the work item": the rename at 169 stands on a working session, shown reached by `startRoleSession` at 168; the reads at 175 stand on reads of the branch after git gave the name, shown reached by `until` at 170 and `more` at 171 and 174; the sentence and its end are shown reached by `says` at 176 and 179 and `followed` at 178
- `apps/desktop/test/daemon-branch-follow.test.ts` "waits for a chain that runs": the rename at 191 stands on the inspector's session at work, shown reached by `until` at 189; the read at 193 stands on reads after the rename, shown reached by `more` at 192; the read at 196 stands on the chain's end, shown reached by `chain` at 195; the end stands on the stored name, shown reached by `storedName` at 197
- `apps/desktop/test/daemon-branch-follow.test.ts` "does not take a name another work item of the repository holds": the reads at 209 stand on looks after the rename, shown reached by `more` at 208
- `apps/desktop/test/daemon-branch-follow.test.ts` "asks git for no rename while the branch stands": the reads at 216, 221 and 227 stand on reads of the branch after each change, shown reached by `more` at 215, 220 and 226 and `until` at 219; the command at 224 stands on lists that carry the sentence, shown reached by `says` at 223; the read at 230 stands on the stored name, shown reached by `storedName` at 229
- `apps/desktop/test/daemon-branch-follow.test.ts` "is looked for again once the work item was archived and restored": the count at 240 stands on two looks and no more, shown reached by `until` at 238 and `more` at 239; the restore at 242 stands on the archive's answer, shown reached by `answerTo` at 241; the read at 244 stands on a look after the restore, shown reached by `until` at 243
- `apps/desktop/test/daemon-branch-follow.test.ts` "is looked for again at the next read where git could not read the logs": the reads at 262 stand on three looks that failed, shown reached by `until` at 261; the end stands on the followed rename, shown reached by `followed` at 264
- `apps/desktop/test/daemon-branch-follow.test.ts` "is followed by the watch of a merge given to Owlery": the start at 271 stands on the rename at 270, shown reached by git's end; the read at 276 stands on the hold the watch wrote, shown reached by `storedName` at 272 and `until` at 276; the read of the calls at 278 stands on the commit of the row, shown reached by `until` at 277
- `apps/desktop/test/daemon-route-commit.test.ts` "takes out the directory the change declared": the read at 195 stands on the change's first commit held in the hook, shown reached by `until` at 194; the routing written at 198 stands on the rename's answer, shown reached by `renamed` at 196; the read at 202 stands on the next try held in the hook, shown reached by `until` at 201
- none in `apps/desktop/test/branch-follow.test.ts`, `apps/desktop/test/renamed-branch.test.ts`, `apps/desktop/test/renamed-routing.test.ts`: git and a shell, each run to its end before the next line, and the module, whose promise the case awaits; `apps/desktop/test/view-decisions.test.ts`: a function of the window's code; `apps/desktop/test/daemon-reads-order.test.ts`: the reads' own code, with one field added to its uses; `apps/desktop/test/daemon-creation-panes.test.ts`, `apps/desktop/test/daemon-inbox.test.ts`, `apps/desktop/test/daemon-run.ts`: one field added to the values a case compares

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the change adds the read of a head that waits for the look and its use in the read of a merge, and the file still holds the pull request of a work item alone.

## Nits

| What differs | Location |
|---|---|
| "a push of it take the new name" reads against *Scope*, which has Owlery go on pushing to the old name on GitHub | `frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target: it is labelled `unverified`, which is honest | `gaps.md` *Not verified* | the broad run |
| What a work item reads whose base is the renamed branch: no probe ran it | `frame/design.md` *Cases left out*, the second row | #2082 |

## Probes

Each ran in a clone at the target, from `apps/desktop`. The files `test_tmp_*` are the round's own and are in no commit.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts` | P1: the name in git's list and the work item's stay `owlery/first-name`, `HEAD` says `Owlery/first-name`, and no sentence stands. P2: stored on `login-old` without records, and the sentence names `login-old` with them. P3: `pushedAs` and `pushedTo` keep the old name with an upstream and records, and are none and the new name in the three other cases. P4: followed. P5: the status is empty, the work item is not followed, and the sentence names a change. P6: the sentence names `backup`. P7: the status goes from `MM` to empty, and the commit lacks the staged line. P8: both followed, the second after `git bisect reset` |
| `node scripts/test-in-electron.mjs test/test_tmp_push.test.ts` | Q1: after the push the remote holds the old and the new branch in both cases, and the upstream is the new one. Q2: a work item whose pull request merged is followed too, with a commit of the row on the finished branch |
| `node scripts/test-in-electron.mjs test/test_tmp_left.test.ts` | the first and the fourth row of *Cases left out*: stored on `owlery/first-name` with no commit of the row; the restore's plan gives `moved.to` null, and both names stand at the archived commit after it |
| The snippet of finding 3 in the clone, then `node scripts/test-in-electron.mjs test/test_tmp_follow.test.ts test/renamed-routing.test.ts test/branch-follow.test.ts test/daemon-branch-follow.test.ts` | 47 of 47 cases pass, P5 is followed, and P7 waits with the sentence of a change that no commit holds |
| Seam break: in `daemon-wiring-work-items.ts` the follow's `queueChange` calls its step at once and `readBranchNow` does nothing, and in `daemon-archive.ts:370` the drop is taken out; then the five files of finding 6 | 61 of 61 cases pass |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | no line, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | names `apps/desktop/src/daemon/daemon-pull-request.ts`, 985 lines, 980 at the base |
| The two `git grep` commands of `frame/design.md` `## Statements of a rewritten fact` | each statement the tables list as standing stands and holds, and each listed as rewritten reads as the work leaves it |
