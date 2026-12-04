# Review round 1: 1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner

```iadd
target: 03d7a320 against origin/release/v0.4.0
```

The round read the diff `origin/release/v0.4.0...03d7a320` in the branch's worktree at `03d7a320`. It read the frame as the fold `ec67d8ae` left it, `gaps.md`, `changelog.md`, `pr.md` and `trail/phases/phase-1.md`, each whole. This is the first round, so no earlier round carries a coordinate. The merge `03d7a320` is a clean merge of the base and changes no file of this work item.

Carried as claims and not run again (read): phase 1's mutation runs of `apps/desktop/test/keyboard-trail.ts` and their red and surviving mutants, its `pnpm run typecheck`, and its lone runs of `citations.test.ts` and `file-sizes.test.ts`. Re-established here: the outcome of each of the twenty hosted jobs, the rerun of #803, and the file `terminal-basics.test.ts` on this machine (executed, `## Probes`).

## Findings

### 1. The frame still promises phase 2, the fix of cause A and the count of ten, which the fold dropped without rewriting the frame

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:12`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:42`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:43`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:44`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:45`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:61`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:62`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:63`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:64`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:65`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:72`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:84`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:89`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:98`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:10`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:28`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:31`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:32`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:34`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:36`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:47`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:54`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/plan.md:61`
evidence: executed `grep -n -i -e "phase 2" -e "item 4" -e "items 3" -e "cause A" -e "S7" -e "ten " -e "thirty" -e "renderer" -e "return of the keyboard" -e "this work's fix" frame/design.md frame/plan.md frame/questions.md` in the work item's directory, `git show --stat ec67d8ae`; read `frame/design.md` and `frame/plan.md` whole at `03d7a320`
```

Why it matters: the fold `ec67d8ae` decides that the work item delivers phase 1 alone. It wrote that decision as a row of *Judgments of the run* (`frame/plan.md:68`) and a Status cell (`frame/plan.md:45`). It did not change `frame/design.md` at all (`git show --stat ec67d8ae` lists `plan.md`, `gaps.md` and `pr.md`). The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* has a decision that changes the scope, a promise or a `chosen` row folded in place by a fresh framer, before the next step reads the frame. So the frame still states, as the work's plan, what the work no longer does. Each statement has a reader who acts on it:

- `design.md:42` to `:45` list *Scope* items 3 to 6 under "In:". `design.md:61` to `:65` keep S3 to S7 as acceptance rows. The inspector reads each as a promise of this pull request. It finds items 4 to 6 and S4 to S7 unbuilt, with only a *Judgments of the run* row to say why.
- `design.md:98`, the `## Removes` row, says "The work adds a trail, reads and a return of the keyboard". `agentic pr-body` copies `## Removes` into the pull request body, so the body tells the person who merges that the app's keyboard handling changed. No file under `apps/desktop/src` changes.
- `plan.md:61`, *Operational impact*, says "the runs of H2 and S7 take up to about thirty hosted `app` jobs". The body copies it too, and S7 is not run.
- `design.md:84` and `:89`, the two `## Rule changes` operations on `docs/design.md` and `docs/design.ko.md`, write that the keyboard is back on the pane "as the dialog closes". `design.md:12` grounds them on "which the case pins (*Scope* items 2 and 5)". Item 5 is dropped, and item 2's reads come 500 ms after the press. The settle writes these operations into the policy documents. Whether they stay is the framer's call. The new case's assertion at `apps/desktop/test/terminal-basics.test.ts:254` shows, on the owner's Mac, the pane's textarea taking the keyboard before the close event. That assertion is the one pin they could stand on, and the grounding row would have to name it.
- `plan.md:28`, `:31`, `:32`, `:34` and `:36` are `chosen` rows that still decide phase 2. `plan.md:32` says "where none fails the case, phase 2 builds the fix of cause A". That is the outcome of the twenty jobs, and the fold decided the opposite. The orchestration file sends a `chosen` row the run departs from to the framer, because a later reader stands on it.
- `plan.md:47` says the diff holds "a change to one renderer file and its cases, and four rule changes". `plan.md:10` says phase 2 changes `tabs.ts`. That sentence says what the work does, so its section's date to `d53f585e` does not cover it.
- `plan.md:54`, *Overlap with the release*, orders #653 before #545 on the ground that "this work's fix makes no longer a matter of chance" #545's green check. #803 is open (`gh pr view 803`), so the orchestrator still orders by this row. The order may stand for another reason, since the trail makes the next failure name the cause, but the stated ground is false.
- `design.md:72`, H2, names "the orchestrator, for S7's count" as a reader.

