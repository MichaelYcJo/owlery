# Design: committed screenshots print the screenshot run's temporary folder (#1453)

## Grounding

The tree as read at `90c6132ee`, the commit `origin/release/v0.10.2` and `origin/main` hold.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the rule that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 names what produces the symptom. It stands in the repository, in the screenshot run's own code, and it is what the issue asks to change, so the frame changes it as the issue asks and owes no `rejected` row for a fix of the symptom alone. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | It states how `pnpm run screenshots` makes its scene. The work adds the rule of the scene's one folder and of the check before each shot, in both editions (`## Rule changes`). The work changes no view of the window, so the section's rule that a pull request carries a shot of each view it changed asks no shot of it (*Scope* out item 1). |
| `docs/testing.md` *The runs of a work item* | A run of the launcher takes one slot for each file of the layer `app` it runs, and the machine holds one slot for each core (G4). So two screenshot runs from two worktrees run at one time, and one fixed folder has to be held by one run at a time (S4). The same section names the runs the phase takes (`frame/plan.md` *Phases*). |
| `docs/testing.md` *Waits* | A case waits on a state it can read. The wait of S4 ends when the run that holds the folder ends, which the hold of H1 reads, and measures no time. |
| `docs/architecture.md` *Overall layout* | A new subject stands in a module of its own, and a file under `apps/desktop/test` passes 1,000 lines only where `scripts/file-sizes.mjs` lists it (G8). The hold of the folder and the judgment of a view's drawn text are two new subjects (*Scope* items 1 and 3). |
| `CLAUDE.md` *Work items across sessions and machines*, the rule that opens **A heavy check runs where its input changed** | The diff changes `apps/desktop/test/screenshots-app.ts`, which the `screenshots` entry of `Check inputs` selects (G7), so the screenshot run runs in this work item. The work item commits no shot (*Scope* out item 1), so it runs the screenshot run at no merge of the base. The new module whose change moves what a shot draws joins that entry (H2). |

**G1. What produces the symptom: the scene's folder is a new temporary folder under the user's own temporary directory, and the app draws a worktree's real path** (read, and executed). `apps/desktop/test/repositories.ts` makes the folder of `temporaryRepository` with `mkdtempSync` under `os.tmpdir()`, prefixed `owlery-work-items-`, and gives its real path. `apps/desktop/test/screenshots-app.ts` builds the scene from `temporaryRepository()` in the hook that starts the app, and hands the app that folder's `worktrees` as `OWLERY_WORKTREES`, so every worktree of the scene stands under it. `git show 239d289fd:agentory/threads/1797483315-merge-offered-while-the-pull-request-stage-stopped/screenshots/night-watch-light-merge-stopped.png`, opened, shows the view's worktree row and its status line printing `/private/var/folders/<two letters>/<the user's temporary folder name>/T/owlery-work-items-<six random characters>/worktrees/project/share-the-export-s-summary` (executed; `git for-each-ref --contains 239d289fd` lists `origin/main`).

**G2. The same cause makes two more folders the shots draw, and the run makes two more whose drawing nobody has read** (executed). A probe listed the files `apps/desktop/scripts/import-closure.mjs#importClosure` gives for `apps/desktop/test/screenshots.test.ts`, 217 files, and printed each line of those under `apps/desktop/test` and `apps/desktop/scripts` that calls `mkdtemp`, `tmpdir()` or names `"/tmp`. The calls that make a folder are these:

