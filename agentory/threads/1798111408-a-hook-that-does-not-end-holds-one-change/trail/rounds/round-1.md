# Review round 1: 1798111408-a-hook-that-does-not-end-holds-one-change

```aicd
target: 65d2f4197fa51e8e3042c7397e0308e3d75b4d75 against origin/release/next
```

Probe files are named `test_tmp_*`. They ran in the round's clone at the target, with git 2.54 on macOS, and stand in the round's scratch directory.

## Findings

### 1. Where a `post-checkout` hook is ended at the first commit, the window says nothing of it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-reads.ts:439`, `apps/desktop/src/daemon/daemon-work-items.ts`, `apps/desktop/src/renderer/view/decisions.ts`, `apps/desktop/test/daemon-branch-making.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (P3)
```

Why it matters: the *Done when* of #269 is that each git command which can start a hook ends within a bound, "and the window says what did not finish". The command it names is the `git switch -c` of the later making of the branch, and the hook it names is `post-checkout`. Git runs that hook after it made the branch and put the worktree on it. So the state the issue describes is the one in which `makeBranch` returns git's words. `branchUp` hands those words to `console.error` alone. The probe committed in a worktree with no branch and a `post-checkout` hook that does not end. The client was sent no message that names the ended git, and the one line stood in the daemon's log.

The person's changes wait up to ten minutes, and the hook that prepares their worktree is killed halfway. The work item then shows its branch as if all went well. A rename in the same state does tell the person (`done.said`).

The frame told the build to do this: `frame/design.md` D4 says "the log holds what git said", and H1 is null once the work item has a branch. The issue asks for the window, no row of `frame/questions.md` offers to cut that, and the frame's word is no ground against the issue. `changelog.md` does not disclose the gap either.

```
Keep the words `makeBranch` returns at `branchUp` for the work item and send them in the lists, so its view says them.
The view already has the sentence: `madeButSays(branch, words)`.

What the fix has to decide, since H1 fixes the one field there is:
- whether `WorkItem.branchOwed` widens or a second optional field carries it. An absent field must read as null.
  `branchOwedSays` cannot take the text as it is: it opens "The work item's branch was not made" and promises another try.
- when the sentence goes away. The commit the worktree's HEAD stood at is one answer, as for `branchOwed`.

It reaches: D4 and H1 of `frame/design.md`, the item on the limit and the item of `docs/product.md` in `## Rule changes`,
the two sentences they give in both editions of `docs/architecture.md` and `docs/product.md`, `changelog.md`,
the comments of `branchUp` and of the protocol's field, and the first D4 case, which asserts `branchOwed: null` and the log.
```

```aicd
verdict: fixed e7d8be690
answer: The lists carry a second optional field, `WorkItem.branchUnfinished`, with git's words closed as a sentence, and the view says them with `madeButSays`, which moved to `protocol-work-item.ts` so the window can read it. It is null once `HEAD` left the commit it stood at when git ended, read after a commit made meanwhile was taken onto the branch. Commit 5b32bb79d keeps the branch the work item's where git cannot say that commit. D4, H1, *Scope* item 6 and the items of `## Rule changes` follow in f1cc2cedf, with the changelog. Two mutants survived a first run and each has a case seen red on it: the commit read again, by the case of a commit that landed while git switched, and the check that the entry is of the state the work item is in, by the case of a rename after an ended try. The sentence of `trail/phases/phase-3.md` that only a git that was ended sets the entry was true of its commit; at HEAD a making git did not end well sets it too, and shows as the second field.
location: `apps/desktop/src/daemon/branch-making.ts`, `apps/desktop/src/shared/protocol-work-item.ts`, `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md`, `docs/product.ko.md`, `apps/desktop/test/branch-owed-window.test.ts`, `apps/desktop/test/view-decisions.test.ts`
```

### 2. The merge test ends git at its limit and leaves the merge driver running, against the rule this change writes

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/merge-tree.ts:52`, `docs/architecture.md:62`, `docs/architecture.ko.md:62`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts` (P5)
```