The fold's own grounds hold (see `## Confirmations`). The defect is that the frame was not rewritten to match them. The search above is a sample: a statement of phase 2 in other words can escape it. The round also read both frame files whole for that reason. `frame/questions.md:13` names S7 in an answered question and acts on nothing, so the fix does not owe it.

```text
The orchestrator sends the fold's decision (frame/plan.md:68) to a fresh framer, with
skills/implement/fold-and-reframe.md, and the framer rewrites in place:

frame/design.md
- Scope: items 3, 4, 5 and 6 move from "In:" to "Out, and why:", each saying that the
  fold of 2026-12-04 drops it, that #653 stays open for the cause, and that a later work
  item takes the cause from the next hosted failure the trail prints.
- User scenarios & acceptance: S3 states what H2 took (the twenty jobs at a39a319c, none
  failed); S4, S5, S6 and S7 leave the table, or stand as rows a later work item owes,
  named so the inspector reads none of them as this pull request's promise.
- Data & interfaces, H2: "for S7's count" leaves the reader cell.
- Rule changes: the framer decides whether the two operations on docs/design.md and
  docs/design.ko.md stay. Where they stay, Grounding row 4 (line 12) names the pin that
  holds them, terminal-basics.test.ts:254, in place of "Scope items 2 and 5". Where they
  go, that row says so.
- Removes, why: "The work adds a trail and reads of the keyboard, and takes nothing out of
  the tree." The sentence on the close listener's own call and S6 leaves.

frame/plan.md
- Technical context: the tabs.ts bullet says no phase changes it after the fold.
- Alternatives considered: the chosen rows at lines 28, 31, 32, 34 and 36 are rewritten
  to the decision the fold took. Line 32's row keeps the bound of twenty and, for the case
  where none fails, says the work item ships the trail alone and leaves #653 open.
- Phases, the sentence under the table: "Its diff is a test module and reads in two cases
  of one file, and two rule changes" (or four, as the Rule changes decision above leaves
  them).
- Overlap with the release, the #545 row: the grounds say the trail names the cause of
  the next failure, and no longer that a fix removes the chance.
- Operational impact: "the runs of H2 took twenty hosted app jobs", with no S7.
```

```iadd
verdict: fixed 92011cb0
answer: A framer rewrote the frame in place to the fold of `ec67d8ae`: *Scope* holds the trail, the reads after Cancel and Escape and H2's hosted runs; the cause, cause A's fix and the ten-job count stand in *Out, and why*; S4 to S7 are gone; `## Removes`, *Operational impact* and the #545 row of *Overlap* no longer name a fix; and the two `docs/design.md` rule changes are dropped, with the rejected alternative of keeping them in `frame/plan.md` *Alternatives considered*. `agentic rules --check` printed "all 306 check lines in 15 rule files hold".
```

### 2. With no trail in the page, the report leaves out where the keyboard is, which the page can still answer

```iadd
severity: should
kind: handover mismatch
location: `apps/desktop/test/keyboard-trail.ts:48`, `apps/desktop/test/keyboard-trail.ts:72`, `apps/desktop/test/keyboard-trail.ts:88`, `apps/desktop/test/terminal-basics.test.ts:270`
evidence: read `apps/desktop/test/keyboard-trail.ts:67`, `apps/desktop/test/keyboard-trail.ts:88`, `agentory/threads/1796350260-terminal-basics-reads-no-keyboard-after-cancel-on-the-hosted-runner/frame/design.md:71`; executed `grep -n "no keyboard trail stands" apps/desktop/test/*.ts`
```

Why it matters: H1 (`design.md:71`) lists the report's fields. It ends "A field the page cannot answer says so, and none is left out." `keyboardReport` asks the page for the holder, `document.hasFocus()` and `visibilityState` only when `window.__keyboardTrail` stands (`keyboard-trail.ts:72`). Without a trail it returns `no keyboard trail stands in the page; window had focus at start: …` (`keyboard-trail.ts:88`). So three fields the page can answer are left out. The case pins that omission at `terminal-basics.test.ts:270`, which matches the whole line from `^` to `$`.

This is the path a hosted failure is likely to take where the page loaded anew between the press and the read, the case of #636's note. A reload removes `window.__keyboardTrail`, and `readKeyboard`'s `evaluate` returns `false` without failing, so the harness's note of a new page does not reach the message either. The log then says a trail is missing and not where the keyboard went, which is the one fact #653's next hosted failure is meant to print. The same holds for a later case that calls `readKeyboard` without installing a trail. *Alternatives considered* keeps the module in the tree for such cases (`plan.md:22`).

The grep printed `keyboard-trail.ts:88` and `terminal-basics.test.ts:270`, plus the sentence of `trail/phases/phase-1.md:23`, which is a phase record no later step acts on. The docstring of `Held` (`keyboard-trail.ts:48`) also states the null shape. The snippet covers each of them. The new line-270 assertion fails against the current code, because the report there does not open with the holder, so it is red before the fix.

```ts
/** What the page answers at a read: where the keyboard is, and the trail, or null where no trail stands in the page. */
interface Held {
  holder: string;
  hasFocus: boolean;
  visibility: string;
  trail: { pressAt: number | null; closeAt: number | null; moves: Array<{ kind: string; at: number; on: string }> } | null;
}