- `apps/desktop/test/repositories.ts`, the scene's folder of G1, and the folder of `traced`, which no file `screenshots-*.ts` calls (read).
- `apps/desktop/test/screenshots-app.ts`, a folder `/tmp/owlery-<six random characters>` holding the ready worktree the Machine dialog lists as not removed. `git show 7daedd48e:agentory/threads/1797457414-dialog-taller-than-window/screenshots/night-watch-light-machine.png`, opened, prints `/private/tmp/owlery-<six random characters>/worktrees/project/.owlery-ready-a1b2c3` under "Ready worktrees not removed" (executed; `git for-each-ref --contains 7daedd48e` lists `origin/main`).
- `apps/desktop/test/screenshots-adoptions.ts`, a folder `/tmp/team-flows-<six random characters>` holding the shared workflows' source repository. `sharedSource` of `apps/desktop/test/screenshots-scene.ts` gives `file://<that folder>` as its address, and the run types that address into the dialog's field `adoptions-address` (read).
- `apps/desktop/test/built-app.ts`, the app's user data folder `owlery-app-<six random characters>` under `os.tmpdir()`, which holds the daemon's run folder. Whether a view draws it was not read.

The launcher's own folder, `owlery-suite-git-<six random characters>` under `os.tmpdir()` in `apps/desktop/scripts/test-in-electron.mjs`, stands outside the closure and holds the suite's git configuration. Whether a view draws it was not read either. The check of *Scope* item 3 answers both at the build.

**G3. The app draws a path as its real absolute path, and shortens no path under the home folder** (executed: `grep -rn "homedir" apps/desktop/src`, and a search of `apps/desktop/src/renderer` and `apps/desktop/src/shared` for a `~` written before a path, which printed no drawing of one). `homedir` stands in `apps/desktop/src/daemon/worktrees.ts`, which defaults the worktrees' folder to the home folder where `OWLERY_WORKTREES` is unset, and in `apps/desktop/src/daemon/adapters/claude.ts`, which defaults the CLI's config folder. `apps/desktop/src/main/paths.ts` reads a typed `~/` as the home folder and shortens nothing it draws (read). The scene sets both folders (G1, and `CLAUDE_CONFIG_DIR` in `apps/desktop/test/screenshots-app.ts`). So a home the run sets, the issue's second example, changes no path a view draws.

**G4. Two screenshot runs run at one time, and the suite already holds a shared thing by a loopback port** (read). `apps/desktop/scripts/suite-turn.mjs` gives a run one slot for each file of the layers `process`, `daemon`, `pty` and `app` it runs, of one slot for each core. `apps/desktop/test/screenshots.test.ts` opens with `// layer: app`, so a screenshot run takes one slot. The same module holds the machine's turn and slots as ports of the loopback address from `TURN_PORT`, 27474, upward, and says why: the system frees a bound port however its process ended, and a run that finds a port held reads who holds it.

**G5. The scene is built inside a hook with a limit of 240 s** (read). `startApp` of `apps/desktop/test/screenshots-app.ts` registers the build of the scene and the app's start as a `beforeAll` whose limit is `240_000` ms. A wait for another run's whole length inside that hook would fail at the limit (S4).

**G6. A pane draws no folder** (read). The panes draw through the WebGL addon (`apps/desktop/src/renderer/stage.ts`), so their lines are no text of the page. The pane's process of the run, `apps/desktop/test/fixtures/sample-pane.sh`, prints invented lines whose one path is `~/project`, and the setup pane prints the command `.worktreesetup` holds. So the check of *Scope* item 3 reads the page's text and the values of its fields, and no pane's lines.

**G7. `Check inputs` selects the screenshot run's files by name** (read). The `screenshots` entry of `Check inputs` in `agentory/config.json` names each `apps/desktop/test/screenshots-*.ts` file the run reads, and not `apps/desktop/test/repositories.ts`.

**G8. The files the work changes, against the bound of `scripts/file-sizes.mjs`** (executed: `wc -l` at `90c6132ee`). The guide is 800 lines and the limit 1,000. `apps/desktop/test/screenshots-app.ts` stands at 726, `apps/desktop/test/screenshots-scene.ts` at 612, `apps/desktop/test/screenshots.test.ts` at 351, `apps/desktop/test/repositories.ts` at 207 and `apps/desktop/test/screenshots-adoptions.ts` at 182. The two new subjects stand in new files (*Scope* items 1 and 3), so no file of the run passes the guide by this work.

