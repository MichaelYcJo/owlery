# Review round 1: 1798314456-the-persons-git-configuration-is-met

```aicd
target: 73f56709af8047683bd0747cbe1e2edf17b23e2d against release/next
```

The round read the pull request that holds phase 1 and closes #583. The base is `4058b0d7d`, the merge base with `origin/release/next`. No defect of the code was found. The two findings are sentences that say more than this pull request does.

## Findings

### 1. The changelog says every source file moved into the work item's folder gets a review round, and a small one moved by a commit gets none

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:9`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:11`
evidence: read `apps/desktop/src/daemon/chain/step.ts:545`, `apps/desktop/src/daemon/chain/step.ts:547`, `pr-check/lib/small_change.py:212`, `pr-check/skills/code-review/scripts/chain_check.py:2151`, `docs/aicd.md:192`, `apps/desktop/test/pr-check-moved-files.test.ts:29`
```

Why it matters: the release note is built from this file, so a person who moves a short file and sees no round reads a false sentence. The step owes the round for a commit only where the count of `Small change` does not hold (`(fixed || outside) && !small`, `apps/desktop/src/daemon/chain/step.ts:547`), and the check counts the same way. The count leaves the work item's directory out, so a move is one counted path whose deleted lines are the file's. A file of fewer than 50 lines, moved alone by a commit after the last round, is small where the route takes an inspection, and the inspection reads it in place of a round. The test file of this change says so itself and moves sixty lines for that reason. A merge's own move owes the round at any size, since a resolution is not counted. Line 9 states the round with no limit, and line 11 says that the check already asked for it wherever a commit moved the file. A route that goes straight to the pull request takes no round either.

The first sentence of line 9, and line 11:

```markdown
**A source file moved into the work item's own folder after the last review round now counts as a change of the source.**

- **Where a commit moved the file,** the pull request check on GitHub already asked for a review round, unless the change was small enough for the inspection to read it alone: one file of fewer than 50 lines, where your repository sets no other limit. So a ready pull request failed there. Owlery now runs that round first.
```

```aicd
verdict: fixed a27acb8afe2057db3f9b5210425a414101f8fb3b
answer: The changelog now says that a move counts as a change of the source, that a commit's move owes the round unless the commits since the last round are small, and that a merge's move owes it at any size. The words are the pass's own, since the limit counts every commit since that round and not the move alone. A line on routes without review rounds is new, and the scenario A10 of the design names the same limit.
location: `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:9`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:11`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:12`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:13`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/changelog.md:15`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md:49`
```

### 2. The frame still tells the pull request's reader what phase 2 will do, though the work was cut and this pull request holds phase 1 alone

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/plan.md:55`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md:67`
evidence: executed `git grep -n -E 'meets a settle that stops|owes `user-flow.md`|cut after phase 1' -- agentory/threads/1798314456-the-persons-git-configuration-is-met`; read `apps/desktop/src/daemon/release-settle-github.ts:79`
```

Why it matters: *Operational impact* of `frame/plan.md` is copied into the pull request's body. Its second sentence says that a person whose git signs, and whose key Owlery cannot use, meets a settle that stops. At the target `settleCommit` still runs a plain `git commit-tree` and goes on unsigned, and the changelog says so. The body would therefore contradict both the merged tree and the changelog beside it. The section `## User flow` of `frame/design.md` says that the work owes `user-flow.md` before the inspection, and the inspection that comes next is that of this pull request, which changes no such flow. The row of *Judgments of the run* dated 2026-12-28 cut the work, and these two sentences were left as they stood. The search printed the two sentences and that row. It is a sample, since another sentence could state the fact in other words.

The second sentence of *Operational impact*, and the sentence of `## User flow` on `user-flow.md`:

```markdown
Phase 1 changes nothing for a person whose git signs commits. With phase 2, which the second pull request brings, such a person whose key Owlery cannot use meets a settle that stops where it went on unsigned before.

The second pull request, which holds phase 2, owes `user-flow.md`, drawn before its inspection. The first one changes no flow.
```

