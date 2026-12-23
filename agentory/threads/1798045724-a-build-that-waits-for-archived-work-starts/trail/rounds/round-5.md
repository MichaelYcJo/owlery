# Review round 5: 1798045724-a-build-that-waits-for-archived-work-starts

```aicd
target: 7094e7cf1, fixes 0ca879677..7094e7cf1
```

The *watch* is the daemon's timed read of open pull requests, `apps/desktop/src/daemon/daemon-pull-request.ts`. The *look* is its list of a repository's open pull requests, `apps/desktop/src/daemon/pull-request-find.ts`.

The close of round 4 holds and this round has no finding. The fixes changed documents, records and one comment, and no line of code.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: both sentences stand at line 493 of each edition as the round gave them, and the `to` texts of `frame/design.md` `## Rule changes` follow: its items applied to the documents of `origin/release/next` give the target's documents exactly. The callers of `gh` for a work item's pull request were listed from the uses of `githubCli`, `watchCli` and `ghCall`, and each was read once against the two sentences:

| Caller | For a work item already archived | Under way at the archive |
|---|---|---|
| The timer's read (`PullRequestSubject.readPullRequest`) | begins none, `watches` | goes on, to a merge too |
| The timer's read of an archived one (`ArchivedPullRequest.read`) | begins only while a resting chain waits, `followed` | the same |
| The look and the read of what it found (`PullRequestFind`, both `adopt`) | begins only while a resting chain waits, `archivedLookedFor` and `ArchivedPullRequest.waits` | a list begins no read, and an adoption under way goes on |
| The reads of comments and of failed checks' output (`readOwed`, `readOutputs`) | owed by a read made before the archive alone | begin after it |
| The pull request stage (`runPullRequest`) and the read before another stage (`MergedMeanwhile.atTurn`) | the chain's turn stops first, `turnOpens` | goes on |
| The presses that open, merge or push (`daemon-open-pull-request.ts`, `daemon-merge-pull-request.ts`, `daemon-hand-git.ts`) | refused, `whyNoRun` | goes on, and a merge is refused where the archive came before it |
| The chain's read at the top of its turn (`MergedMeanwhile.atTurn`, `daemon-chain-run.ts:347`) | made once by a chain that ran at the archive, since the read comes before `turnOpens` | goes on |

The first sentence speaks of the timer's reads and the look, and the first three rows hold it. The second says what "can still call `gh`", and the turn, the stage and the press each can. The calls of a release's close, settle and number read the release's own pull requests or the list of those into its base, and none of them is the timer or the look of this rule.

The last row is in neither sentence. A chain that runs at the archive can begin one read of the stored pull request at its next turn, after its stage ended, and then stops. A reader who takes "a turn of the timer, a stage or a press" as the whole list would miss it. The sentence does not say that the list is whole, and nothing is merged or written by that read, so neither sentence is false and this is no finding. "A turn of the timer or of a chain, a stage or a press" would name it. This was read and not run.

What matched: the comment of `startBringUp` holds with the archived case. The run's first turn asks `whyNoRun`, which gives the archive as a reason, before it reads a step or merges a base.

What matched: M3 and the *Scope* item on merges of `frame/design.md` say what the code does, a read or a merge begun for none already archived and what a turn under way can still do. They agree with line 493.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines, as in the rounds before, and the fixes did not touch it.

The chains of findings, by the rules of `apps/desktop/role-bundle/agents/orchestrator.md`: no finding is open, so neither signal holds. The chain round-2#1, round-4#1 stands at 2, and the chain round-1#1, round-2#3 at 2. A later finding on line 493 that recurs from round-4#1, or on one of the four comments of round-2#3, would be the third of its chain. The case of the last row, were it held a finding, would be that third on line 493, and a `should`: it changes no behaviour and no sentence is false for it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck | the whole tree | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`: 989 lines, 978 at the merge base |
