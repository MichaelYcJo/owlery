# Review round 2: 1797232019-the-typed-runs-bar-names-a-full-stop-as-the-sentences-own

```iadd
target: 0bd171a31, fixes 83f8d8742..0bd171a31
```

This round verifies round 1's fix pass. It opened round 1's record first, then issue #1228 with its comment and `routing.md`. It then read every change from round 1's target `83f8d8742` to `0bd171a31`, and the code that change calls, before it opened the frame and the other records. Under `apps/` and `.github/` that range changes one file, `apps/desktop/test/korean-pane.test.ts` (`c1a098546`). The rest of the range is records: the nit corrections of `1645e0e77` in `changelog.md` and `frame/plan.md` *Judgments of the run*, round 1's record, and its close. The correction rows of `frame/plan.md` *Judgments of the run* were read as the frame's statements, the row of `1645e0e77` on H2 among them.

The round also read the whole diff against `origin/release/v0.8.0`. Outside the fix diff, the code is the code round 1 reviewed at `83f8d8742`, byte for byte (`git diff 83f8d8742 0bd171a31 -- apps .github` changes only the test file above). So this round carried round 1's stage 1 answers on that code as coordinates, and reached no new verdict on it. These carried facts are: the bars of the three runs and `korean-said.ts`, the version move's shape, the order of `recorder.take()` in `korean-input.test.ts`, and round 1's `## Not judged` row on whether a Korean composition survives the bar changing. That row is still open, and it is the person's run of Q1 of `frame/questions.md`, which `gaps.md` `## Not verified` holds. This round ran its own narrow files, the finding's mutants and the two commands of the repository's `CLAUDE.md` again (`## Probes`).

In the commands below, `<root>` is the worktree of the branch, and `<clone>` is this round's own clone of the repository at `0bd171a31`, made with `git clone --no-local` in the round's scratch folder, with the worktree's two `node_modules` folders copied in. The clone stands as committed: each probe edit was restored, and `git status --porcelain` in `<clone>` printed nothing after the last one.

## Findings

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the two cases now hold both halves of A5 and A6 that round 1 found unheld. The case at `apps/desktop/test/korean-pane.test.ts:157` waits on states, not on timers. It asserts the first bar in the call (`:169`). It appends `글.` with no Return, and waits until the bar of those bytes is up (`:172`). Only then does it send the Return. A `pending` that returns nothing before a Return now fails it at `:172`: "timed out after 30000 ms waiting for the bar of the bytes typed before the Return". The case at `:188` gives the wait a page that holds its answer to every look after the first. So a look stands in flight when the Return arrives (`:216`, `:218`). It asserts that the wait has not returned while that look is held (`:219`). A `finally` that does not await `watching` now fails it at `:219`: "expected true to be false". Executed: each of the two mutants of the finding's `evidence:` line was run again by hand in `<clone>`, and each failing line was read for the guard it names (`## Probes`).

The fix's class was read against the close's `answer:`. The fix replaced no mechanism: it changes cases, and no code of `korean-pane.ts`. The defect it holds is a race, a look in flight at the wait's end. The case of `:188` opens that window, since its page holds the look until after the wait for the Return has returned. The `answer:` names five mutants, all red, and no survivor. This round ran the same five over `korean-pane.ts` at the target in one `agentic mutate` batch, and all five were red. The finding's block holds no `recurs:` line, so no path list is owed.

What matched: the fix diff keeps what the issue asks. It changes no code the person's runs execute. It makes the cases fail where the terminal pane's bar would show nothing while a person types, the defect of #1228's comment. Executed in `<clone>`: the four narrow files passed, 44 cases (`## Probes`).

What matched: what worked before still works. The rewritten case keeps every assertion of the old one, and tightens two. The first bar is compared whole, where the old case read only that it held `nothing yet`. The bar of the typed bytes is awaited before the Return, where the old case only checked that it appeared at some point. The checks of no unchanged bar put up again, of the last bar, and of no look after the wait stay (`korean-pane.test.ts:175-182`). Read.

What matched: the fix diff touches no seam that *Probes and regression tests* has a round break. It splits no module, and it removes, moves or narrows no behaviour a case held, by the line above. The two cases drive a stand-in object for the app's page and a file under a temporary folder. Neither drives a window or a process, so `skills/code-review/when-a-case-acts.md` was not owed. Read.

What matched: the new case at `:188` covers what its group does not. Of the five mutants, the one that drops the await of the look in flight fails only that case (`## Probes`), so the two cases do not hold one fact. Executed.

