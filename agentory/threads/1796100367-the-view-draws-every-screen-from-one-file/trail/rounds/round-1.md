# Review round 1: 1796100367-the-view-draws-every-screen-from-one-file

```iadd
target: 93762172 against origin/release/v0.3.1
```

The round read the branch against `50a04be6`, its merge base with `origin/release/v0.3.1`, through `git diff 50a04be6...93762172`. While the round ran, `origin/release/v0.3.1` moved to `e52ecdad`, the squash merge of #567. That commit changes no file this work changes (`comm -12` of the two name lists printed nothing), and `git merge-tree --write-tree HEAD origin/release/v0.3.1` merged with no conflict, so the round held the work against `50a04be6` and left the merge of the base to the orchestrator.

The round read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md` to `phase-13.md` whole at the target. No `pr.<lang>.md` stands, since `Commit and pull request language` is English. No earlier round record stands. The work moves code and cases and means to change no behaviour, so the axes this round walked are the promises of #532 *Done when* for the view's part, the frame's scenarios, the handovers H1 to H4, the builders' departures from a move that the spawn prompt named, and whether any behaviour changed. The axes *Inputs*, *Authorization*, *Query scope*, *Exclusions & boundaries* and *Security* meet no changed unit, since no unit's body changed but at the departures below.

Facts this round carried from the phase records and did not establish again: the typecheck's exit 0 at each phase, the `app` runs of each phase, and the kills that `agentic mutate` reported for the set-ups of phases 11 to 13. Each is a claim the round read and did not run.

## Findings

### 1. The run `shots` opened few of the pairs `cmp` reported, so "No drawn view changes" stands on a count that cannot fail for a small change

```iadd
severity: should
location: `agentory/threads/1796100367-the-view-draws-every-screen-from-one-file/trail/phases/phase-13.md:51`, `agentory/threads/1796100367-the-view-draws-every-screen-from-one-file/trail/phases/phase-10.md:57`, `agentory/threads/1796100367-the-view-draws-every-screen-from-one-file/gaps.md`
evidence: read `frame/plan.md:68`, `frame/design.md:93`, `trail/phases/phase-10.md:57`, `trail/phases/phase-13.md:45-60`, and the comparison file phase 13 wrote for the 74 pairs through the stand-in; executed `sips -c` crops of four pairs phase 13 did not open (light `summary`, light `picked`, light `commits`, dark `hand-over`) at the base and at the head, and read each crop
```

Why it matters: the kind of this finding is a promise not shown. The scenario "No drawn view changes", `frame/design.md:93`, holds where "each view's file holds the same bytes, or the pair is opened and shows the same view". The run `shots`, `frame/plan.md:68`, says: "Each pair `cmp` reports is opened, and the phase's record says what differs in it." The inspector and the orchestrator read the phase records as holding that scenario for every pair.

What the records show is different. Phase 10's real run found 20 pairs that differ and opened one, `took` (`trail/phases/phase-10.md:57`). It judged the other 19 by whether their bands of differing rows lie within the bands by which the base's two runs differ. Phase 13's run through the stand-in found 70 pairs that differ and opened about ten views by name: `frame`, `issues`, `issues-found`, `tabs`, `rename`, `lapsed`, `direct`, `delete`, `dialog` and `accounts-added` (`trail/phases/phase-13.md:51-58`). It judged the rest by two tests. A dark pair passed where its bands are the base's noise bands. A light pair passed where its count of differing pixels stands within 1,225 of its dark twin's.

Neither test can fail for a small change. A band test passes any change inside a row that the noise already touches, and the noise touches the rows of every commit hash, time and temporary folder. A count test passes any change under about 1,225 pixels, which is more than a word of the column's text. So for the pairs left unopened, the comparison does not show the promise; it shows only that nothing large changed.

The round opened four of the unopened pairs. In each, the only differences are a commit's short hash and a temporary folder's name; the light `commits` pair, for example, differs at the hashes `1e431f5` and `4f8ddb3` and the commits' list. The round's read of the code also holds the promise for this work. Every chunk of drawing code stands in order at the head (Confirmations, "the units moved whole"), and `index.html` changed in seven comment lines and nothing else. So the finding is no sign of a changed view. It is a scenario the plan's own run says how to show, and which the records state as shown for pairs nobody looked at.

The fix is one of two. Open each remaining pair from the folders phase 13 kept and add to the phase record what differs in each. Or, where the orchestrator judges that the code read is enough, add a row to `gaps.md` `## Not verified` that names the pairs left unopened:

