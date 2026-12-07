# Review round 3: 1796492565-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed

```iadd
target: 45b0ac52ba46a32e4fe20780d049c27c6666034c, fixes c095b3ed..45b0ac52
```

This is the verifying round of round 2's fix pass. It reads the range `c095b3ed..45b0ac52`: `979bd174` (both READMEs), `6dd88e40` (the built-app case reordered and the new `logic` file `apps/desktop/test/merge-pull-request.test.ts`), `7194e576` (`calledToMerge` at 30 s), and `45b0ac52` (round 2's close blocks and acceptance row 5's *Verifiable how* cell). It answers each finding round 2 closed, and reviews the new file as code. It reads the changed and new cases for the class #970 fixes: a press before the state it assumes, a wait shorter than 30 s or on a span of time, and a read of git or of the daemon's state before the daemon answered.

Carried from round 2, and not re-derived: where the press, the judgment and the control live (`apps/desktop/src/daemon/daemon-merge-pull-request.ts`, `apps/desktop/src/shared/merge-offer.ts`, `apps/desktop/src/renderer/merge-pull-request.ts`); that `ghStandIn` of `apps/desktop/test/chain-run.ts` is the `gh` the cases give; and that #970's H4 moves the default of `BuiltApp#until` to 30 s when #970 merges into the base, as #970's frame on its branch states. Re-derived at the target: the default of `BuiltApp#until` is still 15 s (`apps/desktop/test/built-app.ts:452`). Every verdict below was reached at the target.

## Findings

This round opens no finding. The fix diff introduced no defect this round found, and no close of round 2 fails to hold.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `README.md:91` and `README.ko.md:91` now say that a press merges "while the inspection is cleared at the branch's head or the branch is a hotfix branch", which is the hotfix exception *Scope* item 4 (`frame/design.md:48`) asks for. They cite item 7 of `docs/iadd.md` *What holds for every workflow* for the press's conditions, so they no longer copy them. The sentence agrees with the code: `apps/desktop/src/shared/merge-offer.ts:69-73` refuses a draft first, then offers `cleared`, then `hotfix`. Both anchors resolve: `docs/iadd.md:213` and `docs/iadd.ko.md:213`. Item 7 at the target does not yet hold the press. The settle writes it from the `to:` texts at `frame/design.md:116` and `:121`, in the same release, before the release branch reaches `main`, as round 2's finding states. Executed: the plugin's `chain_check.py --worktree` printed no repetition notice at `frame/design.md:116`, where round 2's run printed one for `README.md`. `git grep -n -F "inspection is cleared at that head"` and `git grep -n -F "그 head에서 검수가 합격인"` at the target, outside `agentory/threads`, printed nothing. That search is a sample: a statement of the old wording in other words escapes it. `citations.test.ts`, which reads both READMEs, passed in the round's clone (see `## Probes`).

```iadd
confirms: round-2#2
```
What holds: the round's paste-ready reorder stands at `apps/desktop/test/merge-pull-request-view.test.ts:76-103`. The pid loop and the fixed second are gone. Each wait is now on what the window draws: the refusal under the first work item (`:85`), the other work item's view (`:88`), then the first again with its refusal (`:92`). The absence at `:89` is read once the refusal is known to have reached the window. `showView` draws the title and the pull request section in one synchronous call (`apps/desktop/src/renderer/work-item-view.ts:156`, `:185`), so the wait at `:88` cannot end between the two. The other half of the close stands too. The claim the reorder cannot pin, a refusal that comes while another work item is in front, is held by the new `logic` case at `apps/desktop/test/merge-pull-request.test.ts:61-72`. That case calls the control itself with no wait. The fix pass's red claims hold, executed in the round's clone. Mutant 1 stored the refusal under the work item in front (`refusals.set(shownFor?.workItemId ?? workItemId, ...)` at `merge-pull-request.ts:70`), and the case failed at `merge-pull-request.test.ts:69` because the other work item showed the refusal. Mutant 2 dropped a refusal whose work item is not in front (`if (shownFor?.workItemId === workItemId)` before that `set`), and the case failed at `:71` because the first work item showed "". The case fails on the line that names each guard. The reorder's red against the drop is read: a `showMerge` that deletes another work item's refusal leaves `:92` waiting for a sentence that never comes (`merge-pull-request.ts:34-37`). Acceptance row 5's cell at `frame/design.md:89` now names the new file for this claim, which matches the tree. The new file is not a duplicate in its group: `apps/desktop/test/view-merge-pull-request.test.ts` holds the words, the built-app file holds the window, and no other case calls `takeMergeRefusal` while another work item is in front. Its name follows *Scope* item 6, and `tests-reading.mjs` lists it for `apps/desktop/src/renderer/merge-pull-request.ts`, so a change of the control runs it. `vi.mock` of renderer modules in a `logic` file is the suite's own form (`apps/desktop/test/ledger.test.ts`, `apps/desktop/test/session-log.test.ts` among others).

```iadd
confirms: round-2#3
```
What holds: `calledToMerge` gives up at 30 s, and its doc comment says so (`apps/desktop/test/merge-pull-request-view.test.ts:34-36`). Its poll of 50 ms is a poll on a state, not a wait on a span of time. The fix pass named the method it used for the class: `git grep -n "Date.now() +"` over the built-app files this work adds or changes. Run again at the target, it printed `merge-pull-request-view.test.ts:36`, this fix, and `screenshots-views.ts:401`. That second line is #955's loop of 10 s on the base, which this work does not change and #970's search reads there. That search is a sample on one spelling of a deadline. The other waits of the file take `BuiltApp#until`'s default, which #970's H4 moves.

