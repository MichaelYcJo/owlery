# Review round 2: 1798184304-no-command-plants-git-configuration-the-daemon-runs

```aicd
target: 04fc260df, fixes e29c46053..f4414ee3e
```

This round verifies the fix pass of round 1. Carried from round 1 and not established again: where the read, its record and their callers stand, what each probe script of round 1 is for, and what git 2.54.0 enters and when. Every verdict below was reached again at `04fc260df`, in a clone of that commit. `<scratch>` stands for the round's scratch folder, and each probe's repositories, home folder and marker program stand under it. The marker program is the one a planted repository names as its `core.fsmonitor`, and it writes one line each time git runs it.

## Findings

This round raises no finding.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/worktree-snapshot.ts:129-131` lists the gitlinks of the snapshot's own copy of the index and gives each to `git add --all` as a literal path to leave out, so the snapshot reads the worktree before no git and no moment stands between a read and the git it allows. The list and the add use one file that no command of a stage can write. The round ran `node <scratch>/test_tmp_new.mjs`: 120 snapshots beside a command that moved a planted repository in and out of a gitlink's path, staged and unstaged that gitlink and moved the repository to an untracked path ran the marker 0 times, 119 wrote a tree and one failed on git's own words. With the repository standing at the gitlink the snapshot ran the marker 0 times, and a plain `git add --all` of the same worktree ran it. `node <scratch>/test_tmp_more.mjs` ran the marker 0 times over a tracked file swapped for a repository, a tracked folder swapped for a repository, a gitlink that `HEAD` holds and the index does not, an unmerged gitlink, and a gitlink whose name holds a star and brackets beside an untracked repository that the name matches as a pattern; the tree held both of the last two.

The close's `answer:` was read as a claim. What the replaced lines did is as it lists: the refusal of a snapshot is gone, and a submodule is held at the commit of the index, which both editions of `docs/architecture.md` and `changelog.md` state. The case it names plants the gitlink before the snapshot, so it holds the leaving out and not the race; the probe above is what ran the race. That a person's stage, commit and save are refused while the chain runs was read at `apps/desktop/src/daemon/hand-git-act.ts:137-160` and `apps/desktop/src/daemon/word-tries.ts:103-104`. The read before the `git add --intent-to-add` of a restore went with the same commit: `sh <scratch>/test_tmp_ita.sh` ran that add over an untracked repository, over the gitlink it made, over a file inside an untracked repository and beside a gitlink of the index, and the marker ran in none.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/planted-gitlinks.ts:209` gives each named repository whether the record held its path, and `plantedSays` and `noGitSays` at `apps/desktop/src/daemon/planted-gitlinks.ts:239-276` say new, changed, or no longer listed whole, each with its own way on. `node <scratch>/test_tmp_read.mjs` named each of the 12 planted states that git enters as new and each change of a repository of the record as one that stood, and the marker ran in none of its 21 reads. In `node <scratch>/test_tmp_new.mjs` the sentence for a changed repository holds no "Delete", and the sentence over a new one and one git no longer lists has the person delete the new one alone. Both editions of `docs/architecture.md` say the same of it.

```aicd
confirms: round-1#3
```
What holds: three cases now hold the three wirings. With `apps/desktop/src/daemon/daemon-chain-stage.ts:419` out, `dropsStood` out of `apps/desktop/src/daemon/daemon-wiring-work-items.ts:147` and `--no-recurse-submodules` out of `apps/desktop/src/daemon/daemon-releases.ts:436`, the run of `test/chain-planted-gitlinks.test.ts` and `test/daemon-releases.test.ts` failed in the three new cases and in no other. With `dropsStood` out of `apps/desktop/src/daemon/daemon-wiring-work-items.ts:66` alone, the second of them failed at its last line, the deletion's. `git grep -n -E "inner-repositories|REPOSITORIES_FOLDER|dropsStood" -- apps/desktop/test` now prints the record's path in `test/chain-planted-gitlinks.test.ts:29`. Line 147 is the creation's wiring, as the close says.

What matched: the rewritten read still names what git enters. `configIs` at `apps/desktop/src/daemon/planted-gitlinks.ts:118-133` asks `git config` only where the file's text holds "include" in any case. The round looked for a configuration that names another file without that word: git takes a section's name in either case and with no escape, so the round wrote `[include]`, `[INCLUDE]`, `[InClUdE]` with CRLF line ends, `[includeIf "gitdir:/"]`, `[INCLUDEIF "gitdir/i:/"]` and a section with its key on the same line. Git took the included `core.fsmonitor` in each, and the read named the repository in each. `[include.x]` includes nothing for git, and the read named nothing. A file that opens with a byte order mark or holds a NUL byte is refused by git as a bad configuration, so no git takes a setting from it.

What matched: eight repositories read at once lose none. With 40 repositories under one folder the read took 546 to 573 ms where round 1 measured 4.4 to 4.7 s, and each of the 26 states of `test_tmp_read.mjs` came out as in round 1.

