# Review round 1: 1796540322-built-app-cases-keep-failing-on-the-hosted-runner

```iadd
target: cbdc4969b against origin/release/v0.5.0
```

The round reviewed the branch at `cbdc4969b` against `origin/release/v0.5.0` at `c4da00e31`, which the branch merged at `839074382`. It read the work item's records whole at the target, issue #970 with its three comments, the harness (`apps/desktop/test/built-app.ts`, `built-app-presses.ts`, `slowed-page.ts`), the gate (`scripts/gate.mjs`, `scripts/gate-slowed.mjs`, `scripts/gate-reruns.mjs`), `answered-acts.ts` and `keyboard-trail.ts`, and every hunk of the moved files that is not a plain swap of a bound to `STATE_MS`. This is the first round, so no fact was carried from an earlier round: each fact below was opened at the target.

## Findings

### 1. Eight waits for a state in two built-app files still give up after 10 s, 5 s or 20 s

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/decisions-and-questions.test.ts:178`, `apps/desktop/test/decisions-and-questions.test.ts:302`, `apps/desktop/test/daemon-restart.test.ts:434`, `apps/desktop/test/daemon-restart.test.ts:461`, `apps/desktop/test/daemon-restart.test.ts:483`, `apps/desktop/test/daemon-restart.test.ts:492`, `apps/desktop/test/daemon-restart.test.ts:507`, `apps/desktop/test/daemon-restart.test.ts:515`, `apps/desktop/test/chain-run.ts:82-100`
evidence: executed `grep -nE "for \(let [a-z]+ = 0; [a-z]+ < [0-9_]+ &&|while \(.*[a-z]+\+\+ < [0-9]"` over the 42 files whose first line is `// layer: app` and the helpers they import; `grep -nE '\.message\("|\.startChain\(|\.asked\('` over the same files; read `apps/desktop/test/chain-run.ts:34`, `apps/desktop/test/chain-run.ts:59`, `apps/desktop/test/chain-run.ts:82-100`
```

Why it matters: row A5 of `frame/design.md` promises that no wait for a state in a built-app file or its helpers takes a bound shorter than 30 s unless it measures time on purpose, and the operation of `## Rule changes` that adds the one bound to *Waits* states the same as a rule. Phase 3's searches read `Date.now() +`, a number as a wait's last argument, and the named bounds of a few helpers. Two spellings escaped them, and the release ships these waits at the bounds that failed on the hosted runner:

- A bound spelt as a count of sleeps. `decisions-and-questions.test.ts:178` waits for the daemon's held read of an inspection 100 times 100 ms, which is 10 s. `decisions-and-questions.test.ts:302` waits for the daemon's commit of a record 50 times 100 ms, which is 5 s. The second is the shape of #969's case: a read of git after an act the daemon carries out, under a deadline shorter than the hosted runner needs.
- A helper method that takes no bound. `chain-run.ts`'s client gives `message`, `chain`, `asked` and `startChain` the bound `WAIT_MS`, 20 s, through `until` with no `ms` (`chain-run.ts:34`, `chain-run.ts:59`, `chain-run.ts:82-100`). `daemon-restart.test.ts`, a built-app file, calls `message("ready")` at lines 461, 492 and 515, `asked` at lines 483 and 507, and `startChain` at line 434, so each waits 20 s.

Phase 3 claimed that `daemon-restart.test.ts` passes `STATE_MS` to the chain client's waits (`trail/phases/phase-3.md` lines 27 and 53). The six calls above take no bound, and the client gives them none. The method was a sample: the count search and the search for the client's methods are two more spellings, and a bound can still be spelt in other ways.

The class reaches no further file by these two searches. `pane-session.test.ts:120` and `decisions-and-questions.test.ts:261` and `:266` count presses, not time, and `role-session.test.ts`'s waits stand in `gaps.md` *Not done*. The case at `decisions-and-questions.test.ts:175` runs under its group's limit of 60 s, which holds one wait at the bound.

```ts
// apps/desktop/test/decisions-and-questions.test.ts, the import at line 38
import { atRestAfterFailure, BuiltApp, STATE_MS, STOP_MS } from "./built-app";

// line 178
for (const deadline = Date.now() + STATE_MS; !heldInspection.waiting() && Date.now() < deadline; ) await new Promise((resolve) => setTimeout(resolve, 100));

// line 302
for (const deadline = Date.now() + STATE_MS; newest().split("\n")[0] !== subject && Date.now() < deadline; ) await new Promise((resolve) => setTimeout(resolve, 100));
```