export async function keyboardReport(app: BuiltApp): Promise<string> {
  const start = `window had focus at start: ${app.focusedAtStart}`;
  let held: Held;
  try {
    held = await app.evaluate<Held>(
      `((trail) => {
        ${NAMED}
        const on = document.activeElement;
        return {
          holder: on === null ? "none" : named(on),
          hasFocus: document.hasFocus(),
          visibility: document.visibilityState,
          trail: trail ? { pressAt: trail.pressAt, closeAt: trail.closeAt, moves: trail.moves } : null,
        };
      })(window.__keyboardTrail)`,
    );
  } catch (error) {
    return `the page could not be read for the keyboard's trail: ${error instanceof Error ? error.message : String(error)}; ${start}`;
  }
  const page = [`the keyboard is on ${held.holder}`, `document.hasFocus() ${held.hasFocus}`, `visibilityState ${held.visibility}`, start];
  // The fields of the trail are the ones a page with no trail cannot answer, and the report says so in their place.
  if (held.trail === null) return [...page, "no keyboard trail stands in the page"].join("; ");
  const from = held.trail.pressAt;
  // Without a press the times stand on the page's own clock, and the report says so.
  const ms = (at: number): string => (from === null ? `${Math.round(at)} ms of the page's clock` : `${Math.round(at - from)} ms`);
  const close = held.trail.closeAt === null ? "the dialog's close event had not reached the page" : `the dialog's close event reached the page at ${ms(held.trail.closeAt)} from the press`;
  const moves = held.trail.moves.length === 0 ? "none" : held.trail.moves.map((move) => `${move.kind} ${move.on} at ${ms(move.at)}`).join("; ");
  const press = from === null ? "no press reached the page" : "a press reached the page";
  return [...page, close, press, `focus moves since the press: ${moves}`].join("; ");
}

