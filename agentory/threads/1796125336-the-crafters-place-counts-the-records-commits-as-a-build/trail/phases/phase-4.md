# Phase 4: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

## What this phase found

### The frame holds for this phase

The build read the frame at `d4902559`, as folded in `eafa559f`. Each coordinate the phase stands on is where `frame/plan.md` *Technical context* and `frame/design.md` `## Removes` put it: `apps/desktop/test/screenshots-views.ts#reviewed` waited for the crafter's note "2 commits" and `#inspection-only` for "1 commit", and the scene of `apps/desktop/test/screenshots-app.ts` commits what *Grounding*, "The screenshot scene's work items, as their commits stand", says. Row 4's *Delivers* cell no longer holds the built-app case of the line, which phase 3 took. Judged against `frame/design.md` S12 and `frame/plan.md` *Phases*, row 4.

### What the build wrote

- `screenshots-views.ts` gains `CRAFTER_NOTE`, the expression of the crafter's note of the view's approval line, and each wait of a view that draws a crafter's place names its note: "Not started" at `batch`, with no button, as S12 gives it; "Your session" at `reviewed`, `inspection-only` and `frame`, whose branches hold commits of their records alone and whose routings name the session; and the count of the commits of code at `view`, `parked`, `finished`, `lapsed`, `judged-direct`, `took` and `setup-failed`. The inbox's wait names the note of its preview's crafter place, "2 commits". The views `find`, `picked`, `commits` and `menu` bring a view of that list to the front first, so they wait for its note too. The waits of `reviewed` and `inspection-only` are the two of `## Removes`, changed in place.
- The view `build` keeps its wait for "Failed", which the failed stage gives and no count changes.
- **A20, a commit of code in the work item of `reviewed`.** The build added none. The scene keeps the routing's commit and the round's, and the view draws Crafter "Your session" beside Proofer "1 round", which is what a round over records alone gives under a routing that names the session. A commit of code would make the view draw "1 commit" and say nothing of the rule this work adds.

No gap of the frame was filled.

### Which views changed

The note at the base is the count of every commit of the branch after its base, which each shot also draws as how far the branch is ahead, in the facts or beside the branch's name. The note at the head is what the wait names, and the real command passed each wait of the views before `tabs`.

| View | Work item | Note at the base | Note at the head | In the shot |
|---|---|---|---|---|
| `inbox`, `menu` | the shown one, in the inbox's preview | 4 commits | 2 commits | yes |
| `view`, `find` | the shown one | 4 commits | 2 commits | yes |
| `parked` | the parked one | 4 commits | 1 commit | yes |
| `batch` | the request's first | 2 commits | Not started | yes |
| `finished`, `picked` | the finished one | 8 commits | 2 commits | yes |
| `lapsed` | the lapsed one | 5 commits | 1 commit | yes |
| `commits` | the lapsed one, in the inbox's preview | 5 commits | 1 commit | yes |
| `reviewed` | the one made on "Review only" | 2 commits | Your session | yes |
| `inspection-only` | the one made on "Inspection only" | 1 commit | Your session | yes |
| `judged-direct` | the one judged direct | 2 commits | 1 commit | yes |
| `frame` | the one whose frame stage failed | 1 commit | Your session | yes |
| `took` | the one that took another's commit | 3 commits | 2 commits | yes |
| `setup-failed` | the one whose setup failed | 3 commits | 1 commit | no: the column is scrolled to the setup, past the approval line |
| `build` | the one whose build failed | Failed | Failed | yes, unchanged |
| `route` | the shown one, behind the route dialog | 4 commits | 2 commits | no: the dialog covers the crafter's place |

The shots of the fifteen views marked yes whose note changed are committed. The other views draw no crafter's place (`summary`, `questions`, `direct`, `narrowed`), or draw the inbox's preview of the shown work item behind a dialog that covers its crafter's place (`route`, `dialog`, `issues`, `issues-found`, `issues-picked`, `hand-over`, `settings`, `accounts`, `accounts-adding`, `accounts-added`, `machine`, `app-settings`, `delete`, `check-move`), as the Night watch dark shot of each shows. The views `tabs` and `rename` show the work item at review, whose branch holds one commit and no records, so its count of the build's commits is the count of every commit (S5); no run of this phase reached them. Judged against `docs/design.md` *A pull request that changes the window carries its screenshots*, which owes a shot of each view the work changed: a view whose shot draws no changed note did not change.

### The runs

- `pnpm run typecheck` in `apps/desktop` at the change before `37a92471`: exit 0.
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/screenshots-views.ts` from the repository's top printed `apps/desktop/test/file-sizes.test.ts` and `apps/desktop/test/screenshots.test.ts`. `node scripts/test-in-electron.mjs test/file-sizes.test.ts` in `apps/desktop`: 9 passed.
- The heavy command, `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots` from the repository's top at `37a92471`, with `OWLERY_SCREENSHOT_DIR` naming the phase's scratch folder, at loads of 19.5 before and 9.7 after: it passed every wait of the 21 views before `tabs` in Night watch's dark appearance, the inbox's, `batch`'s, `reviewed`'s and `inspection-only`'s among them, wrote their 21 files, and stopped at `tabs` with "the window never showed the blue tab's menu". That is #560, which Q1 of `frame/questions.md` names: the run stops at `tabs`, so Q1's answer is its second option.
- Q1's default, the same test code taking the views the real command did not reach: a probe, a copy of `apps/desktop/test/screenshots.test.ts` whose list holds every view but `tabs` and `rename` in every theme and leaves out the two checks of the whole run that a shorter list cannot pass, the count of distinct files and the calls of `gh`. It ran once at `37a92471` with `OWLERY_SCREENSHOTS=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_screenshots.test.ts`, passed every wait of its 210 shots, the pinned notes among them in each of the six appearances, and was removed. The committed shots of Night watch's light appearance and of Register's and Desk's two come from it; Night watch's dark shots come from the real command. `gaps.md` *Not verified* holds the real press past `tabs` for #560.
- A departure from Q1's default: it has the shots the real command does not reach taken by the test code opening each owed view alone, and the build took them in one run over every view but `tabs` and `rename`, since a view of the list brings the views it stands on to the front itself (`picked` opens `finished`, `commits` opens `lapsed`, `menu` opens `inbox`), and one start of the scene costs one wait for the machine where fifteen cost fifteen. The shots taken that way are every committed shot but the fifteen of Night watch's dark appearance. Judged against `frame/questions.md` Q1.
- The build ran no batch of the built-app files: the phase changes no path of `apps/desktop/src/`, as row 4's *Verified by* cell gives it.

### Seen red

The waits that name the crafter's note were seen red against the view of before this work, by `agentic mutate` of `apps/desktop/src/renderer/view/approval-line.ts`, `workItem.buildCommits ?? workItem.newCommits ?? 0` to `workItem.newCommits ?? 0`, at `99a85afb`. Its `--tests` ran a probe, `apps/desktop/test/test_tmp_crafter_waits.test.ts`, which started the screenshot scene and brought each view of the table above but `build` and `route` to the front in Night watch's dark appearance, caught each wait that failed, wrote its view to the phase's scratch folder, and failed where any did. The probe passed against the file as it is, and was red against the mutant: the waits of all sixteen views it brought failed. Each of them passed against the file as it is, and the mutant changes no word of the window but the crafter's note, so each failed on that note; the failure's message names the whole wait, not the term that was false. The file was restored by `agentic mutate` and the probe removed after the run.

### Mutations

The phase adds no behaviour to the app: it changes the waits of a test file and commits shots. The one mutation above shows the waits red, and the phase owes no other.