```ts
// apps/desktop/test/chain-run.ts: each method of the client takes the bound
// its caller names, `WAIT_MS` where it names none, so the files of the
// layers `process` and `pty` keep 20 s and a built-app file passes `STATE_MS`.
message: <K extends ServerMessage["type"]>(type: K, where: (m: Extract<ServerMessage, { type: K }>) => boolean = () => true, ms = WAIT_MS) =>
  until(() => messages.find((m): m is Extract<ServerMessage, { type: K }> => m.type === type && where(m as Extract<ServerMessage, { type: K }>)), ms),
chain: (id: number, state: Chain["state"], ms = WAIT_MS) =>
  until(() => {
    const chain = workItem(id)?.chain;
    return chain?.state === state ? chain : undefined;
  }, ms),
asked: async (message: Extract<ClientMessage, { requestId: number }>, ms = WAIT_MS): Promise<Extract<ServerMessage, { requestId: number }>> => {
  socket.send(JSON.stringify(message));
  return until(() => messages.find((m): m is Extract<ServerMessage, { requestId: number }> => "requestId" in m && m.requestId === message.requestId), ms);
},
// startChain: add `ms = WAIT_MS` as its second parameter and pass it to its one `until`.
```

```ts
// apps/desktop/test/daemon-restart.test.ts, lines 434, 461, 483, 492, 507 and 515
expect(await stood.c.startChain(a.id, STATE_MS)).toBe("done");
await c.message("ready", () => true, STATE_MS);
expect(await stood.c.asked({ type: "changeRoute", requestId: 1, workItemId: a.id, route: { route: "inspection", destination: "pull-request" }, grounds: "One file of copy." }, STATE_MS)).toEqual({ type: "done", requestId: 1 });
await c.message("ready", () => true, STATE_MS);
expect(await c.asked({ type: "changeRoute", requestId: 2, workItemId: a.id, route: { route: "review", destination: "stop" }, grounds: "A review is enough." }, STATE_MS)).toEqual({ type: "done", requestId: 2 });
await later.message("ready", () => true, STATE_MS);
```

The fix pass also corrects the two sentences of `trail/phases/phase-3.md` that say `daemon-restart.test.ts` passes `STATE_MS`, or leaves them as the build's account and names the correction in its close.

