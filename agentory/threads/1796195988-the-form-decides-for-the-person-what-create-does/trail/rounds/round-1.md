# Review round 1: 1796195988-the-form-decides-for-the-person-what-create-does

```iadd
target: 138395dc against release/v0.3.3
```

The scope is the one the owner set on 2026-11-30, as the spawn prompt gives it. The round asks whether each promise of `frame/design.md` *User scenarios & acceptance* is kept by the code, with a test that can fail. It looks for defects the plan did not foresee. It opens the committed shots, and it reads where the diff put each subject the frame placed. It does not compare code with frame sentences line by line, and it does not review the wording of records. This is the first round, so no earlier coordinate or verdict was carried, and every fact below was read or run at `138395dc`.

## Findings

### 1. The status line drops "could not keep your choice" when the base's fetch answers after Create

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/form.ts:325`, `apps/desktop/src/renderer/form.ts:394-410`, `apps/desktop/src/renderer/form.ts:450`, `apps/desktop/src/renderer/renderer.ts:504`
evidence: read `apps/desktop/src/renderer/form.ts:320-328`, `apps/desktop/src/renderer/form.ts:388-411`, `apps/desktop/src/renderer/form.ts:446-454`, `apps/desktop/src/renderer/renderer.ts:500-505`, `apps/desktop/src/renderer/view/form.ts:299-301`; executed `grep -n "createdSays" apps/desktop/src/renderer/form.ts apps/desktop/src/renderer/renderer.ts`
```

Why it matters: S9 promises that where the app cannot write `create-choice.json` at Create, the creation is still sent and the window's status line says the choice could not be kept. The build stores that sentence in the one variable `createdSays` (`form.ts:409`). The same variable also holds what a base fetch answered after the press. `takeBase` overwrites it whole whenever the fetch of the base the creation named answers (`form.ts:325`). `lateSays` (`view/form.ts:299-301`) returns the empty string for a fetch that succeeded.

The comment at `form.ts:392` says the daemon makes the work item only after a fetch still in flight at Create. So in that case the order of answers is:
1. the keep's IPC answer (a local file write, quick);
2. the fetch's answer;
3. the creation's answer.

Step 1 sets `createdSays = KEEP_FAILED`. Step 2 replaces it with `""`, or with the fetch's own failure sentence. Step 3 tells what is left (`renderer.ts:504` for a pane, `form.ts:450` for a hand-over). The person is then never told the choice was not kept. At the next pick they meet the question again with no reason given, which is the case S9 exists for.

The S9 built-app case (`apps/desktop/test/work-item-form-choice.test.ts:229-247`) waits for the plan's bases before it picks, so no fetch is in flight at its Create. It cannot fail on this order. The search above found no other writer of `createdSays`. It is a sample of the one variable's writers, not of every way the status line is told.

The fix keeps the two sentences apart and tells both:

```ts
// apps/desktop/src/renderer/form.ts, beside `createdSays`
// Whether the app could not keep the choice the box asked it to keep, for the creation the form waits on. It is told with what a late fetch said, so neither answer hides the other.
let keepFailed = false;
/** What the status line says at the answer of the form's creation: what a fetch answered after the press, then that the choice could not be kept. */
export function createdSaid(): string {
  return [createdSays, keepFailed ? KEEP_FAILED : ""].filter((said) => said !== "").join(" ");
}

// in forgetBases(), beside `createdSays = "";`
  keepFailed = false;

// in createWorkItem(), beside `createdSays = "";`
  keepFailed = false;
// and the keep's answer
    .then((kept) => {
      keepFailed = !kept;
      send(creation);
    });

// in takeHandedOver()
    tell(createdSaid());

// apps/desktop/src/renderer/renderer.ts:504, importing `createdSaid` from "./form" in place of `createdSays`
    tell(message.requestId === formRequest ? createdSaid() : "");
```

The case belongs in `apps/desktop/test/work-item-form-choice.test.ts`, beside the S9 case. It presses Create while the base's fetch is still awaited, for example on a clone whose `origin` the stand-in answers slowly. It then waits for the status line to hold `KEEP_FAILED`. It is to be seen red against the code as it stands.