```markdown
| "No drawn view changes" for the pairs `cmp` reported and no phase opened: 19 of the 20 pairs of phase 10's real run, and of the 70 pairs of phase 13's run through the stand-in all but `frame`, `issues`, `issues-found`, `tabs`, `rename`, `lapsed`, `direct`, `delete`, `dialog` and `accounts-added`. Those pairs were judged by their bands of differing rows against the base's noise and by their counts against their dark twins (`trail/phases/phase-13.md`), which pass a change inside a noisy row or under about 1,225 pixels. Review round 1 opened light `summary`, light `picked`, light `commits` and dark `hand-over`, and found only hashes and temporary folders differing. The code read holds that no drawing line changed | the orchestrator, who has the remaining pairs opened, or takes the code read in their place and says so in `frame/plan.md` *Judgments of the run* |
```

## Confirmations

What holds, the units moved whole (executed). A script cut each changed file at the base into chunks at its blank lines, and looked for each chunk, in the same order and contiguous, in some file under `apps/desktop/src` and `apps/desktop/test` at the head. Surrounding white space and a leading `export ` were ignored, and with imports and whole-line comments set aside, 3,609 code chunks were read. 71 do not stand whole. In each of those, the lines found nowhere are the departures named below: the `case` labels and `return;` of the old `switch`, the assignments to `front`, `backFront` and `picked` that became setter calls, the `init…` signatures, and `markStepTaken`. A second script compared the multiset of removed lines with that of added lines. Of the source, every line left unmatched is an import, a head comment, a citation, a `case` line, or a `set…`, `take…` or `init…` line. Of the tests, every line left unmatched is an import, a comment, a group's set-up, the second `PLAN` or the `panes` and `openPane` copy. Both scripts can fail, and each printed exactly those departures. A third script looked for a line inside a multi-line template literal whose white space changed. It found three, `apps/desktop/test/terminal-pane.ts:153-155`, re-indented inside JavaScript sent to `app.evaluate`, where white space changes nothing.

What holds, the same cases (executed). `vitest list` in a clone at `50a04be6` and at `93762172` listed 1,490 cases at each, 1,233 of the layer `logic` and 257 of `app`, and the two lists hold the same pairs of project and full name. This also answers phase 10's count of 257 `app` cases passed against 292 earlier (`trail/phases/phase-10.md:54`): the merge base itself lists 257.

What holds, phase 8's `take…` functions (read). Each of `takeLateRegistration`, `takeCreated`, `takeHandedOver`, `takeRegistered`, `takeRegistrationRefused` and `takeFormRefusal` of `apps/desktop/src/renderer/form.ts`, `takeRenamed` and `takeRenameRefusal` of `work-item-dialogs.ts`, and `takeTrashed` and `takeTrashRefused` of `removal.ts` does what its lines did in the base's `onMessage`. The early returns keep their order. In `done`, `takeHandedOver` returns before `takeTrashed`, and `takeRegistered` before `takeRenamed`, as the base's `if` chain did. In `error`, the refusal of a registration and of the Trash come before `answered(...)`, then the rename's and the form's refusals, then `tell(said)`, as at the base.

What holds, the Trash path no case runs (read). `takeTrashed`, `apps/desktop/src/renderer/removal.ts`, clears `trashing` and calls `window.owlery.trashFolder(folder)` where the request's id matches, and tells a failure through `tell` of `./sidebar`. These are the base's eight lines, with `trashing` now a variable of the module that owns the removal dialog. This answers the row of `gaps.md` `## Not verified` that names this read.

