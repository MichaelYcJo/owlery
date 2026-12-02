# Design: the built-app files fail on the hosted runner when the window navigates

## Grounding

The tree as read at `6c0fc97f`, which is `release/v0.3.3` at `e57c5483` with this work item's `routing.md` added.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/roadmap.md` *Releases and the tracker* | A case that fails on the hosted runner and passes alone gets an issue that finds its cause, and the load is not its cause until a run shows it. So the frame names the cause of the `pane-links.test.ts` failure with the runs below, and does not answer scenario 10 with a longer bound or a rerun (*Scope* item 5). |
| `docs/testing.md` *Waits* | A case waits on a state it can read. The reload of *Scope* item 1 ends when the new page has loaded, and no fixed wait stands in for that. The rule this work adds stands in this section (`## Rule changes`). |
| `docs/testing.md` *`check` on GitHub* | A case holds on GitHub's runner as it holds on the owner's Mac. The case of *Scope* item 6 reproduces the runner's slow page on any Mac, so the fix is held by a case that fails without it. |
| `docs/testing.md` *The runs of a work item* | The phase's runs and their commands (`frame/plan.md` *Phases*). Each agent's start of the app sets `OWLERY_BACKGROUND=1`. A built-app run takes the machine's turn in the launcher. |
| `CLAUDE.md` *Framing and research* | The part *What the daemon could do beyond the issue* below. |

### What the hosted runs show (executed)