What matched: a repository git cannot list whole hides no repository a command planted where git can enter it. With the tree of its `HEAD` removed, the read named it once as no longer listed, named the repository planted inside it by its index as new in the same read, named nothing after the next stage, and named a repository a later stage moved inside it, untracked and then staged. With its index overwritten, the read named it alone and not the repository staged behind that index; git then reads nothing inside it either, and once the index was put back the next read named the planted one as new. What stays open is the first line of `gaps.md` *Not done*: a process that goes on after the stage and puts the index back after the read.

What matched: a record that does not read hides none. The start stopped once, said that Owlery does not know what stood and why, and named every repository standing in the worktree, a planted one among them; a second start by the person passed. A stage's command cannot write the run folder, and a record with no file names nothing only where no stage was begun.

What matched: the third line of `gaps.md` *Not done* says what is true at the target. `apps/desktop/src/daemon/worktree-loss.ts:142` and `apps/desktop/src/daemon/worktree-archive.ts:172` and `:268` read and then run a `status` that looks inside each submodule, and `apps/desktop/src/daemon/daemon-hand-git.ts:137` reads before a push; none is refused while a stage's session works. The other callers of `whyNoGit` are the stage's own commit and the merge of the base, which run after the session ended, and the commits `hand-git-act.ts`, `daemon-word.ts` and `daemon-line-comments.ts` refuse while a chain runs. Round 1's probe measured the window at 3 runs of the marker in 60 reads under a command that toggles without pause, so the window is real and needs a person's act in the window during a stage. The line names it as a limit, and issue #314 of release 0.22.0 holds it in a comment of 2026-12-26.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of a commit and of where a worktree's git files stand, and the fix pass did not change it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the fix pass did not change it.

One subject: `apps/desktop/src/daemon/daemon-role-sessions.ts` holds the launch of a role session, and the fix pass did not change it.

One subject: `apps/desktop/test/daemon-releases.test.ts` gained one case of a release's opening, the fetch of the branch it cuts from, beside the other cases of that opening.

One subject: `apps/desktop/test/role-session.test.ts` holds the cases of a role session's launch, and the fix pass did not change it.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed two lines. The `gated` line of `apps/desktop/test/role-session.test.ts:748` stands as in round 1. The `paired` line sets `apps/desktop/test/daemon-releases.test.ts:188` beside `apps/desktop/test/planted-gitlinks.test.ts:344`; both stand, since the first holds the fetch of an opening at `daemon-releases.ts:436` and failed with that line's option out, and the second holds the fetch of a close at `release-close-github.ts:42`.

## Nits

| What differs | Location |
|---|---|
| The row of 2026-12-25 says that phase 3 stands its read before the staging of a submodule by name "from the window or at a restore". At the target the restore asks for no read, and no later row says so. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/frame/plan.md:47` |
| H3 says the stop's words "say not to run git in the worktree until the entry is gone". For a changed repository the stop says until the person has read its settings and hooks. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/frame/design.md:91` |
| The phase record still says that the snapshot of a turn asks for the read. The close of finding 1 names this. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/trail/phases/phase-3.md` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the sandbox of the installed Claude Code still refuses and allows as rows 2 to 4 of `gaps.md` say. The round started no sandboxed session, and row 4 is closed on the orchestrator's run at `f4414ee3e`. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/gaps.md` | the orchestrator's run on the real path |
| The whole suite, the repository-wide lint and the typecheck at the target. The round ran two test files over a broken clone, twice. | `agentory/threads/1798184304-no-command-plants-git-configuration-the-daemon-runs/gaps.md` row 1 | the broad run |
| An include that git reads by a user's name, as `~name/file`. The read resolves it beside the configuration and git in that user's home, so a change of the file is not named. It needs a repository of the person's own whose configuration includes so, and a file there that a stage's command may write. The round did not write into a home to run it to its end. | `apps/desktop/src/daemon/planted-gitlinks.ts:129` | the orchestrator |

This round leaves nothing open. What comes due is the orchestrator's broad run, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node <scratch>/test_tmp_read.mjs` | 21 reads over planted states and 2 over a partial clone; the marker ran in none; each state named as in round 1, now as new or as one that stood |
| `node <scratch>/test_tmp_new.mjs` | includes in 7 spellings; a repository git cannot list, by a missing tree and by a broken index; 120 raced snapshots with 0 runs of the marker; the record's two new states; 546 to 573 ms for 40 repositories |
| `node <scratch>/test_tmp_more.mjs` | 5 states of the snapshot with 0 runs of the marker; an include by `~/` named, one by `~name/` not named |
| `sh <scratch>/test_tmp_ita.sh` | `git add --intent-to-add --force` in 5 states, the marker ran in none |
| `node scripts/test-in-electron.mjs test/chain-planted-gitlinks.test.ts test/daemon-releases.test.ts`, in the clone with three lines out | exit 1: 3 failed and 38 passed, the three new cases, and the release's case took 30.6 s to fail |
| `node scripts/test-in-electron.mjs test/chain-planted-gitlinks.test.ts`, in the clone with `dropsStood` out of `daemon-wiring-work-items.ts:66` | exit 1: 1 failed and 6 passed, at `test/chain-planted-gitlinks.test.ts:122` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, five files named |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, one `gated` line and one `paired` line |
