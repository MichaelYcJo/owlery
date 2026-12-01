# Implementation Plan: the pull request check reads the kind: and recurs: lines of a finding (#546)

## Technical context

The tree as read at `3e3b2396`.

- `pr-check/lib/fields.py`: the check's one reader of `iadd` blocks. Its finding kind refuses both lines (design *Grounding*, the first two facts).
- `apps/desktop/src/daemon/record-blocks.ts`: the daemon's reader, held to the check's grammar by the parity case of `apps/desktop/test/record-blocks.test.ts` (*Grounding*, "Two readers hold the finding grammar").
- `apps/desktop/src/daemon/round-record.ts`: the daemon's reading of a round record, which reads the finding kind through `record-blocks.ts`.
- `apps/desktop/test/pr-check.test.ts` and its helpers in `apps/desktop/test/pr-check-cases.ts`: the check run as the workflow runs it.
- `.github/workflows/owlery-inspection.yml` and `apps/desktop/package.json`: the pin and the version, held together by `apps/desktop/test/records-place-workflow.test.ts` (*Grounding*, "The pin is tied to the app's version").
- `docs/iadd.md` and `docs/iadd.ko.md` *The record blocks*: written at the settle from the design's `## Rule changes`, and not by this build.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take `kind:` and `recurs:` into both readers as AgenticSeal 0.45.0's `FINDING_BLOCK` spells them: the six values exactly, `round-<N>#<n>`, and 0.45.0's refusal sentences (H1). | A later AgenticSeal release adds a seventh value, and the check refuses it, as it refuses `kind:` today. That costs an issue like this one, and it is the same cost as any new key of AgenticSeal's. | chosen: the first *Done when* item asks for the lines "as AgenticSeal's release defines them". A record that AgenticSeal's own gate reads is then read by Owlery's check, and one that the gate refuses is refused by both, with the same sentence. When #542 has Owlery's proofer write `kind:`, a value it misspells is refused at the daemon's stage. |
| `kind:` takes any text (`.*`), since no script decides on its value. | A misspelt kind passes Owlery's check while AgenticSeal's own gate refuses the same line. The two checks answer one record two ways. After #542, the daemon's proofer writes a value nobody reads as one of the six, and the count of findings by kind silently loses it. | rejected |
| Copy AgenticSeal 0.45.0's `lib/fields.py` whole over Owlery's. | 0.45.0 refuses `confirms: none`, so a round record written before stops reading, which breaks the first *Done when* item. It also lacks the six keys the daemon writes in a verdict block, so every inspection Owlery wrote is refused (design *Grounding*, the third fact). | rejected |
| Replace Owlery's copy with the reader of an AgenticSeal release, fetched by the workflow at a pinned tag. | The same two breaks as the row above, and the check's arms that read Owlery's own records (the body's section, the verdict's builders) have no home. The premise that keeps the copy, checked: `pr-check/README.md` *Where the files come from* makes the copy Owlery's own, and probe 3 showed six verdict keys that only Owlery holds. | rejected |
| Replace the two readers with one, the daemon calling the Python reader. | The app does not ship `pr-check/` and the daemon runs none of it (`pr-check/README.md`). `record-blocks.ts` reads no file and imports nothing, so the daemon would gain a Python dependency on every person's machine. The premise that keeps two readers, checked: the parity case already compares them on every fixture, and this work adds its fixtures there. | rejected |
| Read `recurs:` by its shape alone, and add no reference rule to `chain_check.py#channel`. | A `recurs:` naming a finding no earlier record holds passes Owlery's check. AgenticSeal 0.45.0's own gate refuses such a line before a pull request opens for a record its sessions write, and Owlery's proofer writes none until #543. | chosen: a `recurs:` closes nothing, so `channel`'s rule on what one round owes the next does not stand on it. #543 is the work that makes Owlery write the line, and it puts the reference rule into `channel` and into the daemon's `apps/desktop/src/daemon/chain/answers.ts` together. |
| Add 0.45.0's reference rule for `recurs:` to `channel` now. | The daemon's stage (`answers.ts`) does not hold the rule. A daemon proofer's round with a `recurs:` that names nothing would pass the daemon and then be refused by the check. That breaks `docs/architecture.md` *Records are committed to the repository*: Owlery writes no round record the check would refuse. Holding both now means writing #543's daemon side here. | rejected |
| The pin's move: phase 2 moves the version and the pin, as `dcdc35b9` writes them, where the base does not yet hold that move. Where the base holds it, phase 2 writes neither (H2). | Both #546 and #570 carry the same three pin lines and the version line until one merges. The second takes the base's identical lines at its merge of the base. git merges two identical changes to a line without a conflict. | chosen: the second *Done when* item holds whichever merges first. At #546's merge the pin names the release that holds the reader from that moment. |
| Leave the pin to #570's version move alone. | If #546 merges first, at its merge the pin still names the previous release, whose reader refuses `kind:`. Every pull request of the release keeps failing until #570 merges, and the second *Done when* item does not hold at #546's merge. | rejected |
| Move the pin without the version. | `apps/desktop/test/records-place-workflow.test.ts` holds the workflow to the text written for `apps/desktop/package.json`'s version, and fails. | rejected |
| Let the workflow run the pull request's own `pr-check/`, or the base branch's, in place of the pinned release. | A pull request would be judged by a check its own diff wrote, so a diff could weaken the check that clears it. The base-branch form is the release branch, which is what the pin already names until the tag exists. | rejected |
| Where the new cases stand among `pr-check.test.ts`'s worlds and helpers, and the round and finding numbers the S1 record's `recurs:` names. | None: no reader reads a case's fixture but the case. | left to the build: the cases' setup is internal to the test file, and S1's statement holds for any `recurs:` value of the H1 shape. |
| How each module names the six values and words its comments on the two lines. | None: the values and the refusal sentences are H1's, and no reader reads a comment or an internal name. | left to the build: H1 fixes what the parity case and a person read, and the rest is internal. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1, 2 and 3; H1 | The unit suite's files, run with `pnpm --filter @owlery/desktop run test test/record-blocks.test.ts test/round-record.test.ts test/pr-check.test.ts`, and each other file that `node apps/desktop/scripts/tests-reading.mjs pr-check/lib/fields.py apps/desktop/src/daemon/record-blocks.ts` prints, under the same command. The built-app suite, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, since `apps/desktop/src/` is among that suite's `Check inputs`. `pnpm run typecheck` in `apps/desktop`. The first *Done when* item's run on the real path, with no stand-in: the head's `pr-check/lib/fields.py` reads, with `fields.ROUND_RECORD`, every `trail/rounds/round-*.md` under the `agentory/threads/` of the AgenticSeal plugin the session runs (0.45.0 at `/Users/yc/.claude/plugins/cache/agenticseal/agentic/0.45.0` on 2026-12-01), and refuses none (S6). The third *Done when* item: the cases S1 and S2 of `apps/desktop/test/pr-check.test.ts`, which start `chain_check.py` itself. After round 1, the orchestrator runs `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/<the release branch>` at this branch's head, without `--post`. That run reads this work item's own round records, written by a 0.45.0 proofer, and needs those records, which a spawned agent writes. | |
| 2 | H1 | *Scope* item 4; H2 | `pnpm --filter @owlery/desktop run test test/records-place-workflow.test.ts`. Where phase 2 changes `apps/desktop/package.json`: `pnpm install`, since that file is among the `install` entry's `Check inputs`, then `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`. The second *Done when* item's run on the real path needs GitHub's runner, which the build's machine lacks, so the orchestrator takes it. The `inspection` check of the first pull request into the release branch that runs after this work merges, whose round records hold a `kind:` line, clones the release branch and names no `kind:` or `recurs:` line. Its status is read with `gh pr checks`. | |