```aicd
verdict: fixed a27acb8afe2057db3f9b5210425a414101f8fb3b
answer: Both sentences now say what the first pull request does and what the second brings for #2065. The paste-ready sentence that phase 1 changes nothing for a person whose git signs commits was not taken, since phase 1 changes how such commits are read; the plan says that the signatures of a settle and of a tag stay as they were. The evidence command run again prints both rewritten sentences, which now name the second pull request, and the row of 2026-12-28 that cut the work.
location: `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/plan.md:55`, `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md:67`
```

## Confirmations

What matched: the change does what #583 asks. Each `git log` and `git show` the daemon runs starts through `bounded-git.ts#start`, `release-close-github.ts#releaseGit`, `settle.ts#git` or `github.ts#gitOut`, which apply `git-past-settings.ts#pastSettings`, so each takes `--no-show-signature`, and the choice stands in that one module. The starts were listed by a search for `"git"` and for `child_process` over `apps/desktop/src`, and not from the frame. Those that do not apply the rule run `cat-file`, `check-ignore`, `ls-tree`, `ls-files`, `merge-base`, `merge-file`, `ls-remote`, `rev-parse`, `symbolic-ref`, `show-ref`, `for-each-ref`, `remote`, `config`, `fetch`, `push`, `init`, `add`, `write-tree`, `worktree list` and a `tag` with its own `--no-column` and sort, and none of these prints what one of the settings changes. The role bundle, the main process and the shared code start no git. In `pr-check` each git command whose output is parsed goes through `gitcmd.py#argv`. The cases answered are a signed commit read by each reader of a log, a show, a diff and a status, a root commit, a commit with trailers, a path followed past a rename, a subject outside ASCII, and a merge.

What matched: what worked before still works. No caller wanted a rename in a list: the two readers that parsed one, `commit-reads.ts#uncommittedPaths` and `chain-command-drops.ts#unstagedOf`, gave both paths or the new one, and now give both. A caller's own option stands after the rule's and wins, which was read at `diff-reads.ts#DIFF_OPTIONS`, `merge-drops.ts#PINNED_DIFF`, `commit-reads.ts#changedOutside` and `index-acts.ts#sourceDiff`. Each diff given to a reader as text asks for `-U3` or `-U0` itself. The youngest option of the rule, `--no-relative`, came with git 2.28, by git's release notes, and the daemon already needs git 2.31 for `rev-parse --path-format` (`worktree-repository.ts:14`). The window's Changes tab names a moved file as two files, as before.

What matched: the tests protect the change. The build claims a break of each start of git, of each option, of each `-U3` and of the check's `--no-renames`, each seen red, or held by the case of the arguments. The seams the diff touches are those five starts, the callers that ask for `-U3`, and the command the check and the daemon share. Reading settled each claim: the replaced text is the seam, and the named tests run both sides.

What matched: Owlery and the check give one answer for a moved file, in each state the probe of `## Probes` lists.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so no case is judged here.

Cases that drive another program:

