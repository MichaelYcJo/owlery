# Review round 1: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

```iadd
target: 8258334d against origin/release/v0.3.2
```

The round read the diff `origin/release/v0.3.2...8258334d`, whose merge base is `932b5e45`, and every record of the work item at `8258334d`: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and the four phase records. No earlier round stands, so no fact was carried from one. The release branch gained `91e2c352` and `5e71528b` after the merge base, and they change `docs/roadmap.md` and `docs/roadmap.ko.md` alone. The routing's citation of `docs/roadmap.md` *Releases and the tracker* for the version move still holds there ("The first of those pull requests moves the version").

## Findings

### 1. A branch of signed commits reads as no build where the person's git sets `log.showSignature`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/branch-since-base.ts:216`, `apps/desktop/test/daemon-reads-build-commits.test.ts:115`, `apps/desktop/test/branch-since-base.test.ts:388`
evidence: executed `git -c log.showSignature=true log -z --no-renames --name-only --diff-merges=first-parent --format=%x00%H <base>..HEAD --` over two ssh-signed commits, one of the records and one of code, piped to `od -c`; the parse loop of `branch-since-base.ts#buildCommits`, copied into the probe `test_tmp_signature_parse.mjs`, run once over the same log, printed `[]`; the same log with `--no-show-signature` printed no signature text; `git grep -n -E '\["log"|"log",' -- apps/desktop/src`; read `apps/desktop/src/daemon/branch-since-base.ts:213-232`, `apps/desktop/src/daemon/worktree-git.ts:18-25`
```

Why it matters: the crafter's place says "Not started" over a branch that holds a build, and nothing says why. The issue's defect was the place saying a build had begun when none had. This one reverses it. It holds for every person who signs commits and sets `log.showSignature`, a setting git offers so that `git log` shows each signature's check.

The grounds. `buildCommits` runs `git log` with the person's own configuration (`worktree-git.ts#git` passes no `-c` and no environment). Where `log.showSignature` is true, git prints the signature's check of each signed commit before that commit's format output. The probe's log split on NUL gave the parts `Good "git" signature …\n`, `<hash>`, `\ncode.ts`, `Good "git" signature …\n`, `<hash>`, `\nagentory/threads/1-item/routing.md`, and an empty closing part. The parse opens a commit only at an empty part (`branch-since-base.ts:221-225`). Each part that would have been empty now holds a signature's words, so no commit opens. Every path is then skipped at `commits.at(-1) === undefined`. `buildCommitCount([], directory)` gives 0, which is no failure, so `builtOf` sends 0 and logs nothing. With signatures between commits that do open, a signature's words would be pushed into the previous commit's paths instead, and a commit of the records alone would count as a build. Git also checks every signature of the range at each head that moved, by `gpg` or `ssh-keygen`. S8 counts git processes alone, so those checks are a cost the measurement of H2 does not see.

`branchCommits` (`branch-since-base.ts:180`) reads the same kind of log and keeps working, since it cuts each entry at its first NUL and ignores the lines that are no `--numstat` line. The new parse has no such guard.

Where the fix stops. The `git grep` above prints other `git log` calls of the daemon that read the person's configuration too: `commit-reads.ts:197`, `:232`, `:251`, `:282`, `:321`, `:339`, `:359` and `:387`, `github.ts:265`, `settle.ts:133`, `worktree-bases.ts:166` and `worktree-loss.ts:94`. They are outside this diff. Whether a signature's words break each one is not read here. `commit-reads.ts:197` and `:232` read NUL-separated paths with an empty format, as this function does. The fix below covers the unit this work adds, and those calls are the orchestrator's to file as an issue for the daemon. One option for that issue is `-c log.showSignature=false` in `worktree-git.ts#git`, which reaches every call.

The fix, at `branch-since-base.ts:215-216`:

```ts
  // `-z` ends each path with a NUL, so a path is as it is on disk, with no quoting. Each commit opens with the NUL of the format, then its hash, ended by a NUL, and a newline opens its first path. `--no-show-signature` keeps the check of a signed commit out of the log where the person's git sets `log.showSignature`: its words would stand where a commit opens and be read as paths. Precondition: git 2.10 or later, the first with the option, which the daemon's floor of 2.31 holds.
  const log = await git(repo, ["log", "-z", "--no-show-signature", "--no-renames", "--name-only", "--diff-merges=first-parent", "--format=%x00%H", `${baseCommit}..${head}`, "--"], BRANCH_OUTPUT_BYTES);
```