```iadd
verdict: fixed a7b1d705
location: `apps/desktop/test/work-item-form-choice.test.ts`
answer: The finding held, and the fix is in my own words: the paste-ready fix adds the module-level names `keepFailed` and `createdSaid`, which `frame/design.md` and the phase 2 row do not hold, so the fix keeps the one variable `createdSays` and makes both writers join with what is there, at `form.ts:326` (`takeBase` keeps `KEEP_FAILED` when it is already said) and at `form.ts:410` (the keep appends to what a fetch said before it); the reads at `form.ts:451` and `renderer.ts:504` are unchanged. The class is the order of the three answers, the keep's and the fetch's before the creation's: keep then fetch is held by the case at `work-item-form-choice.test.ts` named "answers after the keep", seen red at the code before the fix (status held the fetch's sentence and no `KEEP_FAILED`, expected to contain `Owlery could not keep your choice, so…`), and fetch then keep by the case named "answers before the keep", whose window is held open by a main-process handler for `owlery:save-create-choice` that answers after 13 seconds, past the daemon's ten for the remote. The first mutation run of the keep's join (`KEEP_FAILED` alone) survived the first case, which is the order it cannot reach, so the second case was written and killed it by `agentic mutate`; the mutation of `takeBase`'s keep (`""` in place of `KEEP_FAILED`) was killed by the first. No fetch answer of a form that was not waited on reaches `createdSays`, since `key === createdBase` gates it, and a creation with no base fetch keeps the sentence as before, held by the S9 case that stood. Run, each file under the launcher with `OWLERY_BACKGROUND=1`, executed: `work-item-form-choice.test.ts` 11 cases passed, `work-item-form.test.ts`, `citations.test.ts` and `file-sizes.test.ts` 45 cases passed in 3 files, and `tsc --noEmit` clean; `tests-reading.mjs` over the two changed files listed `citations.test.ts`, `file-sizes.test.ts` and `work-item-form-choice.test.ts`, and I ran `work-item-form.test.ts` beside them because it holds the late-fetch status line. No screenshot run: the window draws no different shape, only a status line's words in a case no shot holds. `changelog.md` already says a choice the app cannot keep is said in the status line, so it stands. `grep -n "createdSays" apps/desktop/src/renderer/form.ts apps/desktop/src/renderer/renderer.ts` prints eight lines again: the declaration (45), the two resets (297, 395), the two writers (326, 410) and the two reads (451, renderer.ts:504 and its import at 69); each stands as the finding's one-variable design, now joined. Read of the range: `git diff --stat 138395dc..HEAD` lists `form.ts`, `work-item-form-choice.test.ts` and this record, and I read both code diffs whole against HEAD, finding no statement of a record the diff contradicts.
```

## Confirmations

What matched: S1 and S2. `openAt` (`apps/desktop/src/renderer/view/create-choice.ts:53-57`) puts "Open" on the question at a change of the pick that leaves one issue picked. `showOpen` (`apps/desktop/src/renderer/form.ts:131-157`) puts the question's option first, disables it once another option is chosen, unchecks the box at each such pick, and draws the sentence and the box from `openWords`. `createWorkItem` refuses Create with `ASK_REFUSAL` before it sends anything (`form.ts:369-372`), and the change handler of "Open" clears that refusal (`form.ts:515-519`). The first built-app case (`work-item-form-choice.test.ts:140-166`) holds each of these, the branch list unchanged after the refused press among them. The phase records' claim that its lines went red under mutation was read as a claim. Each assertion it names compares a value the mutated line produces, so each can fail. Read.

What matched: S3 and S4. A remembered hand-over or kind stands with `REMEMBERED_SAYS`, after the hand-over's sentence where the hand-over is the choice, and with no box (`create-choice.ts:66-69`). A choice made in "Open" moves the mode to `free` through `openStays` and leaves the file as it was. That is held by `view-create-choice.test.ts:55-61` and by the built-app cases at `work-item-form-choice.test.ts:179-214`. No case presses Create on a remembered hand-over, since that would start an agent. The creation then carries `handOver: true` through the unchanged `form.handsOver` path (`form.ts:398`), which the `chain-handover` files already hold. Read.

What matched: S5. `toKeep` keeps a choice only in the asking mode with the box checked and a choice made (`create-choice.ts:72-74`). The shell awaits `saveCreateChoice` before `send(creation)` (`form.ts:400-411`), so the file is written before the daemon sees the creation, whatever it answers. Held by `work-item-form-choice.test.ts:168-198`. Read.

What matched: S6. Settings draws `settingsOptions(held.paneKinds)`, stands on `settingsValue`, and keeps the field only where its `change` event fired since the opening (`apps/desktop/src/renderer/app-settings.ts:134-142`, `app-settings.ts:190-216`). Setting `value` from script fires no `change`, so the opening itself never marks the field changed. The case at `work-item-form-choice.test.ts:313-325` holds that a Save which did not touch the field leaves `{"create":"gone"}` as it was, and writes no file where none stood. So no Save writes a choice in a field the person did not touch. Read.

What matched: S7 and S10. `readCreateChoice` reads the file at each call and catches every failure as no choice (`apps/desktop/src/main/create-choice.ts:18-24`). The window drops a kind the daemon does not offer (`rememberedOption`, `create-choice.ts:36-39`). The phase-1 departure, that the main process keeps any non-empty string and the window judges the kind, is what the code does, and the fold of `028266ed` took it into H1. Executed: `test/create-choice.test.ts` and `test/view-create-choice.test.ts` passed, 27 cases (*Probes*).

