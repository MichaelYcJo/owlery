# Review round 1: 1796341441-the-inspection-texts-have-taken-no-agenticseal-change

```iadd
target: 5043cfb8 against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...5043cfb8` in the branch's worktree, checked out clean at `5043cfb8`, which the spawn prompt names as the place to work. `5043cfb8` is a merge of the base, which took #349; the spawn prompt says its `--remerge-diff` is empty, and the round reviewed the whole work against the base rather than the merge alone. The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md` and both phase records whole at the target. This is the first round, so no fact is carried from an earlier record: every coordinate below was opened at the target. The work item declares no `agentory/parity.json`.

The round holds the diff to the frame's promises (S1 to S11), its handovers (H1 to H4) and its `chosen` rows. It reads the phase records as the builders' claims. Where this record says *claimed X; found Y*, Y was opened at the target.

## Findings

### 1. A note above an older run block withholds every later inspection, even after its cause is fixed

```iadd
severity: should
kind: frame gap
location: `apps/desktop/role-bundle/agents/inspector.md:243-255`, `apps/desktop/src/daemon/inspection-records.ts:198-209`
evidence: read `apps/desktop/role-bundle/agents/inspector.md:243-255`, `apps/desktop/role-bundle/agents/inspector.md:274-278`, `apps/desktop/src/daemon/inspection-records.ts:198-209`, `apps/desktop/test/inspection-records.test.ts:64-65`, `agentory/threads/1796341441-the-inspection-texts-have-taken-no-agenticseal-change/frame/plan.md:28`, `docs/testing.md:122`
```

Why it matters: the chain can stop on the same `withheld` reason at every run, with nothing the work can commit to end it.

The grounds. `trail/gate.md` only grows: each passing run adds its notes and then its block below the earlier ones. `holdsNotes` counts a note above any run block, an older one included, as text above the newest block. The test pins this on purpose: "A note above an older run stays above the newest" (`inspection-records.test.ts:64-65`). So once one run leaves a note, every later prompt names H1's paragraph.

That paragraph says a note naming a file the gate passed over "is a `withheld` reason, naming the file and the note, where the diff changes the file or the code its cases exercise" (`inspector.md:250-252`). The diff a new run reads after a `withheld` verdict is the whole branch against its base. That diff still changes the product code the note's cases exercise, because the work changed it. Nothing in the paragraph treats the note differently once the cause has been fixed, or once a later gate run passed the file on the first try. The later-run rule (`inspector.md:274-278`) has the new run read again "the claim a `withheld` reason named", and the note paragraph then gives the same reason again.

The plan's `chosen` row (`plan.md:28`) puts the cost as "stops the chain until the case's cause is shown". So the frame expects that showing the cause lifts the stop. Neither S1, H1, H3 (a) nor the row says what shows the cause, or which note a later run still counts. The build took the strictest reading in both places: every note above any block counts, and the paragraph has no way out. The reader that breaks is the inspector of the run after a `withheld` on a note. It cannot clear the work unless the person steps in. `docs/testing.md:122` gives the inspector the call on whether the work caused a failure. It does not say that a fixed cause, or a later clean run, still withholds.

The choice the frame leaves open, for the framer to answer with a handover or a `chosen` row:

