# Review round 9: 1798580922-the-daemon-cases-hold-under-load

```aicd
target: 4091f6823f199aec068c5477fbc3e84c8a6f9b46 against origin/release/next
```

This round is the first look at phase 6, for #2206. The base stood at e89114ea0, merged in, and neither base merge holds a line that is not one of its parents'. Round 8 left no finding to answer. As the orchestrator asked, `trail/phases/phase-6.md` and the frame's items on the phase were read before the breaks were run, so each answer of the first stage below was taken from the code and from this round's own runs. Carried from the phase's record and not run again: the slowed runs, the counts of the stages in each wait, and the breaks that record names.

## Findings

### 1. The frame's *Scope* still puts one wait over a whole chain outside the work, and item 5f changes just that

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798580922-the-daemon-cases-hold-under-load/frame/design.md:39`
evidence: read `frame/design.md:39` against `frame/design.md:30` and `git diff origin/release/next...HEAD -- apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-branch-name.test.ts`
```

Why it matters: *Out* names "One wait over a whole chain, as in `chain-judgments.test.ts`, `chain-inspection.test.ts` and `chain-branch-name.test.ts`", and gives as its ground that the longest took 13.2 s of its 30 s. Item 5f of the same section has the cases of the first file wait for each stage, and so does one case of the third, because slowed runs ran out of such waits. The two statements disagree, and the target holds 5f's. A reader who takes *Out* as the bound of the work, such as the inspector or whoever takes up the 181 calls that are left, reads the change of these waits as one the frame rules out, and reads that no such wait is at risk. Only what is left is out:

```markdown
- **One wait over a whole chain that item 5f does not name**, as in `chain-inspection.test.ts`: the client's own `c.chain(id, state)`, and a case's own wait for something else than the chain's end. `gaps.md` *Not done* and `trail/phases/phase-6.md` name them. The longest of the first kind took 8.4 s of its 30 s at plain speed, and a slow machine can still run one out.
```

```aicd
verdict: fixed 3b36ad524
answer: *Out* names only the waits that item 5f does not, and #2221, which takes them. The nits are mended in the same commit.
```

## Confirmations

What matched: the first item of *Done when*. What makes each of the three files fail is named by a run that forces it: F17 for the search of a commit's id, F18 for the first lists of a daemon, F19 for the two readings of the machine's ports. The record says too that the failed gate kept no count of its tries, so that cause is shown to give the failure and not shown for that run.

What matched: the second item. No limit changed in the diff. Each mended case that decides something by a restart, a stop or a failure still fails where the app breaks what it is named for:

- A daemon that never starts a cut chain again fails all six cases tried, in `chain-run-files-live.test.ts`, `chain-stage-questions.test.ts`, `daemon-merge-pass.test.ts` (2), `chain-handover-cut.test.ts` and `chain-branch-name.test.ts`. Each took 31 to 34 s and says what the daemon last said of the chain.
- A refused commit that no longer stops the chain fails the three cases of `chain-judgments.test.ts` tried in 7 to 8 s, with "work item 1's chain ended rested and not stopped" and the last stage. The wait before ran out its 30 s there.
- A reversed decision that no fix pass takes in fails its case in 8 s on the list of stages. That is the case whose wait lost its count of eleven stages: the chain rests at its first rest with five stages, the wait gives it, and the comparison of the stages after it refuses it.
- A question nobody rules on fails with "stage 2, `ruling`, begun" and the chain's own sentence.
- A push that pushes nothing fails both cases of `daemon-merge-pass.test.ts` that read the pushed head, one of which read it in its wait before and in an assertion now.

What matched: no `chainEnds` gives a first rest unseen. Each call was read with the act before it and the assertion after it. Where no `reached` is given, the call follows `c.startChain`, which returns only once the client holds a list with the chain running, or a read of the running chain or of a stage it began, so the rest before the start is not taken. The assertion after it names the stages, the sentence or the record that the later end alone has. Where a chain rests or stops on its way, the call gives `reached`.

