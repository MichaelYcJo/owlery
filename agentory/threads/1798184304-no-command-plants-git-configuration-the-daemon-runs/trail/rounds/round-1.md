# Review round 1: 1798184304-no-command-plants-git-configuration-the-daemon-runs

```aicd
target: 9c6e45484 against origin/release/next
```

This is the work item's first round, so it carries no fact from an earlier round. Every verdict below was reached at `9c6e45484`, whose merge base with `origin/release/next` is `d83094eff`. `<scratch>` stands for the round's scratch folder, and each probe's repositories, home folder and marker program stand below it.

## Findings

### 1. While a stage's session runs, a command that moves a repository in and out of a gitlink's path has the daemon's `git add --all` run its program, and the read at the stage's end names nothing

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/planted-gitlinks-kept.ts:124`, `apps/desktop/src/daemon/worktree-snapshot.ts:116-126`, `apps/desktop/src/daemon/planted-gitlinks.ts:136`
evidence: executed `node <scratch>/test_tmp_race.mjs`
```

Why it matters: `whyNoGit` reads the worktree, and the git it allows starts after that read has ended. The command the read is meant to hold still runs in that time. In the probe the command staged a gitlink at `evil`, parked the planted repository in a folder git ignores, and moved it to `evil` and back every 0.15 s. Sixty times the probe asked `whyNoGit` and, where it allowed, ran `git add --all` on a copy of the index, as `snapshotWorktree` does. The read allowed 31 of the 60, and in 3 of those 31 git ran the program the planted repository's `core.fsmonitor` names. With the repository parked again, the read after the stage named nothing: a gitlink whose folder holds no `.git` is not named (`planted-gitlinks.ts:136`), and a repository git ignores is not read. So the chain does not stop, and the person is told nothing.

Who starts such a git while a stage's session runs: a turn of a pane's agent in the same worktree (`turn-bounds.ts`), and the person's staging, save and commit from the window. The stage's own commit and the merge of the base come after the session ended, and no command of the stage runs then, so those are not raced. The rule in `docs/architecture.md` *Agent adapters* says that every such git "asks for the same read at that moment and does not run where it names one". That sentence holds, and the gap is between the read and the git.

A second read does not close this, since the same command runs beside it. What closes it for the snapshot is an `add` that enters no gitlink. `git add --all -- :/ ':(exclude)evil'` ran nothing in the probe `<scratch>/test_tmp_more.sh`, and an untracked repository is added as a gitlink without being entered. The cost is that a turn's snapshot then holds each submodule at the commit the index holds, so the source `turn` of the Changes tab no longer shows a submodule whose commit moved during the turn. `git commit -m <subject> -- <path>` entered the gitlink in the same probe, and no option of it was found that keeps it out, so the person's save and commit during a session stay raced unless they are refused while a session of a role whose commands write the worktree runs. That choice changes what the person can do during a stage, and is the orchestrator's.

```ts
// apps/desktop/src/daemon/worktree-snapshot.ts#snapshotWorktree, in place of `await run(worktree, ["add", "--all"], ended, index);`
// The gitlinks the copy of the index holds stay as it holds them, so git enters none of them.
// The form run in the probe was `:(exclude)<path>`; `:(exclude,literal)<path>` was not run. Precondition: none on the file system.
const links = (await run(worktree, ["ls-files", "--stage", "-z"], ended, index))
  .split("\0")
  .filter((entry) => entry.startsWith("160000 "))
  .map((entry) => `:(exclude,literal)${entry.slice(entry.indexOf("\t") + 1)}`);
await run(worktree, ["add", "--all", "--", ":/", ...links], ended, index);
```

