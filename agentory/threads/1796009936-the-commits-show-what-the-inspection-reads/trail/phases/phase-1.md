# Phase 1: 1796009936-the-commits-show-what-the-inspection-reads

## What this phase found

**The frame holds, with one caller it did not list.** `frame/design.md` *Grounding* lists the callers of `markPlace` and `drawMark` from `git grep -n "markPlace(\|drawMark(" -- apps/desktop/src`. At `ffeb4a1b` that command also prints `apps/desktop/src/renderer/summary.ts:74`, the summary screen's line of a changed work item, and the row leaves it out. The phase passes `untakenSays(workItem)` there too. Grounds: contract rule 12 has the fix cover every caller of the class, and `docs/design.md` *What every theme shares* has a line end in the inspection's place wherever a line stands. Every other coordinate of *Scope* items 1 to 6 matched HEAD: the five `reviewedSays` lines of `test/view.test.ts`, the two cases of `test/approval-line.test.ts` at `:224` and `:264`, and the rules of `index.html` at `:136` to `:152`.

**A drawn place in the state `untaken` takes `display: none`, and a line's place keeps its size with no ground and no edge.** *Scope* item 4 asks that the preview, the view's foot and the sheet's head lose the drawing's room. A drawing of zero size would still hold a flex gap in `.mark-slot`, `#view-inspection` and `.back-head`, so it goes from the layout. The place itself is then out of the accessibility tree in those three spots. The same words stand beside it as text, in `#inbox-preview-mark-words`, `#view-inspection-head` and the sheet's `h2`, so a screen reader still reads them. On a line the place keeps `role="img"`, its `aria-label` and its `title`. Judged against `docs/design.md` row *The inspection's place*, which this phase rewrites to say the words stand alone there.

**`markPlace`, `drawMark` and `backParts` take `untaken` as a required argument, and `inspectionShown` takes it as an optional one, as `frame/design.md` *Data & interfaces* gives it.** A required argument makes the compiler stop every caller that forgets the route's words. `view.ts#byRecords` calls `inspectionShown` with an inspection in hand only, so it needs none. Grounds: `skills/implement/SKILL.md` *The build holds to the request*. The typecheck, run over the changed files alone, shows no caller left (below).

**The sheet's draw key holds the route's words.** `work-item-view.ts#showBack` draws the sheet again only where its key changes. The key held the work item, the answer and the inspection, and none of them moves when the head first owes the step `reviewed`. The key now also holds `untakenSays(workItem)`, so the sheet's head moves from "Review only: the route takes no inspection" to "Reviewed: the route takes no inspection" with the foot.

**The review route's built-app case now commits its routing and its round apart.** `test/approval-line.test.ts`'s case at `:224` committed both in one commit, so no head ever held the routing without the round, which *Scope* item 6 reads. The case now commits the routing, reads the foot's head, then commits round 1 and reads it again. Round 1 is now `test/chain-run.ts#roundRecord` with a `target:` line, where it was `# Round 1` alone. A record of that one line holds no round block, so `round-record.ts` refuses it (`NO_ROUND_BLOCK`), `standingOf` throws a `ChainStop`, `inspection-state.ts#routeAt` catches it, and `reviewed` would never be set (read, from those three; not run). The crafter's place now counts 3 commits where it counted 2.

**The fixture of `test/view.test.ts`'s case of the step `reviewed` gains the review route.** `untakenSays` reads the route, and the daemon sends `reviewed` only where the routing answers `Inspection` `none` (`inspection-state.ts#routeAt`, read). So the fixture `{ ...two, reviewed }` with no route is a work item the daemon never sends.

**`docs/design.md` row *The inspection's place* now names "Direct: your look decides it is done".** The sentence it rewrites named only "Reviewed: the route takes no inspection", though `view.ts#reviewedLine` already gave the direct's words to a routing's direct. The head of the foot now says them, so the row names both.

**The views `reviewed` and `judged-direct` of `test/screenshots.test.ts` still wait on `view-inspection-why`.** That element is now empty for both views. Phase 3 moves the waits to `view-inspection-head`, as *Scope* item 15 says. No run of the suite opens the app for them before then, since the screenshot run starts only under `OWLERY_SCREENSHOTS`.

**Seen red.** The cases of `test/view.test.ts`, with the tests alone written over `0fb4bbaa`: 5 of 685 failed. Three failed on `TypeError: untakenSays is not a function`: the judged direct's case of the approval line and the two cases of `lineText` on the step `reviewed`. The new case of `untakenSays` failed on `expected undefined to be 'Review only: the route takes no inspection'`. The new case of `inspectionShown` failed on `expected { state: 'none', …(2) } to deeply equal { state: 'untaken', …(2) }`. The two changed cases of `test/approval-line.test.ts` were not run, red or green: `gaps.md` *Not verified* names them.

**Mutation.** `agentic mutate src/renderer/view.ts` with seven pairs at `ef3b0cbd`, under `node scripts/test-in-electron.mjs test/view.test.ts`, gave 7 red and 0 survived. The seven pairs were:

1. the guard on a route that runs an inspector removed;
2. the guard on an inspection that stands removed;
3. the branch on `reviewed` removed;
4. the two routes' words swapped;
5. the review's sentence changed;
6. the direct's sentence changed;
7. `inspectionShown`'s `untaken` branch never taken.

The units that only the built-app cases read had no mutation run, since no built-app run could start (`gaps.md`). Those units are the CSS of `untaken`, the foot's empty `why`, and the calls in `list.ts`, `summary.ts`, `shared.ts` and `work-item-view.ts`.

**The phase boundary's run, at `ef3b0cbd`.** `node scripts/test-in-electron.mjs test/view.test.ts test/themes.test.ts test/refresh.test.ts` in `apps/desktop` passed 707 of 707 cases in 3 files. `test/refresh.test.ts` imports `src/renderer/view.ts`, and the *Verified by* cell does not name it: its command is the layer `logic`'s, `node scripts/test-in-electron.mjs test/refresh.test.ts`. The built-app files that import `view.ts` belong to `OWLERY_BACKGROUND=1 pnpm run test:app`, which the cell names, and that run is in `gaps.md`. They are `machine-dialog.test.ts`, `screenshots.test.ts`, `terminal-basics.test.ts`, `theme-controls.test.ts` and `work-item-menu.test.ts`. From the repository's top, `node scripts/documents-check.mjs` exited 0. Phase 1's keep command printed nothing and exited 0. Run at `0fb4bbaa` as `git grep … HEAD`, with the `HEAD:` prefix cut, the same search printed the ten lines `frame/design.md` *Grounding* names. So the command can fail. The phase added, changed and removed no line of `frame/keep-1.txt`.

**The typecheck of the changed files alone.** `tsc -p` over a temporary config that extends `apps/desktop/tsconfig.json` exited 0. The config listed `renderer.ts`, which declares `window.owlery`, the five changed renderer modules, `test/view.test.ts` and `test/approval-line.test.ts`. The config was removed after the run. This is no run of the repository's typecheck, which is the broad gate's.

**For phase 2.** `markPlace(where, inspection, untaken)` now takes three arguments. The commits' marks of *Scope* item 10 draw the inspection's place through it, and pass `null` as `untaken`, since a verdict's mark stands only where an inspection does.