// apps/desktop/test/terminal-basics.test.ts:270
expect(await keyboardReport(app)).toMatch(/^the keyboard is on .+; document\.hasFocus\(\) (?:true|false); visibilityState (?:visible|hidden); window had focus at start: (?:true|false); no keyboard trail stands in the page$/);
```

```iadd
verdict: fixed 8015e5ec
answer: Applied the paste-ready fix as written, after reading it against `frame/design.md` H1 and the code: it changes the bodies of `Held` and `keyboardReport` and adds no unit. `keyboardReport` now asks the page for the holder, `document.hasFocus()` and `visibilityState` whether or not `window.__keyboardTrail` stands, and a page with no trail ends the report with `no keyboard trail stands in the page` in place of the trail's fields. The assertion at `apps/desktop/test/terminal-basics.test.ts:270` is the new one. Shown red before the fix: with the assertion changed and the old code, `terminal-basics.test.ts` failed 1 of 20 on that assertion, "expected 'no keyboard trail stands in the page;...' to match /^the keyboard is on .+; document\.has...", and with the fix it passed 20 of 20. The docstring of `keyboardReport` states the same. The sentence at `trail/phases/phase-1.md:23` ("no trail in the page reads `no keyboard trail stands in the page`") stays as it reads, a phase record's statement of its own commit; HEAD has the same words at the end of the report and the three page fields before them. The command `grep -n "no keyboard trail stands"` still prints `keyboard-trail.ts:87`, `terminal-basics.test.ts:270` and this record and the phase record, each stating the new shape. No mechanism was replaced, so no list of replaced inputs is owed. No mutation run was taken: the change adds no behaviour a case does not hold, the line-270 case holds the branch, and the page-read failure path and the trail path are held by the cases at `:202` and `:230`. Narrow set run: `pnpm run typecheck` exit 0, `test/terminal-basics.test.ts` 20 of 20, and the lone `citations.test.ts` and `file-sizes.test.ts` that `tests-reading.mjs` lists for the two changed paths, 24 of 24 in the two files.
```

## Confirmations

What matched: *Scope* item 1 and S2. `keyboard-trail.ts:29` to `:45` only adds listeners to `window` at the capture phase, and the listeners only write to the trail's own object. A search for `requestAnimationFrame`, `dispatchEvent`, `stopPropagation`, `stopImmediatePropagation`, `preventDefault`, `.focus(` and `.blur(` in the module prints nothing (executed). `terminal-basics.test.ts` passes with the trail on this machine (executed, `## Probes`). This closes the `gaps.md:8` row that names the proofer for S2.

What matched: the `gaps.md:9` row on `document.hasFocus()`. `keyboard-trail.ts:77` writes `document.hasFocus()` as the page evaluates it, not a constant (read). One caution for whoever reads a hosted report: `startApp` turns on `Emulation.setFocusEmulationEnabled` for the whole file (`apps/desktop/test/terminal-pane.ts:83`), and the emulation makes the page report a focused page. So the field likely reads `true` on the runner as well. The row's expectation that a hosted report shows `false` may never come. `window had focus at start` is the field that carries the window's own focus (unverified on the runner; the next hosted failure under #653 answers it).

What matched: the `gaps.md:10` row on an earlier trail's listeners. `installKeyboardTrail` calls the earlier trail's `stop` first (`keyboard-trail.ts:30`). `stop` removes each listener with the same type, the same function object kept in `listened` and the same capture flag `true` that `addEventListener` used (`keyboard-trail.ts:33`, `:43`). So none of the earlier listeners stays (read). `listened` is declared after `trail`, but `stop` reads it only when called, after both stand.

What matched: H1 against the code, apart from finding 2. The holder is named by the same expression as the harness's note of a missed click (`keyboard-trail.ts:15` against `apps/desktop/test/built-app.ts:481` to `:483`). `visibilityState`, `focusedAtStart`, the close event and its time from the press, and each `focusin` and `focusout` in order are each in the report (`keyboard-trail.ts:95` to `:103`). The build's choice to record from installation, so the button's `focusout` at the mouse press appears with a negative time, is a choice H1 leaves (`phase-1.md:21`), and it adds information (read).

What matched: *Scope* item 2. The read after "Cancel" is one `readKeyboard` (`terminal-basics.test.ts:202`), and a new one stands after Escape (`terminal-basics.test.ts:219`), each with a trail installed before the press (`:196`, `:212`) (read).

What matched: S1, through a stand-in failure. The phase record says the frame's way of showing S1 red, holding the close event on the Mac, stays green, because the page's own `close()` gives the keyboard back (`phase-1.md:5`, `:12`). The case at `terminal-basics.test.ts:230` takes the keyboard off with a `blur` and reads each field from the failed `readKeyboard`. Claimed: the case was shown red by mutation (`phase-1.md:14` to `:18`). Carried as a claim and not run again.

What matched: the hold and the trail do not fight. `holdCloseUntilSent` adds its listener at the window's capture phase first and calls `stopImmediatePropagation` (`terminal-pane.ts:384`). The case installs the trail after the hold (`terminal-basics.test.ts:236`, `:237`), so the trail sees only a delivered close event, as `phase-1.md:22` claims (read).

What matched: the fold's grounds (`frame/plan.md:68`), each re-established.
- Claimed: twenty hosted `app` jobs at `a39a319c` passed the case and none failed. Run 47254461734 attempts 1 to 20 hold `app` jobs with the twenty ids `gaps.md:7` lists, each at `a39a319c`. Sixteen succeeded. Attempts 3, 7, 8 and 12 failed, on `work-item-form.test.ts`, `pane-links.test.ts`, `find-bar.test.ts` and `pane-links.test.ts`, and in each of them `terminal-basics.test.ts` passed its 19 tests, the new case among them (executed). So the claim holds of the case, as `plan.md:31` counts a job. The row does not say that four jobs were red on the pull request for other files. That is no finding, since the count is defined per case.
- Claimed: #803's job passed on a rerun at its unchanged head. Run 47246215086 attempts 1 to 3 failed and attempt 4, job 144830969867, succeeded, all at `c58213b4` (executed).
- Claimed: on the owner's Mac the keyboard is back before the close event. The case's assertion at `terminal-basics.test.ts:254` pins `focusin textarea.xterm-helper-textarea` before the close event is delivered, and it passed here (executed).
- Claimed: `docs/roadmap.md` *Releases and the tracker* grounds leaving the issue open. `docs/roadmap.md:117` says a rerun lets the pull request merge and "the issue keeps the case", and that three items of release 0.3.3 left their issue open on the hosted count (read).
- The fold departs from the `chosen` row at `plan.md:32`. The departure has grounds: phase 1 found the frame's fact 1 false on the Mac, which the orchestration file counts as a gap of the frame and so as a decision. Finding 1 is about how the decision reached the frame, not about the decision.

What matched: `changelog.md:3` to `:6` against the diff. No file under `apps/desktop/src` changes. The report's fields listed there are the ones `keyboard-trail.ts:95` to `:103` writes. "#653 stays open" agrees with `pr.md:1` (`Refs #653`), which closes nothing (read).

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines (executed). `terminal-basics.test.ts` stands at 680 lines at `03d7a320` and `keyboard-trail.ts` at 114. So no one-subject line is owed.

What matched: placement. The trail stands in a module of its own, `apps/desktop/test/keyboard-trail.ts`, as *Scope* item 1 places it. `terminal-basics.test.ts` only imports and calls it (`:26`), which is wiring (read).

Two observations on the new case, outside the findings. The assertion at `terminal-basics.test.ts:254` pins the Mac's order of focus moves, which the frame does not state. In a runner episode where the page's `close()` does not return the keyboard, this case would fail beside the read at `:202`, and only `:202`'s message carries the report. All twenty hosted jobs passed it. The hold at `terminal-basics.test.ts:236` waits for a message type, "never sent", that is never sent, so its wrapper of `WebSocket.prototype.send` stays in the page for the later cases of the file. Each renderer send is JSON (`apps/desktop/src/renderer/shared.ts:103`, `apps/desktop/src/renderer/renderer.ts:653`), so the wrapper's `JSON.parse` does not throw, and the later cases pass (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| `pnpm run typecheck`, and the lone runs of `citations.test.ts` and `file-sizes.test.ts` that `tests-reading.mjs` lists, at `03d7a320`; contract rule 2 keeps the broad gate from the proofer, and phase 1's runs are carried as claims | `apps/desktop` | the orchestrator, at its broad run |
| What the trail's fields read on GitHub's hosted runner, `document.hasFocus()` under focus emulation among them | `apps/desktop/test/keyboard-trail.ts` | the next hosted job that fails the case, under the open issue #653 |
| Whether the two `docs/design.md` rule changes stay once phase 2 is out | `frame/design.md:84`, `frame/design.md:89` | the framer, in the fold finding 1 sends |

When this round's findings are closed, the orchestrator's runs on the real path come next, then its broad run, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, and then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/terminal-basics.test.ts` in `apps/desktop` at `03d7a320` | 20 of 20 passed in 15.7 s, the case of `:182` and the new case of `:230` among them; exit 0 |
| `gh api repos/{owner}/{repo}/actions/runs/47254461734/attempts/<1..20>/jobs`, then `gh api repos/{owner}/{repo}/actions/jobs/<id>/logs` for jobs 144784480880, 144796920008, 144799232880 and 144807164702 | twenty `app` jobs at `a39a319c` with the ids `gaps.md:7` lists; sixteen succeeded; the four that failed failed in other files, and `terminal-basics.test.ts` passed 19 of 19 in each |
| `gh api repos/{owner}/{repo}/actions/runs/47246215086/attempts/<1..4>/jobs` | attempts 1 to 3 failure, attempt 4 job 144830969867 success, all at `c58213b4` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | no file named; exit 0 |