```iadd
verdict: fixed 7f6cc6e05
location: `apps/desktop/test/chain-run.test.ts`, `apps/desktop/test/work-item-menu.test.ts`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/trail/phases/phase-3.md`, `apps/desktop/test/answered-acts.ts`, `apps/desktop/test/hand-git-view.test.ts`, `apps/desktop/test/new-inspection-view.test.ts`, `apps/desktop/test/screenshots-views.ts`
answer: `chain-run.ts`'s `message`, `chain`, `asked` and `startChain` take the bound their caller names, `WAIT_MS` where none, and `standing` takes `readyMs` for its own wait for `ready`, a member the round's list did not name; `daemon-restart.test.ts` passes `STATE_MS` at each of the six calls and to both `standing` calls, and `decisions-and-questions.test.ts:178` and `:302` wait under a deadline of `STATE_MS`, the second on git, since the window draws no sign of that commit: the work item records no base commit, so the daemon reads no commit of its branch, and `wordOwed` is null while the first try runs as after it. The class: the finding's two searches, run again after the last fix commit over the 41 files whose first line is `// layer: app` and the 27 helpers they import, print for the count search `decisions-and-questions.test.ts:261`, `:266` and `pane-session.test.ts:120`, which count presses or moves and not time, and for the client search `daemon-restart.test.ts:434`, `:461`, `:483`, `:492`, `:507` and `:515`, each passing `STATE_MS`, `role-session.test.ts`'s own `message` and `daemon.startChain`, which `gaps.md` *Not done* names, and `chain-run.ts:101`, `:356` and `:471` to `:478`, which are the daemon's own start, `standing`'s wait under `readyMs`, and `stageWorld`'s waits, whose users are the files of the layer `pty` alone; two searches are a sample, as the finding says. The new `chain-run.test.ts` (layer `process`) holds the default of 20 s and the bound a case names for each of the four methods and for `readyMs`, with `Date` faked alone; seen red through `agentic mutate` (four mutants, one per method's `ms`, 4 red; `readyMs` dropped, red at `chain-run.test.ts:80` with `before: false`), commits `3672195c9` and `cff26288f`. `trail/phases/phase-3.md` lines 27 and 53 were false of their own commit and are corrected in `d6bdb0f5f`. `work-item-menu.test.ts`'s two sleeps of 500 ms, which the orchestrator gave the pass, could pass for the wrong reason and now wait on the page's own clock (`PAST_THE_PAUSE`); a mutant of `src/renderer/menu.ts` that takes away the submenu's own `pointerenter` stay is red at `work-item-menu.test.ts:297`. The round's *Not judged* row holds: the tab draws a staging control anew with no mark before the answer at a key move, a pane's state among it, at a file's lines let go and drawn again, and at Refresh, so `answered(app, "stage")` could pass before the answer; the commit bar is kept per work item (`commit-bar.ts`), so the commit's mark goes only at the answer. Commit `fea43c85b` replaces the stage's and the unstage's sign with the daemon's own answer, which the page notes on its socket: of what the replaced expression handled, an answer that drew the list anew is kept, held by `hand-git-view.test.ts:185`, `:191`, `:200`, `:211`, `:221`, `:269` and `new-inspection-view.test.ts:171`, `:192`, green before the change in phase 3's runs; a refusal is kept, an `error` with the request's id counting as the answer, and no call of `answered` meets one, since the cases of a refusal wait for the bar's sentence; several acts from one press are kept, each act since the press answered; a press that sent no act, which passed at once, is dropped, the wait now failing at the bound, since git read after a press that sent nothing reads no act's result; the mark gone with no answer is the defect, dropped. The race's case is the last of `hand-git-view.test.ts`: a commit whose `pre-commit` hook runs until the case writes a file holds the worktree's turn, the stage and Refresh are pressed in one turn of the page, the case waits for the list drawn anew with no mark, a second of real time passes, and the hook ends; against the old mark sign it is red at `hand-git-view.test.ts:451`, `expected [ 'M\tlater.txt' ] to include 'A\twaits.txt'`, the race's own line, and `agentic mutate` of `answered-acts.ts` gave 2 mutants, 2 red. Statements of HEAD the change makes false that the pass does not write: `trail/phases/phase-3.md:58` says `answered-acts.ts` waits until no staging control holds `aria-disabled="true"`, which held at its commit and stays, HEAD waiting for the daemon's answer to each act the press sent; and the frame's G6 (`frame/design.md:34`), *Scope* item 5 (`:66`), row A6 (`:91`) and the two *Waits* operations of `## Rule changes` (`:131`, `:136`) speak of the window's sign or the control's mark, which the orchestrator's fold reads.
```

### 2. The gutter case of `line-comments-view.test.ts` sends a raw press to pass a refusal of condition (b)

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/test/line-comments-view.test.ts:500-505`
evidence: read `apps/desktop/test/line-comments-view.test.ts:500-505`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md:106`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/trail/phases/phase-2.md` *Changes to cases that stood*
```

Why it matters: H3 gives the raw input to "a press whose fact is the page as it stands", and lists those facts: a disabled control, a second press while the first waits, a place of a terminal's screen, a place of an element other than its middle, a key or button held down while the case reads the page, a hover, a drag, a wheel and a composition. The phase 2 fold added two of them, and this send is none of them. Phase 2 found that the waited click refused `#changes .changes-says` because a row of the open list of comments stands at its middle. The build then sent the press raw at the same middle, after reading the box once.

The case's fact is that a press of the pointer on no control leaves the keyboard on the page's body. That fact needs no press of the page as it stands. It needs a press that lands on something with no control, and the waited click gives that once the element stands and holds still. The raw press reads the middle once and sends at once, with no wait for the list to hold still. On a slower page a list still drawing can put a control at that point, and the case then fails on `focusedLine()` for a reason it does not name. The code comment says the row "holds none there", but the selector the case names is not the element it presses.

```ts
// apps/desktop/test/line-comments-view.test.ts, in place of lines 500-505.
// A press of no control: the waited click of the tab's count of files, which holds no control and which the open list of comments does not cover.
await drawn("#changes .changes-sum");
await app.evaluate(`document.querySelector("#changes .changes-sum").scrollIntoView({ block: "center" })`);
await app.click("#changes .changes-sum");
```

The class `.changes-sum` stands in `apps/desktop/src/renderer/diff-view.ts` `drawList`. The round did not run the snippet. Where the open list of comments covers that element too, the fix presses through `app.click` the element that stands at the middle of `.changes-says`, by a selector of its own, since that element holds no control.

