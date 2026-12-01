# Phase 7: 1796100367-the-view-draws-every-screen-from-one-file

## What this phase found

### The frame, judged before the build

The frame holds for this phase but for one premise, named under *A departure from the frame* below. No unit left in `view.ts` read a unit of a later phase's subject, so no unit moved down into a module several subjects read. The fold at `4a91b253` placed the "Setup" section with "A view's facts", and the build followed it.

The framer's cut of the base at `39d33ea2` disagreed with the subjects' table of `frame/design.md` *Scope* in three places. The table decided each, as the spawn asked:

- `HAND_OVER_OPTION` and `pickedForm` stood in the framer's range of the issues. They say what the form's "Open" offers and which of the form's fields stand for the issues picked, and the row of "The Issue field" names the form's list of issues alone. They stand in "The form".
- `baseSays`, `lateSays` and `unanswered` stood in the framer's range of the route. Each says what the form holds or says of a base's fetch, which the row of "The form" names as the menu of the base. They stand in "The form".
- `agentKind`, `NEW_WORK_ITEM_SAYS`, `REGISTER_ONLY_SAYS` and `rowButtons` stood in the head range and in the range of the records place. Phases 5 and 6 left them for "The form", since each opens the "New work item" form or stands in it. They stand in "The form".

### A departure from the frame

The row "Where the fixtures that several successors of `view.test.ts` use stand" of `frame/plan.md` *Alternatives considered* leaves the place of a fixture to the build, on the premise that no case's name or body depends on where a fixture stands. That premise does not hold for `PLAN`. `view.test.ts` declared it as `const PLAN: FormPlan = {…}`, and TypeScript narrows a constant of a union type to the member its value has, inside the file that declares it. The first line of the group "routeFields" reads `PLAN.localBases`, which only the narrowed type holds. The mover put `PLAN` into `test/view-fixtures.ts`, since the cases of the form and of the route both read it. Imported from there, `PLAN` has the declared type `FormPlan`, and `pnpm run typecheck` failed with `test/view-route.test.ts(8,68): error TS2339: Property 'localBases' does not exist on type 'FormPlan'`.

The build kept every case's body as it stood and placed `PLAN` in each test file that reads it: once in `test/view-form.test.ts`, between the groups "workItemFields" and "planAnswer" where it stood in `view.test.ts`, and once in `test/view-route.test.ts`, before its first group. Both copies are the fixture of `view.test.ts` at `4a91b253`, byte for byte with its comment, and neither is exported. `test/view-fixtures.ts` is as it was at `4a91b253`. The other way was to change the fixture's declared type in `view-fixtures.ts`, which rewrites a line of a moved unit, and the spawn and *Scope* item 8 allow no change inside a moved unit but a citation. The cost is that the fixture now stands twice. The orchestrator reads this as a premise of a `left to the build` row that did not hold, and as a choice the framer may fold.

### Decisions of the build

- **The modules' names**, left to the build by the row "The names of the modules of *Scope* items 1, 3 and 4 other than H1's" of `frame/plan.md` *Alternatives considered*. "The form" stands in `apps/desktop/src/renderer/view/form.ts`, "The Issue field" in `apps/desktop/src/renderer/view/issue-field.ts`, and "The route" in `apps/desktop/src/renderer/view/route.ts`. Their cases stand in `apps/desktop/test/view-form.test.ts`, `apps/desktop/test/view-issue-field.test.ts` and `apps/desktop/test/view-route.test.ts`, by H2. `issue-field.ts` bears the name of the module of `src/renderer/` that draws the field, as `machine.ts` of the folder bears that of `src/renderer/machine.ts`.
- **The test file of the four groups that read `src/shared/protocol.ts`** (*Scope* item 2). It is `apps/desktop/test/protocol.test.ts`, on the layer `logic`, named after the module its cases read, as `machine.test.ts` and `inspection-sheet.test.ts` are named after theirs. It holds "matchesBranch", "mergesInto", "unreadPattern" and "isRouteChoice". No file of that name stood at `4a91b253`. The part of #532 that cuts the daemon's other modules cuts `protocol.ts`, and its merge may want a file of that name too; the later of the two merges of the base meets it (`frame/plan.md` *Overlap with the release*).
- **Which groups moved where.**
  - `view-form.test.ts` holds "agentKind", "registerFields", "workItemFields", "planAnswer", "planLine", "branchMenu", "shownSetup", "baseMenu", "asksFetch" and "baseSays".
  - `view-issue-field.test.ts` holds "the Issue field of the New work item form", whose cases also read `HAND_OVER_OPTION` and `pickedForm` from `form.ts` and `issueMark` from `work-item.ts`.
  - `view-route.test.ts` holds "routeFields", "routeOpening" and "routeDialog".
  - The group "setupSection" moved to the end of `view-facts.test.ts`, as the fold at `4a91b253` gives. The file gained the imports of `RUN_SETUP_SAYS`, `setupSection`, `setupMark` and `RUNNING_SETUP`.
