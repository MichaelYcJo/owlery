# Review round 5: 1797894933-the-inspector-withholds-on-the-change-alone

```aicd
target: 91a92bccf, fixes 4c68e0ff1..91a92bccf
```

This round verifies the fixes of round 4 and reads the merge `91a92bccf`, which brought #1791. It leaves nothing open, so no chain of findings grows.

## Findings

None.

## Confirmations

```aicd
confirms: round-4#1
```
What holds: an item nobody built fails the first thing the rule asks, that the audited commit holds all that the item asks to be built, so "it does not do the item, whatever a row of the memo says" (`apps/desktop/role-bundle/agents/inspector.md:126`). An item built and untimed passes that and is not told by reading or by a case, so the memo's rows are read for it, and a row under `the person` holds it. Neither has a second reading. S2, the row of *Judgments of the run*, the changelog and both editions of `docs/aicd.md` with their `add` items say the same.

```aicd
confirms: round-4#2
```
What holds: a guard that a later fix dropped unasked can stand together with the message the later finding asked for, so the place is still read against the earlier finding, and the lost guard is a reason of ground (b) (`apps/desktop/role-bundle/agents/inspector.md:91`). Only an ask that excludes the earlier one replaces it, and for that alone. The condition no longer turns on what a place is. S3 says the same.

```aicd
confirms: round-4#3
```
What holds: a question named in a `withheld` reason is read again by the next run as step 3 reads an item, and is never a record note (`apps/desktop/role-bundle/agents/inspector.md:495`). Once the ground is fixed the verdict is `undecided`, which the daemon asks a ruling on. S13 and the changelog say the same.

What matched: whether the change does what the issue asks. The inspector withholds on the change alone and names a defect of a run's record as a note, and each kind of open row that gives no reason is named. The three sentences of this pass close the cases round 4 gave.

What matched: whether what worked before still works. Git made the merge with no conflict, and the merge commit changes nothing against git's own merge of its parents. The two works' texts hold together:

- `apps/desktop/role-bundle/skills/implement/SKILL.md`: #1791 has the crafter open *4. The closing memo* before the first row it writes or closes, so the form the inspector reads a row by, and this work's sentence on who reads a deleted row, reach the crafter there. #1791 writes a seam's break as a claim in the phase record or in a close block, which step 2 of the inspector reads as it reads each claimed case, a case removed later among them.
- `apps/desktop/role-bundle/skills/verify/SKILL.md`: the two works changed different sections. The headings the inspector's definition cites in both files stand.
- `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`: rules 23 and 24 change how a file is opened and not what the inspector opens. A step that names a file and no part of it reads it whole, as its step 1 asks.
- `apps/desktop/role-bundle/taken.json`: #1791 moved no release, and this work's two rows are the only ones that differ from the base.
- `apps/desktop/role-bundle/workflows/owl-chain.json`: #1791 changed the crafter's documents alone, and the inspector had none before.

What matched: whether the tests protect the change. The pinned cases of `apps/desktop/test/role-bundle-review.test.ts` hold the three rewritten sentences whole.

Sizes: `node scripts/file-sizes-notice.mjs --grew origin/release/next` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so there is no file to judge.

Case candidates: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

## Nits

None.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether two inspector sessions reach one result on the texts of this target | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the orchestrator, by the run of S20 |
| The suite, the repository-wide lint, the typecheck and the documents' check at the target | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/gaps.md` *Not verified* | the broad run |
| The mutants that the closes of round 4 name, which this round did not run again | `agentory/threads/1797894933-the-inspector-withholds-on-the-change-alone/trail/rounds/round-4.md` | nobody |

## Probes

| Command | Result |
|---|---|
| `git diff $(git merge-tree --write-tree 91a92bccf^1 91a92bccf^2) 91a92bccf` | No conflict and no line: the merge is git's own. |
| `items.py`, a script of round 3's scratch directory that counts each `to` of `## Rule changes` in its document at the target, white space aside | Each stands once in its document. |