```iadd
verdict: fixed 9164487fd
answer: The round's snippet, the waited click of `#changes .changes-sum`, was refused at full speed: `the click of #changes .changes-sum was not sent in 30 s: at its middle stands span.line-comment-text saying "Keep the old words of these lines."`, so the press goes, as the finding's second way gives it, through `app.click` to the element at that middle by its own selector, `#changes .line-comments-list .line-comment-text`, the words of the first comment, which hold no control, after `drawn` and a scroll into view; the file passed 4 of 4 alone at full speed (31.4 s) and slowed (112.8 s, past the layer's 100 s a file as phase 2's 108.1 s and 112.3 s were); a mutant that points the press at `.line-comment-edit`, a control, is red at `line-comments-view.test.ts:505`, `expected 'TEXTAREA' to be 'BODY'`.
```

### 3. The budget operation takes the slowed run out of the gate's one target and gives it none

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/frame/design.md:148-157`
evidence: read `docs/testing.md` *The budget* and *How a run is measured*, `scripts/gate-slowed.mjs:64-93`, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/trail/phases/phase-2.md` *The runs of the phase*, `agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/trail/phases/phase-3.md` *The runs of the phase*
```

Why it matters: the settle writes this operation into `docs/testing.md` *The budget*, whose rule is that "a run that reads a figure above its target is a finding the orchestrator routes". The new row reads the gate "up to its slowed run". Two readers then act wrongly.

- No target holds the slowed run. A change of the harness, or of a helper that most built-app files import such as `terminal-pane.ts` or `menus-app.ts`, runs the whole layer slowed. That took 343.8 s and 353.9 s in phase 2 and 327.4 s in phase 3, more than the gate's whole target of 300 s. No row reads that time, so the orchestrator routes nothing however far it grows.
- The boundary cannot be read from one run. The gate prints no time, and its line that names the slowed run carries none (`scripts/gate-slowed.mjs:82`). An orchestrator who times `node scripts/gate.mjs` reads the whole run, slowed part included, and compares it with 300 s. That is the comparison the row says not to make.

```text
- change
  file: docs/testing.md
  section: The budget
  from: | One whole verification, `node scripts/gate.mjs`, on the owner's Mac | 300 s, with no case failed |
  to: | One whole verification, `node scripts/gate.mjs`, on the owner's Mac: up to the line that names its slowed run, and that slowed run of the whole built-app layer | 300 s, with no case failed; 360 s for the slowed run |
- change
  file: docs/testing.ko.md
  section: 예산
  from: | 소유자의 Mac에서 `node scripts/gate.mjs`로 하는 전체 검증 한 번 | 실패한 테스트 없이 300초 |
  to: | 소유자의 Mac에서 `node scripts/gate.mjs`로 하는 전체 검증 한 번: 느린 실행을 알리는 줄까지, 그리고 빌드한 앱 레이어 전체의 그 느린 실행 | 실패한 테스트 없이 300초, 느린 실행은 360초 |
```

The 360 s is a proposal from phase 2's and phase 3's runs. The figure is the framer's to state, and the measurements of Q1 are its grounds. To make the boundary readable, the fix pass can also put the seconds the gate has run into its line that names the slowed run, since the frame leaves H2's words to the build. `gate-slowed.test.ts` and `repository-gate.test.ts` pin those lines and change with them.

