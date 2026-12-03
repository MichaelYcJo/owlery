# Phase 3: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

## What this phase found

**The frame held at `0cb3c43d`, and the build took it as written.** Phase 3's row of `frame/plan.md`, `frame/design.md` *Scope* items 6 and 7, H2 and scenarios 11 to 13 gave what the summary and the keys needed (`read`). The phase's code and cases are commit `d140545c`. `744b1948` follows it with the built-app case of the keys.

**The summary counts each changed work item once.** `apps/desktop/src/renderer/view/summary.ts#summarySentence` counts a change by its inspection where it cleared or lapsed since the look, and otherwise by its present state. It counts in the order of `SUMMARY_COUNTS`: Cleared, Inspection lapsed, Needs you, Working, Finished. Each count is in the inbox's words through `apps/desktop/src/renderer/view/line.ts#stateCounted`, which this phase adds. So an inspection given since the look and a line that is cleared share one count, as scenario 12 asks. The interim sentence phase 2 left, which could say "1 cleared, 1 cleared", is gone, as round 2 noted. A line asleep is not counted, as before.

**A change's sentence names the state of a line asleep as "Asleep."** It said "No agent is running.". The other five states' openings stand: "Needs you.", "Inspection lapsed.", "Is working.", "Cleared." and "Finished.". Each names its state, as *Scope* item 6 asks. The cases of `apps/desktop/test/view-summary.test.ts` pin the new words (contract rule 14).

**Whether a work item changed compares the look's kept state with the present one (H2).** `stateThen` reads the state the look kept, and the rule over the look's copy where the look kept none, as from an earlier build. `stateNow` reads the line's present state. Where either side carries no `inspection`, both sides are read through the rule, each with the other side's inspection (`ruleOnly` drops the sent state). This keeps the earlier protection: an inspection that only one side read changes no state. Scenario 13's case holds two things. A state that moved from working to finished lists the work item. A state the look kept, `working`, `pane-stage`, matches the present one and lists none, although the rule over the look's copy, which keeps no stage a pane runs, would read the line asleep.

**The summary's first control** opens the first line that waits on an answer, and otherwise the first that needs the person or whose inspection lapsed, as *Scope* item 6 states. Phase 2 left it so, and this phase keeps it.

**The order of the summary's lines is unchanged.** The cleared-since-the-look lines come first, then the lapsed ones, then the rest by the inbox's groups. *Scope* item 6 orders the count, not the lines.

**Shift+J and Shift+K.**
- `apps/desktop/src/renderer/view/lists.ts#inboxKey` reads the Shift key apart from the other modifiers. J with Shift is `nextGroup`, K with Shift is `previousGroup`, and every other key with Shift is refused, Enter among them. `apps/desktop/src/renderer/renderer.ts#onKey` passes `shift` apart.
- `moveGroup` moves to the first line of the next or the previous group, from any line of a group, and stays at either end.
- `apps/desktop/src/renderer/list.ts` keeps the inbox's groups' ids. A screen with no groups, the history or the archived screen, is one group, so Shift+J and Shift+K stay there.
- The inbox's keys under the preview say "⇧J ⇧K move to the next and the previous state", after the J K line. `keyHints` pins this.

**Choices taken where the frame names none, each read by no other program.** `moveGroup`, `stateCounted`, `SUMMARY_COUNTS`, `stateThen`, `stateNow` and `ruleOnly` are names the build chose. The words of the keys' hint are the build's, and the proofer reads them here.

**Each guard was seen red against a mutant (contract rule 15)** (`executed`, through `agentic mutate`, each read from a run of that mutant alone):
- `src/renderer/view/summary.ts`: 6 mutants, all red: the count by the inspection since the look, the count's order, "Asleep.", the look's kept state read through the rule alone, and each side's inspection taken from the other side.
- `src/renderer/view/lists.ts`: 5 mutants, all red: Shift not read, Enter read with Shift, `moveGroup` not stopping at the ends, the previous group read as the next, and the hint's words.
- On the built app, against `test/notification-click.test.ts`:
  - The group move replaced by a line move went red, and so did the inbox's groups read as one (2 mutants).
  - `onKey` reading no Shift first survived. Its groups held one line each, so a move by line and a move by state agreed.
  - `744b1948` creates a second shell work item, so the state with no agent holds two lines, and starts the press from that state's last line. The mutant then went red.

**What this phase does not write.** The fix pass started `changelog.md`. My definition writes it in the last phase and in every fix pass, so phase 3 adds no lines to it. The hand-back names this.

**The runs.** `node apps/desktop/scripts/tests-reading.mjs` over the paths changed since `0cb3c43d` printed 27 files: 26 that are not built-app files and `test/notification-click.test.ts`. `test/last-look.test.ts`, which phase 3's cell names, was run beside them. All results are at `744b1948` (`executed`):

- The 27 files ran through `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` in `apps/desktop`: 784 passed, exit 0.
- `pnpm run typecheck` exited 0.
- `OWLERY_BACKGROUND=1 pnpm run test:app` gave 25 files passed and 3 skipped, exit 0.

On the real path:
- Done when 5: `test/decisions-and-questions.test.ts` opens the summary on a look the daemon recorded and reads its sentence, "1 cleared, 1 needs you. 1 decision made without asking.", then "1 cleared. 1 decision made without asking.", and it passed.
- Done when 1, moving by state: `test/notification-click.test.ts` presses Shift+K and Shift+J on the built app and reads the selected line, and it passed.