- `gh run list --workflow check.yml --limit 200`, then `gh api repos/MichaelYcJo/owlery/actions/runs/<id>/attempts/<n>/jobs` and `gh api repos/MichaelYcJo/owlery/actions/jobs/<id>/logs` for each failed `app` attempt, run on 2026-12-02. From 2026-11-28 to 2026-12-02 06:09 UTC, the `app` job failed in 36 attempts.
- The error `{"code":-32000,"message":"Inspected target navigated or closed"}` first appears in run 46711214655 (2026-12-01 18:08 UTC). It appears in no failed attempt before that run. In every attempt that shows it, the failure is reported at the describe's level of `apps/desktop/test/pane-links.test.ts`. Every case of the file is skipped, so a `beforeAll` hook failed. The stack ends in the debugging socket's message listener of `apps/desktop/test/built-app.ts` and names no caller.
- `git log -- apps/desktop/test/pane-links.test.ts` shows the file was first committed in `4293b2f6` (#568), on 2026-12-01 09:52 UTC. It came with its own set-up, which reloads the page with `location.reload()` inside a `Runtime.evaluate` and then polls with `BuiltApp.until`.
- Scenario 10 of `apps/desktop/test/terminal-basics.test.ts` ("shows a row for each stage under the editor in the Settings dialog…") failed in attempts of runs 46575101484, 46738939829, 46755378065, 46775726544 and 46822327731. Each failure is a bounded wait that ran out: "the window never showed the daemon's refusal in the Settings dialog" or "…the Settings dialog closed at Save". None is the navigation error. None of these messages names a missed click, and `BuiltApp.until` adds that clause where the last click did not reach its element. So the click on Save reached the button.

### What the probes show (executed)

Every probe ran on 2026-12-02 from a `git clone --no-local` of this branch, made in the framer's scratch directory. Each was a `test_tmp_*` file of the `app` layer, run with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` (Electron 45.3.3, read in `apps/desktop/package.json`). Each started the app with `startApp` of `apps/desktop/test/terminal-pane.ts`, as both files do. To make the page as slow as a loaded runner's page, some probes slowed the page's main thread with the port's `Emulation.setCPUThrottlingRate`; "throttled 20 times" below means `rate: 20`.

1. **A call that is still waiting when the page reloads is answered with this exact error.** An evaluate awaiting a three-second promise, with `location.reload()` sent 200 ms after it, was answered `{"code":-32000,"message":"Inspected target navigated or closed"}`.
2. **At full speed, `pane-links.test.ts`'s set-up never failed.** That set-up is the reload in an evaluate, `until` the new page shows a screen, then `viewOf`. It passed 30 of 30 times. In 10 more reloads, about 170,000 evaluates sent back to back across the reloads drew no error. The main process saw 41 navigations of the page, and the case had asked for each of those 41.
3. **On a page throttled 20 times, the same set-up failed 14 of 40 times.** Each time, the call that failed was `until`'s first evaluate. `until` sends it as soon as the reload's evaluate returns. The error came within about 5 ms of the main process's `did-start-navigation` for that reload, and before the navigation committed. Every trial held one navigation. So the window was navigated by the reload the case itself asked for, and the call that met it was the first poll after the reload.
4. **The same reload sent through the port's `Page.reload`, with the same polls right after, failed 0 of 40 times on a page throttled 20 times.**
5. **`terminal-basics.test.ts` alone, on a page throttled 20 times, failed its case "stays on its own page where the page asks to leave, and loads again where the page reloads" with the same error.** That case makes the same `location.reload()` and immediate `until`. The failure hooks of `apps/desktop/test/terminal-pane.ts` then read the page while it was still loading. That made the next two cases fail too. Scenario 10 passed in that run. Throttled 12 times, the file passed whole. Throttled 6 times, `terminal-basics.test.ts` and `pane-links.test.ts` together passed in 3 runs of 3.

### What holds in the tree (read)

- **A reload the page asks for goes through the window's guard; a reload sent through the port does not.** The window lets a navigation through only where it stays on its own page (`apps/desktop/src/main/main.ts`, its `will-navigate` handler, and `apps/desktop/src/main/navigation.ts`). Electron fires `will-navigate` for a navigation the page starts, and not for `Page.reload` sent through the port. So the fact of the `terminal-basics.test.ts` case, that a reload the page asks for loads the same page again, needs a reload started by the page.
- **The `pane-links.test.ts` set-up reloads only to clear the "New work item" form's folder.** The form keeps the folder of its last opening until the page loads again, and the app's start filled it (the set-up's comment, which cites `apps/desktop/src/renderer/form.ts`).
- **The window also reloads by itself.** It reloads one second after its socket to the daemon closes (`apps/desktop/src/renderer/renderer.ts`, its `connect`). No probe saw a navigation that the case did not ask for, so nothing in this work rests on this reload. A case must still be able to see it. That is why the decision in `frame/plan.md` *Alternatives considered* keeps the navigation error for every call outside a reload the case asked for.
- **The Settings dialog's Save waits on the main process before it sends anything to the daemon.** It awaits two calls, `saveEditor` and then `editor`, and only then sends one `setStageModel` per changed stage. It closes once every answer has come (`apps/desktop/src/renderer/app-settings.ts`, `initSettings`). The daemon answers `setStageModel` at once, in the same turn, and before that it writes `stage-models.json` in its run folder (`apps/desktop/src/daemon/daemon-route.ts`, `setStageModel`). So `stage-models.json` at the moment of a failed wait tells two cases apart. If the daemon took the request, the file holds the change. If the request never reached the daemon, it does not.
- **The `app` job runs `pnpm --filter @owlery/desktop run test:app` on `macos-latest`** (`.github/workflows/check.yml`). That runs the built-app files three at a time (`apps/desktop/vitest.config.mts`).
- **Every built-app file imports `apps/desktop/test/built-app.ts`, so a change to it is read by the whole `app` layer.** `apps/desktop/test/built-app.test.ts` is a `process` file: it starts no app.
- **The places where a case or the product navigates the window.** `git grep -n -e 'location.reload' -e 'location.href =' -e 'Page.reload' -e 'loadURL' -- apps/desktop/test` (executed) prints these:
  - The two places that start a navigation from the page and poll at once, which *Scope* item 1 changes:
    - `pane-links.test.ts`, its set-up.
    - `terminal-basics.test.ts`, the case "stays on its own page…".
  - The same case's `location.href = <another file>`. The window's guard refuses it, so no navigation starts, and the case waits one second on purpose before it reads anything.
  - `Page.reload` in `daemon-restart.test.ts`, `keep-awake.test.ts`, `notification-click.test.ts`, `role-bundle-app.test.ts`, `screenshots-app.ts` and `theme-controls.test.ts`. Each holds as it stands, by probe 4.
  - `loadURL` from the main process in `apps/desktop/test/launch.ts`. It awaits the load inside that one call.

  The window's own reload after its daemon goes away is met in `daemon-restart.test.ts` "Restart". There the case waits on files until the new daemon writes its `daemon.json`, and the new daemon is started only by the reloaded page's load. So the navigation has started before the case's next call to the port.
- **Files this work grows, with `wc -l` at `6c0fc97f`:** `apps/desktop/test/built-app.ts` 572, `apps/desktop/test/pane-links.test.ts` 593, `apps/desktop/test/terminal-basics.test.ts` 529, `apps/desktop/test/terminal-pane.ts` 362. None stands past 700 lines. The file-size check of `scripts/file-sizes.mjs` fails a file past 1,000 lines.
- The policy root has no index: `docs/README.md` does not exist. The `## Rule changes` file was picked from the documents under `docs/`, and its Korean edition `docs/testing.ko.md` stands beside it.

## Scope

1. **The harness gets one way to reload the window's page that the page itself asks for.** It returns once the new document has loaded and shows a screen. No call of the case is answered with the navigation error because of the reload it asked for. The unit belongs to `BuiltApp` in `apps/desktop/test/built-app.ts`, the class that speaks to the window through its debugging port, so it adds no new subject. The set-up of `pane-links.test.ts` and the case "stays on its own page…" of `terminal-basics.test.ts` reload through it. Each keeps the fact it reads, as rows S1 and S2 state.
2. **A navigation the case did not ask for still fails the call that meets it.** That error, like every error the port answers, now names the call: its method, and for an evaluate the start of its expression (row S3). In the hosted logs of issue #636 the stack named no caller, and this closes that gap.
3. **A failed wait or a failed evaluate of `BuiltApp` says whether the page loaded anew under the case.** That is, the page is a document loaded since the app's start or since the case's last reload through item 1 (row S4). The next hosted failure of any built-app case then says whether its window navigated. This includes the keyboard read and the `machine-dialog` read in the issue's comments.
4. **Scenario 10's waits on the Save's answer say, when they fail, the state of the Save** (row S5):
   - what the daemon's `stage-models.json` holds at that moment;
   - the dialog's refusal line;
   - whether Save is disabled.
5. **Scenario 10's cause is not fixed in this work, because no run shows it.** It is not the same navigation: its failures are timeouts, it makes no navigation, and on throttled pages it passed (probe 5). The daemon's side answers at once, and the click reached Save. The open candidates are the main-process calls the Save awaits before it sends, and the window's path from `done` or `error` to the dialog. Item 4 tells them apart at the next hosted failure. `frame/questions.md` Q1 holds what this leaves of the issue's second *Done when*.
6. **One case holds item 1 on a page throttled as probe 3 throttled it.** It reloads through the unit several times, and no call fails. It is seen red against the old sequence, `location.reload()` in an evaluate followed at once by `until` (row S1). Its time stays within the `app` layer's budget for a file.

Out of scope:
- **The keyboard read of "asks before a pane whose session is working closes".** It failed on the runner at `PANE_HAS_KEYBOARD` after Cancel (the issue's third comment). No run here ties it to a navigation. Item 3 names a navigation where one happened. The orchestrator files an issue for it.
- **`machine-dialog.test.ts`'s read of `machine-dialog` as null, and its process left at stop** (the issue's fourth comment). This is another file, and no run shows its cause. Item 3 applies to it. The orchestrator files an issue for it.
- **The window's own reload after its daemon goes away, and the daemon's two-second wait for a client's hello** (`apps/desktop/src/daemon/daemon-clients.ts`). No run shows either one acting in these failures, and the product does not change.
- **The other files that reload through `Page.reload`**, by probe 4, and `.github/workflows/check.yml`.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a reload asked for on a slow page | Given the window's page throttled 20 times. When a case reloads it through *Scope* item 1 several times in a row, polling right after each reload as `until` does. Then no call fails, and each reload ends on a new document that shows a screen. With the old sequence, the same case fails: probe 3 failed 14 of 40 times. | The case of *Scope* item 6, seen red against the old sequence. |
| S2 the page's own reload keeps its fact | Given `terminal-basics.test.ts`'s case "stays on its own page…". When it reloads through item 1. Then the page loaded anew, at the URL it had, and the debugging port lists that one page. The reload is one the page asked for, so it passed the window's guard. | That case, run alone and in the `app` batch. |
| S3 a navigation nobody asked for still fails | Given a call to the port that is still out. When the page navigates outside a reload through item 1. Then the call fails with the port's error, and the error's message names the call's method and, for an evaluate, the start of its expression. | A case in which the page reloads itself under an evaluate that awaits a promise, as probe 1 did. |
| S4 a failed wait says the page loaded anew | Given a case whose page was reloaded by something other than item 1. When a wait of `BuiltApp` runs out or its expression throws. Then the message says the page loaded anew under the case. Where the page did not load anew, the message does not say so. | Two cases, one with such a reload and one with none. |
| S5 scenario 10 names the Save's state | Given scenario 10. When a wait on the Save's answer runs out. Then the message names what `stage-models.json` holds, the refusal line, and whether Save is disabled. | Shown once by the build: a wait failed on purpose, with the message quoted in the phase record (`frame/plan.md` *Alternatives considered*). |
| S6 the hosted runner | Given the fix on the pull request's head. When the `app` job runs ten times in a row. Then each run passes `pane-links.test.ts` and `terminal-basics.test.ts`. | The orchestrator's runs on the pull request (`frame/plan.md` *Phases*, phase 1; `frame/questions.md` Q2). |
| S7 files run at once | Given the `app` layer running three files at a time, each with an app of its own. When two files reload their own windows at once. Then each reload waits only on its own window. | The `app` batch run of phase 1. |

## Data & interfaces

The work has no handover. Its units are read by the built-app files of this repository, which phase 1 changes itself. Its messages are read in a failed run's log, and their full text is the build's.

## Rule changes

- add
  file: docs/testing.md
  section: Waits
  to: **A case that reloads the window's page from the page itself does it through `apps/desktop/test/built-app.ts#BuiltApp`'s reload, which returns once the new page has loaded, and a call to the debugging port that meets a navigation no case asked for fails, naming the call.** The port answers a call still out when the page starts a navigation with `Inspected target navigated or closed`, so a poll sent at once after a `location.reload()` that an evaluate asked for fails whenever the page is slow. On 2026-12-02, on a page throttled 20 times, that sequence failed 14 times in 40, and a reload sent as `Page.reload` failed none (issue #636).
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **페이지가 스스로 다시 불러오게 하는 테스트는 `apps/desktop/test/built-app.ts#BuiltApp`의 다시 불러오기로 하고, 그것은 새 페이지가 다 불러와진 뒤에 돌아옵니다. 어떤 테스트도 청하지 않은 이동을 만난 디버깅 포트 호출은 그 호출을 짚으며 실패합니다.** 페이지가 이동을 시작할 때 아직 답을 받지 못한 호출에 포트는 `Inspected target navigated or closed`로 답합니다. 그래서 evaluate로 `location.reload()`를 부른 바로 뒤에 보낸 폴링은 페이지가 느리면 실패합니다. 2026-12-02에 메인 스레드를 20배 느리게 한 페이지에서 그 순서는 40번에 14번 실패했고, `Page.reload`로 보낸 다시 불러오기는 한 번도 실패하지 않았습니다(이슈 #636).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The reload in an evaluate followed at once by `until`, in the set-up | `apps/desktop/test/pane-links.test.ts`, its `beforeAll` | The reload of *Scope* item 1. |
| The same sequence in the case "stays on its own page…" | `apps/desktop/test/terminal-basics.test.ts`, that case | The reload of *Scope* item 1. |

The rule this work adds takes out the two copies above, which it replaces. Nothing else can go. No check, mark or step was added for these failures before, and the rerun of an `app` job no runner took (`rerun-unstarted.yml`) is for a different case.

## What the daemon could do beyond the issue

- **Keep a ledger of hosted failures, one row per failing case.** Each row holds the error, the run, the head, the files the pull request changed, and whether the rerun passed. Building this frame's table took about forty `gh api` calls by hand. The owner wrote four comments on #636 to carry the same facts.
- **Tie a new recurring failure to the merge that brought it.** Here the navigation error starts with the first run after #568 created `pane-links.test.ts`. The daemon holds every merge and every check result, so it can name the first failing run and the merge before it.
- **Reproduce a failure seen only on the runner, on the Mac.** It can run the failing file on a page slowed with `Emulation.setCPUThrottlingRate` before anyone reruns the job, as probes 3 and 5 did.
- **Comment on the case's issue when a hosted rerun passes**, with the run and the failure it cleared. Today the owner does this by hand.

None of these is inside this work's scope, which is the tests and their harness. Each is an issue for the orchestrator to file.

Framed 2026-12-02 by framer, before the build.