```iadd
verdict: fixed fba83a1a5
location: `scripts/gate-slowed.mjs`, `apps/desktop/test/gate-slowed.test.ts`
answer: Each budget operation's `to:` now holds two rows, in English and Korean: the gate up to its slowed run, read as the gate's time less the seconds its last line gives, against 300 s, and the slowed run of the whole built-app layer, which a change of the harness runs, against 420 s, the figure the orchestrator gave, with the measured 327 s to 354 s of 2026-12-06 beside it; the plugin's `rule_changes.parse` reads each operation with no error and two rows. The fix also went to `scripts/gate-slowed.mjs`, whose last line now reads `The slowed run passed in <n> s.` or `The slowed run failed with <code> after <n> s, so ...`, and to `gate-slowed.test.ts`, whose stand-in `pnpm` sleeps `SLOWED_SECONDS` and whose pass and failure cases read 1 s or more and under 10 s; `repository-gate.test.ts` reads only the line of a change that reaches no built-app file, which runs nothing and holds no seconds, so it is unchanged; `agentic mutate` of `gate-slowed.mjs` gave 4 mutants (the seconds not measured, the start moved, each line without its seconds), 4 red. No `check:` line was added to the two operations, which declines that part of the orchestrator's instruction: no case holds a target of the budget, which a person reads against a run, and a `check:` line naming the gate's case would claim a pin of 420 s that no case holds. Two places the pass does not write: `frame/design.md` *Grounding*'s row for `docs/testing.md` *The budget* names the 300 s target alone, and the budget's bold sentence of target dates in `docs/testing.md` names no target of the slowed run, which the orchestrator's fold reads. The read of the range: `agentic range agentory/threads/1796540322-built-app-cases-keep-failing-on-the-hosted-runner --from cbdc4969b --out /private/tmp/claude-501/s/176091547912/scratchpad/1796540322-built-app-cases-keep-failing-on-the-hosted-runner/fix-1/range.txt --fix-pass` printed `agentic range: cbdc4969b461cb5210720137ff92c0a911d8863e..d6bdb0f5f17d9ca18cb48c8a212d1f063c33786e` and `wrote: ... 1944 lines`, and said `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md` are printed by their hunks; the file was read with the Read tool at offsets 1, 400, 900 and 1450 to its last line, 1945, and `grep -n "aria-disabled\|answered-acts\|window shows the daemon\|mark" frame/design.md frame/plan.md trail/phases/*.md` was run in the work item's directory; the read found the statements finding 1's close names in `frame/design.md` and `trail/phases/phase-3.md:58`, and no other statement of the range or the records that HEAD contradicts.
```

## Confirmations

What matched: H3's conditions (a) to (d) for a mouse press, and (a), (c), (d) with the keyboard for a key and typed text, stand in `apps/desktop/test/built-app-presses.ts` `standingExpression` as H3 words them. The failure names the selector and each condition that did not hold (`standing`). `BuiltApp#cdp` throws before sending for each `Input.` method, and `rawInput` throws for any other (`built-app.ts` `cdp`, `rawInput`). `STATE_MS` is 30 000 and the default of `until`, `reload`, `click`, `key` and `type` (H4). Read.

What matched: condition (b) wrongly refuses no element a person can press of the kinds the brief named. An element whose middle its own child covers passes, because `element.contains(hit)` holds. A label passes where its own child, such as the `select` of `.icon-button` in `apps/desktop/src/renderer/index.html:114`, stands at its middle. An element under a layer with `pointer-events: none`, such as `#search > svg`, passes because `elementFromPoint` skips that layer. A refusal comes only where another element paints over the middle, a press a person's click would also land elsewhere for, and the bound's message names that element. Read; no probe ran.

What matched: each raw send but the one of finding 2 has a fact of H3's list, and its comment names it: the hover, place and press of `terminal-pane.ts`, the drags of `terminal-basics.test.ts`, the keys and press held apart in `pane-links.test.ts`, `inspection-sheet-view.test.ts` and `theme-controls.test.ts`, the places other than the middle in `work-item-menu.test.ts`, `work-item-form.test.ts` and `screenshots-views.ts`, the wheel of `menu-dialogs.test.ts`, the hovers of `work-item-menu.test.ts` and `screenshots.test.ts`, the second presses and the disabled "Commit" of `hand-git-view.test.ts`, and the compositions of `korean-input.test.ts`, `korean-pane.ts` and `question-screen.test.ts`. The "." of `pane-menu.test.ts`'s loop is not a list member in H3's words, but the fact it carries, the time from the click to the first key the pane takes, is the page as it stands, and a waited send would add its frames to that time. `git grep -n 'cdp("Input'` over `apps/desktop/test` printed only the two refusals of `built-app-presses.test.ts`. Executed and read.

What matched: the gate's slowed run fails the gate with its own exit code, prints that no file runs again, and reruns none (`scripts/gate-slowed.mjs:84-91`). A child that a signal ended gives 1 (`scripts/gate-reruns.mjs` `children`). The run starts only after a suite that passed, at once or past its reruns (`scripts/gate.mjs` `suite`). The listing takes the change's paths under `apps/desktop/test/`, lists through the same `reading` the reruns use, and keeps the files whose first line is the layer `app`. It names each file from the repository's top and hands `test:app` the paths from `apps/desktop`. A path the change deleted lists no file, since vitest's listing globs the files that stand. The run line of `trail/gate.md` is written only for a green gate (the plugin's `docs/checks/the-pull-request-check.md`), so a gate run again after a failed slowed run reads the same change and runs the failed file again. Read; the cases of `gate-slowed.test.ts` pin each arm.

What matched: H2 names the command `node scripts/test-in-electron.mjs --project app <files>` in `apps/desktop`, and the gate runs `pnpm --filter @owlery/desktop run test:app <files>`. That script is the same command in the same folder, as phase 1 reads it, so H2's reader runs what H2 names. Read.

What matched: `answered-acts.ts` waits through `app.until` with `STATE_MS`. The staging control's `aria-disabled` and the commit bar's "Commit" `aria-disabled` are set in the click and keydown handlers, at once (`apps/desktop/src/renderer/stage-controls.ts:48-53`, `apps/desktop/src/renderer/commit-bar.ts:69-79` and `:124-131`). The mark comes away only at the answer, or, for a staging control, when the list is drawn anew. Read.

What matched: #653's read follows `untilCloseDelivered`. The trail's listener at the window's capture phase notes `closeAt`, and the dialog's own listener, in the same dispatch, calls `term.focus()` at once (`apps/desktop/src/renderer/tabs.ts:293`). So the keyboard has moved before the next evaluate reads it. Read.

What matched: the case limits raised to 60 s let one wait at the 30 s bound fail with its own message inside its case, which a limit of 30 s did not. A case with two waits near the bound would meet the limit first, and a wait that near its bound is a defect of its own. Read.

What matched: on whether any wait still measures a span of time, `pane-links.test.ts`'s two sleeps moved to the page's own clock. The fixed sleeps left in the built-app files wait for an absence: `daemon-restart.test.ts:155`, `:217` and `:253`, `hand-git-view.test.ts:263`, `menu-dialogs.test.ts:127` and `work-item-menu.test.ts:283` and `:287`. They stand outside this diff's hunks, so the round opens no finding for them. The last two have the shape `pane-links.test.ts`'s sleeps had: on a page that runs slow, a sleep on the suite's clock can end before the page's timers ran, so they can pass for the wrong reason and cannot fail falsely. Executed: the sleep search over the built-app files and their helpers.

The file-size notice, `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0`, printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So the round owes no one-subject line. `built-app.ts` stands at 660 lines and `built-app-presses.ts` at 235. Executed.

Two gaps of the cases' fit, which the round opens no finding for. First, the put-back of `runRate()` in `apps/desktop/test/built-app-navigation.test.ts` is pinned by no case, as `gaps.md` *Not done* says. Second, `atRestAfterFailure` in `apps/desktop/test/built-app.ts:619` now waits up to `STATE_MS` for the body to stand before each Escape. Its comment keeps the hook inside vitest's 10 s, and that holds only while the page draws frames.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a redraw of the Changes tab for a reason other than the act's answer, such as a pane's state moving `changesKey`, takes a pressed staging control's mark away before the daemon answers, so that `answered(app, "stage")` passes early. `showChanges` replaces the list with its "reading" line at a key move, and no case reads that path. | `apps/desktop/test/answered-acts.ts`, `apps/desktop/src/renderer/diff-view.ts` `showChanges` | the orchestrator, who routes it to the crafter of the fix pass or files it |
| Every built-app file slowed under this work's change of the harness (A12), and the broad gate over the tree | `trail/gate.md` | the orchestrator, at its broad gate |
| Each built-app case on the hosted runner at the head the inspection reads (A13, Q2) | the draft pull request's `app` job | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` at the target | printed that no file grew past the guide of 800 lines, exit 0 |
| the count-loop search of finding 1 over the 42 built-app files and their helpers | printed `decisions-and-questions.test.ts:178`, `:261`, `:266`, `:302` and `pane-session.test.ts:120`; the second, third and fifth count presses or moves |
| `grep -nE '\.message\("|\.startChain\(|\.asked\('` over the built-app files | printed `daemon-restart.test.ts:434`, `:461`, `:483`, `:492`, `:507`, `:515` and `role-session.test.ts`'s own `message` and `startChain` |
| `git grep -n 'cdp("Input'` over `apps/desktop/test` | printed the two refusals of `built-app-presses.test.ts:180-181` alone |
| the search of fixed sleeps with no "measures time on purpose" comment over the built-app files and their helpers | printed the sleeps the confirmation on spans of time names, and the polls of 20 ms to 100 ms inside bounded waits |