What matched: the suite is labelled honestly. `gaps.md` `## Not verified` still gives the broad gate to the orchestrator, and the close names only the narrow file and the typecheck it ran. Read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.8.0." `korean-pane.test.ts` holds 226 lines. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed three lines, the same three round 1 judged. The two cases the fix added are not among them. This round judged each line again by reading the cases and `korean-said.ts`, and each case stands.

- `korean-said.test.ts:16` paired with `:27`: `:27` alone opens its text with a space. So only it holds the empty part dropped before `a space`, which `saidText`'s `run !== ""` guard and `saidKeys`'s `close` keep. `:16` holds the full stop and the `.` key in words, which `:27` holds nowhere.
- `korean-said.test.ts:56` paired with `view-stage.test.ts:219`, `view-summary.test.ts:435` and `worktrees-folder.test.ts:26`: the bodies share only their shape, calls each compared with a string. The subjects are unrelated. `:56` holds how received bytes are said, which A5 states.
- `korean-said.test.ts:44` paired with `:49`: `saidLine` has two guards, and each case reaches one. `:44`'s lines hold a comma and a question mark, which the first guard refuses before the order is read. `:49`'s lines hold only letters, spaces and full stops, so only the second guard, the order of spaces and full stops against the keys, refuses them.

The records were read at the target, the correction rows first. Round 1's three nits stand corrected. `changelog.md` now says the bar "stops changing once the line's wait ends", which `waitForTyped` does (`korean-pane.ts:506-511`). It names the version move by this work item's role. The correction row of `1645e0e77` gives H2's received part as the bytes since the run last took the receiver's bytes, which `Received.pending` reads (`korean-pane.ts:251-255`). The phase record's sentence that the wait's end "awaits the one in flight" holds at the target.

Two observations open no finding. First, the docstring of `barText` (`apps/desktop/test/korean-pane.ts:471`) still calls `received` "the bytes since the bar was shown", the H2 wording the correction row replaced. Its only caller passes `received.pending()`, and the two sets differ only for a byte that arrives between the previous line's read and this bar, so no reader who follows the comment does anything wrong. Second, the assertion at `korean-pane.test.ts:169` needs the first look to call the page before `waitForTyped` first yields. A later `look` that read the receiver's file asynchronously would turn it red, though the bar would still come before the first interval. The comment above it says it pins "the first look is made in the call", so it claims no more than it pins.

This round leaves nothing open. What comes due is the orchestrator's: its runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and the inspector's spawn after them. A1, A2, A3 and A5 on the real path are a person's typed runs, Q1 of `frame/questions.md`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The typecheck at `c1a098546` and the suite as a whole. The close says `pnpm run typecheck` exits 0. This round read that as a claim and did not run it, since the typecheck and the full suite belong to the broad gate (contract rule 2). | `apps/desktop/test/korean-pane.test.ts`; `gaps.md` `## Not verified` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/korean-pane.test.ts test/korean-said.test.ts test/editor-korean.test.ts test/korean-file-edit-run.test.ts` in `<clone>/apps/desktop` | exit 0: 4 files, 44 cases passed; `korean-pane.test.ts` took 3.1 s against the 5 s budget of the `logic` layer, 990 ms of it in the case at `:157` and 523 ms in the case at `:188` |
| `agentic mutate <clone>/apps/desktop/test/korean-pane.ts` with five mutants: `pending` returning `Buffer.alloc(0)` before a Return; `await watching;` removed; the first `await look();` removed; `if (text === shown) return;` removed; `if (!ended) await look();` as `await look();`; `--tests "node scripts/test-in-electron.mjs test/korean-pane.test.ts" --cwd <clone>/apps/desktop` | baseline passed; 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict |
| `await watching;` removed from `waitForTyped`'s `finally` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/korean-pane.test.ts` in `<clone>/apps/desktop`, then restored | exit 1: only "ends a line's wait only once the look in flight has landed" failed, at `korean-pane.test.ts:219`, "expected true to be false" |
| `pending` returning `Buffer.alloc(0)` before a Return through the `Edit` tool, the same command, then restored | exit 1: the case at `:157` failed at `:172`, "timed out after 30000 ms waiting for the bar of the bytes typed before the Return"; the case at `:188` failed at `:216`, "timed out after 30000 ms waiting for a look of the bytes typed, which the page holds" |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | three `paired` lines, judged under `## Confirmations` |
