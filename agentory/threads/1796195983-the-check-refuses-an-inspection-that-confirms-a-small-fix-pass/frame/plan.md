# Implementation Plan: the check refuses an inspection that confirms a small fix pass (#579)

## Technical context

The tree as read at `624d32a9`.

- `pr-check/lib/fields.py`, the check's reader of `iadd` blocks; `frame/design.md` *Grounding*, "The check refuses a verdict block's `confirms:` line today".
- `pr-check/skills/code-review/scripts/chain_check.py`, its records arm (`#records`, `#channel`, `#follows`) and its body arm (`#body`); *Grounding*, "Owlery's records arm refuses that pass even once the grammar reads". The file stands at 2,987 lines (*Grounding*, "File sizes"), past 700, and no check of the tree bounds it, since `scripts/file-sizes.mjs` reads `apps/desktop/src` and `apps/desktop/test` alone. The work grows its records arm and moves the count into a module of its own.
- `pr-check/lib/config.py`, the one reader of `agentory/config.json` for the check.
- `pr-check/README.md` *Where the files come from*. The check runs on Python 3.12 or newer with the standard library alone, which the new module keeps.
- `apps/desktop/src/daemon/record-blocks.ts`, the daemon's twin reader, and `apps/desktop/test/record-blocks.test.ts`, its parity case; *Grounding*, "The daemon's reader is the check's twin".
- `apps/desktop/test/pr-check.test.ts`, `apps/desktop/test/pr-check-body.test.ts` and `apps/desktop/test/pr-check-cases.ts`, which run the check with `python3` in temporary repositories and a payload.
- `apps/desktop/package.json`, `.github/workflows/owlery-inspection.yml` and `apps/desktop/test/records-place-workflow.test.ts`; *Grounding*, "The pin follows the version".
- AgenticSeal 0.47.1's `lib/small_change.py`, `lib/fields.py` and `skills/code-review/scripts/chain_check.py#records`, the source of H1 to H3; *Grounding*, "AgenticSeal 0.45.0 and 0.47.1 state the same rule".

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take AgenticSeal's rule into the check whole: the verdict block's `confirms:` lines (H1), the count of `Small change` (H2), and the records arm that owes a confirmation in place of a verifying round after a small tail (H3). | The count and the confirmation are two mechanisms where one stood. A defect in the count passes a large pass to the inspector. | chosen: the issue's three *Done when* items ask for it, and the count is a script's exact clause, so a pass the count calls small still waits on the inspector's two judgments. AgenticSeal 0.45.0 and 0.47.1 state it alike, so this repository's sessions and its check read one rule. |
| Take the grammar alone. | The refusal moves from the field reader to `channel`, which refuses the last `fixed` finding as owing a verifying round. A session whose pass was small still pays a round, an inspection and a CI run, as #648 did on 2026-12-02. | rejected: the issue names this failure. |
| Take the grammar, and pass every `fixed` close a `confirms:` line names, with no count. | A large pass passes on the inspector's word alone. The check then holds no exact clause of *No fix that no round reads*, which AgenticSeal's core gives to the count. | rejected: AgenticSeal's rule counts, and the inspector's judgment stands on the count. |
| Keep refusing, and state in `docs/iadd.md` that Owlery owes a verifying round after every fix pass. | Every work item of this repository whose last fix pass is small reaches AgenticSeal's rule, since no `Small change` key is set. Its check fails, and it reruns a round, an inspection and CI. | rejected: the issue's first two *Done when* items. |
| Replace `pr-check/` with AgenticSeal's `chain_check.py` fetched at a pinned tag. | The check loses Owlery's own arms: the body's inspection section, the screenshots' count, the daemon's six lines, the Owl Chain titles and the refusals that say what the daemon writes. | rejected: the premise that keeps the folder, that it is Owlery's own and follows no AgenticSeal release, stands in `pr-check/README.md` *Where the files come from* (read at `624d32a9`). |
| The daemon's reader takes the grammar, and its chain keeps a verifying round after every fix pass; `docs/iadd.md` states why. | The window shows a pane-run work item lapsed where the check clears it (S11). | chosen: the two readers stay one grammar, as `record-blocks.ts` and the parity case hold. The window already answers apart from the check on records-only passes, and `docs/architecture.md` *Records are committed to the repository* allows two answers on records another tool wrote. |
| The daemon's chain takes the confirmation in this work. | It changes `stepOwed`, the inspector stage's prompt, the reading of its answer and the window's state, a change of the daemon's chain end to end. | rejected: issue #544 asks for it as a work item of its own, and the release's brief splits a work item that spans the daemon's chain. |
| The daemon's reader keeps refusing `confirms:`. | The window reads such an inspection as a refused record, and the parity case fails on the first fixture with the line. | rejected: one grammar for both readers. |
| In the daemon's reader the place and once-only rules of H1 hold for the verdict block's `confirms:` alone. | None found: the parity case compares only the kinds both readers hold. | chosen: `option:` and `recommends:` keep the grammar records already written under them read by. |
| The daemon's reader holds the place and once-only rules for every key of any number. | A `decisions.md` or `routing.md` the daemon wrote with a repeated `option:` or a `recommends:` line out of place stops reading. | rejected: it changes the grammar of blocks this work does not touch. |
| The counted clause stands in `pr-check/lib/small_change.py`. | None found beyond the folder's case listing one more script (*Scope* item 6). | chosen: the count is a subject of its own, with its own key grammar and its own git reads, and AgenticSeal keeps it so. |
| The count stands inside `chain_check.py`. | A key grammar and a git count join a 2,987-line file of arms. | rejected: a new subject goes into a module of its own. |
| The body arm compares the section's `confirms:` lines with the record's, in order. | None found: the daemon's and the chain command's bodies copy the block whole. | chosen: the section is a copy of the block, and a copy that drops a confirmation reads as a different inspection. |
| The body arm ignores `confirms:` lines. | A section that drops or adds a confirmation passes. | rejected. |
| Under `straight to the PR`, a `confirms:` line is read by H1 alone. | A stray line in such a block is refused by nothing. | chosen: AgenticSeal runs its records arm for the review chain alone, and a route with no round has no close to confirm. |
| Refuse a `confirms:` line under `straight to the PR`. | A rule AgenticSeal's check does not hold, so the plugin's gate passes what Owlery's check fails. | rejected. |
| This work item's last fix pass takes a verifying round, whatever its size, and its inspection writes no `confirms:` line. | One more round than the rule would ask. | chosen: this work's pull request runs the reader the release branch holds before it merges (`## Operational impact`), which refuses the line, and a verifying round leaves the inspector no close to confirm. |
| The version move rides in phase 2's commit that adds `changelog.md`. | None found. | chosen: the orchestrator's spawn asks it of the last phase, as #585 carried the move for 0.3.2. |
| How the daemon's reader holds the place and once-only rules for one key. | None found. | left to the build: the parity case compares what H1 fixes, so neither reader nor any later phase breaks on how the rule is written. |
| How the check's reader keeps the lines of a key of any number in a block, and how a caller of `fields` reads them. | Phase 2's records arm reads the `confirms:` lines of the newest block through that shape. | left to the build: phase 2 is the reader, and it reads what phase 1 took in `trail/phases/phase-1.md` under `## What this phase found`. |
| How `pr-check/lib/small_change.py` reaches git, and its internal structure. | None found. | left to the build: H2 fixes what it counts, and no program reads its units. |
| The full text of each refusal outside the sentences H1 and H3 quote. | None found. | left to the build: H3's two phrases are what the plugin's agents act on, and no program reads the rest of a refusal. |
| The name and layer of the counted clause's test file. | None found. | left to the build: no check line of `## Rule changes` names it, and `docs/testing.md` *The layers* decides its layer. |
| How `pr-check/README.md` names AgenticSeal 0.47.1, its tag or its commit. | None found. | left to the build: the licence case reads "AgenticSeal", "0.38.4" and "MIT License", which stay. |
| A further place outside `docs/` that states the verdict block's keys, the records arm's rule or the Python grammar's counts, beyond those *Grounding* names. | A comment or a case that still states the old fact. | left to the build: the search is a sample. The proofer reads each further place the build found in `trail/phases/phase-N.md` under `## What this phase found`. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1, 2 and 3; H1. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/record-blocks.test.ts`, `node scripts/test-in-electron.mjs test/pr-check-body.test.ts` and `node scripts/test-in-electron.mjs test/pr-check.test.ts`, and each other file `node apps/desktop/scripts/tests-reading.mjs <the phase's changed paths>` prints, each by the same command; `pnpm run typecheck` once. The run on the real path for the issue's first *Done when* item: after `git fetch origin refs/pull/648/head`, on a clone at `6ff258f2` with the branch `refactor/572-three-test-files-stand-between-900-and-1000-lines`, the head's `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline eec1b711 --root <clone>` names neither `inspection.md:43` nor `inspection.md:49` of that work item. Then, for each `agentory/threads/*/inspection.md` blob `git log --all` reaches, the head's `pr-check/lib/fields.py` refuses no line that the reader at `624d32a9` read (S2). | |
| 2 | H1 | *Scope* items 4, 5, 6 and 8; H2, H3 and H4; and the version move `## Operational impact` states. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/pr-check.test.ts`, the same command for the counted clause's test file and for `test/records-place-workflow.test.ts`, and each other file `node apps/desktop/scripts/tests-reading.mjs <the phase's changed paths>` prints; `pnpm run typecheck` once. The issue's second and third *Done when* items are each a case of `apps/desktop/test/pr-check.test.ts` that runs `chain_check.py` with `python3` in a repository whose commits and records a session would write, with a pull request's payload, as GitHub's runner runs it (S5, S6). The run on the real path for the first item's refusal half: the head's check, as in phase 1, at `6ff258f2` names no line of that work item's records, since its `confirms: round-1#1` names round 1's finding closed `fixed`. H4: `test/records-place-workflow.test.ts` reads the workflow and `apps/desktop/package.json` in the tree (S13). | |

## Overlap with the release

Read on 2026-12-02 after `git fetch origin`: each branch below held its `routing.md` alone, so each row stands on the item's issue.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #544, not started | `pr-check/skills/code-review/scripts/chain_check.py#records` and `apps/desktop/test/pr-check.test.ts`; `docs/iadd.md` *The inspection and its check*, whose sentence on the daemon #544 changes; the daemon's verdict grammar in `apps/desktop/src/daemon/record-blocks.ts`. | #579 | #544 stands on H1 to H3: its inspector writes the line H1 reads, and its chain owes what H3 owes. Where #544 changes the rule this work writes, it changes it after this work's add on *The inspection and its check*, so its frame reads that add. |
| #536, framing | `pr-check/skills/code-review/scripts/chain_check.py`: #536 changes how a merge of the base after the inspection is read, and H3 reads the commits after the last round through `#follows`, which leaves merge commits out. `docs/iadd.md` *How Owlery runs IADD* and *The three states, as Owlery reads them*, beside this work's operations on other sections of the same file. | #579 | This work carries the release's version move and is first in the milestone's order. Its diff is smaller and its frame is written. #536 then reads this records arm when it decides what a merge owes a round, inside rounds it spends anyway. |

#538, #539 and #636 change neither `pr-check/`, the verdict grammar, `docs/iadd.md` nor `docs/architecture.md` *Records are committed to the repository*, as their issues state them. Each merges the base after this work, since this work moves the version and the pin first.

## Operational impact

- **This pull request carries the release's version move.** Phase 2's commit that adds `changelog.md` writes `apps/desktop/package.json`'s version as the release this work merges into, and `.github/workflows/owlery-inspection.yml` as `records-place.ts#workflowText` writes it for that version: the step's name and the two `--branch` values, as #585's commit `1c83a1b8` moved them from 0.3.1 to 0.3.2. The phase reads the version from the milestone's title, `gh api repos/MichaelYcJo/owlery/milestones/21 --jq .title`, which reads `release: <version>`, and checks it against the name of the release branch this work merges into. Where the base already holds the move when phase 2 runs, the phase writes neither and takes the base's lines by its merge of the base.
- **This pull request's own check runs the reader of the release branch before this work.** The workflow comes from the pull request's merge commit. Its pin names a tag that does not exist until the release is tagged, so it clones the release branch, whose `pr-check/` does not yet hold this work. So this work item's last fix pass takes a verifying round, and its inspection writes no `confirms:` line (`## Alternatives considered`).
- **Connected repositories** get the reader when their workflow's pin moves to this release, which the app writes at its update (`docs/architecture.md` *Records are committed to the repository*). Until then their check refuses an AgenticSeal inspection's `confirms:` line as before.
- **A daemon of an earlier build** that the app keeps running reads such an inspection as a refused record until it is replaced (`docs/architecture.md` *What a session survives*).
- **`Small change` is optional.** A repository that sets no key reads AgenticSeal's defaults, as this one does. No migration, no environment variable and no dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
