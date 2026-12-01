# Review round 3: 1796129240-the-check-refuses-the-kind-and-recurs-lines

```iadd
target: 0265501d, fixes 3ec6936a..0265501d
```

This is the verifying round of the fix range `3ec6936a..0265501d`. The range holds four commits and no merge. `885a9121` is the framer's fold of S8 and phase 2's *Verified by*. `42246823` is the orchestrator's rewrite of the judgment on `Closes `#546``, its quote in `pr.md` and a new row of *Judgments of the run*. `1c65e246` changes `gaps.md`, and `0265501d` appends the close block of round 2. The range changes `frame/design.md`, `frame/plan.md`, `gaps.md`, `pr.md` and `trail/rounds/round-2.md`, and no path outside `agentory/threads/`. This was executed: `git diff --stat 3ec6936a 0265501d -- ':(exclude)agentory/threads/'` printed nothing, and `git log --merges 3ec6936a..HEAD` printed nothing. `origin/release/v0.3.2` still stands at `5e71528b`, which is the merge base of the target (executed, after `git fetch origin`: `git rev-parse origin/release/v0.3.2`, `git merge-base HEAD origin/release/v0.3.2`).

These facts were carried from rounds 1 and 2 and not re-established, since the range changes no code, test or workflow. H1 holds word for word in `pr-check/lib/fields.py`. The daemon's `record-blocks.ts` reads the same way as the Python reader. The four test files passed at `38e20b0f`, `apps/desktop/test/records-place-workflow.test.ts` among them. H2's lines are identical to those of `dcdc35b9`. Each `from:` of `## Rule changes` stands in its section. The deferral of round 1's finding 3 to #582 stands, and this round does not write it up again. These were re-established at this target: the orchestrator's run of the head's check at `3ec6936a`, the check at this head, the `pr.md` quote against its cell, what the workflow case reads, the closing memo's reader, and every record a later step acts on, each read to its end.

## Findings

### 1. `gaps.md` takes its two `## Not verified` rows out instead of closing them, and the `nothing` left in their place is refused by the memo's reader

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md:5`
evidence: executed `git diff 3ec6936a 0265501d -- agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md`, the plugin's `python3 -B -I skills/verify/scripts/unverified_check.py agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md` at the worktree's top, `git grep -n -A3 '^## Not verified' -- 'agentory/threads/*/gaps.md'`; read the plugin's `skills/implement/SKILL.md:474-499`, `skills/code-review/SKILL.md` *What the diff removes from a closing memo*, `lib/gaps.py#parse_section`, `lib/gaps.py#open_record_rows`, `lib/items.py#NEAR_NOTHING`, `skills/settle/rule-changes.md:47-54`, `skills/settle/scripts/settle.py:112-121`, `agents/inspector.md:126-133`
regression: round-2#1
```

Why it matters: the unit is the `## Not verified` section of `gaps.md`, which the fix commit `1c65e246` changed. The frame, after the fold of `885a9121`, makes the second *Done when* item's run on the real path the workflow case, which phase 2 ran at `75fa2e3d`. That leaves the two rows with an answer each, and round 2's finding said "`gaps.md:8` is then closed by that case's run at `75fa2e3d`". The fix deleted both rows and wrote a bare `nothing` instead. The defect comes from that deletion, not from the fold.

Two rules of the plugin are broken here. First, `skills/implement/SKILL.md:484-485` says "An item is closed by marking it, never by deleting it: the Item cell opens with the word `closed`, lower case, then the item". `skills/code-review/SKILL.md` *What the diff removes from a closing memo* makes "a row or a memo that left without the word `closed`" a finding. The diff of `gaps.md` over the range removes both rows, and no line it adds carries either item. Second, the section's one shape is "a `| Item | Who must answer |` table, or alone the no-change block", which is `- nothing` with an optional `why:` field (`skills/implement/SKILL.md:474-482`, `skills/settle/rule-changes.md:47-54`). A bare `nothing` is neither. `lib/items.py#NEAR_NOTHING` matches it as a line that "opens like the block and is not it", so `lib/gaps.py#parse_section` reads it as prose.

The readers that act on the memo now do something wrong:

- `agentic unverified` exits 1 on it. It printed "1 closing memos · 0 open · 0 closed · 1 unreadable", then `gaps.md:5  expected `| Item | Who must answer |`, found prose. ... Not read: `nothing` opens like the block `- nothing` with `  why: <reason>` and is not it, so it was read as prose`, then "This is not a report of zero open items" (executed).
- `agentic settle --apply` keeps the directory at the release's settle. `lib/gaps.py#open_record_rows` hands the refusal on as the entry "cannot be read", and `settle.py:116-118` says "A directory whose record still holds an open row, or one that cannot be read, is kept".
- The inspector reads the closed rows of `## Not verified` for what the orchestrator names in each (`agents/inspector.md:126-130`). With the rows gone, the orchestrator's run of the head's check at `3ec6936a` stands only in a row of *Judgments of the run* (`frame/plan.md:68`), and the memo shows no row this work item owed or closed.

The commit's own message says it closes the rows: "close the rows of #546's closing memo that no longer stand as a run it owes". The close's `answer:` says "both rows are removed and the section reads 'nothing'". The two claims disagree, and the diff holds the `answer:`. `git grep -n -A3 '^## Not verified'` over every committed `gaps.md` prints this memo alone, so no other memo of the tree holds the same spelling (executed). That search covers the bare spelling at the tree's HEAD only, which makes it a sample under contract rule 12.

Both answers this round confirmed stand behind the closed rows below. The orchestrator's run at `3ec6936a` was run again in this round's clone and exited 0 (*Probes*). The workflow case reads the workflow in the tree, as the second row's answer says (`apps/desktop/test/records-place-workflow.test.ts:276-288`, read). The fix is `gaps.md` alone, the orchestrator's as the party that closes the memo's rows. The `answer:` of round 2's close is that pass's record and is not rewritten. The `## Not verified` section becomes:

```markdown
## Not verified

| Item | Who must answer |
|---|---|
| closed Phase 1's run of the check over this work item's own round records: `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/<the release branch>` at the branch's head after round 1, without `--post`, as `frame/plan.md` *Phases* row 1 *Verified by* gives it. It needs round records a proofer writes, and the crafter's build comes before any. | the orchestrator's run of `python3 -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2` at `3ec6936a`, which exited 0 and refused no round's `kind:` or `recurs:` line (`frame/plan.md` *Judgments of the run*, the row of the fold after round 2) |
| closed Phase 2's second *Done when* item on the real path: the `inspection` check of the first pull request into the release branch that runs after this work merges, whose round records hold a `kind:` line, clones the release branch and names no `kind:` or `recurs:` line, read with `gh pr checks`, as `frame/plan.md` *Phases* row 2 *Verified by* gave it before the fold of `885a9121`. | no run this work item owes since the fold of `885a9121`: the item's run on the real path is `apps/desktop/test/records-place-workflow.test.ts`, which reads `.github/workflows/owlery-inspection.yml` in the tree and which phase 2 ran at `75fa2e3d`, exit 0 (`frame/plan.md` *Phases* row 2) |
```

```iadd
verdict: fixed a0f18478
answer: `gaps.md` `## Not verified` holds its two rows again, each opening with `closed` and its second cell saying what closed it, as the round's paste-ready fix gives them. Row 1 is closed by the orchestrator's run of the head's check at `3ec6936a`, exit 0, which refused no round's `kind:` or `recurs:` line. Row 2 is no run this work item owes since the fold `885a9121`, and its run on the real path is `records-place-workflow.test.ts`, which phase 2 ran at `75fa2e3d`, exit 0. The finding's `location:` is `gaps.md`, which this commit changes. The finding's `evidence:` command `python3 -B -I skills/verify/scripts/unverified_check.py <work item>/gaps.md` was run again after the fix and printed "0 open, 2 closed, 0 unreadable", exit 0; `agentic unverified` over the same file exited 0. The other command, `git grep -n -A3 '^## Not verified' -- 'agentory/threads/*/gaps.md'`, lists the memo's section, and no other memo holds the bare spelling.
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: no row of the work item's records still gives a party a run that can only be made after this pull request merges. The fold of `885a9121` changes S8's *Verifiable how* (`frame/design.md:71`) and phase 2's *Verified by* (`frame/plan.md:37`), so the second *Done when* item's run on the real path is the workflow case. The GitHub check after the merge is now "the orchestrator's observation of the release, ... and no run this work item owes" (read). This is the finding's own second reading, and it fits the issue's item, which states the workflow's clone and the pin's move in one change (executed, `gh issue view 546`). The case reads the workflow in the tree, not a copy: `records-place-workflow.test.ts:287` compares `readFileSync(join(top, WORKFLOW))` with `workflowText(version)` of `apps/desktop/package.json` (read). The judgment at `frame/plan.md:66` is rewritten in place, and `pr.md:5` quotes its `Judgment` cell character for character (executed, the probe in *Probes*). The finding's `evidence:` command, `git grep -n -F "GitHub's runner"` over the work item outside `trail/`, was run again at this target. It prints `frame/design.md:78` alone, H2's *Read by*, which gives the run to nobody. Searches on "gh pr checks", "next pull request", "first pull request into the release branch" and "observation of the release" print only `frame/plan.md:37`, `:66`, `:68` and `pr.md:5`, each of which states the fold (executed). The fix replaced how the second item is verified, a run on GitHub, with a case that reads the tree. What the GitHub run would also have shown, that GitHub takes the workflow from the merge commit, is a fact of the design's *Grounding* that the frame states as "nobody's probe", and the fold keeps it as the orchestrator's observation of the release. The way `1c65e246` took the rows out of `gaps.md` is finding 1 of this round, a defect the fix pass introduced in that unit, and it leaves the substance of this close standing.