**G9. The real path of `/tmp` on macOS is `/private/tmp`, and the user's temporary directory stands under `/var/folders`** (executed: `node -e` printing `fs.realpathSync("/tmp")` and the start of `os.tmpdir()` and of its real path). So the scene's paths print under `/private/tmp/owlery-screenshots` on macOS (S1).

**G10. No shot stands in the tree, and the work item's directory holds none** (executed: `git ls-files '*.png'` at `90c6132ee` lists only `apps/desktop/assets/icon`'s, and `git ls-files agentory/threads/1797542339-screenshots-print-the-run-temporary-folder/screenshots` prints nothing). The shots of earlier work items left with their directories at each release's settle.

**G11. A run of a tree before this work holds nothing** (read). At `90c6132ee` the screenshot run binds no port of its own and makes its folders with random names, so it neither waits for a run of this work's tree nor collides with its folder (S8).

The policy root holds no index `docs/README.md` (executed: `ls docs`), so each `file:` of `## Rule changes` names the document the rule stands in. `agentory/follow-up.md` does not stand (executed: `ls agentory`).

## Scope

In:

1. **The scene's one folder and its hold, in a module of its own, `apps/desktop/test/screenshots-folder.ts`** (H1). The run holds the folder for its whole life, waits while another run holds it, removes whatever a killed run left in it before it makes the scene, and removes the folder at its end, except where it lost its hold during the run, which it says at once and fails on at its end, leaving the folder to the run that holds it then (S4, S5, S6, S7, S11). Its cases stand in `apps/desktop/test/screenshots-folder.test.ts` and hold a folder and a port of their own, never the run's (S9).
2. **Every folder the screenshot run makes whose path a view can draw stands under that folder, at a name no run varies** (S1, S3). These are the scene's repository and worktrees (G1), the ready worktree the Machine dialog lists, the shared workflows' source repository whose address the run types (G2), and each further folder the check of item 3 finds drawn.
3. **The judgment of a view's drawn text, in a module of its own, `apps/desktop/test/screenshots-drawn-paths.ts`, and its call before each shot of `apps/desktop/test/screenshots.test.ts`** (S2). Its cases stand in `apps/desktop/test/screenshots-drawn-paths.test.ts`.
4. **The `screenshots` entry of `Check inputs` names the module of item 1** (H2).
5. **The operations of `## Rule changes`.**

Out:

