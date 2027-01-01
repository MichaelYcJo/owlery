# Phase 4: 1798667263-a-persons-act-holds-while-owlery-works

## What this phase found

**What each act decides by, beside what the next step decides by.** Every look of the first four rows is made in the step that starts the process, through `github.ts#GitHubCli.starts` (`write-look.ts#underLook`), with nothing awaited between the two.

| The act | What it decides by | What the next step rests on |
|---|---|---|
| The merge, by the watch or a press | What kept a merge back before the change, asked again (`inTheWay`: the chain, the choice of the merge, the route's change, the release's hold), then `work-item-writes.ts#WorkItemWrites.begins`: nothing holds the work item, no delete, archive or removal of its repository stands unanswered | GitHub's `--match-head-commit` for the head. The base is the last read of GitHub before the look, as at the base. The note of the merge stands until the read after it is stored, so an act pressed in between is refused |
| The push of the stage or of a press | `begins`, and for the stage that no change of the route waits | The opening looks again at the same values. The note names the branch and the remote until the sending ends |
| The opening of the stage or of a press | The same as its push | `gh pr view`, which the store takes. The note stands until then |
| A delete or an archive, at its press | The writes under way (`asked`): a merge or an opening refuses it, a push gives its answer the sentence | At its turn: the sessions, and the loss or the plan by its stamp, as phase 2 left them. A refusal there ends the hold with the answer |
| A removal, at its press | The merges and the openings of its work items and the writes of its releases, in one map (`release-removal.ts#ReleaseRemovals.write`) | At its turn: the work items the person was told of. Its end ends the hold |

**Does the stage take the worktree's turn? It does not.** With the turn, a delete pressed during the stage's push waits for it. The push then lands, and the delete reads a loss that Owlery's own push has changed, since the loss counts the commits that no remote holds, and is refused for it. Without the turn the delete is done at once, no pull request opens, and the delete's answer names the branch that can stand on the remote and says to delete it there if it is not wanted (S25). Judged against `frame/design.md` *Scope* 10 and the row of phase 4 in `frame/plan.md` *Phases*, which left it open.

**Choices taken from `left to the build` rows of `frame/plan.md` *Alternatives considered*:**

- How a sending that the look stopped is told apart from a failure: `pull-request-send.ts#SendKept`, an error of its own class. The stage takes itself off the chain's stages, waits for the act's answer and lets the chain read its next step. The press answers with its message.
- The units' names and the state under way: `WorkItemWrites` holds the notes of one work item, and the notes of a repository are `ReleaseRemovals`', so there is one look at a removal and no second.
- The sentences: `work-item-writes.ts#writingSays` and `#pushedSays`.

**Departures from the frame:**

- S19 and S20 name `chain-pull-request.test.ts` and `daemon-open-pull-request.test.ts`. The cases stand in `daemon-open-taken-away.test.ts`, one file for the stage and the press, since each case of either holds the same four steps of one sending.
- `chain-act-refused.test.ts` (phase 2, round 6) held that a chain opens its pull request while an act that will be refused still reads. The new rule says otherwise: the chain now runs up to the pull request, waits for the act's answer and opens it then. The case holds that.
- `merge-holds.ts#unnamedBase` moved there from `daemon-pull-request.ts`, which stood at the bound of 1,000 lines.

**Gaps of the frame filled, for the round to read:** the frame held nothing of #2218. *Scope* item 10, S23 to S26, the seventh row of `## Rule changes` and the row of *Judgments of the run* were written before the build, as the spawn asked.

**R7.** The two statements marked `stands` stand: the ask at the stage's start, and the broad gate's own.

**The account of the search**, for the facts "a merge is asked with nothing awaited after the look", "`whyNoRun` is what keeps a merge or a press back", "a removal is refused for a release's writes alone" and "nothing looks between the push and the opening":

```
git grep -n -i -E "removal[^.]{0,60}(is|be|was) refused|refuses? (a|the|its) removal|removal pressed" HEAD -- apps/desktop/src docs apps/desktop/role-bundle README.md
git grep -n -E "(delete|archive)[^.]{0,80}waits for (none|no)|stage[^.]{0,60}takes no such turn|waits for no push" HEAD -- apps/desktop/src docs
git grep -n -E "askMerge|inTheWay" HEAD -- apps/desktop/src docs
git grep -n -E "Nothing starts in a daemon that closed or in a work item|opens its pull request outside the chain|once .beforeCreate. has let it" -- apps/desktop/src docs
git grep -n -E "nothing (is|was) awaited (between|from)|with nothing awaited|right before (it|the) (merge|call)" -- apps/desktop/src docs/architecture.md
```

