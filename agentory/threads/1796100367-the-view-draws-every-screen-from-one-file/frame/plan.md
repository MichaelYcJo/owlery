# Implementation Plan: the view draws every screen from one file (#532, the view's part)

## Technical context

The tree as read at `39d33ea2`.

- `apps/desktop/src/renderer/view.ts`: what every screen says, with no drawing, read by the modules and the test files `frame/design.md` *Grounding* counts. Its parts read each other in both directions (the *Grounding* row on the probe), which decides the order of phases 1 to 7.
- `apps/desktop/src/renderer/renderer.ts`: the window's root, the dialogs, the form and the one `switch` over the daemon's messages (the *Grounding* row on `renderer.ts`).
- `apps/desktop/src/renderer/work-item-view.ts`: a work item's view and the parts it holds.
- `apps/desktop/src/renderer/index.html`, with `apps/desktop/build.mjs` and `apps/desktop/test/themes.test.ts`, which read it as one file (the *Grounding* row on `build.mjs`).
- `apps/desktop/test/view.test.ts`, `terminal-basics.test.ts`, `work-item-menu.test.ts` and `screenshots.test.ts` (the *Grounding* rows on the listing of cases, on the two built-app files and on `screenshots.test.ts`).
- `apps/desktop/scripts/layers.mjs` and `apps/desktop/scripts/tests-reading.mjs`, which find a test file by its first line and by its imports (their *Grounding* rows).
- `docs/architecture.md`, `docs/design.md`, `docs/iadd.md`, `docs/product.md` and their Korean editions, whose `check:` lines name the test files this work removes and cuts (the *Grounding* row on the `check:` lines).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| `view.ts` becomes a folder of modules, one for each screen or dialog, and nothing re-exports them | Each importer's one import becomes several. | chosen: #532 asks that a change to one subject read that subject, and the listing of the test files that read a path follows imports, so a module imported by name is read only by the files that use it. |
| `view.ts` stays as a file that re-exports the new modules | Every importer still reaches every module through it, so the listing names every test file of the view for a change to one screen, and a citation of `./view` names no file that holds the unit. | rejected |
| `view.ts` is cut by the kind of unit: the sentences, the types, the keys | A change to one dialog reads three files, and each still holds every screen. | rejected |
| The modules of the folder import each other in one direction, and what several subjects read stands in modules that import no subject's module | The build has to find each unit that two subjects read and move it down first. | chosen: `view.ts`'s parts read each other in both directions (`frame/design.md` *Grounding*, the row on the probe), and a module's table that another module reads while it loads is not yet set where the two import each other. The modules of `src/renderer/` hold no such circle at `39d33ea2`. |
| The parts keep importing each other as their units do now | A circle of imports loads one module before the table it reads from the other is set: the page and a logic case then fail at load, in an order the bundler picks. | rejected |
| `renderer.ts` stays the root, and each kind of the daemon's messages reaches its handler through one table; a kind that several parts read keeps one handler, which calls each part in the order the `switch` has now | The handler of `ready` still names every part. | chosen: the owner's structure of 2026-12-01 asks for a root that does no subject's work and a table of handlers, and the order of the calls inside one message is behaviour this work may not change. |
| `renderer.ts` keeps its `switch`, and only the dialogs leave | The root keeps each subject's reading of its message, and each new kind of message grows the root again. | rejected |
| Each part registers itself for the kinds it reads | The order in which several parts draw from one `ready` or `inbox` becomes the order of their registration, which no case holds and a later import can change. | rejected |
| `index.html` stays whole, as a listed file of no logic | An agent that changes one dialog's markup reads a file of 1,385 lines. | chosen: the premise that keeps it is that the file holds markup and declarations and no logic, which the *Grounding* row on `build.mjs` shows, and that a case and a policy sentence read the page's style in that file. A hunk in markup or in a rule of style carries a few lines of context, where a hunk in a class carried the class. |
| The page's style moves from `index.html` into a stylesheet of its own | `test/themes.test.ts` reads the style from the page's `<style>` element, and `docs/design.md` *Tokens*, which that file's cases read in both editions, says the page's `:root` stands in `index.html`. The move changes a policy sentence in two editions, a case's reader and the build's list of copies, in a part that promises no such change. | rejected: weighed as the equal of keeping the file whole. It halves the file and leaves neither half past 1,000 lines, and it belongs to a work item whose subject is the page's style. |
| The page's markup is cut into a file for each dialog, which the build joins | The page is no longer a file a person opens, and the build gains a step that nothing but the size asks for. | rejected |
| The successors of `view.test.ts` stand beside the other test files as `view-<module>.test.ts` | The folder `test/` gains about twenty files. | chosen: the test files stand in one folder and name their subject by a prefix, as `chain-gate.test.ts` does, and `check:` lines name them by that path. |
| The successors stand in a folder `test/view/` | Each relative import of a moved case's file changes its depth, and the folder is the first under `test/` that holds test files. | rejected |
| `terminal-basics.test.ts` and `work-item-menu.test.ts` are cut into several built-app files, each with an app of its own and with its cases in the group their file has now | A file that starts where an earlier case left the window needs that state made in its own set-up, and each new file adds an app's start to the built-app layer. | chosen: the cases alone hold more than 1,000 lines in each file, so moving the helpers out leaves both past the bound, and a file that holds logic cannot stand on the list of exceptions. The group's title is part of each case's name, which the listing compares. |
| The helpers of those two files move out, and their cases stay in one file each | `work-item-menu.test.ts` holds about 1,130 lines from its first case on, and `terminal-basics.test.ts` about 1,900. | rejected |
| The three built-app files keep their paths for the cases of their name's subject | A reader has to learn that a familiar file holds fewer cases than before. | chosen: `package.json`'s script, the `screenshots` entry of `Check inputs` and the `check:` lines of `docs/design.md` name `screenshots.test.ts` by its path, and a path that stays needs no search for its old name. |
| The `check:` lines of `docs/` are written in this work's pull request, and `## Rule changes` states no change | The other parts of #532 write other names on some of the same lines, so the later merge of two meets a conflict on those lines. | chosen: a `check:` line names a file, and a line left for the settle names a file that does not stand from the merge until the settle. The split at `0805e8de` did the same. |
| Each `check:` line is an operation of `## Rule changes`, for the settle | The operation's `to` needs the names the build gives the files, which the frame does not have, and between the merge and the settle 66 lines name a file that does not stand. | rejected |
| A citation of a moved file in a comment is written anew, inside a case's body too, and so is a citation inside a moved unit whose path was written from the folder the unit left: it is written from the unit's new folder, as the module's import of that file spells it | A reviewer meets changed lines inside moved cases and moved units, and reads each to see that it is a comment. | chosen: a citation of `src/renderer/view.ts` names a file that no longer stands, and so does `../shared/protocol` read from the folder `view/`. Contract rule 19 has the change correct both in the same commit. The import's spelling is the one a reader of the module can check against a line of the same file. |
| A case's body or a unit's body moves byte for byte, stale citations with it | Each moved comment sends its reader to a file that does not stand. | rejected |
| A citation inside a moved unit names the file by its path from the repository's top, whatever folder the unit stands in | The citations of one module then spell a file two ways, the import's and the top's, and each citation already written from a folder is rewritten for no reader. | rejected |
| Each test file made from another keeps that file's layer line | The cases of the screenshot command that start no app stay under the built-app layer's guard and wait for the built-app files' turn. | chosen: a case in another project is a change of the suite, and the listing holds each case's project. |
| The screenshot run is taken before phase 1 and compared by bytes with the runs at phases 10 and 13, and the work commits no shot | The base's shots stand in the crafter's scratch folder, so a session that lost the folder makes them again from a checkout of the merge base. | chosen: `docs/design.md` has a pull request carry the shots of the views it changed, and this work changes none. |
| The base's shots are committed into the work item's directory | The squash merge carries a file of every view for a change that alters none of them. | rejected |
| The names of the modules of *Scope* items 1, 3 and 4 other than H1's, and a finer cut than the subjects' table where a subject's module would pass about 500 lines | | left to the build: no other work item and no program names those paths before this work merges, and H2 fixes the name of each module's test file from the module's own. |
| Where the fixtures that several successors of `view.test.ts` use stand, and how the set-up that several successors of a built-app file share is written | | left to the build: a support module is no test file, the suite finds test files by their first line, and no case's name or body depends on where a fixture stands. |
| How the table of handlers is typed and where it stands | | left to the build: the table has one reader, the root, and the typecheck holds that each kind of message has a handler. |
| How a part of `renderer.ts` or of `work-item-view.ts` receives the state it shares with another part | | left to the build: the parts already receive what they call back through their `init…` calls, and no reader outside `src/renderer/` names a part's state. |