- **The imports of the folder.** `route.ts` imports `form.ts`, for `FormPlan`, `planOf` and `localOf`. `form.ts` imports `plan.ts` and `words.ts`, `issue-field.ts` imports `connection.ts`, and `facts.ts` gained no import. So subjects' modules import each other in one direction (H2). The script `circles.cjs` of phase 6 walked each module's `from "./…"` lines depth first and printed `circles: 0`. `grep -nE '\b(document|window)\.[A-Za-z_]'` over `src/renderer/view/*.ts` printed nothing and exited 1.
- **Two units gained `export`.** `planOf` and `localOf` were private in `view.ts`, and `routeFields` and `routeDialog` read them, so `form.ts` exports them for `route.ts`. The mover printed these two and no other.
- **A citation inside a moved unit, written from the unit's new folder** (*Scope* item 8). The comment of `branchParts` cites "(../shared/protocol, `createWorkItem`)", and that of `ReadIssue` cites "(../shared/protocol, `readIssue`)". Each now reads `../../shared/protocol`, the spelling of its module's import of that file. `grep -n -E '(\(|\s)\.\.?/[a-z]'` over `src/renderer/view/*.ts`, imports aside, now prints the three citations of `../work-item-view` that phase 6 wrote, and no other.
- **The head of `facts.ts`** names the setup among a view's facts, in the same commit as the move, as the fold at `4a91b253` gives.
- **What names a moved unit or the module followed it** (*Scope* item 8). Every import of `./view` and `../src/renderer/view` was re-pointed: in `issue-field.ts`, `renderer.ts`, `shared.ts` and `sidebar.ts` of `src/renderer/`, and in `screenshots.test.ts`, `view-menus.test.ts`, `work-item-form.test.ts` and `work-item-menu.test.ts`. The citations that named the view module:
  - by a unit: one in `src/daemon/issues.ts` (`issueRows`, now `../renderer/view/issue-field`), four in the page's markup in `index.html` (`pickedForm` and `HAND_OVER_OPTION` now `./view/form.ts`, `routeFields` and `routeDialog` now `./view/route.ts`), and seven in `renderer.ts` (`pickedForm` three times, now `./view/form`; `routeDialog`, `routeOpening` and `routeFields`, now `./view/route`);
  - as the module, which no longer stands: the heads of `issue-field.ts` ("are ./view/issue-field's"), `menu.ts` ("a function of a module of ./view/"), `renderer.ts` ("a function of a module of ./view/") and `shared.ts` ("the functions of the modules of ./view/").

  The class was listed by phase 7's search of `frame/plan.md` *Phases*, which reads every spelling of the module's path, and by phase 6's scripts `citations-all.cjs` and `near-names.cjs` over the 93 files `git grep -l` printed for those spellings in `apps/` and `docs/`. After the edits the search prints the kept lines alone.
- **The `check:` lines** (`frame/plan.md` *Phases* row 7). Each of the 33 lines of each edition that named `view.test.ts` now names, in its place, the files that hold its rule's cases. The build read each rule's text above its line in `docs/` and listed the cases of the successors of `view.test.ts` by their titles, then named each file whose cases assert what the rule says the window does. Both editions carry the same lines, as they did at `4a91b253`. The rules' lines, by their line in both editions:

  | Line | Files named for `view.test.ts` |
  |---|---|
  | `architecture.md:41` | `view-connection`, `view-removal` |
  | `architecture.md:68` | `view-connection`, `view-removal` |
  | `architecture.md:97` | `view-facts` |
  | `architecture.md:128` | `view-accounts` |
  | `architecture.md:287` | `view-records` |
  | `architecture.md:318` | `view-records`, `view-lists`, `view-menus` |
  | `architecture.md:340` | `view-decisions`, `view-facts`, `view-line` |
  | `architecture.md:349` | `view-decisions` |
  | `architecture.md:364` | `view-machine` |
  | `architecture.md:367` | `view-approval-line` |
  | `architecture.md:379` | `view-questions` |
  | `architecture.md:419` | `view-connection` |
  | `architecture.md:523` | `view-stage` |
  | `architecture.md:529` | `view-machine`, `view-line`, `view-facts`, `view-connection` |
  | `architecture.md:532` | `view-form` |
  | `architecture.md:558` | `view-pane` |
  | `architecture.md:561` | `view-connection` |
  | `design.md:496` | `view-approval-line`, `view-inspection` |
  | `iadd.md:82` | `protocol`, `view-settings`, `view-route` |
  | `product.md:14` | `view-decisions` |
  | `product.md:38` | `view-decisions`, `view-questions`, `view-summary` |
  | `product.md:41` | `view-line`, `view-facts`, `view-form` |
  | `product.md:44` | `view-line` |
  | `product.md:47` | `view-facts` |
  | `product.md:50` | `view-line` |
  | `product.md:53` | `view-line` |
  | `product.md:56` | `view-summary` |
  | `product.md:62` | `view-route`, `protocol`, `view-menus`, `view-decisions` |
  | `product.md:65` | `view-issue-field`, `view-form`, `view-facts` |
  | `product.md:68` | `view-questions`, `view-issue-field` |
  | `product.md:71` | `view-line` |
  | `product.md:88` | `view-approval-line`, `view-inspection`, `view-facts` |
  | `product.md:90` | `view-inspection`, `view-line`, `view-facts`, `view-approval-line` |

  The rule of `architecture.md:68` also says that the window reads a field a daemon of an earlier build does not send as a feature that is off. Cases of that reading stand in most successors, each for its own feature. The line names the files whose cases hold the rule's own mechanisms, the status line's notice, the refusal's sentence, the wait of 10 seconds and the dialog that names what runs, and not every file that holds such a case. The proofer reads this judgment.