What matched: the changed case, read for #970's class. Each press follows a wait for the state it assumes: `:79` after `:78`, `:83` after `:80`, `:87` once the sidebar drew both lines (it drew `LINE` at `:78`, from one store), `:91` after `:88`, and `:97` after `:92-93`. No wait measures a span of time. The read at `:99` follows `calledToMerge`: the click's handler draws "Merging…" and takes the refusal back in the same turn, before it sends the press (`apps/desktop/src/renderer/merge-pull-request.ts:84-88`), so the window holds that state before the daemon can call `gh`. No case of the range reads git. The new `logic` case starts no window and waits on nothing, which #970's frame leaves outside its class (`logic` files, *Out*). The describe's bound of 60 s holds the first case's waits together. That case took 4.1 s at a load of 5 to 6 in this round's run. #970's slowed gate run is the run that reads it under a slowed page.

What matched: the fix pass's account of the range. `trail/phases/phase-1.md:45`, `gaps.md` and `changelog.md` stay true with the new file beside the built-app one. The pass changes nothing a person sees in the app, so `changelog.md` owes no line. The close block of round 2's finding 2 carries a `location:` line naming the new file, and the chain check accepted it.

One subject: `apps/desktop/src/daemon/daemon.ts` it is the daemon's root, which builds and wires each subject, and this work adds only the press's import, field, construction, handler entry and close; the fix range does not change it, and at 999 lines it stands one line under the limit of 1,000.

One subject: `apps/desktop/src/daemon/github.ts` it holds every call of the person's `gh` and the reading of what each prints, and this work adds the two fields of `gh pr view` and their read; the fix range does not change it.

One subject: `apps/desktop/src/renderer/index.html` it is the window's page, its markup and its styles, which `EXCEPTIONS` of `scripts/file-sizes.mjs` names, and this work adds the merge button and its style; the fix range does not change it.

One subject: `apps/desktop/src/renderer/renderer.ts` it is the window's root, the table of the daemon's messages and the wiring of its parts, and this work adds one handler and one line of the refusal's routing; the fix range does not change it.

One subject: `apps/desktop/test/pull-request.test.ts` it holds the cases of the pull request's parts that read no daemon, and this work adds one case of the read of `gh pr view`; the fix range does not change it.

One subject: `apps/desktop/test/screenshots-views.ts` it brings each view of the screenshot run's list to the front and takes it back, and this work adds four views of that list and their leaves; the fix range does not change it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck of the new file and of the reordered case. The fix pass claims `pnpm run typecheck` exited 0 at `7194e576`. This round did not run it, by contract rule 2: vitest does not check types, so a type error shows only there. | `apps/desktop/test/merge-pull-request.test.ts`, `apps/desktop/test/merge-pull-request-view.test.ts` | The orchestrator, at its broad gate's run, as `gaps.md` *Not verified* names it |
| The whole suite and the documents' leg at the head the inspection reads. The suite stays `unverified`. | `gaps.md` *Not verified*, its second row | The orchestrator, at its broad gate's run |
| The press merges a pull request on GitHub through the person's own `gh`, and GitHub's refusal reaches the button. | `frame/questions.md` Q1 | A person, as `gaps.md` *Not verified* names |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the branch worktree into `<scratch>/round-3/clone`, `git checkout 45b0ac52`, `pnpm install --frozen-lockfile`, and electron's `install.js` | the clone at the target, with its own `node_modules` and Electron |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-pull-request.test.ts` in `apps/desktop` of the clone, the file checked as present first | 1 passed, exit 0 |
| The same, with line 70 of `src/renderer/merge-pull-request.ts` written as `refusals.set(shownFor?.workItemId ?? workItemId, {` through the `Edit` tool | exit 1, failed at `test/merge-pull-request.test.ts:69`: the other work item's view showed GitHub's refusal |
| The same, with that line written as `if (shownFor?.workItemId === workItemId) refusals.set(workItemId, {` through the `Edit` tool, then written back; `git hash-object` of the file `29eec916f` before the first mutant and after the restore | exit 1, failed at `test/merge-pull-request.test.ts:71`: the first work item's view showed "" |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/merge-pull-request-view.test.ts` in `apps/desktop` of the clone, in the launcher's turn, the file checked as present first; `sysctl -n vm.loadavg` before and after | 2 passed, exit 0, the reordered case in 4073 ms; load 5.06 before and 6.18 after |
| `node apps/desktop/scripts/tests-reading.mjs $(cat <scratch>/changed.txt)` over the paths `git diff --name-only c095b3ed 45b0ac52 -- . ':(exclude)agentory/threads'` lists (`README.ko.md`, `README.md`, the two test files) | 7 files; the 6 that are no built-app file written to `<scratch>/reading-other.txt`, checked as not empty |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs $(cat <scratch>/reading-other.txt)` in `apps/desktop` of the clone | `citations`, `file-sizes`, `merge-pull-request`, `pr-check-hotfix`, `pr-check-post` and `worktree-ports` passed, exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, in the branch worktree | exit 0; six files past the guide of 800 that the change grew: `daemon.ts` 999, `github.ts` 802, `index.html` 1675, `renderer.ts` 829, `pull-request.test.ts` 808, `screenshots-views.ts` 956, the same as at round 2's target |
| `git grep -n "Date.now() +" 45b0ac52 --` the four test files this work adds or changes | `merge-pull-request-view.test.ts:36` (30 s) and `screenshots-views.ts:401` (#955's loop on the base) |
| The plugin's `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree` | exit 0 before this record. It named round 2's three closes as owing a verifying round. It printed no repetition notice, and named the absent `trail/gate.md` and `inspection.md`, which are not this round's. After this record, exit 0: it names no close as owing a round and refuses nothing of this record, and still names the absent `trail/gate.md` and `inspection.md` |