- `docs/architecture.md`, "A rename of a work item's branch, a delete of the work item": the stage still takes no turn, and a delete still waits for none of its pushes.
- `docs/architecture.md`, "Owlery asks GitHub to merge a work item's pull request only in the turn": "Right before the call, with nothing awaited after it" was not true of the start of `gh` at the base, and is now.
- `docs/architecture.md`, "Owlery opens, settles, merges and tags no release": it speaks of a release's writes, which are as phase 1 left them.
- The other places the searches print speak of accounts, settles, files or the marks of a pull request, which this phase does not change.

**Seen red against the base.** Every case of the new daemon files, and the three of `chain-act-refused.test.ts`, failed with the sources of the base. In the first run three cases of the stage passed there, since the git they held ran before the stage had begun. They now hold a git that only a sending runs and wait for the stage in the lists, and the second run shows them red. The case of `daemon-merge-taken-away-pane.test.ts` fails there on a unit the base lacks, and mutant 1 of `ask` below, which takes the look out of the starting step alone, turns that case red. seen red:

```
agentic red --from 6eff3de41 --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-merge-taken-away.test.ts test/daemon-merge-taken-away-pane.test.ts test/daemon-open-taken-away.test.ts test/chain-act-refused.test.ts > <scratch>/red.txt 2>&1'" apps/desktop/src
agentic red: red (exit 1 with the paths as 6eff3de41 holds them, exit 0 at HEAD 2a952bd93; 0 of 1 paths did not stand at 6eff3de41, and 2 files of HEAD's were taken out; 322.4s): a file HEAD holds under the paths did not stand at 6eff3de41, so a case that loads one fails at its import whatever the change did; read the failing line above
```

```
agentic red --from 6eff3de41 --timeout 0 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/daemon-open-taken-away.test.ts -t \"before the push\" > <scratch>/red2.txt 2>&1'" apps/desktop/src
agentic red: red (exit 1 with the paths as 6eff3de41 holds them, exit 0 at HEAD e01ce5e9e; 0 of 1 paths did not stand at 6eff3de41, and 2 files of HEAD's were taken out; 196.4s): a file HEAD holds under the paths did not stand at 6eff3de41, so a case that loads one fails at its import whatever the change did; read the failing line above
```

**Breaks of each unit and each seam**, each call through the function `m`, and under them the line each call ended with. Three breaks survived at first. The note that a party's second write replaces its first (`writes`, mutant 5) had no assertion, and `work-item-writes.test.ts` has one now (`writes5`). The stage's wait for the act's answer (`stage`, mutant 4) had none, and S26's case now gives the chain twice the time its first turn took and reads that it tried nothing (`settled`). The early ask of a press of "Merge" (`press`, mutant 1) is held by `daemon-merge-pull-request.test.ts` (`press2`), and the last look holds the rest.