## Overlap with the release

Read on 2026-12-01: the spawn's list of the release's open work items, each issue, and the branches on `origin` of #570 and #564. The other branches held only their routing then.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #570 | `apps/desktop/package.json`'s version and the three pin lines of `.github/workflows/owlery-inspection.yml`, which `dcdc35b9` changes as phase 2 would. Also the check that reads #570's round records: until this work is on the release branch and the pin names that branch, the check refuses each `kind:` line a 0.45.0 proofer writes in #570's rounds. | #546 | Every finding of a 0.45.0 proofer carries `kind:` (design *Grounding*). So no pull request of the release whose rounds a 0.45.0 session wrote passes `inspection` before #546 merges, #570's included. With #546 first, #570's next merge of the base brings the reader's release into its pin, and its identical version lines merge with no conflict. If #570 merges first, phase 2 writes nothing, as the `chosen` pin row states, and the second *Done when* item still holds. |
| #564 | `apps/desktop/test/record-blocks.test.ts`, whose import of `../src/daemon/chain` #564 re-points. This work changes that file's `ROUND_FIXTURES` and adds no import of a re-exporting path. | #546 | The two change different lines of one file, so the later one's merge of the base meets no conflict. #546 merging first unblocks every item's `inspection` check, #564's among them. |
| #553 | The pull request check: #553 adds a refusal of the body to `pr-check/skills/code-review/scripts/chain_check.py` and its cases. This work changes `pr-check/lib/fields.py` and adds cases to `apps/desktop/test/pr-check.test.ts`. | #546 | No line is changed by both. #553's own pull request needs #546's reader on the release branch for its rounds to pass, as #570's does. |
| #572 | `apps/desktop/test/pr-check.test.ts` imports `./chain-run`, which #572 splits after #564. #572 had no branch on 2026-12-01. | #546 | This work adds no import of `./chain-run`. The later one re-points or merges at an import line alone. |

None of #535, #441/#443/#444/#448, #491, #496 and #529/#541 changes `pr-check/`, the two readers, the workflow or the version, by the paths each issue names. None of them meets this work except through the `inspection` check of its own pull request, which passes only once #546 merges, as for #570 above.

## Operational impact

- **This pull request may carry the release's version move.** Phase 2 carries it where the base does not hold it when the phase runs, and then the changelog the orchestrator writes for this work item says so. The version is read from `apps/desktop/package.json` at the head. Where #570 merged first, this pull request carries no version move.
- **The check's reader reaches a pull request only through the pin.** A pull request into the release branch runs the reader at the ref its merge commit's workflow names. Before this work merges, no ref the pin can name holds the reader, and this work's own pull request is checked with the reader it replaces (`frame/questions.md` Q1).
- **Connected repositories** get the reader when their workflow's pin moves to this release, which the app writes at its update (`docs/architecture.md` *Records are committed to the repository*). Until then their check refuses a 0.45.0 session's rounds as before.
- **A daemon of an earlier build** that the app keeps running reads round records with its own reader until it is replaced (`docs/architecture.md` *What a session survives*). Until then it refuses the new lines in the work item's view.
- No migration, no environment variable and no dependency.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
