# Review round 4: 1797643238-a-connected-repositorys-records-are-never-settled

```aicd
target: cf32f6e9e, fixes 408980fcd..cf32f6e9e
```

This is a verifying round whose range holds a merge of the base, so it was reviewed as the plugin's `skills/code-review/merge-round.md` states. The range holds two commits. `e88884329` is the branch's own and changes the work item's records alone: `git diff 408980fcd e88884329 --stat -- apps` printed nothing. `cf32f6e9e` merges `origin/release/v0.11.0` at `42961237b`, which brings #1604, the ledger's copy of #76, and `git merge-base HEAD origin/release/v0.11.0` printed `42961237b` after a fetch. The round reviewed the merge's resolution, read with `git show --cc cf32f6e9e`, and held this work item's diff and its records against the merged tree. It did not review #1604's own text. The issue was read with `gh issue view 139 --comments`. Its comment of 2026-12-19 narrows this work item to the removal a person starts from the repository's menu. No `agentory/parity.json` is declared. Breaks ran in a `git clone --no-local` of the branch at `cf32f6e9e`, written `<clone>` below. The worktree's two `node_modules` directories and `apps/desktop/dist` were copied into it.

Carried from round 3, not established again: round-3#1 stands closed `deferred #1605`, and #1605 is open in the milestone `release: 0.11.0`. It is not written up again. Where `settle.ts#readCommit`, `settle-removal.ts#planSettle` and their callers stand was carried too. The merge does not change `settle.ts`, `settle-removal.ts` or `daemon-settle.ts`, by `git diff e88884329 cf32f6e9e --stat`. Each verdict below was reached at `cf32f6e9e`.

## Findings

## Confirmations

Round 3 closed its one finding `deferred #1605` and none `fixed` or `rejected`, so no `confirms:`, `reopens:` or `regression:` line is owed.

What matched: whether the change does what the issue asks, for the part the comment of 2026-12-19 gives this work item. It does as round 3 found, with round-3#1 deferred. The merge changes no file of the settle's plan, its commit or its dialog. In the merged tree "Settle the records…" still stands after "Open a release…" where the repository holds a records root (`apps/desktop/src/renderer/view/menus.ts:215`), and its press still opens the dialog (`apps/desktop/src/renderer/menus.ts:93-95`) (read).

What matched: whether what worked before still works, for both works where they meet. Each of the four hand resolutions keeps both sides' additions. `handlerTable` destructures `settle` and `ledgerExport` (`apps/desktop/src/daemon/daemon-handlers.ts:93`), and its table maps `exportLedger` (`:121`), `planSettle` and `settleRecords` (`:139-140`). The `handlerTable` call passes both `parts.settle` and `parts.ledgerExport` (`apps/desktop/src/daemon/daemon-wiring-clients.ts:12`). `daemon-parts.ts:128` and `:138` declare both, and `daemon-wiring-work-items.ts:97` and `:151` build both. The opening comment of `daemon-wiring-work-items.ts` names both subjects. The `do` union holds `"settle"` and `"ledger"` (`apps/desktop/src/renderer/view/menus.ts:62`), and `pressMenu` handles each (`apps/desktop/src/renderer/menus.ts:93`, `:114`). The merged menu stands in this order: Settings, Change icon, "Records and check…", then, under a records root, "Shared workflows…", "Open a release…" and "Settle the records…", then Show archived work items, New group, Open in, Copy path, "Copy ledger as Markdown", Hide from sidebar and Remove (`view/menus.ts:203-224`). The docstring at `view/menus.ts:187-201` states that order. In the renderer, each side's refusal is taken by its own request id: `ledger-export.ts#takeLedgerExportRefusal` takes only the ids in its `pressed` map, and the settle's two takers stand after it (`renderer.ts:746-750`). So neither side takes the other's `error` (read). The orchestrator's typecheck at the target is its claim, and the round did not run it (contract rule 2).

What matched: whether the tests protect the seams the resolution touches. The round listed them from `git show --cc cf32f6e9e`. The first is the `handlerTable` parameters and the call that passes them, for `settle`. The second is the same pair for `ledgerExport`. The `do` union is a type alone and changes no behaviour at run time. The comments change no behaviour. Break A took `settle: parts.settle` out of the call in `<clone>`, and each of the five cases of `daemon-settle.test.ts` failed. Break B took `ledgerExport: parts.ledgerExport` out of the call, and each of the seven cases of `daemon-ledger-export.test.ts` failed (*Probes*). Each break was restored after its run, and `git -C <clone> status --porcelain` printed nothing. The menu cases hold each side's entry in the merged order. The case at `apps/desktop/test/view-menus.test.ts:193` holds the whole menu of a repository with no records root, "Copy ledger as Markdown" among it. The case at `:245` holds "Settle the records…" between "Open a release…" and Show archived work items under a records root. The built-app list at `apps/desktop/test/work-item-menu.test.ts:81` is the menu of a repository with no records root, so it holds no settle entry, and none is owed there.

