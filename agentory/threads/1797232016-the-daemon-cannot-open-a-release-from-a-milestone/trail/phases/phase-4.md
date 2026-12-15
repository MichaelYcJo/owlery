# Phase 4: 1797232016-the-daemon-cannot-open-a-release-from-a-milestone

## What this phase found

### What the window does now

- **"Open a release…" on a repository's menu.** `apps/desktop/src/renderer/view/menus.ts#repositoryMenu` offers the entry after "Shared workflows…", and only where the repository holds a records root.
  - Grounds: each work item a release hands over is a creation from an issue, which refuses a worktree with no records root (`daemon-creation.ts#recordPicked`). A repository without one would offer a press that always fails at the hand-over, after the branch and the milestone were made.
  - Judged against `frame/design.md` *Scope* item 2 and A8.
- **The dialog.** Its modules are `apps/desktop/src/renderer/release-dialog.ts`, which draws and sends, and `apps/desktop/src/renderer/view/release.ts`, which decides what is said and sent from what the dialog holds, as *Scope* item 2 places them. Its markup is `#release-dialog` in `apps/desktop/src/renderer/index.html`.
  - At its opening it asks `listMilestones`, shows the first milestone and asks its issues. Another milestone's issues are asked once, when it is shown.
  - The picks keep the order they were picked in across a change of the milestone shown (A3). "Earlier" moves a pick one place up, the person's change of the order.
  - The version is planned with `planRelease` once the typing pauses (`dialog.ts#PLAN_WAIT_MS`).
  - The press sends `openRelease`. `releaseOpened` closes the dialog. A refusal stands in `#release-error` (`dialog.ts#answered`).
  - The dialog lists the repository's releases (`view/release.ts#releaseRows`). A release whose opening stopped shows its step and its sentence, with "Continue". One a later build kept in an unknown state offers nothing (A14).
- **A daemon of an earlier build.** Where the daemon answers a list or the plan with `unknown: true`, the dialog says `view/release.ts#RELEASE_OLDER_SAYS` in its place, which names "Restart Daemon…" (A13).
- **The window holds the releases.** `shared.ts#held.releases` is taken from each `ready` and `inbox` (`renderer.ts#takeRepositories`), and `held.releasesNotice` from `ready`. The renderer's empty handlers that phase 2 left are replaced by `release-dialog.ts#takeRelease`.

### Choices the frame left, with their grounds

- **The notice of a `releases.json` set aside (A14) is said at the top of the dialog, not in the status line.** A14 asks that "the window says so". The dialog is the one place that lists releases, and the status line's notices are the daemon's and the agent's state. Reader: the round's proofer.
- **"Continue" sends no setup command.** H3 has `continueRelease` carry the setup "as the dialog showed it", and the dialog shows no plan of a stopped release's version. So it sends `setupCommand: null`, and the daemon runs no command the person was not shown (`daemon-panes.ts#shownCommand`).
  - The included files are still copied.
  - Where the repository holds a setup command, each setup the continue begins ends failed as a command not shown, naming the command (`worktree-setup.ts#beginSetup`, `COMMAND_CHANGED`), as any creation's does.
  - A later issue could have "Continue" ask a plan of the version first and send the command it shows. Reader: the round's proofer.
- **The press needs the plan of the version typed, as the form's Create needs its plan.** The setup command it sends is the one the plan showed (`view/release.ts#openingOf`). Without a plan for the version, the dialog says "Wait until the dialog shows what the release takes." and sends nothing.
- **The answers' first choices.**
  - The route is "Whole Owl Chain", as in the form.
  - Each work item's run ends at "Open the pull request".
  - "I merge it into <default branch> and tag it" for the release's own merge.
  - The issue that moves the version is the first pick, until the person names another.
- **The words of the third answer** name the default branch the plan reads. Owlery's option says "Owlery records this answer, and closes no release yet" (`frame/questions.md` Q2's default).
- **The order is one line of text** (`#release-order`). An empty order is sent as the person left it, and the daemon then makes a milestone whose description is the opening's paragraph alone (`release-opening.ts#describedWith`).

### Scope item 11: the comments that named where a merge is granted

The search was `grep -rn 'in the form or in the\|form or in the view\|form or the view' src`, then `grep -rn -i 'grants\? the merge\|grants one\|grants it\b\|carries the merge\|merge is granted' src role-bundle` and `grep -rn "answer in Owlery's window" src role-bundle`, in `apps/desktop`. That is a sample of these wordings. Each sentence it found now names the dialog that opens a release beside the form and the view:

- `apps/desktop/src/shared/protocol-route.ts#RouteChoice`;
- `apps/desktop/src/daemon/daemon.ts`, the comment of `routeKept`;
- `apps/desktop/src/daemon/repositories.ts`: the field `route` of a stored work item, and `answerRoute`;
- `apps/desktop/src/daemon/chain/routing.ts`, the route question of a pane;
- `apps/desktop/src/daemon/chain/pull-request.ts`, the comment of the merge's values.

The documents under `docs/` change at the settle, by `frame/design.md` *Rule changes*. `frame/plan.md` *Alternatives considered* row 15.

### The screenshot run

`frame/plan.md` *Alternatives considered* row 13: the view stands beside `apps/desktop/test/screenshots-views.ts`, which holds 997 lines of its 1,000.

