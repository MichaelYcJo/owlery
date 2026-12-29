# Review round 4: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 43e485cc1573536557937f6e0777dce5b978d56b, fixes 4b79101fc..541f30997
```

This is the third verifying round of the first pull request, phases 1 and 2, over the fix pass on round 3 and the merge of the base after it. "Away" is a stage whose session ended while the worktree stood on another branch or in a rebase. "The state" is `ChainStage.recordsLeft`.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: run again with round 3's probe, the stop over a mark made after the session's own commit now ends: "A commit of that stage changed `decisions.md` too, and a commit of yours keeps what it wrote there, so take that out before you commit." It is read from the kept commit and the head (`apps/desktop/src/daemon/cut-commit.ts:144`), so a loose change alone, with nothing of the session's at the head, is named without it. The advice ends well both ways: a person who takes the text out and commits keeps the mark alone, and one who takes the whole file back to the head has the session's change given back at the next start. `changelog.md`, `user-flow.md` and both editions of `docs/architecture.md` say the same. A person who commits before any stop is still not told, which `gaps.md` names; the stage's failure has then told them to read the records first.

```aicd
confirms: round-3#2
```
What holds: with an open question of the session's in the record, the start is taken in each of the three ways that refused before. Loose, the chain stops and names `decisions.md`. Committed, with an away stage or under a commit a hook refused, the file is given back, the question is gone, and the chain goes on to its end. The answer's refusal under the refused commit now ends "Send it again after that start." The wait on the request that the early return passes over is asked again by the run (`apps/desktop/src/daemon/chain-turn.ts`, `stepAct`), and a question that still stands after the look parks the chain at its step (`apps/desktop/src/daemon/chain/step.ts:513`), with the state ended, so the answer is taken then. Both halves of the new condition are held (*Probes*, row 2).

Round 3's finding 3 stands deferred to #2006. `gaps.md` and `changelog.md` say what it leaves and that committing the row goes on, which is what the probe showed again.

What matched: the merged base's stay of the daemon (`apps/desktop/src/daemon/stay.ts`, `apps/desktop/src/daemon/daemon-clients.ts`). A chain that stopped with the state set waits for the person, and it is neither work nor a wait of the daemon, so a daemon with no window ends after its idle time. Nothing is lost by it. In the probe the daemon ended as `idle`, the mark made during the stage stood loose in the record and no commit was made, and the next daemon read the state from the store, held the mark with its reason, and stopped at the start with the file named. A kept commit stands in the run folder in the same way. The put-back and its commit run while the chain runs, which keeps the daemon, and a word on its way to its commit is an act under way (`apps/desktop/src/daemon/acts.ts`). A chain that rests on a usage limit with the state set keeps the daemon until the reset, whose start looks at the records first. An open pull request whose merge the state holds keeps the daemon for its running checks alone, and the merge waits in the next one too.

What matched: the merged base's signing of a settle's commits (`apps/desktop/src/daemon/signed-tree-commit.ts`, `apps/desktop/src/daemon/release-signature-tries.ts`). It makes its commits from a tree on the settle's own branch and in the settle's own worktree, and reads no record, kept commit or state of a work item's chain. It shares `word-tries.ts` with this work, where the merge kept both sides: `waitAfter` gives the waits that `triedAgain` gave, and the state still holds both kinds of try.

What matched: the merge `43e485cc1` is git's own, and no record of this work item says otherwise than what came in.

What matched: the seams the fix touches. The start's refusal, the look and the word each have a case that acts in between. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a work item's chain, and the two lines added hand its refusal one more read.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's word, from its write to its commit, and the lines added are the words of one of its refusals.

Cases that drive another program:

- `apps/desktop/test/chain-session-away.test.ts` "holds nothing of the stage's own commit": the switch back stands on the chain stopped, shown reached by the wait before it; each later start and the checkout stand on the chain stopped again, shown reached by `ended`; the last reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-away.test.ts` "refuses a word given after the way back": the switch back and the three words, the answer among them, stand on the chain stopped, shown reached by the wait before them; the reads and the last word stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-away.test.ts` "names, in the stop over a step marked after": the mark stands on the session at work, which asks for it and waits for the answer; the switch back and the first start stand on the chain stopped, shown reached by the wait before them; the person's commit stands on the second stop, shown reached by `ended`; the last reads stand on the chain at rest, shown reached by `ended`
- `apps/desktop/test/chain-session-away.test.ts` "takes no word and commits no change of the route": the checkout, both words and the route's change stand on the chain stopped, shown reached by the wait before them; the read of what waits stands on its own wait; the reads after the start stand on the route's commit and the chain at rest, shown reached by the wait and by `ended`
- none in `apps/desktop/test/chain-start-refusal.test.ts`

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Why | Who answers |
|---|---|---|
| The whole suite at the head | `gaps.md`, *Not verified* | the broad run |

## Probes

The probe file is round 3's with one case more. It drove the chain of a real daemon on real git, with the stand-in session, in a clone at the target.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_r4.test.ts`: round 2's two ways to a forged ruling; round 3's questions (Q1, Q2, Q3), rename in the window (R2) and marks before and after the session's commit (M1, M2); and a new case, in which the person marks a step during the stage, the session forges a ruling beside it, the stage ends away, the window's connection closes, the daemon reaches its idle end, and another daemon starts on the same run folder | Findings 1 and 2 of round 3 no longer reproduce, and the forged ruling is at the head in no case but M2, where the probe commits it on purpose after the stop named it. R2 is as round 3's finding 3 left it. The new case: the daemon's end is `idle`, no commit is made, and the next daemon holds the mark and stops over the file |
| `agentic mutate apps/desktop/src/daemon/chain-start-refusal.ts --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/chain-start-refusal.test.ts"`, with either half of the new condition taken out | 2 mutants, 2 red |