What matched: the documents both works added meet without contradiction. #1604's rule stands in `docs/architecture.md` *State lives in three places* (`:331`), this work's in *Records are committed to the repository* (`:416`). Neither quotes or restates the other, and each check line names `apps/desktop/test/view-menus.test.ts`, whose cases above hold each side. The `.ko.md` editions stand at the same lines. #1604 changed the roadmap's *Open decisions* row "Where the public ledger lives", and this work changed the bullet of *Releases and the tracker* (`docs/roadmap.md:135`). `docs/design.md:503`, the settle dialog's row, says it opens after "Open a release…", which the merged menu keeps (read).

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0` printed one line, `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`, as at round 3. The case stands. `VIEWS` is exported at the merge base too, and this work only adds the view `settle` to it. Its reader is `screenshots.ts:44` in its own file, `screenshot-command.test.ts` holds the whole list of shots, and the merge changes neither file.

One subject: `apps/desktop/src/renderer/index.html` It is still the window page's markup and its style sheet. The 28 lines this work adds are the settle dialog's element and its rules, the merge does not change the file, and `scripts/file-sizes.mjs` lists it as allowed past the bound.

One subject: `apps/desktop/src/renderer/renderer.ts` It is still the window page's root, the table of the daemon's answers and the wiring of each dialog. The 11 lines this work adds over the merge base, now 914 lines with #1604's 5, are the settle dialog's import, its redraw, its three answers and its start.

One subject: `apps/desktop/test/screenshots-views.ts` It is still the screenshot run's table of views. The 4 lines this work adds join the `settle` view, which stands in `screenshots-settle.ts`, and the merge does not change the file.

The `gaps.md` diff of the range is empty, and no row of `## Not verified` leaves it. *Overlap with the release* of `frame/plan.md` names no row for #76, which met this work in the four files the merge resolved. The section is dated to its reading on 2026-12-19, and #76 joined the milestone at 02:13 UTC, after the frame's commit `55edc2557` at 01:35 UTC (`gh api repos/MichaelYcJo/owlery/issues/76/timeline`, and `git log --diff-filter=A` of `frame/plan.md`). #76 has merged, so no reader of the section now orders a merge by it. That gives neither a finding nor a nit.

## Nits

| What differs | Location |
|---|---|
| The row of 2026-12-19 on round 3's `should` says "the rounds end at round 3", and round 4 is a round of this work item: the round the merge of the base owes, which takes no fix pass. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/frame/plan.md:66` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite stays `unverified`. The round ran `daemon-settle.test.ts` and `daemon-ledger-export.test.ts` against breaks A and B and no other test file, and did not run the typecheck. | `apps/desktop/test/` | the orchestrator, through its broad run |
| The screenshot run is due again for the view `settle`. The merge's diff touches `apps/desktop/src/renderer/` and `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects. The row of 2026-12-19 in *Judgments of the run* gives that run to the orchestrator, beside the broad gate. | `agentory/threads/1797643238-a-connected-repositorys-records-are-never-settled/screenshots/` | the orchestrator |
| Round 2's row stands unanswered at this target: whether `git rev-parse --verify <id>^{commit}` says `fatal: Needed a single revision` on the git of GitHub's runners. The second built-app case at `settle-dialog.test.ts` waits for that message. The merge does not touch the case. | `apps/desktop/test/settle-dialog.test.ts` | the orchestrator, at the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0`, at `<root>` | exit 0. It named `apps/desktop/src/renderer/index.html` (2012 lines, 1984 at the merge base), `apps/desktop/src/renderer/renderer.ts` (925, 914) and `apps/desktop/test/screenshots-views.ts` (918, 914). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.11.0`, at `<root>` | exit 0. It printed `unreached export apps/desktop/test/screenshots.ts:12 VIEWS` alone. |
| Break A: in `<clone>`, `settle: parts.settle` taken out of the `handlerTable` call at `apps/desktop/src/daemon/daemon-wiring-clients.ts:12`; then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-settle.test.ts test/daemon-ledger-export.test.ts` in `<clone>/apps/desktop`; restored after the run | exit 1, 5 failed and 8 passed. Each case of `daemon-settle.test.ts` failed, and each of `daemon-ledger-export.test.ts` passed. |
| Break B: in `<clone>`, `ledgerExport: parts.ledgerExport` taken out of the same call; the same command; restored after the run | exit 1, 7 failed and 6 passed. Each case of `daemon-ledger-export.test.ts` failed, and each of `daemon-settle.test.ts` passed. |