- **The view `release`.** It is added last to `apps/desktop/test/screenshots.ts#VIEWS`, and its steps are in `apps/desktop/test/screenshots-release.ts`.
  - It gives the scene repository a bare remote `origin` under the scene's folder.
  - It opens "Open a release…" from the repository's menu and picks the two issues of the milestone the stand-in lists.
  - It types the version `0.3.0` and waits for the plan "Cuts release/v0.3.0 on origin from main.". Nothing opens the release.
  - Its leave closes the dialog and removes the remote.
- **Themes.** The run's default draws Night watch, in the dark and the light appearances: `night-watch-dark-release.png` and `night-watch-light-release.png`. The dialog adds no style of a theme's own: its rows and fields take the tokens every dialog takes. So Register and Desk draw it no differently, and `docs/design.md` *A pull request that changes the window carries its screenshots* asks for no shot of them.
- **The run's stand-in for `gh`.** `apps/desktop/test/fixtures/sample-gh/gh` answers the read of the milestones, open or all, with one open milestone. A milestone's issues come from its list of the repository's open issues. `apps/desktop/test/screenshots.test.ts` reads these calls as reads, and counts them among the calls each run makes.
- **Not run in this phase.** `pnpm run screenshots` is the orchestrator's, as the spawn named. So no run shows the view's steps holding. The built-app case below presses through the same dialog the same way.

### Departures

- **The cases were written after the code**, as in phases 2 and 3. The mutation runs below stand in for seeing them red first.
- **The stand-in for `gh` of a release moved out of the daemon cases.** It now stands in `apps/desktop/test/release-gh.ts`, so the daemon cases and the built app's case share one.

### Cases added or changed

- `apps/desktop/test/view-release.test.ts` (layer `logic`, new): A2, A3, A4, A13 and A14 from the dialog's module, the plan's sentences, the answers' words and the press's message.
- `apps/desktop/test/release-dialog.test.ts` (layer `app`, new): A1 in the window, against the built app with a stand-in for `gh` and a bare remote. The repository names no broad gate, and the case lets the records dialog go at the registration, so each handed-over chain stops before any stage and no agent starts.
- `apps/desktop/test/view-menus.test.ts`: the entry's place, its words, and its absence without a records root.
- `case-candidates.mjs` names a `paired` candidate: that case and the one of "Shared workflows…" before it. Each reads its own entry, its place and its words, so the two hold two facts.

### Mutation

Each run below was taken in `apps/desktop` at `effc8612b`.

- `agentic mutate src/renderer/view/release.ts ... (21 mutations) --tests "node scripts/test-in-electron.mjs test/view-release.test.ts"`: `agentic mutate: 21 mutants, 21 red, 0 SURVIVED, 0 with no verdict (21.0s)`.
- `agentic mutate src/renderer/release-dialog.ts ... (4 mutations) --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts"`: `agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (167.4s)`. The mutations dropped:
  - the note of a press, so `releaseOpened` closes nothing;
  - the first milestone's showing;
  - the plan's sentence;
  - the releases' list.
- `agentic mutate src/renderer/renderer.ts --replace 'held.releases = message.releases ?? [];' 'held.releases = [];' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts"`: `red: the cases failed against the mutation (exit 1) (37.7s)`.

### Runs

Each run below was taken in `apps/desktop`, unless it names the worktree's top.

- `pnpm run typecheck` at `33fce6c98`: exit 0.
- `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` at `effc8612b`: `Tests  1 passed (1)`. It holds A1 in the window against the stand-in for `gh` and the bare remote, and no more.
- **The phase boundary.** The set was 251 test files: `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only 5b35ee993 effc8612b` names. The command was `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <the 251 files>`.
  - At `effc8612b` it printed `Test Files  1 failed | 243 passed | 7 skipped (251)`. The seven skipped files are the ones phases 2 and 3 skipped, among them `screenshots.test.ts`, which runs only as `pnpm run screenshots`.
  - The failure was `test/screenshot-command.test.ts`, whose list of the run's files named no shot of the new view. `33fce6c98` names them.
  - Then `node scripts/test-in-electron.mjs test/screenshot-command.test.ts test/view-release.test.ts test/view-menus.test.ts` printed `Tests  47 passed (47)`.
- The added file of the layer `app`, slowed: `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts` at `33fce6c98`: `Tests  1 passed (1)`.
- `node apps/desktop/scripts/case-candidates.mjs --new 5b35ee993`, from the worktree's top at `effc8612b`: exit 0. It printed four lines:
  - the `paired` candidate judged above;
  - `unreached` for `ReleaseView` and `RELEASE_VERSION` of `apps/desktop/test/screenshots-release.ts`, whose `export` `33fce6c98` took off, since no other file reads them;
  - `unreached` for `VIEWS` of `apps/desktop/test/screenshots.ts`. That file's own functions read `VIEWS`, and its line is named because this phase changed it.
- `node scripts/file-sizes-notice.mjs --grew 5b35ee993`, from the worktree's top at `effc8612b`, named four files past the guide of 800. Each grew by wiring one subject, and holds the one subject it held:
  - `apps/desktop/src/renderer/index.html`, 1815 lines from 1762, by the dialog's markup and styles;
  - `apps/desktop/src/renderer/renderer.ts`, 853 from 845, by the dialog's handlers, its redraw and its refusals;
  - `apps/desktop/src/renderer/shared.ts`, 817 from 812, by the releases the window holds;
  - `apps/desktop/test/screenshots-views.ts`, 997 from 993, by the merge of the view's own file.
- `pnpm run screenshots` was not run. It is the orchestrator's, and `gaps.md` *Not verified* names it.
- The broad gate is not this phase's run. It is the orchestrator's (`skills/verify/SKILL.md` *Scope: cheap and often, broad and once*).
