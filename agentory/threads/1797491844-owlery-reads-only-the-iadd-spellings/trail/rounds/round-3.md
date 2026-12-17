# Review round 3: 1797491844-owlery-reads-only-the-iadd-spellings

```iadd
target: 58048f6a9, fixes 3b0181b43..58048f6a9
```

This is a verifying round. Its range holds a merge of the base, so it was reviewed as `skills/code-review/merge-round.md` states. `git log --no-merges 3b0181b43..58048f6a9 ^origin/release/v0.10.1` lists three of the branch's own commits:

- `d6c54058a`: round 2's record, and the orchestrator's correction of S8 and of the `chosen` row of the move, with a correction row in `frame/plan.md` *Judgments of the run*.
- `ea79ee568`: the fix pass.
- `dfe92c4ae`: round 2's close.

`58048f6a9` merges the release branch at `dee2984df` (#1429). `git show --remerge-diff --format= 58048f6a9` printed no line, so the merge resolved nothing by hand.

Round 2's record was read first. Then the round read issue #1426 through `gh issue view 1426`, which held no comment, and `routing.md`. Then it read the diff of `ea79ee568` and the code it calls in `apps/desktop/src/daemon/records-migration.ts`. Only after that did it read the work item's records, each whole at `58048f6a9`. The probe ran in the branch worktree, written `<root>` below, which the spawn prompt names. `git -C <root> status --porcelain` printed nothing before the probe and after it was removed. `<scratch>` is the round's scratch directory.

Facts carried from earlier rounds and not established again: where each reader of a trailer and of a block stands (round 1's first confirmation), and that the routing fixture of `records-migration.test.ts` names the branch `feature` (`records-migration.test.ts:139`). Round 2's probe was written again from its `## Probes` row, and widened as row 3 below states.

## Findings

## Confirmations

```iadd
confirms: round-2#1
```
What holds: a record under IADD's root whose blocks are all refused and that shows a top-level `seal` fence now gets the same plan under `aicd` as under `iadd`. `rewrite` passes `root` as `iadd` for such a record (`records-migration.ts:358`). There, `fencesMoved` keeps an `aicd` opener in the moved text (`:201`), as it keeps an `iadd` one. The plan's reading of the moved text then blocks the move with "its blocks would read otherwise in IADD's form than in the earlier one" (`:478`, a line the fix does not change). The earlier grammar's reading still goes through `fencesMoved(text, "unread")` with the default root (`:212-213`). So it writes both openers as fences of no info, and the refusals it names are unchanged.

The probe ran round 2's shape again. For a round record, both openers now gave the blocked plan; at round 2's target, the `aicd` one held an unblocked move. The probe also ran the same shape on a `trail/gate.md`, and both openers gave the same blocked plan. The `decisions.md` variant was blocked under both openers too. Its blocks were refused at the line of its own `seal` block, before the reading of the moved text, so this run did not reach the `root` path through `decisionsMoved`.

That path stays covered at the read level. `decisionsMoved` passes `root` to `readEarlier`, which passes it to `fencesMoved` (`:244-245`, `:212-213`). `records-migration-texts.test.ts:93` keeps the default. The close's `answer:` lists each path into `fencesMoved`, and the paths agree with the code. Records under IADD's root that show no `seal` fence still give null under both openers, for a round record, a gate record and a `decisions.md`, as at round 2. Records of the earlier root keep S8's reading, which the case at `records-migration.test.ts:246` holds. Executed, row 3 of `## Probes`.

What matched: the fix keeps S8 as `d6c54058a` corrects it, for both roots. An `aicd` fence of a record of the earlier root is written as a fence of no info, and that plan refuses nothing new. A record under IADD's root whose only openers are `iadd` or `aicd` is left. A record under IADD's root that also shows a `seal` fence is refused under `aicd` as under `iadd`. The `chosen` row of the move now says the same, under the IADD root, and names the earlier root's exception. The correction row opens with the words of a correction row. Executed and read.

What matched: the fix diff adds no unit and takes no new input. It adds one parameter, with a default that keeps every earlier caller's behaviour. Its comment in `rewrite` (`:354`) and the new sentence of the docstring of `fencesMoved` state what the code does. Read.

What matched: the fix diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail*. It splits no module and removes no assertion. Read.

What matched: the merge leaves this work as it was. The files the merge changed against `dfe92c4ae` and the files this work changed against the base share no path. This was checked with `git diff --name-only`. The merged-in code is `daemon-merge-pull-request.ts`, `daemon-pull-request.ts` and their cases. It reads `routing.md` by name and no trailer, opener or block. It calls none of the readers this work changed. The policy root's one change, a paragraph of `docs/testing.md` on a case of `dialog-foot.test.ts`, is not *The runs of a work item*, the section `frame/design.md` *Grounding* cites. It contradicts no sentence of this work's records. Executed.

The new case at `records-migration.test.ts:507` covers what no case of its group covered: a record under IADD's root with a refused block and a `seal` fence. Its `iadd` run holds the behaviour from before this work, and its `aicd` run holds the fix. The fix pass says it saw the case red with `agentic red --from 3b0181b43`. That claim agrees with round 2's probe at `3b0181b43`, where the `aicd` plan was not blocked, so the case's `toContain` fails there. Read.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's subject that runs a work item's chain (`ChainRunSubject`). Neither this round's fix range nor the merge touches it, so it stands at round 1's 918 lines, one docstring line over the merge base.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line, so no case candidate was judged.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite is `unverified`, as `gaps.md` labels it with the orchestrator named. This round ran only its probe. The orchestrator's `tsc --noEmit` after the merge was not run again here. | `apps/desktop/test/` | the orchestrator, by its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1`, in `<root>` | exit 0; named `apps/desktop/src/daemon/daemon-chain-run.ts`, 918 lines, past the guide of 800, and 917 at the merge base. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1`, in `<root>` | exit 0; printed nothing. |
| `node scripts/test-in-electron.mjs test/test_tmp_round3.test.ts`, in `<root>/apps/desktop`, with the probe copied from `<scratch>/test_tmp_round3.test.ts` and removed after the run | exit 0, 12 cases, each a record under IADD's root on the branch `feature`, under `iadd` and under `aicd`. A round record, a gate record and a `decisions.md`, each with a refused block and no `seal` fence: `earlierRecordsSays` gave null and the plan was blocked as having nothing to move, under both openers. A round record and a gate record, each with a refused block and a top-level `seal` fence: under both openers, the plan was blocked with "its blocks would read otherwise in IADD's form than in the earlier one" at that record. A `decisions.md` with a refused block and a `seal` block: under both openers, the plan was blocked at the line of the `seal` block, which the earlier grammar refused. |
| `git show --remerge-diff --format= 58048f6a9`, and `git diff --name-only` of the merge against `dfe92c4ae`, compared with that of the work against `9bb0bb975`, in `<root>` | the first printed nothing; the two lists share no path. |