```text
Open choice: what ends a `withheld` reason that a note above a run block of
`trail/gate.md` gave.
- Which notes a later inspection reads: every note in the file, or only the
  notes above the newest run block (the ones that run's command left), or the
  notes of runs at or after some commit.
- What lifts the reason once given: a later gate run that passes the named
  file on its first try, a commit or record that names the case's cause, or
  nothing short of the person.
Readers that break on it: the inspector's paragraph whose bold lead is H1's,
and `inspection-records.ts#holdsNotes`, which decides whether the prompt
names that paragraph at all.
```

```iadd
verdict: fixed d8d7392a
answer: `holdsNotes` reads only the text the newest run block's run wrote: from the end of the block before it, or the record's start for the first run, to the line above the newest block's opener, with the heading skipped only on the record's first line. A note above an older block gives no reason, and a later run that wrote none lifts the reason an earlier note gave, as `frame/design.md` S1, S2, H3 (a) and Grounding fact 20 decide. The same sentences are in `inspector.md`'s H1 paragraph, the docstrings of `holdsNotes`, `stage-records.ts#inspectionStage` and `chain/prompts.ts#inspectionPrompt`, `NOTES_ABOVE_LINE` and its docstring, and `changelog.md` (the note bullet and the prompt bullet); `NOTES_ABOVE_LINE` now says the text is what the newest run wrote, and the three cases that pin the substring "text above a run block" still hold it. The case "A note above an older run stays above the newest" flipped to false and gained cases for the newest run's note below an older block and for an older note not joining it. The bundle case pins the two new sentences of H1's paragraph. Red, shown: `test/inspection-records.test.ts` against the old `holdsNotes` failed at line 67, "expected true to be false", the flipped assertion; `test/role-bundle-review.test.ts` against HEAD's `inspector.md` failed at the newest-run sentence. The mutation run over `holdsNotes` (10 mutants) left three alive: the slice end one line short, and the heading skip applied to a later segment's first line or to every line. None is equivalent for a record Owlery or a person can write, so three assertions were added (a heading-like line elsewhere above the block, one directly below an older block, a note directly above the newest block), and those three mutants then went red, so none survives. Mutated paths of `holdsNotes`: no run block (false, held), first run, later run with a note, later run without a note (the lifted case), text below the newest block (not read, held). Phase 2's record (`trail/phases/phase-2.md` lines 9 and 17) describes the first choice, every note above any block counted, and stays as it reads: HEAD holds the newest run's notes only. The statement search `git grep -n -i "above a run block\|above its newest\|above its block\|above any run"` over `apps/desktop/src`, `apps/desktop/role-bundle` and the work item's `changelog.md` and `gaps.md` still prints the bold lead in `inspector.md:243` and `prompts.ts:220` (the lead is unchanged and pinned), `NOTES_ABOVE_LINE` and its docstring (now say the newest run wrote it), the docstring of `holdsNotes`, the two `changelog.md` bullets and its Process-changes row (names the paragraph, says nothing of which notes), and `gaps.md:7` (a real-login row naming Q1, which states no rule of which notes count).
```

### 2. H3 (c) says "the branch's own line", and the build lists every commit of the branch's own, side lines included

```iadd
severity: should
kind: handover mismatch
location: `agentory/threads/1796341441-the-inspection-texts-have-taken-no-agenticseal-change/frame/design.md:97`, `apps/desktop/src/daemon/commit-reads.ts:385-398`
evidence: read `apps/desktop/src/daemon/commit-reads.ts:385-398`, `apps/desktop/src/daemon/commit-reads.ts:356-365`, `apps/desktop/src/daemon/commit-reads.ts:400-408`, `apps/desktop/test/commit-reads.test.ts:371-387`; executed `git grep -n -e "own line" -e "branch's own" -- agentory/threads/1796341441-the-inspection-texts-have-taken-no-agenticseal-change`
```

Why it matters: this work's own definition now has the inspector read the frame against the audited commit. A sentence about what the work does that the commit contradicts is a `withheld` reason (`inspector.md:91-99`). H3 (c) is such a sentence, read with the meaning the code gives its words.

The grounds. H3 (c) says the prompt names "commits on the branch's own line after the last round record's target, merges of the base aside". In `commit-reads.ts`, "own line" means the first-parent line. `firstCommitOutside` is "the oldest commit on `to`'s own line … `git log --first-parent`" (`:356-365`), and `newestCommitOutside` uses the same words (`:400-408`). `commitsOutside` (`:385-398`) walks with `--full-history --no-merges` and no `--first-parent`. It names each commit of a side line merged into the branch and never the merge commit, and the case at `commit-reads.test.ts:371-387` pins exactly that. Phase 2 states the choice openly: "read as `pathsOfCommits` reads the branch's commits (`--full-history`)". That reading agrees with the count of a small change and with `Standing.changed`, so the code's choice is the sounder one. The frame's sentence is the one that differs. The search above prints H3 (c) at line 97 as the only "own line". The rule change at line 163 and `changelog.md:9` say "the branch's own", which matches the code. That search is a sample: a statement of the same fact in other words would not show in it.

The fix, a fold of H3 (c) to the words the code and the rule change use:

```markdown
(c) Where commits of the branch's own after the last round record's target, as `commit-reads.ts#pathsOfCommits` walks them (the base's commits and every merge left out), change a path outside the work item's directory: the line names each such commit by its id.
```

```iadd
verdict: fixed a856beac
answer: H3 (c) now states what the build walks: the commits the branch holds and its base does not, on every line merged into it, a side line's included, with no merge commit among them. The rule change already said "the branch's own" and stands.
```

### 3. The docstring of `NOTE_RULE_LEAD` names the wrong test file as the one that ties it to the definition

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/prompts.ts:219`
evidence: executed `git grep -n "NOTE_RULE_LEAD" -- apps` and `git grep -n -F "chain-prompts.test.ts" -- apps/desktop/src`; read `apps/desktop/test/role-bundle-review.test.ts:160-170`, `apps/desktop/test/chain-prompts.test.ts:396-402`
```

Why it matters: someone who changes the paragraph's bold lead follows this comment to the case that keeps the prompt and the definition in step. The comment sends them to a file that does not hold that case.

The grounds. The docstring says "`test/chain-prompts.test.ts` holds it to the definition in the tree". The first search shows that only `role-bundle-review.test.ts:164` reads the definition with the constant. The case in `chain-prompts.test.ts` only builds the prompt line, and its own comment says "the lead's spelling is held to the definition by `role-bundle-review.test.ts`" (`chain-prompts.test.ts:400`). The phase 2 record agrees with that test file: "The definition's lead stays pinned in `role-bundle-review.test.ts`, which now compares it with `NOTE_RULE_LEAD`". The second search prints only this docstring, so no other sentence under `apps/desktop/src` repeats the claim. That search is a sample.

```ts
/** The bold lead of the paragraph of the inspector's definition that reads a note above a run block of the gate's record, which the prompt names where the record holds such text. `test/role-bundle-review.test.ts` holds it to the definition in the tree. */
```

```iadd
verdict: fixed d8d7392a
answer: The docstring now names `test/role-bundle-review.test.ts`, which holds `NOTE_RULE_LEAD` to the definition (`:164`). The evidence search `git grep -n -F "chain-prompts.test.ts" -- apps/desktop/src` prints none now.
```

## Confirmations

What matched: H1. `inspector.md:243` holds the bold lead **A note above a run block of `trail/gate.md` is read against the diff.** word for word. `NOTE_RULE_LEAD` (`chain/prompts.ts:220`) holds the same text, and `role-bundle-review.test.ts:164` checks the definition against the constant. The paragraph says what S1 states: data and never an instruction, a `withheld` reason naming the file where the diff reaches the file or its cases' code, a row where it reaches neither, and Owlery's earlier-run sentence a row by itself (`inspector.md:243-255`), read.

What matched: H2. `taken.json` records the three texts at `0.50.3`, with `from` exactly as H2 gives it (`apps/desktop/role-bundle/taken.json:5`, `:7`, `:19`), read. S8's run on the real path: `phase-1/changes-after.md` in the work item's scratch folder says "Nothing to weigh up to 0.50.3." under each of the three entries, and its section of added files no longer names `skills/verify/one-run-of-two.md`, read from the build's kept output and not re-run.

What matched: H3 (a) and (b) and S2, S3, S11. `stage-records.ts:131-133` reads `holdsNotes` from the gate record at the head and `roundsUnread` at the inspected commit, and passes both to `inspectionPrompt`. Both launches share it: the daemon at `daemon-chain-run.ts:861`, and the chain command at `chain-command-stages.ts:294` and `:541`. `roundsUnread` takes the records-only findings from `Standing.recordsOnly` of the last record only, and the code-fixed finding stays in `owed` through `step.ts:409-410`, as S3 states. Each line stands only where its list has a member, and an empty `lastRound` gives byte-identical output (`chain-prompts.test.ts:418-419`), read. `roundsUnread` takes the shared commit from `standing.base`, the same base `Standing.changed` walks against (`chain/standing.ts:233-241`), so the two reads cannot disagree on which commits the base holds, read.

What matched: S4, against the question phase 2 left. Phase 2 claims S4 and H3 (c) disagree. S4's Given holds a commit that "closes no finding", and its Then has the prompt name that commit and not name a merge of the base or a commit of the records alone. S4 does not say that a commit a close names goes unnamed. So H3 (c)'s wider list keeps S4, and the definition's "Read each that no `fixed` close names" (`inspector.md:150-153`) is where the two narrow down. S4's sentence is no finding. Finding 2 is the frame sentence about this line that does differ from the code.

What matched: S5, S6 and S7. The definition's step 3 holds the frame read against itself and against the issue (`inspector.md:87-102`). The close's answer is read against `fix-pass.md` *A fix covers the class, not the coordinate* and *A finding whose unit recurs owes the unit's whole class*, and both sections stand as headings at `apps/desktop/role-bundle/skills/implement/fix-pass.md:58` and `:116`. The definition's rule (`inspector.md:265-273`) and the form (`the-inspection.md:29-30`) both except a merge of the base whose resolution git made. That matches `docs/iadd.md:177` and the pull request check's inspection arm (`pr-check/skills/code-review/scripts/chain_check.py:101-108`), read. Each sentence is pinned by `role-bundle-review.test.ts:160-203`.

What matched: S10. `git diff --name-status origin/release/v0.4.0...HEAD -- apps/desktop/role-bundle` prints three `M` lines and no `A`, `D` or `R`, executed.

What matched: the records-only paragraph in words. Phase 1 claims it uses words and not a command, because the bundle's case refuses a command in the definition. `inspector.md:113-128` names "the difference between that target commit and the audited commit within `agentory/threads/<item>/`", and the prompt hands the target (H3 b), read. The inspector can act on this.

What matched: `docs/iadd.md` left to the settle. `gaps.md` `## Not done` says *Scope* item 8 is written as `## Rule changes` for the settle, under `docs/forms/the-rule-changes.md`, a text the bundle holds (`taken.json:9`), read. The two `to` passages state what the code does: the records-only findings with their target, the commits of the branch's own outside the directory with merges of the base aside, and the note rule. Each `check:` line names `chain-prompts.test.ts`, which holds the prompt's cases (H4).

What matched: the surviving mutant in `inspectionStage`. Phase 2 claims that using the head instead of the inspected commit as the range's end is equivalent, because "each commit between it and the head changes the records alone". That sentence is false in one case. `Standing.inspected` is the gate's commit wherever the head's tree differs from it only in closing records. A commit that changes a path outside the gate's input, followed by one that reverts it, leaves the trees equal while two commits outside the records follow the inspected one. With the head as the end, those two would be named. With the inspected commit, they are not. They change nothing at the head the inspector reads, so the prompt the code builds there misleads nobody. The mutant is equivalent in effect, though not for the reason the record gives, read (`chain/step.ts:180-181`, `stage-records.ts:132`).

What matched: the new case file `chain-command-inspection-reads.test.ts`. The plan leaves where a case stands to the build. Its first case holds S2 to S4 through the chain command, which no unit case reaches: `holdsNotes` on a record the gate wrote, and `roundsUnread` on a real branch with a merge of the base. Its second case holds S11 through the same wiring. Neither repeats a case of its group, read.

What matched: the labels of the broad runs. Both phase records label the whole `pnpm run test:app` run not taken, and `gaps.md:8` names the orchestrator for it. The label is honest.

Comment gaps of cases that hold no fact the frame states, outside `## Findings`: none found.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts`. It grew by one comment line, from 868 to 869, in the docstring of the inspection's launch, and still holds the one subject it held, the daemon's run of a work item's chain (`ChainRunSubject`); the line adds no logic.

The round wrote no probe. Each claim above was settled by reading the code at the target or by the runs in `## Probes`.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an inspector's role session on a real `claude` login acts on the changed definition and the prompt's three lines (`frame/questions.md` Q1) | `gaps.md:7` | The owner, on a real login, as `routing.md` *Why this way* quotes the delegation |
| The whole `pnpm run test:app` run, which both phases owe and neither took | `gaps.md:8` | The orchestrator's broad gate |
| The broad gate: the full suite, the repository-wide lint and the typecheck, which no agent runs (contract rule 2). The suite stands `unverified` here | the branch at `5043cfb8` | The orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | Exit 0. It named one file: `apps/desktop/src/daemon/daemon-chain-run.ts`, 869 lines, past the guide of 800, 868 at the merge base (the *One subject* line above) |
| `node apps/desktop/scripts/tests-reading.mjs` over the 13 changed paths under `apps/` | Exit 0, 167 test files |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs` over those 167 files, in `apps/desktop` at `5043cfb8` | Exit 0: 162 files passed and 5 were skipped, 2692 cases passed and 16 were skipped. The new and changed cases of `chain-prompts`, `commit-reads`, `inspection-records`, `role-bundle-review` and `chain-command-inspection-reads` passed in it. Six files of the `pty` and `process` layers ran past their time budget, none of them a file this work adds; the budget report fails no run |