1. **No shot is taken again or committed for this work** (S10). The issue's *Done when* gives the shots of the views that draw a path to the next work item that changes them, and the work changes no view of the window.
2. **What else differs between two runs of one tree.** The scene's commits take the clock's time, so their hashes, such as "Cleared at" and the commits' list, differ between runs, and so may the ports a work item's facts list. The issue names paths alone. Its draft stands in the follow-ups (*What the daemon could do beyond the issue*).
3. **The temporary folders of every other test file.** Their cases run beside each other, which a fixed folder would break, and no shot shows them.
4. **How the app draws a path.** The window keeps drawing a worktree's real path, since a shot shows what a person sees (G3).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. The scene's paths name no machine and no person | Given a screenshot run on macOS, then each view that draws a folder of the scene, a work item's worktree row and status line among them, draws it under `/private/tmp/owlery-screenshots/`, and no view draws the user's temporary folder. | the screenshot run, with the check of S2 before each shot |
| S2. A view that draws another folder fails the run | Given a view whose drawn text, the values of its fields among it, names the machine's temporary folder as `os.tmpdir()` gives it or as its real path, the home folder, or a folder under `/tmp` or `/private/tmp` other than `owlery-screenshots`, then the run fails at that view before its shot, with a sentence that names the view and the path. | the cases of `apps/desktop/test/screenshots-drawn-paths.test.ts`; the screenshot run |
| S3. Two runs of one tree draw the same paths | Given two screenshot runs of one tree, one after the other, then each view draws the same path in both. | two screenshot runs at the phase's commit, their shots compared |
| S4. Two runs at one time | Given a screenshot run that holds the folder, when a second run starts from another worktree, then the second run makes nothing, says on its error output that another screenshot run holds `/tmp/owlery-screenshots`, waits without failing on any limit of the suite's hooks (G5), and makes its scene once the first run's process has ended. | the cases of `apps/desktop/test/screenshots-folder.test.ts` |
| S5. A run killed before its end | Given a run killed at any point, then the system frees its port, and the next run that takes the hold removes whatever the folder holds before it makes the scene. A run killed while it waits leaves nothing. | the cases of `apps/desktop/test/screenshots-folder.test.ts` |
| S6. A folder the run cannot remove or make | Given a `/tmp/owlery-screenshots` the run cannot remove or make, such as another user's folder or a file at that path, then the run fails before it makes the scene, with a sentence that names the path and what refused. | the cases of `apps/desktop/test/screenshots-folder.test.ts` |
| S7. The port held by a program that is no screenshot run | Given a program on the port of H1 that does not answer as a screenshot run's hold, then the run fails before it makes anything, with a sentence that names the port. | the cases of `apps/desktop/test/screenshots-folder.test.ts` |
| S8. A run of a tree before this work | Given a screenshot run of a tree before this work beside a run of this tree, then neither waits for the other and neither touches the other's folders (G11). | read |
| S9. The cases of the hold beside a real run | Given the cases of `apps/desktop/test/screenshots-folder.test.ts` run while a screenshot run holds its folder, then they pass and the run keeps its folder, since they hold a folder and a port of their own. | the cases of `apps/desktop/test/screenshots-folder.test.ts` |
| S10. No shot is committed | The work item's directory holds no folder `screenshots/` at its head. | `git ls-files` at the phase's commit |
| S11. A run that ends leaves no folder | Given a screenshot run that ends, passed or failed, and that held the folder to its end, then `/tmp/owlery-screenshots` does not stand; a run that lost its hold removes nothing and fails, naming the lost hold. | `test -e` after each screenshot run of the phase |

## User flow

The work changes no flow a user of Owlery follows: it changes the suite's screenshot run, and the person who runs it meets S4 alone.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The scene's folder is `/tmp/owlery-screenshots`, whose real path on macOS is `/private/tmp/owlery-screenshots`. A screenshot run holds it by binding TCP port 27473 of the loopback address `127.0.0.1` for its whole life, before it removes or makes anything in the folder. The port stands under `TURN_PORT` of `apps/desktop/scripts/suite-turn.mjs`, 27474, and its slots above it, so neither takes the other's. A run that binds the port owns the folder. | every screenshot run on the machine, of this tree and of each later tree; the rule of `## Rule changes` |
| H2 | The `screenshots` entry of `Check inputs` in `agentory/config.json` holds `apps/desktop/test/screenshots-folder.ts` beside the files it names today. | the orchestrator, by `CLAUDE.md` *Work items across sessions and machines*, the rule that opens **A heavy check runs where its input changed**; Owlery's daemon, which names a heavy command's changed inputs in a crafter's prompt (`docs/architecture.md` *Code runs the order, the orchestrator judges*, the rule that opens **A crafter's prompt, for a phase's build and for a fix pass, names each heavy command whose input `Check inputs` names**) |

## Rule changes

- add
  file: docs/design.md
  section: A pull request that changes the window carries its screenshots
  to: **The screenshot run's scene stands under one fixed folder, `/tmp/owlery-screenshots`, which one run holds at a time, so a shot draws the same path in every run and names no machine and no person.** Every folder the run makes whose path a view can draw stands under that folder at a name no run varies, so on macOS a view draws it under `/private/tmp/owlery-screenshots`. A run holds the folder by binding the loopback port 27473 for its whole life, and the system frees the port however the run ended. A run that finds the port held waits until it is free, and says on its error output that another screenshot run holds the folder. A run that holds the port removes whatever stands in the folder before it makes the scene, and removes the folder when it ends. Before each shot the run reads the text the page draws, the values of its fields among it, and fails at a view whose text names the machine's temporary folder, the home folder, or a folder under `/tmp` other than the scene's. Two runs of the launcher run at one time from two worktrees, so a fixed folder that no run held would let one run remove the other's scene.
    check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots-folder.test.ts apps/desktop/test/screenshots-drawn-paths.test.ts