What matched: the two helpers, over chains of this round's own making. `chainEnds` over a chain that rests between two stages gives the first rest without `reached` and the last one with it, as its comment says. One that ends in another state fails at once with that state and the chain's words. One that ends in another state than the case names, where `reached` refuses that end too, fails after 30 s, names the last step and "with the chain stopped", and shows the chain. A chain that never moves, or that is never there, fails after 30 s with its last step. `chainPasses` fails after 30 s where a stage runs twice, where one fails and where the chain stops after the last stage, each with the stage or the state it waited for. It gives a chain at rest that ran a further stage after those it names, as the wait before did.

What matched: a case's own limit. A chain that takes 12 s for each step ends at the case's 60 s, and Vitest's error names the wait it stood in, "what comes after stage 5, `round`, working", with the chain. So a course that is slow at each step fails later than before and keeps its sentence.

What matched: `commit-ids.ts`. The id is git's own for a merge, for an author and a subject that are not ASCII, for an empty message, for a commit with another encoding, for one that ends in blank lines and for one with no newline at its end: the branch stood at the id given, with its tree and its parent, and `git fsck --strict` said nothing. The helper compares git's answer with its own each time it writes one. No case of the four files signs a commit or names objects by SHA-256.

What matched: `waitedBefore` and `ownStartEnded`. A limit's signal is sent in the turn of the timer that ran out, so no other timer comes between, and a timer still to run is not counted. The sentence `ownStartEnded` looks for is the one `chain/store.ts#chainRead` writes and no other state of a chain writes it.

What matched: the split cases. The two halves of each made their own repositories, daemons and branches before the split and read nothing of each other, so no order between them was held or is lost. The nine histories of `chain-test-runner.test.ts` are nine rows with a name each.

What matched: `chain-branch-name.test.ts`. The wait alone reads the store. The commits are still read from git once the chain rests, and compared whole and in order. With that commit worded otherwise the case fails on that line.

What matched: S15 and `port-claims.test.ts`. The block from 65526 to 65535 is probed for real and skipped, and the block after it, which does not exist, is asked of no probe of the machine. The first case of the claims also fails where a block that was chosen is not held.

What matched: the threshold of three stages. A wait over two stages holds two gaps and two sessions. The slowed runs measured 2 to 8 s before a stage and 0.4 to 2 s for a session, so such a wait stays near 20 s and one over five does not. The one gap of 16 s stood before a chain's first stage. What it leaves is in `gaps.md`.

What matched: `docs/testing.md` and its twin say the same, each `check:` line names files that hold the rule, and both statements of 2026-12-30 and 2026-12-31 are those of the phase's record. The tables R4 and R5 are built as they say. The release note was read sentence by sentence and each holds, the counts of six, three, four and two tests among them.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints one line, `paired titles`, for `chain-judgments.test.ts:105` and `comment-stages.test.ts:168`. Both stand: the first holds the record of a review round and the second that of a batch of line comments, two records that two parts of the chain write back, and this work changed only the first one's wait. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names `daemon-prerequisites.test.ts`, 909 lines and 908 before: the one line is the import of the wait.

Each new case against its group: the three of `commit-ids.test.ts` hold the commit found, the count of gits and a commit left alone, and the second case of `port-claims.test.ts` is the one that holds the default probe. None repeats another.

One subject: `apps/desktop/test/commit-ids.ts` holds the search for a commit's id, and `apps/desktop/test/chain-stages.ts` the waits of a case on a chain's stages, at the page and at a daemon's lists.

