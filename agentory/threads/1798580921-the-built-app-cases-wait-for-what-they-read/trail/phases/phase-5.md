# Phase 5: 1798580921-the-built-app-cases-wait-for-what-they-read

## What this phase found

**#512: the daemon makes the creations of one repository one after another, and tells repositories apart by the name of their folder** (`apps/desktop/src/daemon/change-queue.ts#orderOf`). So two clones in different places whose folders bear one name still wait for each other. `apps/desktop/test/form-creations.ts#ownRepositories` therefore gives each creating case a copy of the clone in a folder of a name no other case takes, and refuses a name taken twice.

**A slow creation reached later cases in a second way.** Its answer comes under a later case, and the window then brings the view of the slow work item in front. It also closes the form that case has open, where that case pressed no Create of its own yet, read from `apps/desktop/src/renderer/form.ts#takeCreated`. Clone f below shows it with the answer timed on purpose. In clone c, where it was not, the late answers met no later case. `apps/desktop/test/form-creations.ts#answersOwed` notes a creation that was not answered in time, and after such a case the page is loaded again, so the late answer goes to a connection that has gone. The frame named no way for this. A longer wait and a retry were not taken, as the frame rules them out.

**What each creating case reads, and since when.** The stand-in for `gh` notes the folder each call ran in. A creating case reads the calls made in its own clone. That is narrower than the calls since its start, which the frame asks for: a call the daemon makes for another case's clone is in neither.

**The wait for the worktree ends at the base's `README.md` in it**, which every clone of these cases starts with. The work item's view is waited for after that, so a failure says which of the two did not come.

**What a case went on from, and does no more:**

- The case of a number that a work item carries read the work item an earlier case had made. That assertion now stands in the case that makes it.
- The clone `standing` holds a work item from the app's start, for the case that moves its branch to have the lists sent (#440).
- In `work-item-form-choice.test.ts` two cases went on in the form the case before had left open. Each now opens its own.
- The case of one work item for each of two issues, and the one that hands work over, count what stands in their own clones.
- The first four cases of `work-item-form.test.ts` still share one opening of the form, and create nothing before the last of them does.

**A repository the daemon knows at its start is asked for its draft releases**, so the case that lists every call of `gh` now takes that read too (`apps/desktop/src/daemon/github.ts`).

**Two lists' places are read by their text**, as the rule of `docs/testing.md` on the reader's place asks: K14 of `keyboard-place.test.ts`, and the case of #440. Both compared how far the list had scrolled. `apps/desktop/test/reading-place.ts` reads any scrolled column now, not the view's alone. The rule's line `check:` names both files in both editions.