- add
  file: docs/design.ko.md
  section: 창을 바꾸는 PR은 스크린샷을 싣습니다
  to: **스크린샷 실행의 장면은 고정된 폴더 하나, `/tmp/owlery-screenshots` 아래에 서고, 한 번에 한 실행만 그 폴더를 잡습니다. 그래서 스크린샷은 실행마다 같은 경로를 그리고, 어느 기계도 어느 사람도 드러내지 않습니다.** 실행이 만드는 폴더 가운데 화면이 경로를 그릴 수 있는 폴더는 모두 그 폴더 아래, 실행마다 달라지지 않는 이름으로 섭니다. 그래서 macOS에서 화면은 그 경로를 `/private/tmp/owlery-screenshots` 아래로 그립니다. 실행은 루프백 포트 27473을 처음부터 끝까지 묶어 두는 것으로 폴더를 잡고, 실행이 어떻게 끝나든 시스템이 그 포트를 풉니다. 포트가 잡혀 있으면 실행은 풀릴 때까지 기다리며, 다른 스크린샷 실행이 폴더를 잡고 있다고 오류 출력에 적습니다. 포트를 잡은 실행은 장면을 만들기 전에 폴더에 남아 있는 것을 모두 지우고, 끝날 때 폴더를 지웁니다. 실행은 스크린샷마다 찍기 전에 페이지가 그리는 글을 입력 칸의 값까지 읽고, 그 글이 기계의 임시 폴더나 홈 폴더, 또는 장면의 폴더가 아닌 `/tmp` 아래 폴더를 담은 화면에서 실패합니다. 실행기의 실행 둘이 두 worktree에서 동시에 돌므로, 아무 실행도 잡지 않는 고정 폴더라면 한 실행이 다른 실행의 장면을 지울 수 있습니다.
    check: apps/desktop/test/screenshots.test.ts apps/desktop/test/screenshots-folder.test.ts apps/desktop/test/screenshots-drawn-paths.test.ts

## Removes

- nothing
  why: The work moves the screenshot run's folders under one fixed folder and adds a check before each shot. It takes no case, rule sentence or reader out of the tree: the calls that made the scene's folders with random names (G2) give their folders another place, and every other test file keeps its own temporary folders (*Scope* out item 3).

## What the daemon could do beyond the issue

Owlery's daemon composes each pull request's body with the links of its committed shots, and sees every work item's shots on the machine, so it could tell a reviewer more about a shot than the run does.

- **Taken here, inside the scope, cheap: the same cause in the Machine dialog and the shared workflows' dialog** (G2, *Scope* item 2). The ready worktree the Machine dialog lists and the source address the run types are random folders of the run too, so a retaken shot of either differs in a place nobody's change touched.
- **Taken here, inside the scope, cheap: the check before each shot** (S2). It reads every view at every run, so a view a later work item adds that draws a new temporary folder fails there and not in a reviewer's reading.
- **Beyond the scope: the scene's commits and ports differ between two runs of one tree.** The commits take the clock's time, so a shot of a work item's commits or of "Cleared at" differs at every run. The run could commit the scene at fixed times. Its draft stands in the follow-ups.
- **Beyond the scope: the daemon could name the views whose retaken shot differs from the committed one.** Once the scene draws the same thing in every run, a comparison of a retaken shot with the committed one tells the orchestrator which shots a merge of the base really changed, in place of opening each. It stands on the follow-up above, and its draft stands beside it.

Framed 2026-12-18 by framer, before the build.
