# Review round 3: 1798045724-a-build-that-waits-for-archived-work-starts

```aicd
target: bb419c141, fixes a6f500481..bb419c141
```

The *hold* is the wait of a build on the work it is built after, `apps/desktop/src/daemon/daemon-prerequisites.ts`. Its *turn* reads every chain that rests on it again.

The three closes hold and this round has no finding. The fixes changed documents, records and comments, and no line of code. The merge of the base `ba05683ce` was made with no resolution by hand, so its text was read as the tree the work stands in and not reviewed.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: each sentence of the round's wording stands in line 493 and line 580 of its edition, and the test stands in both `check:` lines at line 581. Read with their neighbours, the sentences agree:

- Line 580 names one moment for a local base and for a fetch that failed, the next read of the hold, and its earlier sentence lists the four moments of that read. `daemon-prerequisites.ts` asks for the turn at the same moments.
- Line 493 leaves the timer to work items that are not archived and refers to line 580 for the others. The opening words it quotes are those of the rule at line 580, in both editions.
- `frame/design.md` `## Rule changes` follows the documents. Each `from` stands once in the base's document at `128e9b1f6` and each `to` once in the target's, and the items applied to the base's two documents give the target's two documents exactly (*Probes*).

```aicd
confirms: round-2#2
```
What holds: the five sentences of the changelog and the three of `pr.md` read as the round gave them. The two files agree with each other and with line 580 on when the build starts, which work item the sentence of the wait speaks of, and when Owlery looks for a pull request.

```aicd
confirms: round-2#3
```
What holds: the four comments read as the round gave them, and each agrees with the code beside it: `changed` with `resting` and `builtAfterAt` (`daemon-prerequisites.ts:137`), the member `prerequisites` with the turn the constructor asks for, `startBringUp` with the watch, and the head of `PullRequest` with its fields `readAt` and `failure`.

What matched: #1875 meets this work at three places, and none needs a change.

- **The start of a build whose wait ended.** The turn starts it through `startResting`, which first takes back a merge the chain had handed to the crafter, and which #1875 can now refuse with the name of a copy. A merge is handed over only at a step whose inspection is cleared (`chain-turn.ts:248`), so a chain that waits before its build normally has none, and `takeBackHanded` gives null. Were a start refused so, the turn stores the chain `stopped` with that reason, as it does for every refusal.
- **The merge of the base before the build.** It is made with `hands: false` (`chain-turn.ts:258`), so a conflict is taken back and stops the chain, as line 580 says. The case where the take-back itself fails, or leaves a copy, is the rule #1875 added at line 592.
- **The hold's comparison of the store.** The clause that names a copy is written on a stage of the chain, which `changed` does not compare, so that write owes the hold no turn.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines, as in rounds 1 and 2, and the fixes did not touch it.

The chains of findings, by the rules of `apps/desktop/role-bundle/agents/orchestrator.md`: no open finding stands, so no chain counts now, and neither signal holds.

| Chain | Length | What a later finding would be |
|---|---|---|
| round-1#1, round-2#3 | 2 | One that recurs from round-2#3, in `PrerequisitesSubject.changed` or in one of the other three comments, would be the third |
| round-2#1 | 1 | One on the rules at line 493 or line 580 would be the second |
| round-1#2, round-2#2 | not counted | Both stand in the work item's records alone, and the second names the first by `regression:`, which joins no chain |
| round-1#3 and round-1#4 | 1 each | One that recurs from either would be the second |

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
| a script that looks for each sentence of round 2's fenced wording in the eight files, with line breaks and comment marks removed | each stands in the file it was given for |
| a script that applies the items of `## Rule changes` to `docs/architecture.md` and `docs/architecture.ko.md` as `origin/release/next` holds them at `128e9b1f6` | both results equal the target's files |
| `git diff aebaaa8ee~1 aebaaa8ee -- apps`, without the lines of comments | nothing is left |
| `git show --cc ba05683ce` | no resolution by hand |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | `daemon-pull-request.ts`: 989 lines, 978 at the merge base |