The option stands after `-z`, so the stand-in git of `daemon-reads-build-commits.test.ts` S10, which refuses `"$1" = log` and `"$2" = -z`, still refuses this log alone. The S8 case's expected arguments at `daemon-reads-build-commits.test.ts:115` become:

```ts
    expect(moved.filter((line) => line.startsWith("log ") && line.includes(" --name-only "))).toEqual([`log -z --no-show-signature --no-renames --name-only --diff-merges=first-parent --format=%x00%H ${baseCommit}..${head} --`]);
```

The fix pass also owes a case in `branch-since-base.test.ts` *buildCommits* (the `should` regression test of *Probes and regression tests*). The case makes an ssh key with `ssh-keygen -t ed25519 -N ""` in the case's temporary folder. It sets `gpg.format ssh`, `user.signingkey` and `log.showSignature true` in the repository, commits one signed commit of the records and one of code with `commit -S`, and holds that `buildCommits` gives 1. The case should be seen red without the option: the probe gave 0. `apps/desktop/measurements/daemon-git.md:99` names the log's arguments as the measurement of 2026-12-01 ran them. It is a dated measurement and stays as it is.

## Confirmations

What matched: *Scope* item 1 and H1, read word for word against `apps/desktop/src/shared/protocol-work-item.ts:147-148`, `apps/desktop/src/daemon/daemon-work-items.ts:547` and `apps/desktop/src/daemon/daemon-reads.ts:269-293`. The field is optional, a number or null. The message sends it beside `inspection`, `took` and `roles`, only where a reading stands. It is read in the same `Promise.all` as the other facts of a head that moved, at the head's commit. It is the count of every commit where `decision-record.ts#workItemDirectory` finds no directory, and so for a work item with no branch, since `workItemDirectories` gives none for a null branch (`decision-record.ts:94`). It is null with the log line of A21 where git fails. `last-look.ts:171` names the look's fields and leaves it out. Read.

What matched: S4 is held by `apps/desktop/src/daemon/records-commits.ts:18-26`. A commit is the records' alone where it holds at least one path and every path opens with the directory and a `/`. So a sibling `<directory>-2`, a file at the directory's own path and an empty commit are each no commit of the records. A move is two paths, since `--no-renames` gives both (`branch-since-base.ts:216`). `relative(item.worktree, directory)` gives `agentory/threads/<id>`, since `workItemDirectories` joins the worktree, `records-place.ts#rootOf`'s relative `agentory` and `threads` (`decision-record.ts:97`), and a worktree is the top of its checkout (`worktree-repository.ts:17-27`). Executed: `node scripts/test-in-electron.mjs test/records-commits.test.ts test/branch-since-base.test.ts` in `apps/desktop` at `8258334d` exited 0, with 31 cases passed. The merge, the move, the empty commit, the sibling, a path holding a line break, and a count at an earlier head are all among them.

What matched: *Scope* items 2 and 3, S1 to S3, S6, S7 and S9. `approval-line.ts:45` reads `workItem.buildCommits ?? workItem.newCommits ?? 0`, and every other reader of the count still reads `newCommits` alone: `line.ts:182`, `:416-419`, `summary.ts:112`, `facts.ts:23` and `:104`. This round ran `git grep -n 'newCommits\|buildCommits' -- src` in `apps/desktop` at the target, and it printed no other reader in the renderer. The lines of S2 and S3 in `view-approval-line.test.ts:249-268` were not seen red apart from S1's (`gaps.md` *Not done*). Read against the mutant that drops `buildCommits`: S2's work item reads `newCommits` 1 or 3, which draws "1 commit" or "3 commits" and not "Your session", and S3's reads 4, which draws "4 commits" and not "1 commit". So each line fails on that mutant by itself. Read.

What matched: *Scope* item 5, S8 and H2. The case at `daemon-reads-build-commits.test.ts:97-118` holds one `for-each-ref` alone where the head stayed, and one `log … --name-only` named at the head's commit where it moved. `apps/desktop/measurements/daemon-git.md` *The read of the build's commits, issue #570* holds each item H2 lists: the date, the machine, git's version, the two commits, the loads, the probe's command, and the processes and times for 1 and 20 work items and 2 and 500 commits, where every head stayed and where every head moved. Its times were taken at loads between 15 and 27. `gaps.md` *Not verified* row 2 names the orchestrator for a run at a quiet load, as the plan's row 2 *Verified by* cell would have the build take it. The open row is no finding. Read.