Why it matters: the added rule says that every git the daemon starts which can run a program of the person's repository "is ended with its process group". `git merge-tree` runs a merge driver the repository's configuration names. For that reason the build moved the same command in `shared-state.ts` to the bounded start. `testMerge` still uses `execFile` with `timeout`, which signals git alone. With a driver that does not end and a limit of two seconds, the answer came at the limit and the driver still ran three seconds later. Each further test of a merge, which the bring-up of a work item to its base and the read of what a merge leaves both ask for, leaves one more such process on the machine.

The build's search for A3 passed the file as one that has a limit of its own, which it has. The round read the other lines of that search again. `worktree-bases.ts`, `source-reads.ts` and `worktree-snapshot.ts` signal the group. The remaining starts read objects, refs or ignore rules, or run in a pane's or a session's own command. What #1941 and #1943 added to the base starts no git of its own: its commits take the daemon's bounds and its reads go through `git` and `gitIn`.

The replaced lines handle five inputs, and the snippet keeps each: exit 0, exit 1 with a tree, another exit code, a git that did not start, and a git ended at the limit. Its sentence stays "git merge-tree did not end in N seconds and was ended", which `execGit` gives.

```ts
import { COMMIT_LIMIT_MS, execGit } from "./bounded-git"; // in place of the import of execFile and of COMMIT_LIMIT_MS alone

    execGit(["merge-tree", "--write-tree", "--name-only", "-z", "--no-messages", into, commit], { cwd: folder, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, limitMs }, (error, out, err) => {
      const code = error === null ? 0 : typeof error.code === "number" ? error.code : null;
      const failure = error === null || typeof error.code === "number" ? null : error.message;
```

With it the driver no longer ran after the answer, and `apps/desktop/test/merge-tree.test.ts` passed. The case that is missing belongs in A3 of `apps/desktop/test/bounded-git.test.ts`, beside the two of a merge driver.

```aicd
verdict: fixed e7d8be690
answer: `testMerge` runs through `execGit`. The case stands beside A3's in `bounded-git.test.ts` and was red before the fix: the driver still ran when its wait ended. The replaced lines handled these inputs, all kept: exit 0, exit 1 with a tree, another exit code and a git ended at the limit, each held by a case of `merge-tree.test.ts` that stood; and a git that did not start, for which be65c9856 adds an assertion there, green on the old lines and red with their handling of it broken. An output over the bound was given its error's message and still is, as A2's case of `execGit` holds.
location: `apps/desktop/test/bounded-git.test.ts`, `apps/desktop/test/merge-tree.test.ts`
```

### 3. The undo of a creation from an issue deletes a branch the making had just refused to touch, and tells the person that it stands

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-creation.ts:450`, `apps/desktop/src/daemon/daemon-creation.ts:461`, `apps/desktop/src/daemon/worktrees.ts:355`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (P2)
```

Why it matters: `branchTakenBack` leaves a branch that moved, or that is another process's, and names it in the error. `recordPicked` sets `made` before it calls `makeBranch`. So its undo then runs `git branch -D` on that name, whatever commit the branch stands at. In the probe the branch had taken a commit that was not Owlery's when git refused the move of `HEAD`. The creation answered "A branch owlery/start-from-an-issue stands at the commit 32e4e17..., which Owlery did not make it at", and no such branch stood. The person reads something false, and no branch names the commit any more.

The comment above the line gives the old reason: a branch at this name after a failure is the creation's. That held while `makeBranch` took nothing back. It now takes back what it made and says what it left, so a throw of it leaves nothing for the undo. D5 of `frame/design.md` says the creation is undone "whatever stands", and a branch Owlery did not make is no part of the creation.