```
D=apps/desktop/src/daemon
T="node scripts/test-in-electron.mjs"
m() { n=$1; f=$2; t=$3; shift 3; echo "== $n"; agentic mutate $D/$f --cwd apps/desktop --timeout 0 --tests "$t" --out <scratch>/mut-$n "$@" 2>&1 | grep -E "^(agentic|mutant|red|SURVIVED|baseline|no baseline|refused|not restored)"; }
m writes work-item-writes.ts "$T --project logic test/work-item-writes.test.ts --bail 1" \
  --replace "if (gone !== null) return gone;" "" \
  --replace 'if (act !== undefined) return `work item' 'if (act === null) return `work item' \
  --replace "this.uses.removals.stands(repositoryId) ? null" "repositoryId > 0 ? null" \
  --replace "    if (why !== null) return why;" "" \
  --replace "    this.over(id, by);
    const end" "    const end" \
  --replace 'const end = write.is === "push" ? null : this' 'const end = write.is === "merge" ? null : this' \
  --replace 'if (write.is !== "push") throw' 'if (write.is === "push") throw' \
  --replace "if (pending.acts.length > 0) return;" "" \
  --replace "      pending.end();" "" \
  --replace 'item.pullRequest?.state === "open"' 'item.pullRequest?.state === "closed"' \
  --replace "      await waits;" "      return waits;" \
  --replace "?.repository.id === repositoryId ? (this" "?.repository.id !== repositoryId ? (this" \
  --replace "notes?.get(by)?.end();" ""
m look write-look.ts "$T test/write-look.test.ts --bail 1" \
  --replace "if (by === null) return;" "return;" \
  --replace "    if (kept === undefined) throw error;" "" \
  --replace 'if ("thrown" in kept) throw kept.thrown;' 'if ("thrown" in kept) return null;'
m removal release-removal.ts "$T --project logic test/release-removal.test.ts test/work-item-writes.test.ts --bail 1" \
  --replace "      if (removing.asked > 0) return;" "" \
  --replace "      removing.end();" ""
m writes5 work-item-writes.ts "$T --project logic test/work-item-writes.test.ts --bail 1" --replace "    this.over(id, by);
    const end" "    const end"
O="$T test/daemon-open-taken-away.test.ts --bail 1"
m send pull-request-send.ts "$T test/pull-request-send-head.test.ts -t S20 --bail 1" \
  --replace 'sending.begins({ is: "push", branch: sentTo, remote: target.remote })' "null" \
  --replace 'sending.begins({ is: "open" })' "null"
m stage daemon-pull-request-stage.ts "$O" \
  --replace "item.routeChange != null) return" "item.routeChange === 0 as never) return" \
  --replace 'return this.uses.writes.begins(id, "stage", write);' "return null;" \
  --replace '      this.uses.writes.over(item.id, "stage");' "" \
  --replace "      await this.uses.writes.settled(item.id);" "" \
  --replace "stages: left.stages.filter((stage) => stage !== working)" "stages: left.stages"
m chainrun daemon-chain-run.ts "$O -t S26" --replace "if (sent === undefined) continue;" ""
m open daemon-open-pull-request.ts "$O -t press" \
  --replace 'this.writes.begins(item.id, "open press", write)' "null" \
  --replace '        this.writes.over(workItemId, "open press");' ""
M="$T test/daemon-merge-taken-away.test.ts test/daemon-merge-taken-away-pane.test.ts --bail 1"
m ask merge-ask.ts "$M" --replace "() => inTheWay() ?? begins()" "() => (begins(), null)" --replace "?? begins()" ""
m watch daemon-pull-request.ts "$M" --replace "whyNoRun: item === undefined ? \"the work item is gone\" : this.writes.held(workItemId)" "whyNoRun: item === undefined ? \"the work item is gone\" : this.workItems.whyNoRun(workItemId)" --replace ', this.writes.over(held.item.id, "watch"))' ")"
m press daemon-merge-pull-request.ts "$M -t press" --replace "const gone = this.uses.writes.held(workItemId);" "const gone = null;" --replace '        this.uses.writes.over(workItemId, "merge press");' "" --replace 'this.uses.writes.begins(item.id, "merge press", { is: "merge", number: read.number, base })' "null"
A="$T test/daemon-open-taken-away.test.ts test/daemon-merge-taken-away.test.ts --bail 1"
m delete daemon-work-items.ts "$A" --replace 'this.queueChange({ workItem: message.id }, remove).finally(asked.ends)' 'this.queueChange({ workItem: message.id }, remove)' --replace "[said, asked.pushed]" "[said]" --replace 'asked = this.writes.asked(message.id, "delete");' 'asked = { ends: () => undefined, pushed: null };'
m archive daemon-archive.ts "$A" --replace "void archive().finally(asked.ends)" "void archive()" --replace "archive).finally(asked.ends)" "archive)" --replace "...(asked.pushed === null ? {} : { said: asked.pushed })" "" --replace 'asked = this.writes.asked(message.id, "archive");' 'asked = { ends: () => undefined, pushed: null };'
m repo daemon-repositories.ts "$A" --replace "const pushed = this.writes.leaves(message.id);" "const pushed: string[] = [];"
m settled daemon-pull-request-stage.ts "$T test/daemon-open-taken-away.test.ts -t S26 --bail 1" --replace "      await this.uses.writes.settled(item.id);" ""
m press2 daemon-merge-pull-request.ts "$T test/daemon-merge-pull-request.test.ts --bail 1" --replace "const gone = this.uses.writes.held(workItemId);" "const gone = null;"
```

```
writes: agentic mutate: 13 mutants, 12 red, 1 SURVIVED, 0 with no verdict (84.3s)
look: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (118.0s)
removal: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (69.1s)
writes5: red: the cases failed against the mutation (exit 1) (3.5s)
send: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (14.2s)
stage: agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (341.0s)
chainrun: red: the cases failed against the mutation (exit 1) (23.8s)
open: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (88.5s)
ask: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (61.7s)
watch: agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (46.7s)
press: agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (88.4s)
delete: agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (170.4s)
archive: agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (251.3s)
repo: red: the cases failed against the mutation (exit 1) (82.7s)
settled: red: the cases failed against the mutation (exit 1) (36.5s)
press2: red: the cases failed against the mutation (exit 1) (153.4s)
```

