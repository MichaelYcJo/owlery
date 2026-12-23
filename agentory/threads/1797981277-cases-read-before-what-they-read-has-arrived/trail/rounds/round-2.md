# Review round 2: 1797981277-cases-read-before-what-they-read-has-arrived

```aicd
target: d76a6c349, fixes ef854f7a7..d76a6c349
```

The range holds a merge of the base at `d76a6c349`, which brings in `4c779c3ec`. Carried from round 1 and not read again: the results of the hosted jobs, which GitHub keeps as they ended.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: issue 1757 is open, and its one comment states the count as two jobs in a row, names both jobs and names the job that breaks the count. `gh issue view 1757 --json state,comments` printed it at this round. `frame/design.md` *Scope*, `frame/plan.md` *Judgments of the run*, `frame/grounding.md`, `changelog.md` and `gaps.md` *Not done* now say the same count or that the issue stays open for it, and *Scope* has the pull request name the issue with no closing keyword. No sentence of the frame, the changelog or the closing memo still ends the issue with this work.

```aicd
confirms: round-1#2
```
What holds: `docs/testing.md:106` and `docs/testing.ko.md:106` name the case whose thread must give the event loop no turn, and say the same thing. The sentence asks for three things, and both cases that hold their thread meet each by reading. The case of `apps/desktop/test/pty.test.ts` waits by a call of its own, takes `STATE_MS` as its timeout, and its comment says that a wait of `waits.ts` would give up the thread. The case of `apps/desktop/test/screenshots-folder.test.ts` blocks in `Atomics.wait` under `STATE_MS`, and its comment says that `until` would give the loop its turns, which is what the case takes away. The crafter's wording asks the comment for why the wait cannot go through `waits.ts`, and that is what both comments say, so it fits them no worse than round 1's text. *Rule changes* of `frame/design.md` holds one item for each edition, and each `to:` is the text the document holds.

What matched: whether the merge changes what the three test files stand on. It resolved nothing by hand: `git show --remerge-diff d76a6c349` printed no line. It changes none of the three files, none of `apps/desktop/test/waits.ts`, `apps/desktop/test/daemon-run.ts`, `apps/desktop/src/daemon/pty.ts`, `apps/desktop/src/daemon/daemon-panes.ts` and `apps/desktop/src/daemon/daemon-work-items.ts`, and neither edition of `docs/testing.md`. `node apps/desktop/scripts/tests-reading.mjs` on the merge's paths names the two daemon files, since a daemon imports the modules that read and end what a gate's run left. Those modules act at the end of a gate's run, and no case this work changes runs a gate.

What matched: whether the merged tree contradicts the records on issue 1757. The merge changes how a pane's chain command ends what a run left when a signal ends that command. `apps/desktop/test/left-child.ts` and `apps/desktop/test/chain-command-stages.test.ts` are unchanged, and the policy still leaves and names a `/bin/sh` outside the run's group, which is the case's child.

What matched: the fix diff changes documents and records alone and touches no seam, so this round owes no break. It ran no case.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the merged tree, none of which the round ran | `agentory/threads/1797981277-cases-read-before-what-they-read-has-arrived/gaps.md` *Not verified* | the orchestrator, at the broad gate |

## Probes

| Command | Result |
|---|---|