- `apps/desktop/test/chain-branch-name.test.ts` "waits for a session that began to work once the chain's turn had opened": the session's start at line 163 stands on the turn past its check of the sessions, shown reached by the hold at its read of the head's routing, line 162; the reads at lines 166 and 169 stand on the chain's answer and on its rest, shown reached by lines 165 and 168
- `apps/desktop/test/chain-gate.test.ts` "starts no command where the head moved": the move of the worktree at line 529 stands on the chain past its read of the head, shown reached by the hold at line 528; the reads at lines 532 and 533 stand on the chain stopped, shown reached by line 531
- `apps/desktop/test/chain-pull-request.test.ts` "sends no merge from a read of the watch that took the head before the person's change of the route was committed": the hold of `gh` stands on the change's commit under way, shown reached by the hook's file, line 933; the hook's release stands on the watch's read held, line 936; the reads of the head and of the merges stand on the restart held, line 940, and on the answer to the lists' read; the release of the inspector stands on the second inspection's start
- `apps/desktop/test/chain-route-change.test.ts` "commits nothing in a turn past its read of the head": the change of the route stands on the turn past its read of the head, shown reached by the hold at round 1's list of paths, line 100; the reads of the stages and the commits stand on the chain's rest, line 107
- `apps/desktop/test/chain-route-left.test.ts` "is not committed by the chain until that act ends": the push stands on the chain at its last read before the commit, shown reached by line 161; the release of that read stands on the push holding the turn, line 163; the last reads stand on the push's answer and on the chain stopped, lines 170 and 171
- `apps/desktop/test/chain-start.test.ts` "reads the branch again once the chain rests": the daemon's close stands on the read of the branch after the rest, shown reached by the hold at its `log`, line 167
- `apps/desktop/test/chain-start.test.ts` "commits no person's word by itself while the chain runs and a round comes next": the reversal stands on the chain in round 1 with no session at work, shown reached by line 365; the reads of the commits stand on the chain's rest, line 375
- `apps/desktop/test/chain-start.test.ts` "writes the row of a framer's answer the record owes": the write of the answer stands on the same state, shown reached by line 405; the reads of the commits stand on the chain's rest, line 409
- `apps/desktop/test/chain-word-during-build.test.ts` "given between two builds is committed alone": the word stands on the turn after phase 1's record, shown reached by line 175; the reads of the commits stand on round 1's record, line 179
- `apps/desktop/test/chain-word-during-build.test.ts` "is committed, and the build starts, only once that session": the session's start stands on the turn past its question whether a session works, shown reached by lines 222 and 223; the reads stand on the chain's answer, line 226, and on round 1's record, line 229
- `apps/desktop/test/chain-word-during-build.test.ts` "holds the chain in no loop": the word stands on the start under way, shown reached by line 105 of `duringStart`; the read of the commits stands on round 1's record, line 241
- `apps/desktop/test/daemon-archive.test.ts` "reads a work item's record while an archive that removes its folder": the write of the block stands on the archive before its store, shown reached by line 114; the last read stands on the archive's answer, line 118
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused while the archive": the person's words stand on the archive under way, shown reached by line 300; the restore stands on the archive's answer, line 304
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused where the archive begins while git is asked where the worktree stands": the archive stands on the press at its question, shown reached by line 333; the press's release stands on the archive at its copy, line 335; the second press stands on the archive's answer, line 339
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused for a batch that names the work item while the archive": the batch stands on the archive under way, shown reached by line 386; the second batch stands on the archive's answer, line 390
- `apps/desktop/test/daemon-archived-record.test.ts` "is refused for a batch whose second work item's archive begins": the archive stands on the batch at its question, shown reached by line 407; the batch's release stands on the archive at its copy, line 409
- `apps/desktop/test/daemon-hand-save.test.ts` "refuses a save that arrives while a chain's start reads whether the chain can start": the save stands on the start inside its checks, shown reached by the monitor's file, line 199; the start's release stands on the save asked, shown reached by the answer to the lists' read, line 202
- `apps/desktop/test/daemon-line-comments.test.ts` "holds a send that comes while a chain's start makes its checks": the send stands on the start inside its checks, shown reached by line 453; the start's release stands on the send behind it in the turn, line 457
- `apps/desktop/test/daemon-open-pull-request.test.ts` "has a press asked for during a chain's start wait for the start's checks": the press stands on the start inside its checks, shown reached by line 343; the start's release stands on the press queued, shown reached by `queuedIn`, line 344; the reads of `gh` and of the pushes stand on the chain's rest, line 350
- `apps/desktop/test/daemon-pull-request-retry.test.ts` "starts no stage, no role session and no gh": the commit stands on the start inside its check, shown reached by line 181; the reads stand on the chain's rest, line 186
- `apps/desktop/test/daemon-reads-build-commits.test.ts` "sends the count of a head that moved only with the reading of that head": the pin stands on the read of the new head under way, shown reached by line 309; the reads after the release stand on the lists' answer, line 314
- `apps/desktop/test/daemon-reads-build-commits.test.ts` "tells every client at once of a count of every commit that changed while the head stayed": the end of git's refusal stands on the first reading with no count, shown reached by line 333; the read stands on the message that holds a count, line 335
- `apps/desktop/test/daemon-word.test.ts` "commits nothing where the worktree leaves its branch after a word was written": the detaching of the head stands on the word written and its commit under way, shown reached by line 260; the reads stand on the daemon's words about it, line 267, and on its close, line 268
- none in `apps/desktop/test/branch-since-base.test.ts`, `apps/desktop/test/chain-command-drops.test.ts`, `apps/desktop/test/git-past-settings.test.ts`, `apps/desktop/test/merge-drops.test.ts`, `apps/desktop/test/pr-check-moved-files.test.ts`: git, the check or a function of the daemon, each read after it returned; `apps/desktop/test/daemon-branch-facts.test.ts`: a daemon whose answer to a read of the lists the assertion waits for; `apps/desktop/test/daemon-run.ts`: a helper that counts the git commands a stand-in noted