**Seen red.** Each run stands in a clone in the scratch folder, with the breaks written by hand, in `apps/desktop` as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts test/work-item-form-choice.test.ts`, with `-t` where a row says so.

| Clone | What was changed | What failed |
|---|---|---|
| a | One creation of each file held: 75 s at the end of the worktree's making in the first, 45 s before the worktree in the second | Those two cases alone. The first says `the window never showed the view of the work item merry-swan, once its worktree stood`, and the second `timed out after 30000 ms waiting for the worktree <root>/unkept/the-login-redirect-drops-the-query-strin with the files of its base`. `Tests  2 failed | 30 passed (32)` |
| b | The same two holds in the two files as they stood before this phase | Eight cases, six of which hold nothing of the slow creation. `Tests  8 failed | 24 passed (32)` |
| c | As a, without the page loaded again | The same two cases alone: the clones' own names keep the cases apart, and the late answers came where no form stood open. `Tests  2 failed | 30 passed (32)` |
| d | The app opens no view after a creation, `-t` over the creating cases | Each creating case that opens a view, at `the view of the work item <name>, once its worktree stood`. The one that passed makes two work items and opens none. `Tests  12 failed | 1 passed | 19 skipped (32)` |
| e | The keyboard given back with a scroll, the issue list drawn back at its highlighted row, a carried issue not named, a typed number searched for too; `-t` over the four cases, with `keyboard-place.test.ts` | K14: `how far the text "Gamma" moved from 244.03125 px: expected 82 to be less than 1`. #440: `how far the text "#103" moved from 378.6875 px: expected 138 to be less than 1`. The issue a work item carries, and the search, each at its list. `Tests  4 failed | 31 skipped (35)` |
| f | `answersOwed` loads no page again, `-t` over the new case | `expected [ true, 'Still typed', 'witty-pine' ] to deeply equal [ true, 'Still typed', 'hazel-reef' ]`: the view of the held creation came in front under the later case. `Tests  1 failed | 21 skipped (22)` |
| g | The daemon keeps one order for every repository, `-t` over the new case | The creation in the second repository, held behind the first: `timed out after 30000 ms waiting for the worktree <root>/next/bright-delta with the files of its base`. `Tests  1 failed | 21 skipped (22)` |

The new case is "creates in one repository while a creation in another is held". It holds one creation until it lets it go, so it needs no case that fails, and it shows both ways at once.

**The suites run**, in `apps/desktop` with `OWLERY_BACKGROUND=1` at the commit of the tests: `work-item-form`, `work-item-form-choice`, `keyboard-place`, `reading-place`, `kept-findings-view`, `heavy-decision-view`, `citations`, `file-sizes`, `layers`, `limits`, `load-rule` and `waits-calls`.

- At full speed: `Tests  1 failed | 124 passed (125)`. The new case looked for the held work item's line in the inbox, which is not drawn while a view is in front. It now reads the sidebar, and its file alone then passed: `Tests  22 passed (22)`.
- With `OWLERY_TEST_SLOW=1`: `Tests  125 passed (125)`, with that change in.
- `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs` and `node apps/desktop/scripts/limits.mjs`: exit 0.

The readers of the changed helper were found by `git grep -l 'reading-place'` in `apps/desktop/test`, and each ran. `form-creations.ts` is new, and the two files of the form are the ones that import it.

**What stays as it was, and what it costs:**

- The two waits of a creation have 30 s each, and the case that creates during a fetch gives the worktree 40 s. Together they can pass the 60 s of a case. The case then fails at that limit, and its message names the wait it stood at. No limit was lengthened.
- A creation that comes late still adds its line to the lists of the page loaded again. No case counts those lines.
- A person can meet the late answer too. Read, not run, from the same unit: they press Create, close the form and open it again, and the first creation's answer closes the new form with what they typed.

Cases that drive another program:

- `apps/desktop/test/work-item-form.test.ts` its helper `create`, which its creating cases call: the press of Create stands on the form's plan of that clone, shown reached by the wait of `openForm` at line 124; the wait for the view on the worktree made, shown reached by `worktreeMade` in the call before it, at line 173
- `apps/desktop/test/work-item-form.test.ts` "adds an issue to the pick": the press of Create stands on two issues picked, shown reached by the wait at line 572; the reads after it on both lines of the sidebar, shown reached by the wait at line 579
- `apps/desktop/test/work-item-form.test.ts` "asks in Open once one issue is picked": the press of Create stands on the route's fields and the pick, shown reached by the waits at lines 597 and 602; the read of the branches on the form closed, shown reached by the wait at line 637
- `apps/desktop/test/work-item-form.test.ts` "searches GitHub for the words typed": the number typed stands on the two open issues, shown reached by the wait at line 659; the read of the searches on the answer to the number, shown reached by the wait at line 661
- `apps/desktop/test/work-item-form.test.ts` "says that a branch could not be fetched" and "creates while the fetch is under way": the remote taken away stands on the branch fetched, shown reached by the wait of `fetchOnce` at line 130
- `apps/desktop/test/work-item-form.test.ts` "creates in one repository while a creation in another is held": the page loaded again stands on the held creation at work, shown reached by `worktreeMade` at line 746; the second creation on the first still held, shown by the read at line 755; the last read on the late answer taken, shown reached by the wait at line 761 for the lists, which the daemon sends after it
- `apps/desktop/test/work-item-form.test.ts` "keeps the Issue field's list where the person scrolled it": the read of the place stands on the thirteen rows, shown reached by the wait at line 777; the read after it on the field drawn again, shown reached by the wait at line 786
- `apps/desktop/test/work-item-form-choice.test.ts` its helper `created`: the press of Create stands on the issue picked with its branch, shown reached by the wait of `pickIssue`; the wait for the view on the worktree, shown reached by `worktreeMade`
- `apps/desktop/test/work-item-form-choice.test.ts` the two cases of a fetch under way: the press of Create stands on the fetch asked and not answered, shown by the reads at lines 384 and 407 after the choice of the base, which the page shows in the same call
- `apps/desktop/test/keyboard-place.test.ts` K14: the place read stands on the list scrolled in the same call of the page; the read after it on the list drawn again, shown reached by the wait of `redraw`
- `apps/desktop/test/form-creations.ts`: `worktreeMade` is the wait itself; the reload of `answersOwed` stands on the case ended, and its end on a screen in front, shown reached by its wait
- none in `apps/desktop/test/reading-place.ts`: it reads the page for the case that calls it