What holds, phase 9's table (read). `HANDLERS` of `apps/desktop/src/renderer/renderer.ts` holds one entry for each `case` of the base's `switch`, each with the base's lines or the `take…` call that replaced them. The base's `switch` had no `default`, so a kind the build does not know did nothing. `if (!Object.hasOwn(HANDLERS, message.type)) return;` does the same, and `Object.hasOwn` also refuses a name the object inherits, such as `toString`, which a plain index would have called. `waits.answered(message)` still runs first for every message. This answers the row of `gaps.md` `## Not verified` that names this read.

What holds, phase 10's setters and `init…` functions (read). An imported `let` cannot be assigned in the importing module, so `setFront` of `screens.ts` and `setBackFront` and `setPicked` of `sheet.ts` replace the assignments, and each sets the variable alone. The foot of `renderer.ts` calls the `init…` functions in the order the base added its listeners: the view, the question screen, keep-awake, the theme, the three `keydown` listeners, the menus, `blur`, `pagehide` and `visibilitychange`, the form, the dialogs, accounts, settings, the editor state, the machine, removal and records, then `connect`. Listeners on one element and on the document keep the base's order. The `byId` lookups now run when each module is first evaluated rather than in the root's body. The page's script loads after the markup, so each element stands then. The one top-level call that builds an element, `markPlace("view", …)` at `apps/desktop/src/renderer/column.ts:48`, makes a detached `span` and reads nothing from the page.

What holds, the lines that stay in `showView` (read). `showView` of `apps/desktop/src/renderer/work-item-view.ts` keeps the header, the facts, the detail, the strip and the tabs, and calls `showQuestions`, `showBatch`, `showInspection`, `showPullRequest` and `showChainList` of `./column` for the column's sections below the detail. That is the cut the module's head comment states, and the file stands at 262 lines.

What holds, `pane-links.test.ts`'s own `let panes` and `openPane` (read). `apps/desktop/test/pane-links.test.ts:70-91` keeps its own count, since one of its cases adds the pane its form opened, and a `let` that `terminal-pane.ts` exports cannot be added to in another module. It still pushes into the shared `openedPanes`, which the `afterEach` of `startApp` closes after a failed case, so the clean-up reads the same panes as at the base.

What holds, `PLAN` in two files (read). The fixture stands in two test files with the same lines, as the `left to the build` row of `frame/plan.md` *Alternatives considered* allows. The diff's multiset comparison above counts the second copy and no other change.

