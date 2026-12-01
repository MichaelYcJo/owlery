# Review round 2: 1796129240-the-check-refuses-the-kind-and-recurs-lines

```iadd
target: 5b1339f8, fixes 38e20b0f..5b1339f8
```

This is the verifying round of the fix range `38e20b0f..5b1339f8`. The range holds five commits and no merge: the record of round 1 itself (`3081c3d6`, the round's own text and not a fix), the close judgment and its quote (`17f16c09`), the framer's fold of *Scope* item 3 (`8bb1af35`), the judgment row of the fold and the deferral (`b340478f`), and the close blocks of round 1 (`5b1339f8`). The range changes `frame/design.md`, `frame/plan.md`, `pr.md` and `trail/rounds/round-1.md`, and no path outside `agentory/threads/` (executed: `git diff --stat 38e20b0f HEAD -- ':(exclude)agentory/threads/'` printed nothing; `git log --merges 38e20b0f..HEAD` printed nothing). `origin/release/v0.3.2` still stands at `5e71528b`, the cut `routing.md` names and the merge base of the target, and no tag `v0.3.2` exists (executed: `git ls-remote origin refs/tags/v0.3.2 refs/heads/release/v0.3.2`, `git merge-base HEAD origin/release/v0.3.2`).

Carried from round 1 and not re-established, since the range changes no code, test or workflow: H1 word for word in `pr-check/lib/fields.py` against AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK`; the parity of the daemon's `record-blocks.ts` with the Python reader over 164 texts; the run of the four test files; H2's lines against `dcdc35b9`; and each `from:` of `## Rule changes` standing in its section. Re-established at this target: the head's reader over every round record committed in this repository's history and the plugin's, this work item's `round-1.md` with its close blocks among them; the `pr.md` quote against the plan's row; the workflow's pin and the app's version; the issue #582 and its milestone; and every record a later step acts on, read to its end.

## Findings

### 1. `gaps.md` gives the orchestrator a run that can only be made after this pull request merges, so the inspector withholds on the open row, and the new close judgment rests on it

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md:8`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/questions.md`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:37`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:66`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/pr.md:5`
evidence: read `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md:8`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:37`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md:66`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/questions.md:13`, the plugin's `agents/inspector.md:126-133`, `skills/implement/orchestration.md:50-76`, `skills/code-review/gate-to-pull-request.md:93-100`, `agents/framer.md:303-310`, `skills/implement/SKILL.md:378-386`; executed `git grep -n -F "GitHub's runner" HEAD -- agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines ':(exclude)agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/trail/'`
```

Why it matters: `gaps.md:8` holds the second *Done when* item's run on the real path, the `inspection` check of the first pull request into the release branch that runs after this work merges, and names "the orchestrator, as `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has it take the run and close this row". That order places the runs on the real path before the preflight, the broad run, the body and the inspector's spawn (the plugin's `skills/implement/orchestration.md:50-76`, `skills/code-review/gate-to-pull-request.md:93-100`). This run cannot be made then: it needs this pull request merged, and the merge comes after the inspection. So the orchestrator, acting on the row, can neither take the run nor close the row before it spawns the inspector. The inspector, acting on the row, withholds: the plugin's `agents/inspector.md:126-133` says "A row that stands open is a `withheld` reason naming it, except a row that names a person for a run whose platform the orchestrator's machine lacks too, which `frame/questions.md` holds as that person's row". The row names the orchestrator, and `frame/questions.md` holds no such row (Q1 asks about the merge). The inspector's withhold sends the work item back to the same open row, and no party in the chain can close it.

The plugin has a home for such a run. `agents/framer.md:303-310`: "Where the run needs a platform your own environment lacks too, the frame also holds it as a row of `frame/questions.md` that `a person` answers, with that reason". `frame/plan.md:37` says the run "needs GitHub's runner, which the build's machine lacks, so the orchestrator takes it". Before the inspection, no machine of the run has that runner over this work merged, the orchestrator's included.

This round reads the defect now because of the fix range. The close judgment `17f16c09` wrote at `frame/plan.md:66`, which `pr.md:5` quotes, says that "`gaps.md` `## Not verified` names it for the orchestrator, and the close does not wait on it". That reading of the issue's close holds by `docs/roadmap.md:109`, but the inspection does wait on the row. Round 1 listed the run under `## Not judged` for the orchestrator and named no finding, so the close of round 1's finding 1 is confirmed below, and this finding is new work in a row phase 2 wrote. It takes no `regression:` or `reopens:` line.

The command on `evidence:` printed five places that state the run and its party: `frame/design.md:78` (H2's *Read by*, which names GitHub's runner as a reader and gives the run to nobody, so it stays), `frame/plan.md:37`, `frame/plan.md:66`, `gaps.md:8` and `pr.md:5`. A search on the words is a sample under contract rules 12 and 19, since a statement in other words escapes it. The fix below covers the four places that give the run a party. The row of `frame/questions.md` and the phrase in `frame/plan.md:37` are the framer's fold. The judgment row and `pr.md` are the orchestrator's. `gaps.md` is the orchestrator's, as the party that closes its rows.

A new row of `frame/questions.md`, after Q1:

```markdown
| Q2 | Does the `inspection` check of the first pull request into the release branch that runs after this work merges, whose round records hold a `kind:` line, clone the release branch and name no `kind:` or `recurs:` line? It is the second *Done when* item's run on the real path (`frame/plan.md` *Phases* row 2), read with `gh pr checks`. It needs GitHub's runner over this work merged, and no machine of the run has that before the inspection, which `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* places after the runs on the real path. | a person | **Yes**: the person closes `gaps.md`'s row, naming that pull request and the commit its check ran at. **No**: the check of the release branch refuses a `kind:` or `recurs:` line, and the person files an issue for it. | Yes, on `apps/desktop/test/records-place-workflow.test.ts` at `75fa2e3d`, which holds the workflow to the text written for the version, and on this branch's `pr-check/` reaching the release branch at the merge. | open |
```

`gaps.md:8`, the `Who must answer` cell:

```markdown
| the owner, by `frame/questions.md` Q2: the run needs GitHub's runner over this work merged, which no machine of the run has before the inspection |
```

`frame/plan.md:37`, in the *Verified by* cell, the sentence "The second *Done when* item's run on the real path needs GitHub's runner, which the build's machine lacks, so the orchestrator takes it." becomes:

```markdown
The second *Done when* item's run on the real path needs GitHub's runner over this work merged, which no machine of the run has before the inspection, so `frame/questions.md` Q2 holds it for a person.
```

`frame/plan.md:66`, in the `Judgment` cell, "`gaps.md` `## Not verified` names it for the orchestrator, and the close does not wait on it" becomes the text below. `pr.md:5` then quotes the new cell. `pr.md` also quotes Q2's row for the person to overturn, as the plugin's `skills/implement/SKILL.md:378-386` has it for a row a person answers.

```markdown
`gaps.md` `## Not verified` names it for the owner, by `frame/questions.md` Q2, and the close does not wait on it
```

The other reading the orchestrator may take: the framer folds phase 2's *Verified by* so that the second item's run on the real path is `apps/desktop/test/records-place-workflow.test.ts`, the case that reads the workflow file in the tree. That fits `agents/framer.md`'s "Where a promise is what a file of the tree states, its run on the real path is a case that reads that file in the tree", and the judgment at `frame/plan.md:66` already reads the item as naming the pin and the change, not a run. `gaps.md:8` is then closed by that case's run at `75fa2e3d`, and the run on GitHub becomes an after-merge read in the orchestrator's report, recorded nowhere a party acts on. Either reading ends with no row open that no party can close before the inspection.

```iadd
verdict: fixed 1c65e246
location: `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/plan.md`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/design.md`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md`, `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/pr.md`
answer: The orchestrator took the finding's other reading: the second *Done when* item's run on the real path is `apps/desktop/test/records-place-workflow.test.ts`, which phase 2 ran at `75fa2e3d` and which exited 0. The framer folded that into `frame/design.md` and `frame/plan.md` in `885a9121`, and the orchestrator rewrote the judgment row of `frame/plan.md` and the quote in `pr.md` in `42246823`. This commit, `1c65e246`, brings `gaps.md` `## Not verified` to it: both rows are removed and the section reads "nothing". The row on phase 1's check over the work item's own rounds is answered by the orchestrator's run of `python3 -I pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2` at `3ec6936a`, exit 0, which refused no round's `kind:` or `recurs:` line (`frame/plan.md` *Judgments of the run*, the newest row). The row on the second item's run on GitHub no longer stands as a run this work item owes. The finding's `evidence:` command, `git grep -n -F "GitHub's runner" HEAD -- <the work item> ':(exclude)<the work item>/trail/'`, was run again at this head and prints one place, `frame/design.md:78`, H2's *Read by*, which names GitHub's runner as a reader and gives the run to nobody, so it stands. No place gives the run to a party any more.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: `frame/plan.md:66` is a row of *Judgments of the run* that decides whether the pull request closes `#546`. It reads each of the three *Done when* items of `gh issue view 546` (executed), as `docs/roadmap.md:109` asks, and its grounds cite round 1's finding 1. `pr.md:1` keeps `Closes `#546``, and `pr.md:5` quotes the row's `Judgment` cell. The probe in *Probes* compared the quote with the cell and found them equal, character for character (executed). The row's claim that the head's reader refused no round record this repository has committed holds at this target too. The probe read 125 records from `git log --all`, this work item's own `round-1.md` with its three close blocks, and the plugin's 32, and refused none (executed). The claim that at the merge the workflow clones `v0.3.2`, then `release/v0.3.2`, holds: `.github/workflows/owlery-inspection.yml:33-38` and `apps/desktop/package.json:3` read 0.3.2 (read). The class the fix owed is the close judgment and its quote, and both paths of the finding's `location:` changed in `17f16c09` (executed, `git show --stat 17f16c09`). The close's `answer:` says the row is "in the finding's own words". It adds one clause to the finding's snippet ("since the item names the pin and the change, not a run") and two coordinates to its grounds. No reader acts differently on that, so it is no finding. What the row says of `gaps.md` `## Not verified` is finding 1 of this round, a defect of the row `gaps.md:8` that phase 2 wrote, and leaves this close standing.

```iadd
confirms: round-1#2
```
What holds: `frame/design.md:37`, *Scope* item 3, holds the replacement sentence of round 1's finding 2 word for word, and `8bb1af35` changes that line alone (executed, `git show --stat 8bb1af35`; read). No other record a later step acts on still promises a new fixture of a block holding neither line. `git grep -n -F 'holding neither'` over the work item outside `trail/` prints `frame/design.md:37` and the fold's row at `frame/plan.md:67`, and a wider search on "neither line" prints only statements that agree with the fold (executed). S2's row at `frame/design.md:65` already says `ROUND_FIXTURES` hold `confirms: none`, and the fixtures at `apps/desktop/test/record-blocks.test.ts:122-136` hold blocks with neither line (read).

What stands deferred: round 1's finding 3, the split of `apps/desktop/src/daemon/record-blocks.ts`, is closed `deferred #582` and is not written up again. Issue #582 is open in the milestone `release: 0.3.2`, and its body names the two subjects, the cut at line 257, the order after #564 and round 1's record (executed, `gh issue view 582`). `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` still prints that one file at 807 lines, 797 at the merge base (executed). The fix range does not change the file, so this verifying round weighs no notice for it.

What matched: the fold's row at `frame/plan.md:67` states the two decisions of round 1's findings 2 and 3 as their closes do, and *Judgments of the run* holds no row that the range left stale (read).

What matched: the records a later step acts on, read to their end at this target, and apart from finding 1 no sentence of them that the target contradicts: `routing.md`, `frame/design.md` *Scope*, *User scenarios & acceptance*, *Data & interfaces*, `## Rule changes` and `## Removes`, `frame/plan.md` *Alternatives considered*, *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*, `frame/questions.md`, `gaps.md`, `changelog.md` and `pr.md` (read). *Overlap with the release* still holds, since the release branch has not moved from `5e71528b`. `Commit and pull request language` is English, so no `pr.<lang>.md` is owed. The repository holds no pull request template and no contribution guide, so `pr.md` is read against neither.

What matched: the crafter's label of the suite. Each phase handed over with the broad gate unrun, and the range changes no path the broad gate's `Check inputs` select (`:(exclude)agentory/threads/`), so the label `unverified` is honest and its run is the orchestrator's (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate. This round ran no suite: the range changes no path a test reads. | `agentory/config.json` `Broad gate` | the orchestrator, by its broad run once finding 1 is closed and the runs on the real path are taken |
| The check over this work item's own rounds at the head, `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2` without `--post`. This round read the round records with the head's reader, which is not that run. | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/gaps.md:7` | the orchestrator, as the row names it |
| Whether this pull request may merge while its own `inspection` check refuses only its rounds' `kind:` lines | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/frame/questions.md:13` | the owner |
| Phase 1's mutation runs, carried from round 1 as claims and not run again | `agentory/threads/1796129240-the-check-refuses-the-kind-and-recurs-lines/trail/phases/phase-1.md:25-30` | the inspector, where it weighs them |

## Probes

| Command | Result |
|---|---|
| `python3 -B -I test_tmp_reread.py <worktree> <plugin root> <work item dir>`, in this round's scratch directory | exit 0; 158 texts: the plugin's 32 round records, 125 round records from `git log --all` of this repository, and this work item's `round-1.md` at HEAD. The head's `pr-check/lib/fields.py` refused none, and read 7 blocks in `round-1.md`. The `pr.md` quote equals the `Judgment` cell of the close row: `True`, one quote found |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.3.2` at the worktree's top | exit 0; one line, `apps/desktop/src/daemon/record-blocks.ts` at 807 lines, 797 at the merge base |
| `git diff --stat 38e20b0f HEAD -- ':(exclude)agentory/threads/'` | no output: the range changes no code, test or workflow |
| The plugin's `skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.2 --root <worktree> --worktree`, with this record in the worktree | exit 0; it refuses this record's finding 1 as open, which the fix pass closes, and names the gate record and the inspection as not yet written. It prints no notice at `frame/design.md` and no line for a `File length` key, which `agentory/config.json` does not hold |
| The head's `pr-check/lib/fields.py` `read` over this record with `fields.ROUND_RECORD` | 4 blocks, no refusal, no notice |
