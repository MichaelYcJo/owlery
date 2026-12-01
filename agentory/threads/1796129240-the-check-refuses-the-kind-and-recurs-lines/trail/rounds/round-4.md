# Review round 4: 1796129240-the-check-refuses-the-kind-and-recurs-lines

```iadd
target: 6ef81cd8, fixes 0acd5274..6ef81cd8
```

This is the verifying round of the fix range `0acd5274..6ef81cd8`. The range holds two commits and no merge. `a0f18478` changes `gaps.md`, and `6ef81cd8` appends the close block of round 3. The range changes no path outside `agentory/threads/`. This was executed: `git diff --stat 0acd5274 6ef81cd8 -- ':(exclude)agentory/threads/'` printed nothing, and `git log --merges 0acd5274..HEAD` printed nothing. `origin/release/v0.3.2` still stands at `5e71528b`, which is the merge base of the target (executed, after `git fetch origin`: `git rev-parse origin/release/v0.3.2`, `git merge-base HEAD origin/release/v0.3.2`).

These facts were carried from rounds 1 to 3 and not re-established, since the range changes no code, test or workflow. H1 holds word for word in `pr-check/lib/fields.py`. The daemon's `record-blocks.ts` reads the same way as the Python reader. The four test files passed at `38e20b0f`, `apps/desktop/test/records-place-workflow.test.ts` among them. H2's lines are identical to those of `dcdc35b9`. Each `from:` of `## Rule changes` stands in its section. The `pr.md` quotes equal their cells. The deferral of round 1's finding 3 to #582 stands, and this round does not write it up again. These were re-established at this target: the close of round 3's finding against round 3's paste-ready fix, the memo's reader, the head's check over this work item's rounds, every change the branch made to `gaps.md`, and every record a later step acts on, each read to its end.

## Findings

None. This round found no defect in the fix range or in the records a later step acts on at this target.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: `gaps.md` `## Not verified` holds both rows again, each closed in place with the word `closed` and a second cell that says what closed it. The close's `answer:` claims the section is round 3's paste-ready fix. A `python3 -B -I` comparison of the section at this target with the fenced block of `round-3.md` printed `True` (executed). The finding's `evidence:` command, the plugin's `skills/verify/scripts/unverified_check.py` over this work item's `gaps.md`, printed "1 closing memos · 0 open · 2 closed · 0 unreadable" and exited 0 (executed). That is the count the `answer:` claims. The settle's `lib/gaps.py#open_record_rows` and the inspector both read this same table, so the directory is no longer kept for an unreadable record. The class the fix owes is every row the branch took out of a closing memo without the word `closed`. `git log -p origin/release/v0.3.2..HEAD` over this work item's `gaps.md`, which is the one memo the work item has, lists four commits (executed). `a03e66a` and `9c25ca3` add the rows. `1c65e246` takes both out, which was round 3's finding. `a0f18478` puts both back. Row 1's item text is unchanged. Row 2's item now reads "gave it before the fold of `885a9121`" in place of "gives it", and drops the sentence "It needs GitHub's runner, which the build's machine lacks." That is a rewording in place of the same item, which `skills/code-review/SKILL.md` *What the diff removes from a closing memo* allows. `## Not done` still holds `nothing`, the short form `skills/implement/SKILL.md` *4. The closing memo* gives a memo with nothing left. `git grep -n -A6 '^## Not verified' -- 'agentory/threads/*/gaps.md'` prints this memo alone, so no other committed memo is in the class (executed). That search covers the memos committed at this target only, which makes it a sample under contract rule 12.

What matched: the second cells, read against the records they cite. Row 1 cites the orchestrator's run at `3ec6936a` and `frame/plan.md:68`, which states that run and its exit. Round 3 ran that check again at `3ec6936a` and it exited 0. That fact is carried and was not re-run here. This round ran the head's own check at this target in its clone, `python3 -B -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2`. It exited 0, named only the gate record and the inspection as not yet written, and refused no `kind:` or `recurs:` line of rounds 1 to 3 (executed). Row 1's item asks for a run "after round 1", and `3ec6936a` is the commit of round 2's record, so it comes after round 1 (read). Row 2 cites `frame/plan.md` *Phases* row 2 (`frame/plan.md:37`). That row names `records-place-workflow.test.ts` as the item's run on the real path, and it calls the GitHub check "the orchestrator's observation of the release, ... and no run this work item owes". `trail/phases/phase-2.md` records the case's run at `75fa2e3d`, exit 0 (read; a claim that round 3 confirmed).

What matched: the records a later step acts on, read to their end at this target, and no sentence of them that the target contradicts. These were read: `routing.md`; `frame/design.md` *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes`; `frame/plan.md` *Alternatives considered*, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*; `frame/questions.md`; `gaps.md`; `changelog.md`; and `pr.md` (read). Only `gaps.md` changed in the range. The judgment on `Closes `#546`` at `frame/plan.md:66` cites `gaps.md` as a ground, and its second item says "no run this work item owes", which row 2's second cell now states as well. *Overlap with the release* still holds, since the release branch has not moved from `5e71528b`. Q1 stays open for the owner. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed.

What matched: the crafter's label of the suite stays honest. The range changes no path that the broad gate's `Check inputs` select (`:(exclude)agentory/threads/`), so the label `unverified` stands and its run is the orchestrator's (read).

This round leaves nothing open. Both runs on the real path that `gaps.md` names are closed. What comes due is the orchestrator's broad run, and then the inspector's spawn after it, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. This round ran no suite, because the range changes no path a test reads. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run |
| Whether this pull request may merge while its own `inspection` check refuses only its rounds' `kind:` lines | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/questions.md:13` | the owner |
| Phase 1's mutation runs, carried from round 1 as claims and not run again | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/trail/phases/phase-1.md:25-30` | the inspector, where it weighs them |

## Probes

| Command | Result |
|---|---|
| The plugin's `skills/verify/scripts/unverified_check.py agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md`, under `python3 -B -I`, in a `git clone --no-local` of the branch at `6ef81cd8` | exit 0; "1 closing memos · 0 open · 2 closed · 0 unreadable" |
| A `python3 -B -I` comparison of `gaps.md` `## Not verified` with the fenced block of round 3's finding 1 | `True` |
| `python3 -B -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2` in the same clone at `6ef81cd8` | exit 0. It names the gate record and the inspection as not yet written, and refuses no line of rounds 1 to 3 |
| `git log -p origin/release/v0.3.2..HEAD` over this work item's `gaps.md` | four commits; the only removal without `closed` is `1c65e246`, which `a0f18478` restores |
| `git diff --stat 0acd5274 6ef81cd8 -- ':(exclude)agentory/threads/'` | no output: the range changes no code, test or workflow |