What holds, H1 (executed). `ROUTE_PLACES`, `approvalPlaces`, `approvalRoute`, `placeStarted` and `placeWords` stand in `apps/desktop/src/renderer/view/approval-line.ts`, and `apps/desktop/test/view-approval-line.test.ts` holds 22 cases. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/view/approval-line.ts` exited 0 and names `view-approval-line.test.ts` among seven files.

What holds, H2 (executed). A script built the import graph of `apps/desktop/src`. No cycle runs through a renderer module; the two it found are older, among `shared/protocol` and the stage models and in `daemon/chain`. No module of `renderer/view/` touches `document` or `window`, and none imports outside `renderer/view/` and `shared/`. The shared modules this work wrote import only `shared/`. Each new test file of cases carries the layer line of the file it came from, 24 of `logic` and 6 of `app`; the six support modules carry none. The 23 `view-<name>.test.ts` files, with `protocol.test.ts`, `layers.test.ts` and `tests-reading.test.ts`, ran in Electron's Node in the clone: 26 files, 714 cases passed, exit 0.

What holds, H3 and the size bound (executed). `apps/desktop/build.mjs:56` still names `src/renderer/renderer.ts` as the entry. `wc -l` over `apps/desktop/src` and `apps/desktop/test` finds no file past 1,000 lines but `index.html`, at 1,385 lines at the head as at the base; its diff is seven comment lines. The largest after it are `work-item-form.test.ts` at 795, `shared.ts` at 747, `menu-dialogs.test.ts` at 742, `renderer.ts` at 732 and `view-line.test.ts` at 722.

What holds, H4 (read). `apps/desktop/test/screenshots.test.ts` still holds the built-app case, now importing `screenshots-app.ts`, `screenshots-scene.ts` and `screenshots-views.ts`. The `screenshots` entry of `Check inputs` in `agentory/config.json` adds those three files, so a change of them selects the run. `terminal-basics` and `work-item-menu` keep their paths.

What holds, the phase-7 search (executed). The search `frame/design.md` gives for `view.test.ts`, `renderer/view` and `./view` outside this work item, sorted, matches `frame/keep-7.txt` (`diff` exit 0). Neither `apps/desktop/src/renderer/view.ts` nor `apps/desktop/test/view.test.ts` is tracked at the head.

What matched, the `check:` lines of `docs/` (read, a sample). The English and Korean editions change the same `check:` lines. The rules sampled, at `docs/architecture.md:68`, `:364`, `:523`, `:529`, `:549` and `docs/iadd.md:82`, each name files that hold their rules' cases at the head. The run `targets` exited 0.

What matched, `changelog.md` (executed). Its counts hold at the head: 27 modules, `renderer.ts` at 732 lines, `work-item-view.ts` at 262, 23 `view-<module>` test files beside the fixtures, and 1,490 cases.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate, `node scripts/gate.mjs`; the round ran narrow files and the suite stands `unverified` | the work item's tree at the head the inspection reads | the orchestrator, after the rounds settle |
| The views from the dark view `tabs` on, drawn by the real right press of the blue tab | `gaps.md` `## Not verified`, the row that names #560 | the orchestrator or #560, as that row says |
| The `check:` lines of `docs/` outside the six the round sampled, read for whether each names a file that holds its rule's cases | `docs/*.md`, `docs/*.ko.md` | the orchestrator, or the inspector's read of the docs |
| Whether the set-ups of phases 11 to 13 still catch what they caught; the round read that they moved and did not run `agentic mutate` again | `trail/phases/phase-11.md` to `phase-13.md` | the orchestrator, who weighs the phases' runs as claims |
| The merge of `e52ecdad` (#567) into the branch, which stands after this round's target | `origin/release/v0.3.1` | the orchestrator, before the gate |

## Probes

| Command | Result |
|---|---|
| `vitest list` in a `git clone --no-local` at `50a04be6` and at `93762172` | 1,490 cases at each, 1,233 `logic` and 257 `app`; no difference in project and full name |
| `CODE_ONLY=1 SPLIT=1 python3 chunks.py <worktree> 50a04be6 93762172 <each changed file at the base>` | 3,609 code chunks, 71 not whole, each line found nowhere one of the named departures |
| `python3 linediff.py <worktree> 50a04be6 93762172 apps/desktop/src` and the same over `apps/desktop/test` | unmatched lines only of imports, comments, citations, the `switch` and the `set…`, `take…` and `init…` calls; in the tests only imports, comments, set-ups, `PLAN` and `panes` |
| `python3 templates.py <worktree> 50a04be6 HEAD apps/desktop/src apps/desktop/test` | 292 lines inside templates read; three re-indented, `apps/desktop/test/terminal-pane.ts:153-155`, inside JavaScript sent to `app.evaluate` |
| `python3 cycles.py apps/desktop/src` | two cycles, both older than this work; no view module touches the page or imports outside `view/` and `shared/` |
| `node scripts/test-in-electron.mjs test/view-*.test.ts test/protocol.test.ts test/layers.test.ts test/tests-reading.test.ts` in the clone | 26 files, 714 cases passed, exit 0 |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/view/approval-line.ts` | seven files, `view-approval-line.test.ts` among them, exit 0 |
| The phase-7 search of `frame/design.md`, sorted, `diff` against `frame/keep-7.txt` | exit 0 |
| `sips -c` crops of light `summary`, light `picked`, light `commits` and dark `hand-over` from phase 13's runs through the stand-in, base and head | each pair differs only at commit hashes and temporary folders' names |
| `git merge-tree --write-tree HEAD origin/release/v0.3.1` at `e52ecdad` | a tree, exit 0; no file in common with this work's diff |