The same class holds one more place, `apps/desktop/src/daemon/worktrees.ts:355`. A creation from a remote's branch whose worktree was refused removes the local branch with `removeBranch`, also with no look at its commit. The fix pass owes that place too: read the commit `trackingBranch` made the branch at, and remove it only where it still stands there. That place was read and not run. The class was listed with `git grep -n 'removeBranch(\|"-D"' -- apps/desktop/src/daemon`. Of the other lines it prints, `daemon-work-items.ts:519` is the delete the person confirmed, and `worktrees.ts:273` follows the making of the branch in the same turn of the `config`.

```ts
        // A making that throws took back what it made and names what it left, so only a branch it gave is the creation's to undo.
        const unfinished = await makeBranch(place.worktree, branch, this.ending.signal);
        made = branch;
        if (unfinished !== null) throw new Error(unfinished);
```

With it the branch stood at the commit the refusal named, and the cases of `daemon-creation-issues.test.ts` and `daemon-branch-making.test.ts` passed. The missing case belongs in `apps/desktop/test/daemon-creation-issues.test.ts`.

```aicd
verdict: fixed e7d8be690
answer: The undo of a creation from an issue removes only a branch `makeBranch` gave. In `worktrees.ts` the fault was shown first: a commit a `post-checkout` hook made on the branch of a refused creation was gone with it. `trackingBranch` now makes the branch at the commit it read and gives that commit, and the branch is removed only where it still stands there; otherwise the log names the commit. Each place has a case that was red before the fix. In both, a hook of the repository puts the commit on the branch while git, the first actor, waits for that hook, between the making and the undo. The comparison in `worktrees.ts` and the `git branch -D` after it are two commands, since only that removal clears the branch's section of the config, so a commit that lands between those two is still lost, and no case opens that window.
location: `apps/desktop/test/daemon-creation-issues.test.ts`, `apps/desktop/test/worktrees.test.ts`
```

### 4. A refused restore deletes the branch under another worktree that has it checked out

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/worktree-archive.ts:652`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts` (P4)
```

Why it matters: a restore whose branch is gone makes it again and then adds the worktree. Where `git worktree add` fails, it removes the branch with `git update-ref -d`, which does not ask whether a worktree is on it. The most direct reason for that failure is that another worktree took the branch in between. In the probe the restore was refused with "'owlery/work' is already used by worktree at ...". The branch was then gone, and the other worktree stood on "No commits yet on owlery/work" with every file staged as new. The branch and the worktree are now made by two commands, so this window is the change's own.

`branch-making.ts#branchTakenBack` holds the missing check, and its module's comment gives it that job. The snippet keeps what the replaced lines handle: the removal with the hooks off, only at the archived commit, and a branch that stays being logged.

```ts
import { branchTakenBack } from "./branch-making";

      const left = await branchTakenBack(repo, head.branch, (commit) => commit === head.commit);
      if (left !== "") console.error(`a refused restore:${left}`);
      throw error;
```

The imports this leaves unused go with it, and so does the comment on the old value above the replaced line. With the snippet the branch stood and the other worktree was clean on it, and `apps/desktop/test/worktree-making.test.ts` passed, where the missing case belongs.

```aicd
verdict: fixed e7d8be690
answer: The restore takes its branch back through `branchTakenBack`. The replaced lines handled these inputs, all kept: a branch at the archived commit, removed with the hooks off, by the case of C4 that stood; one that moved on, which stays, now by the comparison and the commit named in the removal; one that is gone, which says nothing; and one git could not remove, which the log names. The new case has a hook add another worktree on the branch once git made it, before the restore's `git worktree add`, and was red before the fix: the branch was gone. Breaks of the comparison and of the log's line were seen red too.
location: `apps/desktop/test/worktree-making.test.ts`
```

### 5. A read of git that finds no free file descriptor ends the daemon

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/bounded-git.ts:177`
evidence: executed `ulimit -n 200` and the daemon's Electron as Node on a bundle of `test_tmp_emfile.ts`, at the target and with `worktree-git.ts` of `84223f721`
```

Why it matters: where the process has no file descriptor left, Node's `spawn` returns a child without `stdout` and `stderr` and emits `error` on the next tick. `start` reads `child[name].on` before it listens for `error`. So it throws a `TypeError`, and the `error` event then has no listener. An `error` event with no listener is an uncaught exception, on which the daemon writes its stop line and ends (`apps/desktop/src/daemon/stop-record.ts`), with every pane and every session of the person's.

`execFile` handles this state. The old `git` rejected with "spawn git EMFILE" and the process went on. The same call at the target ended the process. The runner of commits had this gap before, and the change puts every read of the daemon behind it. A2 of `frame/design.md` promises that a git under no limit answers as before.

```ts
    // A git that could not start for want of a file descriptor has no pipes, and its `error` event says why.
    (child[name] as Readable | undefined)?.on("data", (chunk: Buffer) => {
```

With it the call rejects with "spawn git EMFILE" and the process goes on. The missing case belongs in `apps/desktop/test/bounded-git.test.ts`.

```aicd
verdict: fixed e7d8be690
answer: A git that has no pipes is no longer asked for them, so its `error` event refuses the call. The case runs a process of its own with no file descriptor left, `full-process.ts`, which `suite-reads.mjs` names, and is red with the guard taken out: that process ends before it prints the refusal.
location: `apps/desktop/test/bounded-git.test.ts`, `apps/desktop/test/full-process.ts`, `scripts/suite-reads.mjs`
```

### 6. Two parts of the frame that go into the pull request's body say that changes of different repositories run beside each other

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/plan.md:63`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:173`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:97`, `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/gaps.md:14`
evidence: read `apps/desktop/src/daemon/daemon.ts:172` `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/plan.md:63` `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/design.md:173`
```

Why it matters: phase 4 is cut off, which is no defect. `agentic pr-body` copies `## Removes` and *Operational impact* into the body, though, without the paragraph below *Phases* that says so. Whoever merges then reads that the one promise every change waits on is removed into `change-queue.ts`, and that two large checkouts can load the disk at once. At the target `daemon.ts#changing` still holds the changes of every repository, and no `change-queue.ts` stands. The third item of `## Rule changes` has the same fault for whoever settles this record: no edition of `docs/architecture.md` holds it. The closing memo's *Not done* reads "nothing".

```
- `frame/plan.md` *Operational impact*: say that the last sentence holds from the pull request that carries phase 4.
- `frame/design.md` `## Removes`, first row: the same, in its last cell, or move the row to the second request's record.
- `frame/design.md` `## Rule changes`, the item on the order of changes: it goes with phase 4, out of this request's items.
- `gaps.md` *Not done*: name phase 4 and the request that carries it, and that until then a hook still holds the changes
  of every repository for up to the limit of each git it hangs.
```

```aicd
verdict: fixed f1cc2cedf
answer: The row of `## Removes`, the rule on the order of changes in both languages and the sentence of *Operational impact* moved to a section of their own, `## What phase 4 carries` of `frame/design.md`, which the pull request's body does not copy. A first try under *Phases* of `frame/plan.md` was copied, so it is not there. `gaps.md` *Not done* names phase 4, that a second pull request carries it, and what holds until then. The rows of *Phases* that cited rows of `## Removes` by number follow. The body was composed in a clone with an answer put in Q1, since `agentic pr-body --records` refuses while Q1 is open. It holds phase 4 under *Not done*, in the build's history and in Q1 alone.
```

## Confirmations

What matched: each of the three commands #1935 names ends after a limit and the next change runs, but for what finding 1 names of the window. Read in `apps/desktop/src/daemon/worktree-making.ts`, `branch-making.ts` and `worktree-loss.ts#removeWorktree`, with their cases in `daemon-worktree-making.test.ts`, `daemon-branch-making.test.ts` and `daemon-worktree-removal.test.ts`.

What matched: what worked before still works where no limit is reached, but for finding 5. Exit codes, error words, the bound on the output and the input of each re-pointed module were read against `execFile`, line by line of the diff.

What matched: the tests protect the seams the diff touches, but for the cases findings 2 to 5 name. The build's breaks of each start of git, of the signal at each caller and of the close's wait were read against the diff, and each replaces the seam it names.

What matched: a git ended in the middle of a write leaves no lock where it takes SIGTERM. In probe P8 no `index.lock` stood after `git status` was ended in a `post-index-change` hook, and the next `git status` answered. The SIGKILL reaches git itself only where it did not exit in its time.

What matched: a take-back of a worktree removes only what the act made. `addWorktree` takes nothing back where the folder stood or git listed a worktree at it right before the command, and it removes through git alone. A file a hook wrote in the new folder goes with the folder.

What matched: the signals reach the process group of a git that is ended, and of no other. In probe P8 git's own file system monitor, started by a read that ended by itself, went on running. One started by the git that was ended was ended with it, and the next read was right without it.

What matched: the reason a branch is missing lives in memory alone, and a daemon that starts again meets the same state and tries once more, which the protocol's comment and H1 say.

What matched: the close ends the one step of the queue under way and starts no further one, so the number of works waiting adds nothing to it. The making of a worktree has up to 60 seconds after the signal, and a removal its limit, as `docs/architecture.md` *Overall layout* says.

What matched: the merge of the base re-points imports and one comment, and drops nothing of either side, read with `git show 65d2f4197 --cc`.

What matched: the items of `## Rule changes` stand in both editions as the design gives them, but for the one finding 6 names.

What matched: the choices left to the build hold. The option `gitLimitMs`, the limit as a value of the process, the sentences and the places of the cases follow the repository's conventions, and no other program reads them.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` still holds the run of a work item's chain and nothing else; the change adds one line, the import of a type that moved to `bounded-git.ts`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so no case is owed a line here.

## Nits

| What differs | Location |
|---|---|
| The table holds an empty row above its first judgment | `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a repository whose checkout and hook together need more than ten minutes may lose the creation of work items. Each try is ended and taken back, no setting lengthens the limit, and the refusal names no way on. The frame chose this and the changelog says it, but no row of `frame/questions.md` asks it, and before the change such a creation was slow and succeeded | `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/frame/plan.md` *Operational impact* | the orchestrator, for the owner |
| Whether the whole suite passes over the three phases and the merged base | `agentory/threads/1798111408-a-hook-that-does-not-end-holds-one-change/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_probe.test.ts`, P2: a creation from an issue, with a `reference-transaction` hook that commits on the new branch and refuses the move of `HEAD` | The error said that the branch stands at the hook's commit, and no such branch stood |
| the same, P3: a first commit with a `post-checkout` hook that does not end, under a limit of two seconds | The work item had its branch, no message to the client held "did not end", and one line of the log did |
| the same, P4: a restore whose branch is gone, with a hook that adds another worktree on the branch as soon as it is made | The restore was refused, the branch was gone, and the other worktree said "No commits yet on owlery/work" |
| the same, P6: `addWorktree` with a `post-checkout` hook that leaves `sleep 100` in the background on git's pipe, under a limit of four seconds | The worktree was made, after 4.0 seconds, and the background program was ended |
| the same, P8: `git status` through `execGit` with `core.fsmonitor=true`, then with a `post-index-change` hook that does not end | The first left git's monitor running. The second was ended at its limit with its monitor, no `index.lock` stood, and the next status was right |
| `node scripts/test-in-electron.mjs test/test_tmp_merge.test.ts`, P5: `testMerge` with a merge driver that does not end, under a limit of two seconds | The answer came at the limit, and the driver still ran three seconds later |
| `ulimit -n 200`, then a script that fills the file descriptors and calls `worktree-git.ts#git`, bundled at the target and with the file of `84223f721` | At the target the process ended with the uncaught error "spawn git EMFILE". With the old file the call was refused with that text and the process went on |
| The probes again with the snippets of findings 2 to 5 in the clone, with `merge-tree.test.ts`, `worktree-making.test.ts`, `daemon-creation-issues.test.ts` and `daemon-branch-making.test.ts` | Each finding's state was gone, and the 49 cases passed |