```aicd
verdict: fixed d0aa9657e545958d6f3acf8bf0c00f3e423b8a94
answer: the round's fix, with one addition: the excluded paths are a set, since an unmerged gitlink has three entries. The lines replaced did two things. They refused a snapshot over a planted repository, which goes, since the new add enters none; and they took a submodule at the commit its folder stands at, which goes and is stated in both editions of the document and in the changelog. Every other change and a new repository are still taken, and one case holds all of this and was red with the plain `add --all`; it plants the gitlink before the snapshot, so it opens no window between two acts. Excluding by `:(exclude,literal)` was run, also over a name with a star. A person's stage, commit and save are held while the chain runs, by `hand-git-act.ts#handHeldWhy` and the chain's entry in `daemon-work-items.ts#whatRuns`: the cases are in `hand-git-act.test.ts` for stage, unstage and commit, `daemon-hand-git.test.ts` for a stage beside a running chain, and `daemon-hand-save.test.ts` for a save. A push is not held, and the deletion's list and the archive's plan are read at any time: the window between their read and their git stays open and is the third line of `gaps.md` *Not done*. `phase-3.md` still says that the snapshot asks for the read
location: `apps/desktop/src/daemon/worktree-snapshot.ts`, `apps/desktop/src/daemon/submodule-pointers.ts`, `apps/desktop/test/planted-gitlinks.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 2. The stop names a repository that stood before the stage and was changed as it names a new one, tells the person to delete it, and does not say that it changed or what of it differs

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/planted-gitlinks.ts:39-42`, `apps/desktop/src/daemon/planted-gitlinks.ts:184-188`, `apps/desktop/src/daemon/planted-gitlinks.ts:201-206`, `apps/desktop/src/daemon/planted-gitlinks.ts:214-218`, `docs/architecture.md`, `docs/architecture.ko.md`
evidence: executed `node <scratch>/test_tmp_read.mjs`; read `apps/desktop/src/daemon/planted-gitlinks.ts:184-218`, `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/frame/design.md:89`
```

Why it matters: H2 of `frame/design.md` gives the read's verdict as "the entries it names, each with its path and what differs from the record". `plantedIn` gives a path and a git directory, and nothing of what differs. In the probe a repository `vendor` that the record held was named in four states: its configuration gained `core.fsmonitor`, a hook appeared in its `hooks`, it was swapped for another repository at the same path, and a file its configuration includes changed. For each of them the chain's stop reads as for a repository that is new: "ended with `vendor` in the worktree, a repository that did not stand there so when the stage began", then "run no git there ... until it is gone. Delete it, and then commit that where git tracks it; or, where you made it, commit it or have git ignore it."

The person meets this in two ways. Their own git in a pane wrote the submodule's configuration during the stage, as `git switch --track` and `git config` do. Or the stage's command swapped the submodule's folder. The sentence does not let them tell the two apart. "Where you made it" is true of their own submodule in both, so the way on they are given is to continue, which keeps a swapped repository and lets Owlery's git enter it. The other way on, "Delete it", removes a submodule that may hold commits pushed nowhere. Neither way is to look at what changed, since the sentence does not say that anything did.

`docs/architecture.ko.md` says of the read "무엇이 달라졌는지만 말하고 누가 바꿨는지는 말하지 않습니다", that it says what differs. The English edition says "says that one changed, not who changed it". The stop says neither of a repository that stood before. The fix below makes both editions true, so neither needs a change.

The fix keeps the digest as it is and says only whether the record held the path, which is what the person needs to choose. Saying which part differs needs the record to keep the parts apart, and the fix pass may take that instead.

```ts
// apps/desktop/src/daemon/planted-gitlinks.ts
export interface PlantedRepository {
  path: string;
  directory: string;
  /** Whether the record holds a repository at this path, so that what stands there now is one that changed and not a new one. */
  stood: boolean;
}

// in `plantedIn`, the last line:
return [...now].filter(([path, found]) => !holds(path, found)).map(([path, { directory }]) => ({ path, directory, stood: before.has(path) }));