What matched: *Scope* items 6 and 7, S12 and `## Removes`. `screenshots-views.ts` waits for "Not started" with no button at `batch` (line 175), and for "Your session" at `reviewed`, `inspection-only` and `frame`. Each other view that draws the crafter's place waits for its note. The comment of `approval-line.ts#byRecords` is rewritten in place. This round read `night-watch-dark-batch.png`, which draws Framer, Crafter, Proofer and Inspector each "Not started" beside the two records' commits, and `desk-light-reviewed.png`, which draws Crafter "Your session" beside Proofer "1 round". The view `tabs` shows the work item whose branch holds `history.ts` alone (`screenshots-app.ts:411`), so its note is the count of every commit, as phase 4's record says. Q1 is answered with its second option. That option allows the owed views "alone or in one run of their list", so the one run phase 4 calls a departure falls within it. Read.

What matched: the `chosen` rows A1, A4, A10, A12 and A14. Each new import names the module that defines its unit: `daemon-reads.ts:14` imports from `./branch-since-base` and `branch-since-base.ts:9` from `./records-commits`. `worktrees.ts:30` gains no name. The subject of *Scope* item 4 stands in `records-commits.ts`, which reads nothing. `branch-since-base.ts#buildCommits` holds the git side, which A19 leaves to the build, and `daemon-reads.ts#ReadsSubject.builtOf` holds the wiring. A8 is built as stated, with one qualification. Its grounds say that "no message holds a new count beside an old H1". `readBranch` sets `commitCounts` (`daemon-reads.ts:252-254`) before it awaits the reading, so a broadcast of another cause, such as a session's state, can meanwhile send the new `newCommits` beside the reading of the head before. The crafter's place then keeps its previous note until the read's own `broadcastInbox`. No state outlasts the read, and S4's "at the same head" holds. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base, so no file is weighed for its subjects. `agentory/config.json` holds no `File length` key. Executed.

What matched: each new test, read against its group. `records-commits.test.ts` holds the rule on paths given to it. The case of `branch-since-base.test.ts` *buildCommits* holds what git's log gives: the merge, the move, a path with a line break, an empty commit and an earlier head. `daemon-reads-build-commits.test.ts` holds the daemon's read: S1 over commits written by the tree's writers, S3 with a merge of the base, S5, S8 and two cases of S10, the second of which tells null from the count. None duplicates another's ground. The test files declare no `TARGET`, so `agentic layout --pairs` names no pair. Read.

What matched: the records a later step acts on. `changelog.md` states the rule, the fallback of an absent or null count, the screenshot waits and the version move as the code and `apps/desktop/package.json` hold them. `pr.md` quotes the row on the title's prefix of `frame/plan.md` *Judgments of the run*, in its `Judgment` and `Grounds` cells, word for word. The repository has no pull request template or contribution guide. The `from:` of each operation in `## Rule changes` stands in `docs/design.md:475` and `docs/design.ko.md:475`. `gaps.md` names the orchestrator for the broad gate, which keeps the suite labelled as not run, and #560 for the press past `tabs`. Read.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The time of one read where the range after the base holds thousands of commits, as a branch that merged a busy base holds: the log of every path runs at each head that moved, and H2 measured 500 commits at a high load | `apps/desktop/src/daemon/branch-since-base.ts:216`, `apps/desktop/measurements/daemon-git.md` | the orchestrator, beside `gaps.md` *Not verified* row 2 |
| Whether a signature's check breaks each of the other `git log` calls of the daemon that finding 1 names, which are outside this diff | `apps/desktop/src/daemon/commit-reads.ts:197` and the calls finding 1 lists | the orchestrator, by an issue for the daemon |

## Probes

| Command | Result |
|---|---|
| In a scratch repository with two ssh-signed commits after its base, one of `agentory/threads/1-item/routing.md` and one of `code.ts`: `git -c log.showSignature=true log -z --no-renames --name-only --diff-merges=first-parent --format=%x00%H <base>..HEAD -- \| od -c` | each commit's format output was preceded by `Good "git" signature for x@example.com with ED25519 key …\n`, where the empty part that opens a commit stood |
| `node test_tmp_signature_parse.mjs <repo> <base>`, the parse loop of `branch-since-base.ts#buildCommits` copied as it stands at `8258334d`, run once over that log | printed `[]`: no commit opened, so the count is 0 where it is 1 |
| the same `git log` with `--no-show-signature` after `-z` | the log as git gives it without the setting: each commit opens with an empty part |
| `node scripts/test-in-electron.mjs test/records-commits.test.ts test/branch-since-base.test.ts` in `apps/desktop` | exit 0, 2 files and 31 cases passed |