One subject: `apps/desktop/src/daemon/github.ts` holds the daemon's calls of `gh` and the git beside them, and the one line it gained is the import of the rule.

The rule's third row of `## Rule changes`, on the signatures of a settle, is phase 2's, and `docs/architecture.md` holds nothing of it yet. The first two rows stand in both editions of `docs/aicd.md`, and the editions say one thing.

## Nits

| What differs | Location |
|---|---|
| The row of 2026-12-28 says phase 1 changes 30 files of the daemon. The diff changes 32 there and adds one | `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/plan.md` *Judgments of the run* |
| *Scope* item 3 names three reads that ask for three lines of context, and R4 says the call of `resolutionDiff` stands. The build has that call ask for `-U3` too | `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md` *Scope* |
| *Scope* item 9 says that a diff's text shows a moved file as one move. The text of `changedOutside` shows a removal and an addition, as before | `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md` *Scope* |
| R1 and `## Removes` leave out `renamed-branch.ts`, whose own `--no-show-signature` and `--encoding=UTF-8` went, and R1 says the case "counts signed commits as it counts others" stands, which the build took into A1's case | `agentory/threads/1798314456-the-persons-git-configuration-is-met/frame/design.md` *R1 Which option holds a setting off a read, and where it is written* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the changed cases pass at the target. The round started none of the desktop suite, whose turn on the machine did not come, and read the build's runs and mutations as claims | `agentory/threads/1798314456-the-persons-git-configuration-is-met/trail/phases/phase-1.md` *The runs* | the orchestrator, at the broad run |
| The whole suite, the repository-wide lint and the typecheck at the head, labelled `unverified` in the closing memo | `agentory/threads/1798314456-the-persons-git-configuration-is-met/gaps.md` *Not verified* | the orchestrator, at the broad run |

## Probes

| Command | Result |
|---|---|
| `python3 -B test_tmp_parity.py`, which makes ten merges, a merge that moves a submodule and four commits, and compares the daemon's command with its options, the same without `--no-renames`, and `pr-check/lib/merge_resolution.py#read` | The daemon and the check gave the same paths in every state: a merge git made alone, a move into the records, out of them and within them, a copy, a conflict resolved in place and one resolved by a move, a rename on both sides, a rename against a change, a rename against a deletion, a moved submodule, and a commit of each kind. Without the option a move named its new path alone |
| `python3 -B test_tmp_settings.py`, which runs 23 commands of the daemon's readers with the rule's options over SSH-signed commits with `log.showSignature` on, under 94 settings one at a time | 89 settings changed no output. `core.abbrev`, `core.quotePath`, `diff.<driver>.binary` and `core.bigFileThreshold` changed the shape the module's head names, and `mailmap.file` the author's name in a `blame`, whose reader takes the commits alone |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `apps/desktop/src/daemon/github.ts` alone, 897 lines, 896 at the merge base |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