// `plantedSays` says of the entries with `stood` true, in place of "a repository that did not stand there so when the stage began" and of "Delete it ... have git ignore it":
//   "<stage> ended with `vendor` changed in the worktree: the folder it stands in, its git directory, its settings or its hooks
//    are not as they were when the stage began; its git directory is `<directory>`. Git run in the worktree runs what its settings
//    name, so run no git there, in a terminal or an editor, until you have read its settings and its hooks. Put back what you did
//    not change; or, where the change is yours, leave it. Then continue the chain, and Owlery asks about it no second time."
// `noGitSays` says "changed since the chain's stage began" of the same entries, in place of "did not stand so".
// `release-settle-worktree.ts#judgmentCommit` reads against an empty record, so each entry there has `stood` false and its sentence stays.
// The cases that pin the two sentences, in `apps/desktop/test/planted-gitlinks.test.ts` and `apps/desktop/test/chain-planted-gitlinks.test.ts`, take a case of a repository the record holds whose configuration changed.
```

```aicd
verdict: fixed 501467d8233746fc753e6c4d5ac076663b3c6b04
answer: a named repository carries whether the record held its path, as the round gives it, and the stop and the refusals say changed or new by it; no sentence has the person delete one that stood before. Reworded so that a stop over both kinds gives each its way on. A repository git can no longer list whole is said as that, once, and a record that does not read, or a read before the stage that failed, is said as Owlery not knowing what stood, with why
location: `apps/desktop/src/daemon/planted-gitlinks.ts`, `apps/desktop/src/daemon/planted-gitlinks-kept.ts`, `apps/desktop/test/planted-gitlinks.test.ts`, `docs/architecture.md`, `docs/architecture.ko.md`
```

### 3. Three wirings of the read are held by no case: the stop of a stage whose commit went through, the letting go of the record when a work item is deleted or archived, and the fetch of a release's opening

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:419`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts:66`, `apps/desktop/src/daemon/daemon-wiring-work-items.ts:147`, `apps/desktop/src/daemon/daemon-releases.ts:436`, `apps/desktop/test/chain-planted-gitlinks.test.ts`, `apps/desktop/test/planted-gitlinks.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts` in `apps/desktop` of the clone, with `dropsStood(options.runDir, workItemId)` taken out of both `dropKept` lines; executed `git grep -n -E "inner-repositories|REPOSITORIES_FOLDER|dropsStood" -- apps/desktop/test`; read `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/trail/phases/phase-3.md:72-74`
```

Why it matters: each of the three is behaviour the diff adds, and a later edit can take each out with every case green.

- `daemon-chain-stage.ts:419`. The phase record hands on the mutant that takes this line out, and says the line stands for a stage that commits nothing, which no case makes. The line is also reached by a stage that commits: `commitRecords` asks `bounds.holds` again at the commit (`stage-commit.ts:193`), and where that second read names nothing, because the repository went between the two reads, the commit is made, `after` returns, and this line is the only stop. Without it the chain goes on with the record's `stopped` set, and the next stage's `keepsStood` writes a new record over it that holds the repository as the person's.
- `daemon-wiring-work-items.ts:66` and `:147`. With `dropsStood` taken out of both, the two test files passed, 27 cases. The search printed no case that reads the record after a deletion or an archive. Without the call the record stays in memory by the worktree's folder, and a later work item whose worktree takes the same folder is read against it until the daemon starts again: each repository inside it is then refused to the snapshot, the staging and the commit as one that "did not stand so in the worktree when the chain's stage began".
- `daemon-releases.ts:436`. The phase record says no case covers it. The case of `release-close-github.ts#fetchTip` holds the same option at the release's close and not at its opening.

The cases belong in `apps/desktop/test/chain-planted-gitlinks.test.ts` for the first two and beside the fetch case of `apps/desktop/test/planted-gitlinks.test.ts:253` for the third. The round writes no case. What each has to hold:

