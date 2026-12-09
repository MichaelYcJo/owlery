# Review round 2: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

```iadd
target: 1f9d7aab, fixes 507b6639..1f9d7aab
```

This round verifies round 1's closes. Its range holds the record of round 1 (`39f2bf28`), the framer's fold `fb4ad755`, the fix pass `e71ccc11`, the record of the closes (`d4223c3c`), and the merge `1f9d7aab` of `origin/release/v0.6.0` at `295efb2b`. It was read as `skills/code-review/merge-round.md` states: the branch's own commits through `git log --no-merges -p 507b6639..1f9d7aab ^295efb2b`, and the merge's resolution through `git show --remerge-diff 1f9d7aab`, which prints no path, so the merge resolved nothing.

The merge brought one commit of the base, `295efb2b` (#1161), as `git log --first-parent ec8b3087..295efb2b` prints. The spawn prompt said it also brings #1060's pull request #1162. It does not: #1162 is `ec8b3087` itself, which the branch has held since `f86ba68d`, before phase 1. That is what H1's base list in `trail/phases/phase-1.md` names, and phase 1 built on #1060's test files as they stood. Against the first parent, the merge changes `apps/desktop/test/slowed-page.test.ts` and the records of #1160's own work item, and no path this work's diff or records name.

Carried from round 1 and not established again: the mutant runs of phases 1 to 3, and `limits.mjs`'s two runs for A5. Re-derived here: the parse of the calls of `standing`, the figures of the measurement record, the placement of `## Rule changes`, and both runs of the chain check.

## Findings

None.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the fold `fb4ad755` writes the login shell's case into every place round 1's search printed. Both editions of the `to` (`frame/design.md:112`, `:118`) now say that a case which gives the daemon no gate environment builds its own world and gives its command as `gate`. So do the chosen row of `frame/plan.md:29`, *Scope* item 2 and phase 1's *Delivers* cell. The tree agrees: phase 1's parse at `1f9d7aab` prints `daemon-gate.test.ts:78`, `:95` and `:103` among its 16 calls with a world of their own, and `chain-run.ts:340` still refuses `gateCommand` with no gate environment (executed and read). One of the three cases ran alone and passed on the merged tree (`## Probes`). `place.py` placed every design merged at `1f9d7aab` in merge order, then this one. It printed `from == whole line: True` for both operations and `ALL PLACE AND EVERY FROM IS ITS WHOLE LINE` (executed). The merged designs before this one therefore leave *One world per file* and *파일마다 월드 하나* as each `from` quotes them.

```iadd
confirms: round-1#2
```
What holds: `changelog.md:6` now lists "a `config.json` with no `Broad gate` key" in the place of "no records root" (read, `git show e71ccc11`). The parse at `1f9d7aab` prints no call with a world of its own that gives `root`. It prints `chain-gate.test.ts:395`, the case of a `config.json` with no gate key (executed). Every ground the line names matches an `own world` row of H2 and an option the parse prints.

```iadd
confirms: round-1#3
```
What holds: `apps/desktop/measurements/suite-times.md:236` now gives each group's change. The first group's files fell 16.0 s, about 2.0 s of its bound over eight. The built-app group's rose 8.7 s, about 1.5 s of its bound over six. The net is under a second. `phase-4/h5.py`, run again over H1's and H4's records, prints the group sums 1,584.3 and 1,579.3 before and 1,557.9 and 1,573.7 after for the first group, and 468.2 and 473.9 before and 486.5 and 473.0 after for the built-app group. Their means fall 16.0 s and rise 8.7 s, and 16.0 / 8 and 8.7 / 6 give 2.0 s and 1.45 s (executed). The paragraph now agrees with the section's line 291. The fix touched no other figure of the file: `git show e71ccc11 -- apps/desktop/measurements/suite-times.md` changes line 236 and the table of the runs alone (read).

```iadd
confirms: round-1#4
```
What holds: the table of the runs now carries #1030's `Command` column after `Commit`, with the command in the first row and "the same" in the other three, as #1030's own table writes a repeated command. Its twelve columns match `suite-times.md:179` word for word (read).

```iadd
confirms: round-1#5
```
What holds: `gaps.md` `## Not verified` holds a row for A4's read on the hosted runner, which names the orchestrator once `check` has run on the pull request. That is the act and the party `frame/design.md` A4 gives (read). The row stands under `## Not verified` and not under `## Not done`.

What matched: the two statements of phase records that the fix pass corrected beside the findings, read against the tree. H2's rows for the eleven calls through `chain-delegated.ts#delegated` now say the helper takes an optional `world`, as `chain-delegated.ts:26` declares it. `trail/phases/phase-4.md:30` gives the same account of the bound as the measurement record.

What matched: the world copies on the merged tree, executed. Phase 1's parse at `1f9d7aab` prints the same 236 calls at the same lines with the same `world` reading as at `507b6639`: 218 that give a world, 16 that give none, 2 through a parameter. The merge changed no test file this work's phases changed. No record of the work item states a fact the merge made untrue. H4's "the branch merges no base between H1 and H4" and phase 4's `git log --merges f86ba68d..a0e443f1` both name commits before the merge.

What matched: file sizes, executed. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` named no file at round 1. The range since changes no file under `apps/desktop/src` or `apps/desktop/test` but `slowed-page.test.ts`, which the merge brought, so no file owes a line of one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at HEAD, which contract rule 2 gives no agent; the merge's diff runs no file of this work's change | the branch at `1f9d7aab` | the orchestrator, at the broad gate |
| A4's hook times on the hosted runner | the pull request's `check` run, its `case-times` artifacts | the orchestrator, once `check` has run, by `gaps.md`'s row |
| `295efb2b`'s own change to `slowed-page.test.ts`, which is #1160's text held at its own pull request | `apps/desktop/test/slowed-page.test.ts` | #1160's review chain and inspection, as `skills/code-review/merge-round.md` states |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff 1f9d7aab --stat` | no path: the merge resolved nothing |
| `git log --first-parent --oneline ec8b3087..295efb2b` | `295efb2b` (#1161) alone; `ec8b3087` is #1162 |
| `node own-worlds-rows.cjs apps/desktop`, phase 1's parse, at `1f9d7aab` | 236 calls, 218 `world`, 16 `own`, 2 `unresolved`; places and options the same as at `507b6639` (`diff` of the first three columns printed nothing) |
| `python3 -I place.py HEAD HEAD <worktree> 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand` | 320 operations placed, none refused; both of this design's `from` lines equal their whole line |
| `node scripts/test-in-electron.mjs test/daemon-gate.test.ts "--testNamePattern=runs the command with the path the person's login shell prints"` in `apps/desktop` | exit 0, `1 passed`, 4 skipped |
| `python3 -I phase-4/h5.py <the work item's scratch folder>` | each group's span, sum, bound and gap for the four runs, as listed under `confirms: round-1#3` |
