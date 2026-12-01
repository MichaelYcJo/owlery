# Design: the view draws every screen from one file (#532, the view's part)

## Grounding

The tree as read at `39d33ea2`. The work item's branch adds `routing.md` alone to that commit (executed: `git diff --stat 39d33ea2 HEAD`), so each run below read that tree.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | Each test file this work makes opens with the layer line of the file its cases came from (*Scope* items 2, 6 and 7), and each file made from a built-app file starts an app of its own. |
| `docs/testing.md` *The runs of a work item* | What each phase runs: the test files that read what it changed, the built-app files in one batch at the end of a phase that changed what the built app is built from, and the typecheck once (`frame/plan.md` *Phases*). |
| `docs/testing.md` *The budget* | A file's time blocks nothing and no file is split to pass a budget, so the built-app files are cut for their size alone, and the layer's time after the cut is a reading the orchestrator takes (`frame/questions.md` Q3). |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | A pull request carries a shot of each view it changed. This work changes none, so it commits no shot, and the screenshot run compares the views with the base's instead (*User scenarios & acceptance*, "No drawn view changes"). |
| `docs/design.md` *Tokens* | The page's `:root` stands in `apps/desktop/src/renderer/index.html`, and a case reads it there, so the page's file stays whole (*Scope* item 5). |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens "A heavy check runs where its input changed" | This work changes paths the `screenshots` entry of `Check inputs` selects, so it owes the screenshot run, and a work item that commits no shot runs it at no merge of the base. The one merge the run `shots` of `frame/plan.md` *Phases* excepts is a merge that carries #560's fix into the press this work moved, which changes the case itself. |
| The plugin's `skills/implement/SKILL.md` *Document layout — two roots, three lifetimes* | A `check:` line of `docs/` names a test file. This work removes and cuts test files, so it writes those lines in its pull request (*Scope* item 8) and states no rule change. |