```text
1. A stage whose session leaves a repository that is gone again when its commit asks: the chain still stops with the
   sentence of the read after the stage, and the next stage's record does not hold the repository.
2. A work item deleted, and one archived, while its record stands: `inner-repositories/<id>.json` is gone, and
   `whyNoGit` of the worktree's folder gives null.
3. The opening of a release in a repository whose `.gitmodules` sets `fetchRecurseSubmodules = true` for a submodule
   whose configuration names a marker program: the marker does not run.
```

```aicd
verdict: fixed d5f24a2765178d037e72aa4c86ee0a42af464088
answer: three cases, each red with its line taken out. The first closes the mutant that survived phase 3 and reads that the chain stops with the sentence kept and the commit made; it does not go on to the next stage's record. The second reads the deletion. The second coordinate the round gives, `daemon-wiring-work-items.ts:147`, is wired to the creation and not to an archive: it lets go of what an earlier work item left under a new one's id, and the case reads that. An archive lets go of no record. The third runs the opening of a release and takes `fetch.recurseSubmodules` of git's configuration in place of `.gitmodules`; it stands in `daemon-releases.test.ts`, since it needs a daemon
location: `apps/desktop/test/chain-planted-gitlinks.test.ts`, `apps/desktop/test/daemon-releases.test.ts`
```

## Confirmations

What matched: the change does what issue #470 asks. After each stage whose role writes, `daemon-chain-stage.ts#runStage` reads the worktree as its first act there and stops the chain with each repository named. In `node <scratch>/test_tmp_read.mjs` the read named a repository moved in untracked, one staged as a gitlink, one committed, one ignored and then forced into the index, one below three untracked folders, one whose `.git` is a file that names a git directory outside, one whose `.git` is spelt in capitals, one reached through a linked folder with a gitlink in the index, a link with a gitlink in the index, and one moved inside a repository the record held. The marker program ran in none of the 26 reads. The issue's second item, a case red without the walk, is the build's claim in `trail/phases/phase-3.md`, and the round ran none of those mutants again.

What matched: the read names nothing where git enters nothing. A repository git ignores, an untracked link to a repository, and a folder that is a bare git directory with a gitlink in the index were not named, and `status`, `diff`, `add --all` and `commit` at the worktree's top then ran no marker in the same probe. So the build's choice to leave an untracked link unnamed holds.

What matched: the listings the read uses run no planted program. `rev-parse`, `ls-files --stage`, `ls-tree -r` and `ls-files --others --exclude-standard` ran nothing over a planted repository whose configuration names `core.fsmonitor`, `diff.external`, `core.pager`, a filter, a text conversion, a hook by `hook.<name>.command` and each hook file (`bash <scratch>/test_tmp_matrix.sh`). A planted partial clone whose promisor remote names a program fetched nothing under `GIT_NO_LAZY_FETCH`, and nothing with that variable taken out, where git said `transport 'ext' not allowed`.

What matched: the round's own list of the daemon's starts of git agrees with the one in `trail/phases/phase-3.md`. The round listed each start of `git` below `apps/desktop/src` that names `add`, `rm`, `commit`, `merge`, `fetch`, `push`, `status`, `diff`, `describe`, `stash`, `switch`, `reset`, `checkout` and `worktree`, and each start that passes `child_process` or `runProcess` directly, and ran each form over a planted gitlink with and without a planted `.gitmodules`. What entered: `status`, `diff`, `diff-index` and `diff-files` without `--ignore-submodules=dirty`, `add --all`, `add -u`, `add` of the path, `commit` with a path or with `-a`, `merge` and `stash create` where `.gitmodules` names the path, `rm -f` of the path, `fetch` without `--no-recurse-submodules`, `describe --dirty`, and a patch under `diff.submodule=diff`. Each start of these in a work item's worktree goes through `submodule-pointers.ts#namingPointers`, passes `--no-recurse-submodules`, asks `CommitBounds.holds`, or asks `whyNoGit` itself. `daemon.ts#startRoleSession` begins a session with no read, and no code below `apps/desktop/src` calls it.

