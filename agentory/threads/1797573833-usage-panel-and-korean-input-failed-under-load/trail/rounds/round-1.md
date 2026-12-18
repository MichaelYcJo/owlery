# Review round 1: 1797573833-usage-panel-and-korean-input-failed-under-load

```iadd
target: b34743446 against origin/release/v0.10.3
```

This is the work item's first round, so no fact is carried from an earlier round. The branch has merged the base at `6e27af6bf`, which is the merge base, so the round read the branch's whole diff against `origin/release/v0.10.3`. The merge `b34743446` brought #1371's change and touched none of the files this work changes.

## Findings

### 1. The held press's new cases pass only where the harness's press and release arrive within a page timer of 300 ms or 100 ms after its note

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app-presses.test.ts:299`, `apps/desktop/test/built-app-presses.test.ts:316`, `apps/desktop/test/built-app-presses.test.ts:339`, `apps/desktop/test/built-app-presses.test.ts:357`, `apps/desktop/test/built-app-presses.test.ts:141`, `apps/desktop/test/built-app-presses.test.ts:156`
evidence: read `apps/desktop/test/built-app-presses.test.ts:299-320`, `apps/desktop/test/built-app-presses.test.ts:322-364`, `apps/desktop/test/built-app-held-press.ts:51-61`, `apps/desktop/test/built-app-presses.ts:160-206`; executed, as a probe, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t "H1, S1"` in `apps/desktop`, with a pause of 150 ms added to `holdPress` between its check and its press (`## Probes`)
```

Why it matters: the issue this work answers is a built-app case that failed once under load because it acted on a state the page reached in its own time. The two cases the diff adds for S1 do the same thing. `coveredAtTheNote` draws a cover over `#aimed` when the harness writes its note, after the harness's check and before its press. It then removes the cover with `setTimeout(() => cover.remove(), away)` at `apps/desktop/test/built-app-presses.test.ts:316`. The first case calls it with `away` set to `LATER_MS`, 300 ms (`:339`). The second calls it with 100 ms (`:357`).

`holdPress` writes the note inside the page's `standingExpression`. The press goes out only after that expression's answer has crossed the debugging port to the test process and a second port call has come back (`apps/desktop/test/built-app-held-press.ts:53-56`). Each case's assertions need the press to land on the cover:

- The first case expects `["pointerdown cover", "pointerup cover", "pointerdown aimed"]`. A press that arrives after the 300 ms lands on `#aimed`, and a kept release that arrives after it lands on `#aimed` too. Either way the list differs and the case fails.
- The second case expects the held press to fail at its 1 s bound with every press on the cover. A single try whose press arrives more than 100 ms after its note lands on `#aimed`. The held press then succeeds, and `rejects.toThrow` fails.

So each case holds only while the test process and the port answer faster than the timer. The work's own G2 and phase 1 runs show load averages of 10 to 40 on 12 cores. That is the "state awaited on a span of time" form that `skills/code-review/when-a-case-acts.md` names.

The phase 1 record claims the opposite. It says: "So a press lands on the cover after the harness's check on every run, with no race on timing." The timer at `:316` is a race on timing. A probe stood in for a loaded machine with a pause of 150 ms between the held press's check and its press. The first case passed, since its span is 300 ms. The second failed at `:359` with `promise resolved "{ at: { x: 100, y: 60 }, …(1) }" instead of rejecting`. One press arrived after its cover had gone, landed on `#aimed`, and the held press answered. The probe shows that the pass depends on the span. It does not show how often a loaded run stalls that long.

