# Phase 2: 1795920321-fix-222-the-approval-line-draws-the-route

## What this phase found

**The frame holds at `cce8e42a`, the merge of `release/v0.3.0` that holds #50 and the fold after phase 1.** #50 added the view `issues` and its issue to the view's work item, and the three new views stand after `lapsed` in `VIEWS`, so no line of #50's moved. The record names of the scene's work items run 1795396351 to 1795396358, with 1795396356 free, so the work item on "Inspection only" takes `1795396356-check-the-columns-of-the-export`.

**Decisions.**

- **The scene's two work items are made through the form, as "Trim the log's timestamps" is.** "Check the columns of the export" is made on "Inspection only", and the run commits its routing with `routingText` and the form's answer, `inspection` and `pull-request`. Its line then holds the crafter's place, "1 commit", and the inspector's, "Not started". "Fix a typo in the README" is made on "Direct, no records" and takes one commit, `add README.md`, and no records. Both are shell panes, so no agent's state enters the scene. Both stand before the last work item made, which names a setup, so the form opened after them still names the setup's command (`screenshots.test.ts`'s docstring of `WORK_ITEMS`). This is judged against `frame/design.md` *Scope* item 6.
- **`chooseRoute` takes each route the scene chooses.** It waits for what "When it is done" offers under that route: "stop" under "Review only", "pull-request,stop" under "Inspection only", since the base is the default branch and no merge is offered, and a hidden field under "Direct, no records" (`view.ts#routeFields`).
- **Each new view waits for what its shot is to show.** `reviewed` waits for the places `crafter,proofer`, "2 commits", "1 round", the words "Review only" and the foot's "Reviewed: the route takes no inspection". `inspection-only` waits for `crafter,inspector`, "1 commit", the inspection's place in the inspector's and "Inspection only". `direct` waits for its one commit and no approval section. The first two scroll the right column until the line is the last thing in it, as the view's shot does.
- **Q1 of `frame/questions.md`, which names "the work" as its answerer, is answered here.** Of the 25 views, 11 show an approval line that is not under a dialog's backdrop or out of the column's scroll, or are the direct view: `inbox`, `view`, `find`, `menu`, `parked`, `finished`, `lapsed`, `tabs`, `reviewed`, `inspection-only` and `direct`. Their 66 shots, 11 views in 3 themes and 2 appearances, are committed under `screenshots/`. These views were left out:
  - `setup-failed` and `narrowed`, opened: the first scrolls its column to the setup, past the line, and the second shows an inbox with no line selected.
  - `summary`, `check-move` and `delete`: the summary draws no approval line, and the other two put a dialog over the inbox.
  - `rename`, `dialog`, `issues`, `settings`, `accounts`, `accounts-adding`, `accounts-added`, `machine` and `app-settings`: each puts a dialog and its backdrop over the inbox's preview or a view, so the line is not the shot's subject. Its drawing there is the inbox's or the view's, which the committed shots carry.

  The decision is judged against `docs/design.md` *A pull request that changes the window carries its screenshots* and Q1's default. The orchestrator sets Q1's Status cell, since the crafter writes no line of `frame/questions.md`.
- **What the shots show, opened one of each route.**
  - `night-watch-dark-reviewed.png`: "Approval line Review only" over the crafter's place, "2 commits", joined by a rule to the proofer's place, "1 round". No rule follows the proofer, and no inspection's place stands on the line. The view's foot says "No inspection yet" and "Reviewed: the route takes no inspection".
  - `register-light-inspection-only.png`: "Approval line Inspection only" over Register's ruled block of two boxes of one width that fill the line, the crafter's, "1 commit", and the inspector's, "Not started", with the blank inspection's place in the inspector's box. No empty box stands.
  - `desk-dark-direct.png`: the view's facts, the commit "add README.md" and its change, and no approval section.
  - `night-watch-light-view.png`, the whole Owl Chain: "Approval line Whole Owl Chain" over the crafter's place, "4 commits", the proofer's, "1 round", and the inspector's, "Gate failed", and no framer's place.
  - Also opened: `night-watch-dark-inbox.png` (the preview's line on the whole Owl Chain), `night-watch-dark-finished.png` (crafter "8 commits", proofer "2 rounds", inspector "Cleared" with the lit mark) and `night-watch-dark-tabs.png` (the whole Owl Chain's three places, the proofer and the inspector "Not started").
  - The other committed shots were read from the run's code (each view's `show` waits for and scrolls to the line), not opened.
- **The screenshot paragraph of both editions of `docs/design.md` is rewritten as `frame/design.md` *Scope* item 6 gives it.**
  - The list of views gains the views of the work items made on "Review only", on "Inspection only" and on "Direct, no records".
  - The scene's sentence counts eleven work items and names the two new ones, and says how their views are drawn.
  - The view's work item's line now reads "on the whole Owl Chain, which holds no framer's place, shows the crafter's and the proofer's places finished and the inspector's place". This closes the sentence phase 1 left.

**Seen red (contract rule 15).** The case "names one file for each view in each appearance of each theme" gained the six file names of the new views and the count 150. With `test/screenshots.ts` stashed back to `cce8e42a`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshots.test.ts` failed it at `screenshots.test.ts:420`, `expected [ …(44) ] to deeply equal [ …(50) ]`, with 1 failed, 6 passed and 1 skipped. Restored and compared with `cmp`, the same command passed: 7 passed and 1 skipped. The three views add no behaviour of the app. Their waits are the run's own checks, and the run passed them in every theme and appearance. So no `agentic mutate` run is owed for the scene, whose units are waits of a capture.

**The phase boundary, at `5e662a35`.**

- `OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_THEMES=all OWLERY_SCREENSHOT_DIR=<scratch>/phase-2/shots pnpm run screenshots`, from `apps/desktop`, alone. It printed "150 screenshots in …/phase-2/shots", 1 passed and 7 skipped, in 105.44 s, with exit 0. The run's case checks that each file is 1440 by 900 and that no two files share their bytes. It ran at `3f8071ed`, which holds every change of the app's code and scene the phase makes.
- `node scripts/test-in-electron.mjs test/themes.test.ts`, which reads both editions of `docs/design.md`: 17 passed.
- `node scripts/documents-check.mjs`: the documents' leg passed, 8 documents, each with its Korean twin.
- `tsc` over `test/screenshots.test.ts`, `test/screenshots.ts` and what they import, through a configuration in the crafter's scratch that extends `apps/desktop/tsconfig.json`: exit 0.
- The repository's check, `python3 pr-check/skills/code-review/scripts/chain_check.py --baseline origin/release/v0.3.0 --worktree`, ran after the records were committed. Its result is in the crafter's hand-back.