### How the move was shown to hold

The phase renames and moves units and adds no behaviour. So it adds no case and owes no `agentic mutate` run (`skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the row "Names or places only").

- Phase 6's script `compare.cjs` compared each top-level unit of `form.ts`, `issue-field.ts`, `route.ts`, `facts.ts` and the five test files the phase changed with `view.ts`, `view.test.ts`, `facts.ts`, `view-facts.test.ts` and `view-fixtures.ts` at `4a91b253`. 142 of the 144 units stand there verbatim, `export` aside for `planOf` and `localOf`. The other two are `branchParts` and `ReadIssue`, whose changed citations are above. With those two citations spelled as at `4a91b253`, the script found every unit of `form.ts` and `issue-field.ts` verbatim. Phase 6's script `unmoved.cjs` over `git diff -U0 4a91b253 6b5db526 -- apps` printed 203 lines that do not stand verbatim on the other side. Each is an import, a head comment, a layer line, a citation named above, or a line of the second copy of `PLAN` with the blank lines around it.
- `tsc --noEmit --noUnusedLocals` printed the same nine errors as at phases 1 to 6, none in a file this phase changed.
- The runs of the *Verified by* cell, at `6b5db526`:
  - `types` exited 0. The first run, before `PLAN` was placed in each test file, exited 2 with the error quoted above.
  - `unit` ran the 29 files of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the paths the phase changed, with `test/layers.test.ts` and `test/tests-reading.test.ts`, which read every test file. It exited 0 with 31 files and 1,432 cases passed. The list is long because the phase changed a comment of `src/daemon/issues.ts`, which most of the daemon's and the chain's test files read.
  - The listing `cases` holds 1,392 entries, and `diff` with the listing phase 6 took at `f0cb40d3` exits 0. That listing stands for the commit before this phase, since `f0cb40d3` and `4a91b253` differ in the work item's records alone (`git diff --quiet f0cb40d3 4a91b253 -- apps docs` exits 0). The 706 entries of `view.test.ts` at `39d33ea2` all stand under other files now.
  - `app` ran once on the bundle of `6b5db526` and exited 0. 18 files passed and 2 were skipped, with 292 cases passed and 11 skipped, the counts that phases 1 to 6 gave.
  - `size`: the files the phase added are `form.ts` (304 lines), `issue-field.ts` (239), `route.ts` (102), `protocol.test.ts` (89), `view-form.test.ts` (345), `view-issue-field.test.ts` (285) and `view-route.test.ts` (115). None passes 800. `facts.ts` stands at 387 lines and `view-facts.test.ts` at 438.
  - `targets` exited 0.
  - `search`: its first command printed nothing and exited 0, and `git ls-files -- apps/desktop/src/renderer/view.ts apps/desktop/test/view.test.ts` printed nothing.
- For "a change to one subject reads that subject", `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/view/approval-line.ts` printed `approval-line.test.ts`, `screenshots.test.ts`, `view-approval-line.test.ts`, `view-facts.test.ts`, `view-inspection.test.ts`, `view-line.test.ts` and `view-questions.test.ts`. It names `view-approval-line.test.ts`, and no successor of a subject whose module does not read the approval line, such as `view-form.test.ts` or `view-route.test.ts`. `view-questions.test.ts` reads `approvalPlaces` in the group "the batch of a request".

### Keep files

No line of `frame/keep-7.txt` changed: no kept line stands in a group or unit this phase moved, and phase 7's search, run at `6b5db526`, prints exactly the kept lines.