## Phases

A phase is one commit that leaves the typecheck and the suite passing. Phases 1 to 7 each move the modules of the named subjects out of `view.ts` with their groups of `view.test.ts`, and move only what reads nothing that stays in `view.ts`, so `view.ts` imports the new modules and none of them imports it. Where a module a phase moves reads a unit of a later phase's subject, the phase moves that unit down into a module several subjects read, and its record names the unit.

The runs a *Verified by* cell names, each from the folder it states:

- `types`: `pnpm run typecheck`, in `apps/desktop`.
- `unit`: `node scripts/test-in-electron.mjs <files>`, in `apps/desktop`, for the files of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs <the paths the phase changed>` prints from the repository's top. Where it prints no file of those layers, the run is not owed.
- `app`: `OWLERY_BACKGROUND=1 pnpm run test:app`, in `apps/desktop`: the built app through its own entry, on the bundle the phase's tree builds. It is the heavy command `test:app` of `agentory/config.json`.
- `cases`: `node_modules/.bin/vitest list --project logic --project app --json=<file>`, in `apps/desktop`, once at the commit before the phase and once at the phase's commit. The `projectName` and the `name` of each entry, one line for each entry, sorted under `LC_ALL=C`, are the same in both, and `diff` of the two exits 0. It reads the cases with vitest's own collector over the tree and builds `dist/` first, so it does not run beside the run `app`.
- `size`: from the repository's top, `git diff --name-only --diff-filter=A <the commit before the phase> HEAD -- apps/desktop/src apps/desktop/test | xargs wc -l` names no file past 1,000 lines. At phase 13 also: `git ls-files apps/desktop/src/renderer | xargs wc -l` names `index.html` alone past 1,000 lines, and `git diff --name-only --diff-filter=AM <the merge base with the branch this work merges into> HEAD -- apps/desktop/test | xargs wc -l` names none.
- `targets`: from the repository's top, `git grep -h -o -P '^\s*check: \K.*' -- 'docs/*.md' | tr ' ' '\n' | LC_ALL=C sort -u | xargs ls`, which exits 0 where every target is a file.
- `shots`: `OWLERY_SCREENSHOT_DIR=<folder> pnpm run screenshots`, in `apps/desktop`, the heavy command `screenshots` of `agentory/config.json`: the built app, drawn on the scene the run builds. Before phase 1's first change it runs twice at the tree the frame left, into two folders, which answers `frame/questions.md` Q1 and makes the base's shots. At the phases that name it, it runs once, and each file is compared with the base's file of the same name with `cmp`. Each pair `cmp` reports is opened, and the phase's record says what differs in it.
- `search`, at phase 7, from the repository's top. Each command prints nothing and exits 0:

```
git grep --no-color --no-line-number -P '(?<![\w-])view\.test\.ts|renderer/view(?![\w/-])|(?<![\w.])\./view(?![\w/-])' -- . ':!agentory/threads/1796100367-the-view-draws-every-screen-from-one-file' | LC_ALL=C sort | diff - agentory/threads/1796100367-the-view-draws-every-screen-from-one-file/frame/keep-7.txt
git ls-files -- apps/desktop/src/renderer/view.ts apps/desktop/test/view.test.ts
```

The broad gate, `node scripts/gate.mjs`, is `unverified` by the build and the orchestrator's to run, once, after the review rounds settle.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | *Scope* items 1, 2 and 8 for the modules several subjects read and for the subjects "A work item's line" and "Decisions and steps"; H2 | `shots`, twice, before the first change. Then `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | `c7cf66d2` |
| 2 | H2 | *Scope* items 1, 2 and 8 for "The approval line", "The inspection" and "A view's facts"; H1 | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. For "a change to one subject reads that subject": the listing of `frame/design.md` *User scenarios & acceptance*, the row of that name. | `3754edf1` |
| 3 | H2 | *Scope* items 1, 2 and 8 for "Questions", "Notifications", "The summary" and "The connection" | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | `7955889a` |
| 4 | H2 | *Scope* items 1, 2 and 8 for "The lists", "The menus" and "Removal" | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | `747bab4b` |
| 5 | H2 | *Scope* items 1, 2 and 8 for "The records place", "A repository's settings", "The machine" and "Accounts" | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | `5f1b0c27` |
| 6 | H2 | *Scope* items 1, 2 and 8 for "The stage" and "A pane" | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | `f0cb40d3` |
| 7 | H2 | *Scope* items 1, 2 and 8 for "The form", "The Issue field" and "The route", and for the four groups that read `src/shared/protocol.ts`; `view.ts` and `view.test.ts` leave the tree (`frame/design.md` *Removes*), and each `check:` line that named `view.test.ts` names the files that hold its rule's cases | `types`, `unit`, `app`, `size`, `targets`, `search`. For "the same cases": `cases`. For "a change to one subject reads that subject": the same listing as phase 2. | |
| 8 | H2 | *Scope* items 3 and 8 for the dialogs: what a dialog's wait on the daemon's answer needs, and each dialog of a repository, of a work item, of the accounts and of the daemon's end, in modules of their own | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | |
| 9 | H2 | *Scope* items 3 and 8 for the "New work item" form, the menus' presses and the table of handlers; `renderer.ts` is left as the root (H3) | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. | |
| 10 | H2 | *Scope* items 4 and 8 | `types`, `unit`, `app`, `size`. For "the same cases": `cases`. For "no drawn view changes": `shots`, compared with the base's. | |
| 11 | nothing | *Scope* items 6 and 8 for `terminal-basics.test.ts`; H4 for that file | `types`, `unit`, `app`, `size`, `targets`. For "the same cases": `cases`. | |
| 12 | nothing | *Scope* items 6 and 8 for `work-item-menu.test.ts`; H4 for that file | `types`, `unit`, `app`, `size`, `targets`. For "the same cases": `cases`. | |
| 13 | nothing | *Scope* items 7 and 8 for `screenshots.test.ts` and the `screenshots` entry of `Check inputs`; H4 | `types`, `unit`, `app`, `size` with its two commands of phase 13, `targets`. For "the same cases": `cases`. For "the case of the built app's screenshots still runs" and "no drawn view changes": `shots`, compared with the base's. | |