What matched: the record in the run folder fails closed. In `node <scratch>/test_tmp_time.mjs` a record that does not parse, one that cannot be opened and one of a later form each named every repository; a start by the person then stopped once and a second start passed. A work item with no record file, as one from before the update, was read as holding nothing and its start passed. A run folder that refused the write threw before the session began. A record a daemon's end left with nothing planted let the next start pass.

What matched: a settle's read against an empty record names nothing in a worktree git has just made. `git worktree add` left no `.git` in the submodule's folder, with and without `submodule.recurse` (`node <scratch>/test_tmp_settle.mjs`).

What matched: what worked before still works, by reading. `namingPointers` keeps `none` for what compares commits and the index, and the two reads that look inside a submodule carry `none` themselves. That the Changes tab no longer names a submodule whose files alone changed is row 1 of `## Removes` and is stated in both editions of `docs/architecture.md`.

What matched: both editions of `docs/architecture.md` *Agent adapters* hold the three rules and the two changes of `## Rule changes`, each with its `check:` line, and say one thing, but for the clause finding 2 names. The two searches of R1 print no statement of the old fact: `git grep -n "plants no" -- apps/desktop/src` printed one line of another subject, and `git grep -n "refused the git folder" -- apps/desktop/src` printed nothing.

One subject: `apps/desktop/src/daemon/commit-reads.ts` gained `gitDirectoryOf`, one more read of where a worktree's git files stand, beside `gitFolderOf`.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` gained the call of `whyStartStops` in `beginChain` and its comment, which is wiring into the start of a chain.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` gained the read of the worktree's git directory in `commandsOf` and the comment's sentences on what the grant refuses, both of the role session's launch.

One subject: `apps/desktop/test/role-session.test.ts` gained the submodules of the crafter's worktree in the one case of the real CLI, and the attempts stand in `apps/desktop/test/role-session-submodules.ts`.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line, `gated` for `apps/desktop/test/role-session.test.ts:748`. The case stands: it runs the installed CLI under the sandbox, which only `role:refusal:crafter` starts, and rows 2 and 3 of `gaps.md` hand that run to the orchestrator.

The read before the `add --intent-to-add` of a restore (`apps/desktop/src/daemon/worktree-archive.ts:675`) can name nothing, since a restore makes its worktree and no record stands for it; the phase record says so, and no case holds the line.

## Nits

| What differs | Location |
|---|---|
| The frame says of the read's cost that "each entry adds a few file reads". At the target each repository inside the worktree adds seven starts of git, one after another: on a tree of 150 000 tracked files with 40 repositories inside, one read took 4.4 to 4.7 s, against 0.3 to 0.4 s with none (`node <scratch>/test_tmp_time.mjs`, on a machine other runs loaded). | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/frame/design.md`:45 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the sandbox of the installed Claude Code refuses each place `gitControl` names, a `.git` spelt in other case among them, and whether it refuses the move of a whole git directory. The round started no sandboxed session. Row 2 of `gaps.md` is closed on the orchestrator's run, and row 3 is open with the orchestrator named. | `apps/desktop/src/daemon/role-grants.ts:306-315` | the orchestrator, in the run of `role:refusal:crafter` |
| Whether an earlier Claude Code honours the same patterns. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/frame/questions.md` Q1 | a measurement |
| Whether the stop of a stage's session ends every process a command of it started. `gaps.md` *Not done* names a command that goes on in the background as a limit, and the round did not run one against a session. | `apps/desktop/src/daemon/daemon-chain-stage.ts:354` | the orchestrator |
| The whole suite, the repository-wide lint and the typecheck. The phase records claim narrow runs alone. The round's one run of test files waited 710 s for the machine's slots, so it took no second break of a seam. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/gaps.md` row 1 | the broad run |

