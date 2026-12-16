# Base merge 2: 1797363382-run-near-the-usage-limit

## What this phase found

**One merge of the release branch, a merge commit.** `e2603d937` merges the release branch at `a4625dfdb` into the branch at `c5e4d0001`. It brings #71 (`7c697dc82`) and #1345 (`a4625dfdb`). No commit of the branch was rewritten.

**The merge met ten content conflicts.** `apps/desktop/src/daemon/daemon.ts` is #1345's; the other nine are #71's, and each keeps both works.

**`apps/desktop/src/daemon/daemon.ts` takes the release branch's root whole, and this work's five hunks of the root stand in #1345's record and builders.** #1345's frame places them: `frame/design.md` of `1797396192-daemon-root-wiring`, H2, which names the part `usageHold`, and H3, whose item 7 builds `usageHold` after `chainRun` in the chain's builder. Each hunk, against the root at `c5e4d0001`, and where it went:

| Hunk of the root at `c5e4d0001` | Where it stands after the merge |
|---|---|
| `import { UsageHoldSubject } from "./daemon-usage-hold";` | `apps/desktop/src/daemon/daemon-wiring-chain.ts`, beside the chain's other imports, and a type import in `apps/desktop/src/daemon/daemon-parts.ts` |
| The uses `accounts: this.accounts` and `machine: this.machine` of `ChainStageSubject` | `daemon-wiring-chain.ts`, the construction of `parts.chainStage`, as `accounts: parts.accounts` and `machine: parts.machine` after `commitBounds` |
| The prerequisites' use `startResting: (workItemId) => this.chainStart.startResting(workItemId)`, in place of `startBuiltAfter` | `daemon-wiring-chain.ts`, the construction of `parts.prerequisites`, as `startResting: (workItemId) => parts.chainStart.startResting(workItemId)` |
| The comment and the construction `const usageHold = new UsageHoldSubject(...)` | The construction is `parts.usageHold = new UsageHoldSubject(...)` at the end of `wireChain`, after `parts.chainRun`, with each use reached through the record (`parts.*`) or the root's wiring (`root.chains`, `root.isClosed`, `root.queueChange`). The comment is the description of the member `usageHold: UsageHoldSubject` of `DaemonParts`, after `chainRun` |
| The handler table's entry `usageHold` | `apps/desktop/src/daemon/daemon-wiring-clients.ts`, `usageHold: parts.usageHold` after `chainStart` |

The comment's last clause, "No field holds it: nothing reaches it after the table of handlers.", is gone: the record holds the part, as it holds every part. The description keeps the rest of the comment as it stood. The head of `daemon-wiring-chain.ts`, which lists what the builder builds, adds the hold on the usage limit. The hold is built at the place it took in the root at `c5e4d0001`, after the chain's run and before the table of the handlers, so the order of construction #1345's G3 holds is kept. Judged against #1345's `frame/design.md` H2 and H3, and `docs/architecture.md` *Overall layout*, the rule opening **Each subject of the code stands in a module of its own**, which the merge brings.

The root now holds no line of this work. `wc -l` after the merge: `daemon.ts` 510, `daemon-parts.ts` 189, `daemon-wiring-chain.ts` 69, `daemon-wiring-clients.ts` 37.

**#71 and this work each added a row to the rule of a line's state, at different places.** This work adds row 9, `working`, `usage`, after `between`. #71 adds `waiting`, `wrote`, after `lapsed`. Each side renumbered the rows after its own, and the rows from `checks` on took the same numbers on both sides, so git took those lines as one change and left them one short. The merge holds both rows, and the list runs to 23:

- `apps/desktop/src/shared/line-state.ts`, the doc of `lineState`: rows 9 `usage`, 13 `lapsed` and 14 `wrote`, and rows 15 to 23 numbered again. The paragraph on `since` names row 9 (`Chain.since`), row 14 (`CommentEvent.since`), and rows 6, 8, 10, 11, 12, 21 and 22 for the pane's time.
- `apps/desktop/src/shared/protocol-work-item.ts` `LineWhy`, `apps/desktop/src/daemon/last-look.ts` `LINE_WHY` and the `WORDS` of `apps/desktop/test/line-state.test.ts` hold both `usage` and `wrote`, each in the rule's order.
- `apps/desktop/test/line-state.test.ts` holds both cases: this work's row of the usage limit and #71's open writing.

The citations of the rows' numbers that git merged without a conflict, listed by `grep -rnE "\brows? [0-9]+"` over `apps/desktop/src`, `apps/desktop/test` and `docs/*.md`, with each line read for the rule of a line's state:

- `line-state.ts`, `commentsHolding`: row 13 to row 14.
- `line-state.ts`, `pullRequestRow`: rows 14 to 17 and 19, to rows 15 to 18 and 20.
- `apps/desktop/src/renderer/view/notifications.ts`, `BRANCH_ROWS`: rows 14 to 19, to rows 15 to 20.
- `apps/desktop/src/renderer/view/summary.ts`, `inspectionSinceLook`: rows 13 and 17, the lapsed row and the merged row. This was a conflict: this work wrote rows 13 and 16, #71 rows 12 and 16.
- `summary.ts`, `stateNow`: rows 20, 21 and 22, to rows 21, 22 and 23. This work had left them at 19, 20 and 21 after it added row 9, and #71's side numbered them once.

The other lines the search printed cite rows of other tables, such as a frame's acceptance rows.

**The other conflicts of #71.**

- `apps/desktop/test/screenshots.ts` `VIEWS`: this work's `held` and `machine-hold` and #71's `pull-request-comments`, each where its side put it.
- `apps/desktop/test/screenshot-command.test.ts`: the count of the shots of three themes is 492, the base's 474 with three views more, six shots each; the last shot's index is 491.
- `docs/product.md` *Foundation*, the paragraph opening **A work item's line takes one state by one rule, and the daemon sends it.**, and its Korean edition: #71's text, with this work's words on a chain that waits for its account's usage limit to reset put in as this work had them. The two changes touch different sentences.

**No install.** The merge changed no file the `install` entry of `Check inputs` selects.

**The runs.**

- `pnpm run typecheck` in `apps/desktop` on the resolved tree, before the merge commit: passed.
- The files `node apps/desktop/scripts/tests-reading.mjs` lists for the 105 paths of `git diff --name-only c5e4d0001 e2603d937`, 363 files, with `OWLERY_BACKGROUND=1` through `node scripts/test-in-electron.mjs` in `apps/desktop`: 354 passed and 9 skipped, 4,552 cases passed and 18 skipped, in 313 s. The files skipped are those that skip without a setting this run did not give: `screenshots.test.ts` without `OWLERY_SCREENSHOTS`, and `pane-first-start`, `pane-memory`, `korean-input`, `korean-file-edit`, `editor-typed`, `launch`, `pane-session` and `role-session`.
- `test/daemon-usage-hold.test.ts` and `test/daemon-prerequisites.test.ts` with `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1`: 2 files passed, 24 cases.
- Three seams the placement wrote, each broken with `agentic mutate` in `apps/desktop` and run against the one case that reaches it, each red:
  - `daemon-wiring-clients.ts`, the handler table's `usageHold: parts.usageHold,` replaced with a stand-in whose `startPastHold` does nothing: `test/daemon-usage-hold.test.ts`, `-t 'starts the held chain at once'`, timed out waiting for the answer to its `startPastHold`.
  - `daemon-wiring-chain.ts`, the prerequisites' `startResting` replaced with `async () => undefined`: `test/daemon-prerequisites.test.ts`, `-t 'rests each of two work items built after the first'`, timed out waiting for the builds of the second and the third.
  - `daemon-wiring-chain.ts`, the chain stage's `machine: parts.machine` replaced with a share of 100: `test/daemon-usage-hold.test.ts`, `-t 'starts it once the person sets a share above its value'`, failed at its first assertion, since the chain no longer rests on the hold at 95%.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0` names three files past the guide of 800 lines that this work grew: `apps/desktop/src/daemon/daemon-chain-run.ts` 917 (905 at the merge base), `apps/desktop/src/renderer/index.html` 1,935 (1,908) and `apps/desktop/test/screenshots-views.ts` 869 (862). The proofer judges each, as this repository's `CLAUDE.md` *Review* asks. The merge itself grew none of them.
- No `Fast checks` key stands in `agentory/config.json`, so none ran.
- Not run: the screenshot run. The merge's diff changes paths the `screenshots` entry of `Check inputs` selects, #71's changes under `apps/desktop/src/renderer/` and `apps/desktop/src/shared/` among them, so this repository's `CLAUDE.md` *Work items across sessions and machines* owes a run of the views whose shots this work commits, `held` and `machine-hold`. This spawn did not take it.

**What the merge leaves for another party.** The doc of `VIEWS` in `apps/desktop/test/screenshots.ts` names neither this work's views `held` and `machine-hold` nor #71's `pull-request-comments`. Each side left it so, and the merge changed no sentence of it.
