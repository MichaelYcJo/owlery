# Review round 3: 1798062722-checks-that-never-come-free-the-bases-turn

```aicd
target: e3073f621, fixes 8430ccb6b..e3073f621
```

The four closes of round 2 hold, and the round leaves nothing open. The two places where the fix went another way than round 2's code are both better than that code. The turns that #1929 brought in and the turn this work changes cannot hold each other up.

## Findings

None.

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the last line of `frame/design.md` is the framer's mark alone, and the check no longer refuses it. The sentence on the amendment stands under the opening instead.

```aicd
confirms: round-2#2
```
What holds: `takes` has the sentence taken off as the turn is taken, at both of its callers, the read held on the base's tip and the end of the pull request stage. The two departures are right:

- **`heldWith` in place of `heldAfter`.** `heldAfter` asks the store first whether the turn is free, so it could free the turn in the act that takes it. `heldWith` with no reason only takes the sentence off, which is all that is needed once `passed` is cleared.
- **The case holds the chain in its merge.** The start of the chain sends the lists before `takes` runs, so a client that asked for nothing sees the sentence go only through the send of `storeHeld`. The round's own breaks of the store and of the send both fail the case.

No path stores or sends at each read. `takes` runs only where a chain started or a stage ended well, and it stores only where the hold changed. A read of a holder reaches `onRead` or `onUnanswered`, and neither calls it. The pull request it stores is read from the store in the same step, so nothing a press or another act stored meanwhile is lost. The read that started the chain stores nothing after it.

```aicd
confirms: round-2#3
```
What holds: both editions and the two items of *Rule changes* say that the press decides nothing by the two fields, which agrees with the sentence before.

```aicd
confirms: round-2#4
```
What holds: "may gain or lose" is what `heldAfter` does on a failed read. It adds the sentence at the read that passes the holder over, takes it off where the store shows the turn freed, and otherwise changes nothing. The two other comments read one way.

What matched, on the merge of the base:

- **The merge needed no resolution by hand.** `git show` prints no hunk for it.
- **A turn of the repository's `config` waits for no other turn.** What runs in it is a git command, or a read and a write of git's `config`. The bring-up calls none of those writers.
- **A bring-up can wait for a press that opens a pull request, and the press never waits for the bring-up.** The start of the chain waits for the worktree's turn, which such a press now holds until it ends, and it keeps the order of the merges into the base meanwhile. The press asks for no turn of merges. It stores its pull request with no act of the bring-up.
- **The base's turn itself is never waited for.** A work item that finds it held says so and is read again later, so it can be part of no ring of waits.
- **A press that ends while a bring-up waits leaves the sentence right.** The press stores the pull request without a hold, and `takes`, which runs after the start, reads what the press stored and finds nothing to take off.
- **The rules this work writes still fit.** Each `from` of *Rule changes* stands once in the base's documents, and the six items applied to them give both editions at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file: `apps/desktop/src/daemon/daemon-pull-request.ts` stands at 989 lines. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line. Neither leaves a line to judge.

`pr.md`, `changelog.md`, `gaps.md`, `frame/plan.md` and `frame/questions.md` did not change in the range, and nothing in the fixes or the merge makes a sentence of theirs false.

## Nits

| What differs | Location |
|---|---|
| S11 ends "the merge is judged as for any work item that holds no turn", which does not fit a work item that has just taken the turn again. Words that hold: "then the sentence is gone, and the merge is judged as for any work item that was not passed over" | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:45` |
| The sentence on the amendment names S10, H1 and H2 after round 1, and leaves out *Scope* item 4 and S11, amended after round 2. Words that hold: "Amended 2026-12-24 by the orchestrator, after review rounds 1 and 2: *Scope* item 4, S10, S11, H1, H2 and *Rule changes* say what the build holds." | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/frame/design.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck | `agentory/threads/1798062722-checks-that-never-come-free-the-bases-turn/gaps.md` | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `agentic mutate apps/desktop/src/daemon/daemon-wiring-pull-request.ts`, with the store of `storeHeld` out and then its send out, on the new case of `daemon-stage-turn.test.ts` | 2 mutants, 2 red |
| `agentic mutate apps/desktop/src/daemon/daemon-bring-up.ts`, with the comparison of the two holds out of `takes` and then the clearing of `passed` out, on `base-turn-reads.test.ts` | 2 mutants, 2 red |
| The items of *Rule changes* applied to the two editions of `origin/release/next` | Six items, each `from` found once, and both results equal to the target's documents |
| `python3 -B pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/next --root <root>` | It no longer refuses the closing line of `frame/design.md` |