Cases that drive another program:
- `apps/desktop/test/chain-run-files-live.test.ts` "keeps the names and the reads before the session": the checkout at line 185 and the start at line 186 stand on the daemon's own start having been refused, shown reached by the wait at line 181 and its sentence at line 182
- `apps/desktop/test/chain-stage-questions.test.ts` "get their ruling, and the next build its draft": the start past the hold at line 281 stands on the daemon's own start having come to rest on the hold, shown reached by the wait at line 279
- `apps/desktop/test/daemon-merge-pass.test.ts` "takes back no merge a person started": the reads of the merge after line 222 stand on the daemon's own start having been refused, shown reached by the wait at line 222
- `apps/desktop/test/worktree-stands.test.ts` "ends the commit under way where the caller's signal fires": the abort at line 228 stands on the hook having started, shown reached by the wait at line 226
- `apps/desktop/test/daemon-word.test.ts` "ends at its close a commit under way": the close at line 524 stands on the signing program having started, shown reached by the wait at line 521
- `apps/desktop/test/chain-branch-name.test.ts` "is committed by the chain of the next daemon": the read of the commits stands on the chain at the end of its route, shown reached by the wait at line 300
- none in the other changed files: `merged-rounds.test.ts`, `chain-command-shared-commits.test.ts`, `chain-test-runner.test.ts`, `pr-check-shared-commits.test.ts` and `commit-ids.test.ts` wait for each git and command they start, `port-claims.test.ts` and `worktree-ports.test.ts` listen in their own process, and in the files that take `chainEnds` or `chainPasses` alone the daemon and its sessions run in the case's process and each read after the wait stands on the chain's end

## Nits

| What differs | Location |
|---|---|
| The two rows phase 6 added to `## Rule changes` and the two it added to `## Removes` stand below a blank line, so they are no rows of the table above them. `agentic pr-body` copies `## Removes`, and the pull request would show them as lines of bars. Take out the blank line before each pair and leave one after it | `frame/design.md:95`, `frame/design.md:194` |
| S12 says that the case reads "the timer set last before the first signal" and "the longest timer the close sets before its signal". The cases read the timer that ran out last before it, as `trail/phases/phase-6.md` *Departures and choices* says | `frame/design.md:69` |
| The row that drops "A bound for each wait over a chain that begins anew at each stage", since no wait came near its bound. Item 5f took that way for the waits it names | `frame/grounding.md:54` |
| The lines given for the case of `chain-stage-questions.test.ts` are 284 to 286, and it stands at 279 to 281. Those of "takes back no merge" are 219 to 221, and it stands at 222 to 224 | `trail/phases/phase-6.md` *Cases that drive another program* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck over phase 6 | `gaps.md` *Not verified*, row 8 | the orchestrator, from the first broad gate of this pull request |

## Probes

The first eight rows stood in a clone outside the repository, in one turn of the launcher.

| Command | Result |
|---|---|
| `chainEnds`, `chainPasses` and `ownStartEnded` over 16 chains of a stand-in client | As *Confirmations* says; each that ran out took 30 s |
| `chainEnds` over a chain that takes 12 s for each step | Ended by Vitest at 60 s, with the wait and its stage named |
| `headSorts` over six shapes of commit | Six ids that are git's own, and `git fsck --strict` printed nothing |
| `port-claims.test.ts`, with a chosen block not held | 3 failed, P1 among them |
| Six cases over a cut chain, with the daemon's own start left out | 6 failed, at 31 to 34 s |
| `chain-branch-name.test.ts` "is committed by the chain of the next daemon", with the commit of the name worded otherwise | Failed on the list of commits |
| `chain-judgments.test.ts`, three cases of a refused commit, with the refusal not stopping the chain; and "takes in a decision the person reversed", with no reversal read | 3 failed and 1 failed |
| `daemon-merge-pass.test.ts` "has the orchestrator rule on a question", with no question ruled on; and two cases with a push that pushes nothing | 1 failed and 2 failed |
| `git diff origin/release/next...HEAD -- apps/desktop/test`, read for a changed limit | None: one `STATE_MS` that was the default goes |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | One file and one line, judged above |
| `node scripts/documents-check.mjs` | Passed: 8 documents, each with its Korean twin |