The cause is not new to this diff. `coveredAtThePress` (`:141`, timer at `:156`) is the helper of the A20 cases (#970), and `coveredAtTheNote` copies its timer. Both have the same cause, so the fix is owed to both (contract rule 12).

The fix removes the cover when the press it took is released, and not by a timer. The page's listeners have to hear that release, but the note's `heard` listener stops every event of a kept press from reaching any listener registered after it (`apps/desktop/test/built-app-presses.ts:181-185`). So the listener that removes the cover is a window capture listener registered at the stage, before any note. Such a listener outlives the stage, as `window.__landing`'s do, so a flag that `notes` clears confines it to these cases. The fix touches no OS boundary.

```ts
  /**
   * Lays a button on the stage whose page draws a cover over it as the
   * harness notes a press, after its check and before its press, and takes
   * the cover away once the press it took has been released; `every` draws it
   * at each note, and otherwise at the first alone. Each `pointerdown` and
   * `pointerup` the window hears before the harness's note does is noted in
   * `window.__landed`, by its type and the id of its target, and `notes`
   * gives the harness its note back as a plain value once the case is done.
   */
  async function coveredAtTheNote(every: boolean): Promise<{ started: BuiltApp; notes: () => Promise<void> }> {
    const started = await stage(
      `<button id="aimed" style="${AT(40, 40)}">Aimed</button>`,
      `window.__landed = [];
       // The window's listeners outlive the stage, so they are added once, and they hear each press before the note the harness adds later.
       if (window.__landing !== true) for (const type of ["pointerdown", "pointerup"]) window.addEventListener(type, (event) => window.__landed?.push(type + " " + event.target.id), true);
       window.__landing = true;
       // The cover goes at the release of the press it took, which this listener hears before the note keeps it from the page, so no timer decides where a press lands.
       if (window.__uncovering === undefined) window.addEventListener("pointerup", () => { if (window.__uncovering === true) document.getElementById("cover")?.remove(); }, true);
       window.__uncovering = true;
       let covers = 0;
       let note = window.__builtAppPress;
       Object.defineProperty(window, "__builtAppPress", { configurable: true, get: () => note, set: (value) => {
         note = value;
         if (!${String(every)} && covers > 0) return;
         covers += 1;
         const cover = document.createElement("div");
         cover.id = "cover";
         cover.style.cssText = ${JSON.stringify(`${AT(20, 20)} width: 200px; height: 100px;`)};
         document.getElementById("presses-stage").append(cover);
       } });`,
    );
    return { started, notes: () => started.evaluate(`void (() => { window.__uncovering = false; const note = window.__builtAppPress; delete window.__builtAppPress; window.__builtAppPress = note; })()`) };
  }
```

The two calls become `coveredAtTheNote(false)` at `:339` and `coveredAtTheNote(true)` at `:357`. The A20 helper `coveredAtThePress` needs the same change, with one difference: its cover appears at the `pointermove` that `pointerFirst` sends. Its `__heard` listeners are document listeners, which hear nothing of a kept press, so its removal listener too is a window capture listener registered at the stage. The fix pass owes that helper as well, or says why it leaves it.

```iadd
verdict: fixed ec05601aa
answer: Both helpers, `coveredAtTheNote` and `coveredAtThePress`, no longer take a time: each registers a window capture listener at the stage that removes the cover at the `pointerup` of the press it took, and `stage` clears the flag that enables it, so the listener stays inert outside these cases. The probe with a pause of 150 ms between the check and the press, added to `holdPress` and to the click's step after its pointer move, ran the cases at `built-app-presses.test.ts` for A20 and H1, S1 and all five passed, where the record's probe failed the second case; the pause was removed after the run. `git grep -n "setTimeout(() => cover.remove"` over `apps` prints nothing now.
```

### 2. The refusal of a raw press sends a case writer to `rawInput` for a held press, the route the new rule closes

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/built-app-presses.ts:91`, `apps/desktop/test/built-app.ts:492-495`
evidence: executed `git grep -n -F "click, key and type" -- apps docs` and `git grep -n -i "raw input\|rawInput\|press of the page as it stands" -- apps/desktop/test/built-app.ts apps/desktop/test/built-app-presses.ts docs/testing.md`; read `apps/desktop/test/built-app.ts:491-499`, `docs/testing.md:99`
```

Why it matters: an agent that writes a case and sends `Input.dispatchMouseEvent` through `BuiltApp#cdp` is refused with `REFUSED_SAYS`. That message is what tells it where a press goes. It reads: "a case presses the window through BuiltApp's click, key and type, which wait until the element stands in the page, is enabled and holds still, and sends a press of the page as it stands ... through BuiltApp's rawInput". The doc comment on `BuiltApp#cdp` at `apps/desktop/test/built-app.ts:493-495` says the same. Neither names the held press.

A writer who needs the button down while the case reads the window cannot use `click`, which releases at once. Of the routes the message names, that leaves `rawInput`. That is the press this work moved five cases off. The rule the diff adds at `docs/testing.md:99` sends that press through `BuiltApp`'s held press instead.

*Scope* item 1 had `BuiltApp#rawInput`'s comment name the held press, and the build did that at `apps/desktop/test/built-app.ts:503-510`. The refusal and `cdp`'s comment state the same fact, where a press goes, and stayed as they were (contract rule 19). The search ran on the words "click, key and type" and on "rawInput". It is a sample, so a statement of the routes in other words would escape it. The case A4 at `apps/desktop/test/built-app-presses.test.ts:264-265` compares against `REFUSED_SAYS(...)` itself, so no case changes with the text.

```ts
/** What `BuiltApp#cdp` throws for an `Input.` method, sending nothing. */
export function REFUSED_SAYS(method: string): string {
  return `${method} was not sent: a case presses the window through BuiltApp's click, press, key and type, which wait until the element stands in the page, is enabled and holds still, with press holding the main button down until the case sends its release, and sends a press of the page as it stands, such as a press of a disabled control, a drag or a composition, through BuiltApp's rawInput (apps/desktop/test/built-app-presses.ts)`;
}
```

```ts
  /**
   * One call of the debugging port, answered with its result. It throws,
   * sending nothing, for a method of the `Input` domain: a case presses the
   * window through `click`, `press`, `key` and `type`, which wait for what
   * they press, `press` holding the button down until the case releases it,
   * and sends a press of the page as it stands through `rawInput`.
   */
```

```iadd
verdict: fixed ec05601aa
answer: `REFUSED_SAYS` and the doc comment of `BuiltApp#cdp` now name `press` beside `click`, `key` and `type`, with `press` holding the main button down until the case releases it, in the text of the record's paste-ready fix. `git grep -n -F "click, key and type" -- apps docs` prints nothing now. Case A4 compares against `REFUSED_SAYS(...)` itself and passes.
```

## Confirmations

What matched: whether the change does what the issue asks, as the owner's comment of 2026-12-18 cuts it to usage-panel. Yes. The issue's first *Done when* item asks that what each case waited for and did not get be named. `frame/design.md` G3 names the slowed run's message, "the window never showed Alpha's account dialog with Work chosen, opened by the press held over the pane's close". Each of usage-panel's three held presses now goes through `BuiltApp#press` (`apps/desktop/test/usage-panel.test.ts:263-267`, `:299-305`, `:338-341`). A later miss then names the selector and where the press and the release landed, through `built-app-presses.ts#missedPress`, which `BuiltApp#until` calls (`apps/desktop/test/built-app.ts:625`). The second item asks that each case wait on nothing the run's load delays. The press now waits for its element to stand and hold still, and is sent again where it landed elsewhere (`apps/desktop/test/built-app-held-press.ts:51-65`). Korean-input stands in #1517, as the comment says. Read.

What matched: whether what worked before still works. Yes. `apps/desktop/test/built-app-presses.ts` changes by five `export` keywords and no body (`:121`, `:211`, `:214`, `:220`, `:225`). `BuiltApp#click`, `#key`, `#type` and `#until` keep their code, and `#until`'s comment adds "or `press`". `holdPress` returns from `waits.ts#until` whenever a try answers a point, even past the bound (`apps/desktop/test/waits.ts:115-119`), so a press that landed is never left held by a timeout. A `release()` after the case ended is refused by the port session's own `endedCall` (`apps/desktop/test/built-app.ts:317-320`). Read.

What matched: whether the tests protect the change. Yes, apart from finding 1. The seams the diff touches are `BuiltApp#press` to `holdPress`, the bound `press` defaults to, its refusal after an ended case, `usage-panel.test.ts#markPressed`, and the release `holdPress` hands back to the five moved cases. Phase 1 and phase 2 each claim a break of each of them, by commands quoted in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`. Each command's tests run the modules on both sides of the seam, so this round ran no break of them again. Read.

What matched: the class of the cases the new rule of `docs/testing.md:99` names. `git grep -n "mousePressed" -- apps/desktop/test` lists the raw presses left. `hand-git-view.test.ts:373` presses a control that holds `aria-disabled="true"`. `pane-links.test.ts:317` presses a point of a terminal's text, not an element's middle. `editor-korean.ts:174` and `korean-file-edit.ts:78` press during a composition. `built-app-presses.test.ts:184` and `:272` are raw input's own cases. Each is a press of the page as it stands, which the rule keeps for raw input. Executed.

What matched: each changed case that drives the built app, read for when it acts (`skills/code-review/when-a-case-acts.md`). Each moved press waits for its element through the held press. Each read after it waits through `BuiltApp#until` for a state the window sets. `theme-controls.test.ts:466` marks the Rename button before another client's `hello`, and presses it by that mark at `:476`. The daemon sends that client's `ready` to its own socket alone (`apps/desktop/src/daemon/daemon-clients.ts:255`), so nothing redraws the dialog between the mark and the press. `usage-panel.test.ts` marks after the press, under the renderer's hold, so the mark stands on the element pressed. Read. The new cases of S1 are finding 1.

What matched: the overlap with #1516, which the spawn prompt asked about. The prompt said #1516 also changes `apps/desktop/test/built-app.ts`. `git diff --stat origin/release/v0.10.3...origin/test/1516-the-neutral-check-case-failed-on-the-hosted-runner` lists no `built-app.ts` and no `built-app-presses.ts`. #1516 adds `apps/desktop/test/refresh-press.ts`, which presses through `BuiltApp#click`, and calls `pressRefresh` from `question-screen.test.ts`, `pull-request-comments-view.test.ts`, `draft-releases-view.test.ts` and three screenshot modules, none of which this work changes. The two works both change `docs/testing.md` and `docs/testing.ko.md`, in different paragraphs: this work's `:99`, and #1516's new paragraph after `:111`. `git merge-tree --write-tree HEAD origin/test/1516-the-neutral-check-case-failed-on-the-hosted-runner` exits 0, so the two merge in either order with no conflict. Executed.

What matched: whether the *Verified by* cells owe a read on GitHub's runner. They do not. The spawn prompt said the case's failure was seen on GitHub's runner. The issue says the two files failed "in runs of the `app` layer beside other runs on the owner's Mac", and `frame/design.md` G1 cites #1350's and #1383's phase records, both runs on the Mac. `gh issue list --search "usage-panel in:title,body" --state all` lists no issue of a hosted failure of the file. `docs/testing.md:222` asks for a draft into `main` for "A case that fails on GitHub's runner and passes on the owner's Mac". This case failed on the Mac, so that paragraph does not apply. Neither phase's cell names a hosted run, and none is owed. The whole suite runs on the runner in `check` of the release's pull request into `main` (`docs/testing.md:165`). Executed and read.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.3." `apps/desktop/test/built-app.ts` stands at 800 lines, at the guide and not past it. Executed.

What matched: `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` printed one line, `paired titles 14/20` between `built-app-presses.test.ts:278` and `:366`. The case at `:366` stands. The case at `:278` reads the note of a click, whose press and release go out in one call of `pressElement`. The case at `:366` reads the note of a held press, which must still listen when `release()` sends the release in a later call. A `holdPress` that ended its note once the press landed would pass `:278` and every case of S1, and fail `:366` with "no pointerup of its release reached the page". Its second half pins `reached` after a held press's own release, which `:278` does not reach. Executed and read.

What matched: the records hold no path, user name or host of the machine, and no other product's name. A `git grep` over the work item's directory and the new module, for a home folder's path, a temporary folder's path and the user's name, printed nothing. Executed.

The row of `gaps.md` `## Not verified` on `running-case.test.ts` is answerable by reading in part. Case A21 asserts at `apps/desktop/test/running-case.test.ts:131` that the held press refuses as itself, before it sends anything. So the call this work adds cannot reach the page whose note read `[null,null]`. The broad gate the row names is the act that comes due either way.

## Nits

| What differs | Location |
|---|---|
| The row of #1516 names `apps/desktop/test/built-app.ts` as where both works change. #1516's branch changes neither `built-app.ts` nor `built-app-presses.ts`, and the files both change are `docs/testing.md` and `docs/testing.ko.md`, in different paragraphs. Either merge order merges clean, so no reader acting on the row merges wrongly. | `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/frame/plan.md` *Overlap with the release* |
| H1 says the held press fails "with `click`'s words". The build fails with the click's two forms under the subject "the held press of <selector>" (`apps/desktop/test/built-app-held-press.ts:48`). No case or program parses the subject, and phase 1's record names the departure. | `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/frame/design.md` *Data & interfaces* |
| The changelog says "The cause stood in the suite" and names the raw press at a point read once. G5 says which of the press and the release missed in G3's failure was not shown, and that what is shown is a press nothing checks or notes. | `agentory/threads/1797573833-usage-panel-and-korean-input-failed-under-load/changelog.md:3` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite passes at the target. This round ran no broad gate and labels the suite `unverified`. What comes due when this round's findings are closed: the orchestrator's runs on the real path, its broad run, then the inspector's spawn, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives. | the whole tree at `b34743446` | the orchestrator |
| Whether usage-panel's held presses hold on GitHub's runner. No run of this work took them there, and none is owed before the inspection (*Confirmations*). | `apps/desktop/test/usage-panel.test.ts` | `check` of the release's pull request into `main`, read by the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.3` | exit 0; named no file |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.3` | exit 0; one `paired` line, `built-app-presses.test.ts:278` against `:366` |
| `git merge-tree --write-tree HEAD origin/test/1516-the-neutral-check-case-failed-on-the-hosted-runner` | exit 0; no conflict |
| `git grep -n "mousePressed" -- apps/desktop/test` | six raw presses outside the harness's modules, listed under *Confirmations* |
| `git grep -n -F "click, key and type" -- apps docs` | `apps/desktop/test/built-app-presses.ts:91` alone |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/built-app-presses.test.ts -t "H1, S1"` in `apps/desktop`, with `await new Promise((resolve) => setTimeout(resolve, 150));` added to `apps/desktop/test/built-app-held-press.ts` after the check's `return undefined` line and before the press, through the `Edit` tool, removed after the run | 1 failed, 1 passed, 19 skipped; the case at `:322` passed in 1159 ms; the case at `:353` failed at `:359`: `promise resolved "{ at: { x: 100, y: 60 }, …(1) }" instead of rejecting`; `git status --porcelain` printed only the round's directory after the edit was removed |