**The waits hold on a slow machine.** With 2 seconds of sleep put before each held git, each held call of `gh`, the remote's hook and the pane's program note themselves, and after each is let go, in `chain-run.ts`, `daemon-open-taken-away.test.ts` and `daemon-merge-taken-away-pane.test.ts`, and after the last read before the merge is let go in `watch-merge-cases.ts`, whose held merge had no sleep, all 33 cases of the three new daemon files and `chain-act-refused.test.ts` exited 0. The sleeps were taken out again.

**On the real path.** Each daemon case above starts a daemon on real git with a bare remote on the disk, and the cases of an opening read that remote's branches and the log of the calls of `gh`. GitHub itself is met later, as `gaps.md` says.

**The runs of the phase boundary**, in `apps/desktop`: `pnpm run typecheck` exited 0, and each line below is one `node scripts/test-in-electron.mjs` over the files it names.

```
test/citations.test.ts test/work-item-writes.test.ts test/write-look.test.ts test/release-removal.test.ts test/merge-holds.test.ts test/merge-waits.test.ts test/pull-request-press.test.ts test/pull-request-send.test.ts test/pull-request-send-head.test.ts test/chain-act-refused.test.ts test/daemon-open-taken-away.test.ts test/daemon-merge-taken-away.test.ts test/daemon-merge-taken-away-pane.test.ts test/watch-marks.test.ts test/daemon-merge-pull-request.test.ts
Tests  200 passed (200)
test/daemon-archive.test.ts test/daemon-archive-panes.test.ts test/daemon-archived-record.test.ts test/daemon-work-items.test.ts test/daemon-work-items-archive.test.ts test/daemon-work-items-archive-panes.test.ts test/daemon-repositories.test.ts test/daemon-repositories-panes.test.ts test/chain-pull-request-merge.test.ts test/daemon-merge-pull-request-pane.test.ts test/daemon-open-pull-request-pane.test.ts
Tests  147 passed (147)
test/chain-pull-request.test.ts test/daemon-open-pull-request.test.ts test/watch-merge.test.ts test/watch-merge-persons.test.ts test/watch-merge-waits.test.ts test/cut-files-merge.test.ts test/daemon-bring-up.test.ts
Tests  153 passed (153)
```

On the first commit of the code, before the ones after it took one look at the push of marks out again and changed cases and comments, `test/merge-ask.test.ts`, `test/daemon-stage-turn.test.ts`, `test/daemon-release-removal.test.ts`, `test/watch-merge-end.test.ts`, `test/chain-merged-meanwhile.test.ts`, `test/chain-branch-name.test.ts`, `test/daemon-branch-follow.test.ts`, `test/daemon-release-hold.test.ts`, `test/daemon-release-left-out.test.ts`, `test/daemon-role-sessions-stopped.test.ts` and `test/heavy-reads-merge.test.ts` passed too.

Cases that drive another program:

- `apps/desktop/test/daemon-merge-taken-away.test.ts`, the watch's cases: the press stands on the last read of GitHub before the merge, which the stand-in holds, shown reached by the wait on that call (`atLastRead`), and on its own arrival, shown by the answer to the message after it (`pressedBehind`); the reads after it stand on the end of the watch's reads (`readsOn`). "refuses each act while the call of the merge is under way": each press stands on the held `gh pr merge`, shown reached by the wait on that call; the last two stand on the merged state in the lists.
- `apps/desktop/test/daemon-merge-taken-away.test.ts`, the cases of a press of "Merge": the act stands on the held read of the message, or the held merge, shown reached by the wait on the call; the reads after it stand on the press's answer.
- `apps/desktop/test/daemon-merge-taken-away-pane.test.ts`: the removal comes in the task after the last look, which the case itself sees; its wait stands on a pane whose program ends once the case lets it, shown reached by the file that program writes.
- `apps/desktop/test/daemon-open-taken-away.test.ts`, each case: the change of the route or the act stands on the step the case holds, a git, the remote's hook or a call of `gh`, shown reached by `waits`, and for the chain on the stage in the lists (`starts`); the reads after it stand on the answers, on the stage taken off the chain, on the chain's rest or on its end (`ended`).
- `apps/desktop/test/chain-act-refused.test.ts`: the read of `gh`'s calls stands on the pull request stage having begun and been taken back, shown reached by the wait on the lists; the rest on the refusal and on the chain's rest.
- `apps/desktop/test/write-look.test.ts`: each read stands on the end of the call the case awaits.
- none in `apps/desktop/test/work-item-writes.test.ts`, calls in the process of the case; `apps/desktop/test/pull-request-send-head.test.ts`, a sending the case awaits; `apps/desktop/test/taken-away.ts` and `apps/desktop/test/watch-merge-last-read.ts`, the helpers the items above name.