What matched: the orchestrator's claim at `frame/plan.md:68` that the head's check over this work item's own rounds "at `3ec6936a`, exited 0 and refused no round's `kind:` or `recurs:` line". In this round's clone, `python3 -B -I pr-check/skills/code-review/scripts/chain_check.py --baseline 5e71528b` at `3ec6936a` exited 0. It named round 2's finding 1 as open, which it was at that commit, along with the gate record and the inspection as not yet written, and no `kind:` or `recurs:` line. At `0265501d` it exited 0, naming only the gate record and the inspection (executed).

What matched: the records a later step acts on, read to their end at this target, and apart from finding 1 no sentence of them that the target contradicts. These were read: `routing.md`; `frame/design.md` *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes`; `frame/plan.md` *Alternatives considered*, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*; `frame/questions.md`; `gaps.md`; `changelog.md`; and `pr.md` (read). *Overlap with the release* still holds, since the release branch has not moved from `5e71528b`. Q1 stays open for the owner, and its "Yes" option's first run, the head's own check at the head, is the run confirmed above. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. The repository holds no pull request template and no contribution guide, as round 2 found.

What matched: the crafter's label of the suite stays honest. The range changes no path that the broad gate's `Check inputs` select (`:(exclude)agentory/threads/`), so the label `unverified` stands and its run is the orchestrator's (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. This round ran no suite, because the range changes no path a test reads. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run once finding 1 is closed |
| Whether this pull request may merge while its own `inspection` check refuses only its rounds' `kind:` lines | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/questions.md:13` | the owner |
| Phase 1's mutation runs, carried from round 1 as claims and not run again | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/trail/phases/phase-1.md:25-30` | the inspector, where it weighs them |

## Probes

| Command | Result |
|---|---|
| The plugin's `skills/verify/scripts/unverified_check.py agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md`, under `python3 -B -I`, at the worktree's top | exit 1; "1 closing memos · 0 open · 0 closed · 1 unreadable", refused at `gaps.md:5` as prose that opens like the block `- nothing` and is not it |
| `python3 -B -I pr-check/skills/code-review/scripts/chain_check.py --baseline 5e71528b` in a `git clone --no-local` of the branch, at `3ec6936a` and at `0265501d` | exit 0 at both. At `3ec6936a` it names round 2's finding 1 as open and the gate record and the inspection as not written. At `0265501d` it names the gate record and the inspection alone. Neither names a `kind:` or `recurs:` line |
| A `python3 -B -I` comparison of the `Judgment` cell of the close row in `frame/plan.md` with the quote in `pr.md` | one quote found, equal to the cell: `True` |
| `git diff --stat 3ec6936a 0265501d -- ':(exclude)agentory/threads/'` | no output: the range changes no code, test or workflow |
| The plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2 --root <worktree> --worktree`, with this record in the worktree | exit 0. It refuses this record's finding 1 as open, which the fix pass closes, and names the gate record and the inspection as not yet written. It prints no notice at `frame/design.md` and no line for a `File length` key, which `agentory/config.json` does not hold |
| The head's `pr-check/lib/fields.py` `read` over this record with `fields.ROUND_RECORD` | 3 blocks, no refusal, no notice |