The three findings stay open until a fix pass or the orchestrator's close. After the rounds, what comes due is the orchestrator's run on the real path of row 3, then its broad run, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `bash <scratch>/test_tmp_matrix.sh` | 71 forms of git at the top of a repository that holds a planted repository untracked, staged as a gitlink, and committed. Untracked, no form ran the marker. Staged or committed, these ran it: `status` and `diff` without `--ignore-submodules=dirty`, `diff-index HEAD`, `diff-files`, `add --all`, `add -u`, `commit -a`, `describe --dirty`, `fetch` under `submodule.recurse` or `fetch.recurseSubmodules`, and `diff`, `show` and `log -p` under `diff.submodule=diff`. |
| `KINDS="D E" bash <scratch>/test_tmp_matrix.sh` | The same forms with a planted `.gitmodules` that names the path with `ignore = none` and `fetchRecurseSubmodules = true`. These ran the marker beside the ones above: `merge`, `stash create`, `rm -f` of the path, a plain `fetch`, and `pull`. `fetch --no-recurse-submodules`, `status` and `diff` under `--ignore-submodules=dirty`, `reset --hard`, `switch`, `checkout`, `restore`, `clean`, `push` under each setting, `rebase` and `cherry-pick` ran nothing. |
| `bash <scratch>/test_tmp_more.sh` | No setting kept `add --all` out of a gitlink: `diff.ignoreSubmodules` and `submodule.<name>.ignore` each still ran the marker. `add --all -- :/ ':(exclude)evil'` and `add --all` of other paths ran nothing. `commit -m x -- a` ran it. A merge that moves a gitlink with no `.gitmodules` ran nothing. |
| `node <scratch>/test_tmp_read.mjs` | 26 states of a worktree read by `repositoriesIn` and `plantedIn` of the target, each followed by `status`, `diff HEAD`, `add --all`, `status --ignore-submodules=none` and `commit` at the top. What the read named and what then ran is in *Confirmations* and finding 2. Two states were not named and then ran the marker. In a repository the record holds whose configuration names `core.hooksPath` inside its own files, a hook written there ran at `add --all`. In the top repository with `core.hooksPath` in the worktree, a hook written there ran at `commit`. `gaps.md` *Not done* and the rule's last sentence name the programs a repository's own files hold as not compared. |
| `node <scratch>/test_tmp_time.mjs` | One read of 150 000 tracked and 60 000 ignored files: 297 to 411 ms, against 416 ms for `git status`. With 30 000 untracked files nobody ignores: 401 to 415 ms. With 40 repositories inside: 4622 and 4659 ms, the read after a stage 4439 ms, and one `whyNoGit` 4505 ms. The record's file held 10 295 bytes. The record's states are in *Confirmations*. |
| `node <scratch>/test_tmp_settle.mjs` | `git worktree add --detach --lock` of a repository with a submodule made no `.git` in the submodule's folder, with and without `submodule.recurse=true`, and the read against an empty record named nothing. |
| `node <scratch>/test_tmp_race.mjs` | Finding 1: of 60 rounds the read refused 29 and allowed 31, and the marker ran in 3 of the 31. With the repository parked in an ignored folder, the read named nothing before and after. |
| `node scripts/test-in-electron.mjs test/planted-gitlinks.test.ts test/chain-planted-gitlinks.test.ts`, in `apps/desktop` of the clone with `dropsStood(options.runDir, workItemId)` taken out of both `dropKept` lines of `src/daemon/daemon-wiring-work-items.ts` | No case failed: 2 files and 27 cases passed, after 710 s of waiting for the machine's slots. The file was put back. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Four files, each past the guide of 800 lines and grown by the change: `commit-reads.ts` 818 from 813, `daemon-chain-start.ts` 859 from 850, `daemon-role-sessions.ts` 844 from 835, `role-session.test.ts` 906 from 895. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | One line, `gated`, for `apps/desktop/test/role-session.test.ts:748`. |
