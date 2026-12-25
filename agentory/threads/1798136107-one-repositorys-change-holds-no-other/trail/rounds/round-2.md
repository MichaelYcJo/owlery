# Review round 2: 1798136107-one-repositorys-change-holds-no-other

```aicd
target: d17b9a5b2, fixes 8f3d089b6..d17b9a5b2
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: a press that opens a release, continues one or takes issues on waits for the presses of its own repository alone. `apps/desktop/src/daemon/daemon-releases.ts:145` keeps the presses in a `ChangeQueue` of their own, and `:259`, `:294` and `:346` name the repository of each. The close's list of what the replaced turn handled was read against the replaced lines, and it is whole: the order of one repository's presses, a failed press that holds back none after it, the closing sentence, and the close's wait through `watch`. Each item names a case. The store of releases needs no turn of its own, since each of its writes is one synchronous change of one release (`apps/desktop/src/daemon/releases.ts`).

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/test/changes-named.test.ts` reads the order each step is placed in, in the second of two repositories. The callers that `git grep -nE "queueChange\("` prints were held against that table and against the cases its module comment names, and each caller has one. The finding's `evidence:` command, run again against that file, is red for the archive and for the restore.

What matched: no two presses, and no press and change, wait on each other. A press holds its place among the presses while its hand-over waits among the changes, and that is the one direction. No step of the changes calls a press or waits for one: outside `daemon-releases.ts` only the handlers of the client's messages call the three presses, and the only wait for a press under way is the close's (`apps/desktop/src/daemon/daemon.ts:429`). The queues place their steps apart, and a placing waits for the archives' read or for git's answer about a folder, never for a step. The probe below held a creation while an opening from a linked worktree waited behind it, with an opening, a take-on, a creation, a rename with its branch and another opening asked for after it. Each was answered once the creation went on. A close in the middle of such a wait ended in 3 seconds and left no hook running.

What matched: what the fix dropped costs a person no work. It concerns two clones of one GitHub repository, kept as two repositories whose folders differ in name, which write one milestone's description at once. The later write can take out the paragraph of the other clone's opening, or the line of its take-on, and no later press puts it back. The text a person wrote on the milestone stays, since both writes begin from it. The release, its issues, its answers and each work item's `routing.md` stand in Owlery and in git, and Owlery reads the lost text only to add none of it twice. Two openings that both make the milestone at once end with GitHub refusing the second, whose "Continue" then takes the milestone that stands. No text promises a turn between two clones: `docs/architecture.md` says what one opening and one take-on write, and gives an order to the presses of each repository.

What matched: the reason that the code cannot refuse a wrong repository's name holds. An id the store does not hold is also what a stale press of a client names, and its own reads refuse it with their sentence. A name of another repository that the store does hold looks right at the queue, which sees nothing else of the step. A start of a chain changes no folder the queue could compare. A case that reads the name each caller gives is the check that fits.

What matched: the merge's resolution. The conflict in `apps/desktop/src/daemon/daemon-word.ts:732` keeps the base's comment, which says what the start runs since #1977, and this work's call, which names the work item. Every other file under `apps/desktop/src` that the merge changed stands as the base has it. The merge brought no further `queueChange` call: the line it carries is the one of the conflict. The case that holds the name of that call still reaches it after #1977 changed what the mark's commit owes, and it is red with the name taken away.

What matched: both editions of `docs/architecture.md` hold the added sentence on the presses, say one thing, and match `frame/design.md` `## Rule changes`. The first bullet of `changelog.md` is true of the releases now.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` still holds the starts of a chain and what refuses them; the change names the repository of each start.

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes; the change is one import and one argument.

One subject: `apps/desktop/src/daemon/daemon-word.ts` still holds the person's words and the worktree's turn they are written in; the change is one import and two arguments.

One subject: `apps/desktop/test/chain-pull-request.test.ts` still holds the pull request stage of a chain; the change is one assertion in a case that stood.

One subject: `apps/desktop/test/daemon-releases.test.ts` still holds the daemon's openings and take-ons of a release; the two cases added are of its presses.

The one pair `case-candidates.mjs` prints stands: `prerequisites-turn.test.ts:174` and `usage-hold-turns.test.ts:83` hold one promise of two subjects, the hold on earlier work and the hold on the usage limit, and each has a queueing of its own that can break alone.

Carried from round 1 and not established again: the reading of the state that steps of two repositories share across a wait, and the start's read of the archives. No line of the range changes either.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at this tree | `gaps.md` `## Not verified` | the orchestrator, by the broad run |

## Probes

Each command ran in `apps/desktop` of the round's clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_presses.test.ts`, first case: a `post-checkout` hook holds a creation; then an opening from a linked worktree, an opening of the same version, a take-on of issue 9, a creation, a rename with its branch and one more opening, all of one repository | after 1.5 s none was answered; once the hook went on, each was: the opening, the creations, the rename and the take-on were done, and the two later openings were refused because the release was open |
| The same file, second case: a hook that does not end holds a creation, an opening waits behind it at its hand-over, another opening waits behind that one, and the daemon closes | the close ended after 3.0 s, no hook was left running, and the release reads `opening` |
| `agentic mutate src/daemon/daemon-word.ts`, the merged call at `:733` naming the work item `-1`, against `chain-pull-request.test.ts` | red at `test/chain-pull-request.test.ts:656`, the order read as null in place of `PROJECT` |
| `agentic mutate src/daemon/daemon-archive.ts`, the archive and the restore naming the work item `-1`, against `changes-named.test.ts` | both red |