| Fact | Label | Read or run |
|---|---|---|
| At `39d33ea2` the files under `apps/desktop/src/renderer/` past 800 lines are `view.ts` (4,875), `renderer.ts` (2,623), `work-item-view.ts` (1,938) and `index.html` (1,385). | executed | `git ls-files apps/desktop/src/renderer \| xargs wc -l` |
| The four test files of this part hold 6,903, 2,116, 1,690 and 1,430 lines: `view.test.ts`, `terminal-basics.test.ts`, `screenshots.test.ts`, `work-item-menu.test.ts`. | executed | `wc -l` on each |
| `view.ts` holds no drawing: its head says it is what the window says and sends, apart from the page, so the cases read it without a browser. It imports no module of `src/renderer/`. | read | `apps/desktop/src/renderer/view.ts`, its head and its imports |
| Twenty-two files import `renderer/view` at `39d33ea2`: thirteen modules of `src/renderer/` and nine test files. No file imports `renderer.ts`, and `renderer.ts` and `sign-in-pane.ts` alone import `work-item-view.ts`. The modules of `src/renderer/` import each other in one direction. | executed | `git grep -l -E 'from "(\.\./src/renderer\|\.)/view"' -- apps/desktop/src apps/desktop/test`, and the same for the two other names; the imports of each module listed with `grep -o -E 'from "\./[a-z-]+"'` |
| The parts of `view.ts`, cut where its subjects change, read each other in both directions: the inbox's line reads the inspection's words that stand with the approval line, and the approval line reads the chain's stage that stands with the inbox's line. The units read from both sides are small readers of a work item (its chain, its questions, its merged state) and small words (an age, a count). | executed | a probe that cut `view.ts` into 26 parts and listed, for each unit, the units of other parts its code names |
| `renderer.ts` gives each part what it calls back through that part's `init…` call, and reads the daemon's messages in one `switch` over the message's `type`, in which `ready` sets what several parts draw from, in a fixed order. | read | `apps/desktop/src/renderer/renderer.ts` |
| `build.mjs` bundles `src/renderer/renderer.ts` as the page's script and copies `src/renderer/index.html` as one file. `index.html` holds a `<style>` element, the page's markup, and one `<script src>`, and no script text. `test/themes.test.ts` reads the page's style from the `<style>` element of that file. | read | `apps/desktop/build.mjs`; `grep -n '<style\|</style>\|<script' apps/desktop/src/renderer/index.html`; `apps/desktop/test/themes.test.ts` |
| The suite finds test files in every folder under `apps/desktop/test`, and puts each in the project its first line names. | read | `apps/desktop/scripts/layers.mjs` |
| The listing of the test files that read a path follows vitest's graph of imports, so a file that imports a module through a file that re-exports it reads every module that file re-exports. | read | `apps/desktop/scripts/tests-reading.mjs` |
| `node_modules/.bin/vitest list --project logic --project app --json=<file>`, run in `apps/desktop`, exits 0 and writes one entry for each case it collects, with the case's `name` (its groups' titles and its own, joined), its `file` and its `projectName`. It runs no case, and it builds `dist/` first, since the `app` project's global setup does. At `39d33ea2` it wrote 1,392 entries, no two with the same project and name: 706 of `view.test.ts`, 41 of `terminal-basics.test.ts`, 34 of `work-item-menu.test.ts`, 8 of `screenshots.test.ts`. | executed | that command, in a clone of the repository at `39d33ea2` under the framer's scratch directory, with another checkout's installed modules linked in |
| That listing leaves out a case of a group that is skipped: of `screenshots.test.ts` it names the eight cases of "the screenshot command, without the app" and not the case of "the screenshots of the built app", which runs only where `OWLERY_SCREENSHOTS` is `1`. | executed | the same run |
| `terminal-basics.test.ts` and `work-item-menu.test.ts` each hold one group, whose cases share one app started once, and a later case of `work-item-menu.test.ts` stands on what an earlier one left: a comment there says that the first work item "is muted at this point of the file, by the case that mutes it". | read | `apps/desktop/test/work-item-menu.test.ts`, `apps/desktop/test/terminal-basics.test.ts` |
| `screenshots.test.ts` holds two groups: the cases of the command's own functions, which start no app, and one case of the built app, under about a thousand lines of the scene it builds. `package.json`'s script `screenshots` and the `screenshots` entry of `Check inputs` in `agentory/config.json` name `test/screenshots.test.ts` by its path. | read | `apps/desktop/test/screenshots.test.ts`, `apps/desktop/package.json`, `agentory/config.json` |
| Four groups of `view.test.ts` read `apps/desktop/src/shared/protocol.ts` and nothing of `view.ts`: `matchesBranch`, `mergesInto`, `unreadPattern` and `isRouteChoice`. | read | `apps/desktop/test/view.test.ts`, its imports and those groups |
| 66 `check:` lines of `docs/` name `view.test.ts`, 33 in each language. Every target of every `check:` line of `docs/` is a file that stands. | executed | `git grep -c -P '^\s*check: .*(?<![\w-])view\.test\.ts' -- docs`; `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' \| tr ' ' '\n' \| LC_ALL=C sort -u \| xargs ls`, exit 0 |
| The search of phase 7 prints 208 lines at `39d33ea2`: 22 imports, 66 `check:` lines, 99 citations in comments, and the 21 lines of `frame/keep-7.txt`. `git ls-files -- apps/desktop/src/renderer/view.ts apps/desktop/test/view.test.ts` prints both paths. | executed | the two commands of phase 7's *Verified by* cell in `frame/plan.md`, from the repository's top |
| The split of `chain.test.ts` and `daemon.test.ts` at `0805e8de` (#378) wrote the `check:` lines of `docs/` in its own pull request and stated `- nothing` under `## Rule changes`. | executed | `git show 0805e8de --stat`, `git show 0805e8de -- docs/product.md`, and that commit's `frame/design.md` |
| Each other work item of the release held `routing.md` alone on its branch on 2026-12-01, and the repository had no open pull request. | executed | `git ls-tree -r --name-only origin/<branch> -- agentory/threads/<id>` for the five branches the spawn names, after `git fetch --all --prune`; `gh pr list --state open` |
| At the merge base `50a04be6` and at phase 13's build `bc56728e`, the real screenshot command exits 1 at the view `tabs` with "the window never showed the blue tab's menu", after it wrote the same 21 views. The point the case presses for the blue tab's menu lies on the button "Side by side" of the pane bar, since the blue tab stands past the visible end of the tab strip, which scrolls. The cause stands in the case, and a quieter machine does not move it. With that one press replaced by a `contextmenu` event dispatched on the blue tab, the same replacement at both commits, each run exits 0 and writes 74 files. | read: the runs are phase 13's builder's, and the framer took none of them | `trail/phases/phase-13.md` *`shots`, and the views from `tabs` on*; #560's comment of 2026-12-01 (`gh issue view 560 --comments`) |

## Scope

In scope, each item a move that changes no behaviour (*User scenarios & acceptance*):

1. **`view.ts` becomes the folder `apps/desktop/src/renderer/view/`, one module for each screen or dialog the window draws.** `view.ts` is removed, and no file re-exports the modules. The subjects are those of the table under this list. Each module stays what `view.ts` is: what the window says and sends, with no drawing. What several subjects read stands in modules of the folder that import no subject's module, and no module of the folder imports another in a circle.
2. **`view.test.ts` becomes one test file for each module of item 1 whose cases it holds**, named `apps/desktop/test/view-<module>.test.ts` after the module, on the layer `logic`. The four groups that read `src/shared/protocol.ts` alone stand in a test file of their own. `view.test.ts` is removed.
3. **`renderer.ts` stays at its path as the window's root.** It connects to the daemon, holds which screen is in front, wires the parts and reads the document's keys. Each kind of message the daemon sends reaches its handler through one table, and each dialog, the "New work item" form and the menus' presses stand in modules of their own.
4. **`work-item-view.ts` stays at its path as the root of a work item's view**, which shows, enters and leaves the view and wires its parts. The pool of terminal screens, the links and their card, a pane's menu, the find bar, pastes and drops, the tabs with the dialogs of a pane, the right column and the inspection sheet stand in modules of their own.
5. **`index.html` stays whole at its path**, as a file of no logic that the bound's part lists with its reason (H3).
6. **`terminal-basics.test.ts` and `work-item-menu.test.ts` are each cut into several built-app files.** Each keeps its path for the cases of the subject its name gives, and the other cases stand in new files, by the part of the window they drive.
7. **`screenshots.test.ts` keeps its path and its case of the built app.** The cases that start no app stand in a file of their own, and the scene the run builds stands in modules that are no test files (H4).
8. **What names a moved unit or file follows it.** Each import and each citation in a comment, the comments inside a case's body among them, follow in the commit that moves the unit. A citation inside a moved unit that names another file by a path from the folder the unit left, such as `../shared/protocol` or `./work-item-view` in a unit of `view.ts`, is written in that commit as a path from the unit's new folder, as the module's own import of that file spells it. Each `check:` line of `docs/` that names a test file this work removes or cuts is written, in both editions, in the phase that removes that file or cuts its last group, as `frame/plan.md` *Phases* row 7 does for `view.test.ts`, and names each file that holds a case of its rule. The `screenshots` entry of `Check inputs` in `agentory/config.json` follows in the commit that moves the scene (H4).

| Subject of `view.ts` | What its module says |
|---|---|
| A work item's line | its state and age, its words, its marks, its badge and its counts, in the inbox, the sidebar and the summary |
| Decisions and steps | the decisions made without asking, the steps left for the person, and a word or a route the person changed that no commit holds |
| The approval line | the places a route draws, how far each role came and its words (H1) |
| The inspection | the inspection's place at a view's foot and on a line, and the inspection sheet behind its tab |
| Questions | the section of questions a work item is parked with, the question screen and the batch of a request |
| Notifications | what the window raises and what a click on one opens |
| The summary | what changed since the person last looked |
| The connection | the daemon's notice, a refusal, the wait for an answer and the status line |
| The lists | the sidebar's tree, the filter and the search, the archived work items, and the keys of a list |
| The menus | a work item's menu and a repository's, with their keys |
| Removal | the dialogs of a repository's removal, a work item's archive and delete, and the daemon's end |
| The records place | the dialog of a repository's records place |
| A repository's settings | its settings, its bases and the rename of a work item |
| The machine | the Machine dialog, the queues and the control that keeps the Mac awake |
| Accounts | the accounts in the window |
| A view's facts | a work item's commits, files, setup and pull request, and the list of the daemon's chain with a gate's output |
| The stage | a view's tabs, a tab's menu, the stage's grid and a screen's turns |
| A pane | a pane's keys, pastes and drops, its menu, the find bar, and the links with their card |
| The form | the "New work item" form: its fields, its plan, and the menus of the branch and the base |
| The Issue field | the form's list of a repository's issues |
| The route | the route's fields in the form and the route dialog |

Out of scope:

- **Every other module of `src/renderer/`**, which stands under 800 lines at `39d33ea2`. This work changes their imports and citations alone. `shared.ts` keeps `held`, the lists every part reads by import: replacing it is a redesign and no move.
- **The size case, the notice past 800 lines, the policy section and the frame rule.** They are the bound's part of #532.
- **The route's places themselves.** #558 changes them after this work merges, at H1.
- **A lighter layer for any case.** The cases of the screenshot command that start no app stay on the layer `app`, since a case that changes its project is a change of the suite that #532 does not ask for.
- **The blue tab's right press in the case of the built app's screenshots.** The point the case computes for it lies on the pane bar (the *Grounding* row on `50a04be6`), so the real run stops at the view `tabs` at the base and at this work's head alike. A corrected press changes what a case does, which a move may not, so #560 owns the fix, and with it the real run that passes `tabs` and writes every view after it.
- **A path or a file name that a case holds as invented data**, such as `src/renderer/view.ts` in a fixture of the chain's cases, and a file name in a dated measurement of `apps/desktop/measurements/` or `docs/testing.md`. Each is a claim about a fixture or a date, and stays.

`frame/keep-7.txt` holds the lines phase 7's search still prints at that phase's close. They are of one kind: a path or a file name a case holds as invented data, in the cases of the chain, of the daemon's inbox, of a pane's chain command and of a gate's output. The three lines of `view.test.ts` among them move with their cases in an earlier phase, and the builder writes their new path into the keep file in that commit, as it does where a merge of the base moves the others.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| The suite holds the same cases | Given the commit before a phase and the phase's commit, when vitest lists the cases of the projects `logic` and `app` at each, then the two listings hold the same project and name for each case, as many times. | the run `cases` of `frame/plan.md` *Phases* |
| The case of the built app's screenshots still runs | Given the tree the base's shots are made from and the head of phase 13, when the screenshot command runs at each, then the case goes as far at the head as at the base: it writes files of the same names, and where the base's run fails, the head's fails at the same view with the same message. While #560 is open, that view is `tabs` (the *Grounding* row on `50a04be6`). A pass of the case with a file for each view is #560's to hold and no promise of this work (*Scope*, the out-of-scope item on the blue tab's press). The listing above does not name this case. | the run `shots` |
| No drawn view changes | Given the shots of the tree before phase 1 and the shots at the head of phases 10 and 13, then each view's file holds the same bytes, or the pair is opened and shows the same view. For a view that no real run reaches, at the base or at the head, the pair comes from the runs through the stand-in that the run `shots` names, taken at the head of phase 13, whose tree holds phase 10's change. | the run `shots`, and `frame/questions.md` Q1 |
| No sentence, message or stored format changes | Given a case's body before and after its move, then it differs only in a comment's citation of a moved file. Given a unit of `apps/desktop/src/renderer/` before and after its move, then it differs only in such a citation, or in a citation's path written from the unit's new folder (*Scope* item 8). | the proofer, reading the lines `git diff --color-moved=dimmed-zebra` does not show as moved |
| The built app starts and every screen works | When the built-app files run at the end of each phase that changes `apps/desktop/src/` or a built-app file, then each passes. | the run `app` |
| A window meets a daemon of another build as before | The work changes no message and no reading of one, so the cases that hold a daemon of an earlier build pass under their old names. | the runs `cases` and `unit` |
| A phase is interrupted | Each phase is one commit that leaves the tree whole: the typecheck passes and no import names a file that does not stand. | the run `types` at each phase |
| No file of this part stands past 1,000 lines | Given the head of phase 13, then no file under `apps/desktop/src/renderer/` but `index.html`, and no file under `apps/desktop/test/` that this work added or changed, holds more than 1,000 lines, and the record of the phase that made a file past 800 lines says why it holds one subject. | the run `size` |
| A change to one subject reads that subject | When the listing of the test files that read `apps/desktop/src/renderer/view/approval-line.ts` runs, then it names `apps/desktop/test/view-approval-line.test.ts` and not the test file of a subject that does not read the approval line. | `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/renderer/view/approval-line.ts`, at phase 2 and at phase 7 |
| Nothing names `view.ts` or `view.test.ts` as a file of the tree | Given the head of phase 7, then the search prints the kept lines alone and neither path stands. | phase 7's search in `frame/plan.md` |
| Each `check:` line names a file that stands | Given the head of each phase that removes or cuts a test file, then every target of every `check:` line of `docs/` is a file. | the run `targets` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The approval line's judgment stands in `apps/desktop/src/renderer/view/approval-line.ts`: the table of the roles each route draws (`ROUTE_PLACES`), `approvalPlaces`, `approvalRoute` and the words of a place. Its cases that `view.test.ts` held stand in `apps/desktop/test/view-approval-line.test.ts`. | #558's frame and build, which change the table and add a case |
| H2 | A module under `apps/desktop/src/renderer/view/` imports modules of that folder and of `apps/desktop/src/shared/` alone and touches no `document` and no `window`. A module of the folder that several subjects read imports no subject's module. The cases of the module `<name>.ts` stand in `apps/desktop/test/view-<name>.test.ts`, on the layer `logic`. | phases 2 to 10; a later frame that places a new subject of the window |
| H3 | `apps/desktop/src/renderer/renderer.ts` stays the entry of the page's bundle, and `apps/desktop/src/renderer/index.html` stays one file at its path, past 1,000 lines. Its reason for the list of exceptions: it holds the page's markup and the declarations of its layout and no logic, and `apps/desktop/test/themes.test.ts` and `docs/design.md` *Tokens* read the page's style in that file. | `apps/desktop/build.mjs`; the bound's part of #532, whose list of exceptions names the file |
| H4 | `apps/desktop/test/screenshots.test.ts` holds the case of the built app's screenshots, so `package.json`'s script `screenshots` stays as it is. The `screenshots` entry of `Check inputs` in `agentory/config.json` selects each file under `apps/desktop/test/` that holds a part of the scene that case builds. `apps/desktop/test/terminal-basics.test.ts` and `apps/desktop/test/work-item-menu.test.ts` stay at their paths. | the daemon's listing of the heavy runs a change owes, and the orchestrator under `CLAUDE.md`; #558's build, which adds a work item to the scene |

## What the daemon could do beyond the issue

- **Say which files cost the most to read.** The daemon holds each role session's cost and the paths each stage's diff touched. A table of the tokens each stage spent beside the sizes of the files in its range would name the next file to cut, where #532's table was made by hand from #393's run.
- **Hold "the same cases" for every work item.** The daemon could list the cases before a build and at each gate and say in the inspection sheet which names left the suite. This frame asks the crafter for that listing by hand, and a case that a change deletes is something a person wants to see in any work item.
- **Name the frames a move made stale.** The daemon holds every frame not yet built. After a merge that moves files, it could list the open work items whose frames name a moved path, which #532's *Order* leaves to each framer to reread.
- **Raise the size notice while a stage runs.** The bound's part names a file past 800 lines at the gate. The daemon sees each commit of a stage, so the work item's view could say it at the phase that grew the file.

## Rule changes

- nothing
  why: this work changes no rule. It removes and cuts test files that `check:` lines of `docs/` name, so it writes those lines in its pull request, as *Scope* item 8 states and as the split of the chain's and the daemon's cases at `0805e8de` did: a line left for the settle would name a file that does not stand until then. The policy section on the structure and the bound is the bound's part of #532.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The file that holds what every screen says | `apps/desktop/src/renderer/view.ts` | the modules of `apps/desktop/src/renderer/view/` (*Scope* item 1) |
| The file that holds every screen's cases | `apps/desktop/test/view.test.ts` | the files `apps/desktop/test/view-<module>.test.ts` (*Scope* item 2) |

Framed 2026-12-01 by framer, before the build.