What matched: the `gaps.md` row that gives S10's earlier build to the proofer. At the base `e57c5483`, `apps/desktop/src/renderer/form.ts:125` chooses `HAND_OVER_OPTION.value` at each pick of one issue and reads no file of the main process. So an earlier build ignores `create-choice.json` and hands over, as the row and `changelog.md` say. Read with `git show e57c5483:apps/desktop/src/renderer/form.ts`.

What matched: the `gaps.md` row that gives the late read to the proofer (`readState`, `form.ts:78-79`, `form.ts:194-207`, `form.ts:137`). A pick that comes before the read's answer is applied again when the answer comes. That re-application resets "Open" and unchecks the box. A choice made between the pick and the answer would be lost, but no path reaches that window. A pick needs the issue list, which the daemon reads from `gh` after the opening, while the read is one IPC call on a local file. `git grep -n "openWorkItemForm("` lists one caller, `apps/desktop/src/renderer/renderer.ts:202`, and it picks no issue. A late answer of an earlier opening sets `remembered` from the same file. No finding. Read.

What matched: S8. A change of route or of "Register the repository only" calls `showFormMode()` with no pick. That leaves `openAt` unapplied, and `openStays` ends the question where the hand-over is no longer offered (`form.ts:139-145`, `create-choice.ts:60-63`). The logic cases are at `view-create-choice.test.ts:44-66`. One consequence is the frame's own decision and so no finding: after a route that ends the question and a route back, "Open" stands on the kind the form prefers, Claude Code, with no question. Create then opens that pane, as before this change. Read.

What matched: the frame placed the main process's keeping in `apps/desktop/src/main/create-choice.ts` and the judgment in `apps/desktop/src/renderer/view/create-choice.ts` (*Scope* items 1, 3 and 4, and the `chosen` row on the two modules). The diff adds to `form.ts` and `app-settings.ts` only calls into the judgment, the DOM it draws, and the read's wiring. It adds to `main.ts`, `preload.ts` and `ipc.ts` only the two channels. No logic of the subject stands in another subject's file. Read.

What matched: the claims of `plan.md` *Judgments of the run*, last row, which the proofer was to read in the phase record. The Save keeps the editor first, then the choice, then sends the stages' requests, and a refused keep leaves the dialog open with `SETTINGS_KEEP_FAILED` (`app-settings.ts:205-216`, held by `work-item-form-choice.test.ts:327-340`). `leave.dialog` scrolls Cancel into view before pressing it (`apps/desktop/test/screenshots-views.ts`). The pin of the view list in `test/screenshot-command.test.ts` names the two new views and the count 228. Read.

What matched: the shots, S11. `night-watch-dark-pick-asks.png` and `register-light-pick-asks.png` show S1. "Open" stands on "Choose what Create does" with the question's sentence and the unchecked box under it, and Name and Branch stand. `night-watch-dark-pick-remembered.png` shows S3. "Open" stands on "Nothing: Owlery builds it" with the hand-over's sentence and then "Your remembered choice. Settings changes it.", with no box and with Name and Branch hidden. `night-watch-dark-app-settings.png` and `desk-dark-app-settings.png` show S6. "Open, with one issue picked" stands after "Open files in" and its sentence and before the stages' rows, on the remembered hand-over, with its sentence under it. `shasum` found no two of the 18 files alike. The shot of the asking form also shows the form taller than the 1440 by 900 window, with Cancel and Create below the fold. Neither the frame nor `docs/design.md` draws the form's height, so this is no finding. Executed and read.

What matched: `frame/design.md` `## Rule changes`. Each of its ten `from:` passages stands once in the file its `file:` names at the target, so the settle finds each one. Executed with a short Python reading of the section against each file.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The built-app files `test/work-item-form-choice.test.ts`, `test/work-item-form.test.ts` and `test/screenshot-command.test.ts` at the head; this round ran no built-app file, and the phase records' runs were read as claims | `apps/desktop/test/` | the orchestrator, at its broad run |
| The screenshot run over the whole list of views at the head, which stops at the view `tabs` (issue #560), as the `gaps.md` row states | `apps/desktop/test/screenshots-views.ts` | the orchestrator, as that row gives it |
| The suite, the lint and the typecheck as a whole, labelled `unverified` | the repository | the orchestrator's broad gate, after the runs on the real path, and the inspector's spawn after it |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/create-choice.test.ts test/view-create-choice.test.ts` in `apps/desktop` | exit 0; 2 files, 27 cases passed |
| `shasum` over the 18 files of `screenshots/` | no two files share a digest |