## Overlap with the release

Each row's other item was read on 2026-12-01, when its branch held its `routing.md` and no frame, so each row is read against that item's issue and the spawn's account of what it moves.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #532, the chain's part | The `check:` lines of `docs/` that name `view.test.ts` beside `chain.test.ts`, `chain-handover.test.ts` or `role-bundle.test.ts`, each on one line. It also moves lines of `chain.test.ts` that `frame/keep-7.txt` holds by their path. | #532, the chain's part | The orchestrator's order of 2026-12-01 puts the item that carries the version move first. This work's merge of the base then takes both parts' names on a shared `check:` line, and the builder writes the moved lines' new paths into `frame/keep-7.txt`; the runs `targets` and `search` hold both. |
| #532, the daemon's part | The `check:` lines of `docs/` that name `view.test.ts` beside `daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts` or `daemon-word.test.ts`. It also moves the one line of `daemon-inbox.test.ts` that `frame/keep-7.txt` holds. | whichever of the two is cleared first | Neither reads the other's code. The later one's merge of the base takes both parts' names on each shared line, and its run `targets` holds the result. |
| #532, the daemon's other modules | `apps/desktop/src/shared/protocol.ts`, which that part cuts and which the modules of `apps/desktop/src/renderer/` and the test file of the four groups of *Scope* item 2 import by name; and shared `check:` lines, as above. | whichever of the two is cleared first | The later one's merge of the base writes the imports to wherever the names then stand, and the typecheck names each one it missed. The four groups read that part's source and are cut here, where most of their file's cases belong. |
| #532, the bound | It reads this work's result: H3's file and reason for its list of exceptions, and each file of this part under the bound. | this work | The bound's case fails on a file past 1,000 lines, so it merges after the four parts that cut them. |
| #558 | The table of the roles each route draws, at H1, a case of the approval line in the test file H1 names, and a work item in the scene of the screenshot run, at H4. | this work | #558's build waits for this merge and changes a few lines, which it places in the cut files; the other order would move those lines a second time inside this work's rounds. |

## Operational impact

None. The work adds no migration, no environment variable and no dependency, and breaks no compatibility. It does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-01 | Which party answers the gap phase 5's builder filled, and when: the framer, before phase 6 spawns. The gap: a citation inside a moved unit whose path is relative to `src/renderer/` (such as "(../shared/protocol, `renameWorkItem`)") no longer resolves from `view/`; the frame's chosen row on citations covers only citations of a moved file. The build rewrote each such citation as `../../shared/…`, the spelling of the module's own import, in `view/settings.ts`, `view/inspection.ts` (`composeBack`) and `view/menus.ts` (`renameWorkItem`); two remain in `view.ts` (`createWorkItem`, `readIssue`) for phase 7. It is the only change inside a moved body. | `trail/phases/phase-5.md` of this work item (build `5f1b0c27`), the crafter's hand-back | the plugin's `skills/implement/orchestration.md` *The framer writes a decision's fold* (a gap a builder filled reaches the framer) |
