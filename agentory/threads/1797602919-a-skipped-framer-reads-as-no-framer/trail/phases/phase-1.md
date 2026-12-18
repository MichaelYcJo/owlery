# Phase 1: 1797602919-a-skipped-framer-reads-as-no-framer

## What this phase found

In this record `<root>` is the repository's top, and `<scratch>` is the scratch directory of this phase's builder, outside the repository.

**The frame holds, with one *no*.** `frame/plan.md` *Judgments of the run* holds no correction row, so the frame was read as its sections state, against the tree at `5f526786d`. Each coordinate of `frame/design.md` *Grounding* that the phase builds on stood as the frame says: G1, G4, G5, G6 and G7. The *no* is in the *Verified by* cell of phase 1. It names a built-app case "on the work item made through the form on "Review only", whose routing the daemon's own writer commits with `Planning | the session`". `apps/desktop/test/approval-line.test.ts` holds no such work item. Its work items are made by a second client of the daemon with no issue, and the daemon commits a routing at a creation only where the creation is from an issue (`apps/desktop/src/daemon/daemon-creation.ts#recordPicked`). The build kept the case's work item, Beta, and changed what its routing holds. The case now writes the text of the daemon's own writer, `apps/desktop/src/daemon/chain/routing.ts#routingText`, for "Review only" with the destination "stop", and commits it. That text holds `Planning | the session` and `Implementation | the session`, and the case asserts that the daemon reads those rows into `roles`. So the case reads what the daemon draws for such a routing, and only who commits the routing differs. Judged against `frame/plan.md` *Phases*, row 1, and `frame/design.md` S1 and S3.

**A gap of the frame filled: a place that is a button now fills its place's height.** The four places put a place that is no button, the framer's skipped place, beside places that are buttons on one line. On such a line a button was shorter than its place. The built-app case of `apps/desktop/test/approval-line.test.ts` that opens "makes each place of the view that has started a button" failed there, at its check that the proofer's button fills its place: `expected [ true, true, true, false ] to deeply equal [ true, true, true, true ]`. `docs/design.md` *Components and their states*, the row "The approval line", states that a place that has started "is a button that fills its place". The build added `flex: 1` to the rule `.place > .press` in `apps/desktop/src/renderer/index.html`. The proofer of the first round reads this change, which no line of the frame names.

**The choice taken from the `left to the build` row of `frame/plan.md` *Alternatives considered*, on further places outside the policy root that state the left-out place.** One such place stood: the comment over the approval line's style in `apps/desktop/src/renderer/index.html`. It said the places stand "as many as the line holds" and that "a line of fewer places holds no empty box". The build rewrote it to the four places, and added the skipped place to the comment on which places stay a mark. The search was the framer's G12 command, run again at `62e3e1734`, and `git grep -n -i "approval line" -- docs`. Each line G12's command printed in a file this phase changed states the new rule. Every other line it printed outside the screenshot run's files is one G12 names as holding. The lines of `apps/desktop/test/screenshots-scene.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.ts` and the two sentences of *A pull request that changes the window carries its screenshots* are phase 2's. The search is a sample, as G12 says of its own. The proofer of the first round and the inspector read this choice.

**Decisions on the cases, each judged against `frame/design.md` S8 and `docs/design.md` *Principles* item 4.**

- `apps/desktop/test/themes.test.ts#markColour` read a state's colour as `--state-<state>`, a token no block defines for `skipped`. It now reads the colour from the `--state` of the state's rule in the page's style, so a skipped mark is held at 3 to 1 in the colour it is drawn in, `--state-no-agent`. Each other state's rule names its own `--state-<state>`, so their reading is unchanged.
- The case opening "holds a mark for every state in every block" now also asks that no two states of one block draw the same line and fill. S8 asks for a shape no other state of the theme uses, and no case asked it before.
- The case opening "draws a state's mark from the theme" now pins the rule `.state.skipped` to `--state-no-agent` and the two shapes of a skip. No other case failed when that rule named another state's colour.

**`apps/desktop/src/renderer/view/inspection.ts` is unchanged.** *Scope* item 1 has the build rewrite each of its comments that states the left-out place, and none of them states it. Its `hasBack` reads `placeStarted`, which now reads a skipped place as not started, so a skipped place gives the view no back's tab.

**For phase 2.** Every drawn line now holds the four places, and a skipped place carries H1 as `frame/design.md` *Data & interfaces* gives it: the class `skipped` on `li.place` and on its `.state-icon`, the note "Skipped", the mark's words "<Role>: Skipped", and no `button.press`. The waits of `apps/desktop/test/screenshots-views.ts` for the views `reviewed`, `inspection-only` and `inspection-alone` still wait for the roles `crafter,proofer` or `crafter,inspector`, so the screenshot run no longer passes those waits until phase 2 rewrites them. This phase did not run the screenshot run.

**Seen red against the code before the change.** The cases of `apps/desktop/test/view-approval-line.test.ts` and `apps/desktop/test/themes.test.ts` that the phase changed or added failed with the five changed paths of `apps/desktop/src/renderer` as `5f526786d` holds them:

```
agentic red --from 5f526786d --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/view-approval-line.test.ts test/themes.test.ts" apps/desktop/src/renderer/view/approval-line.ts apps/desktop/src/renderer/view/stages.ts apps/desktop/src/renderer/themes.css apps/desktop/src/renderer/index.html apps/desktop/src/renderer/shared.ts
agentic red: red (exit 1 with the paths as 5f526786d holds them, exit 0 at HEAD 0a336bbf2; 0 of 5 paths did not stand at 5f526786d, and 0 files of HEAD's were taken out; 4.1s)
```

The built-app cases of `apps/desktop/test/approval-line.test.ts` that open "draws one section headed", "draws, for a work item whose committed routing" and "makes each place of the view that has started" were seen red the same way:

```
OWLERY_BACKGROUND=1 agentic red --timeout 600 --from 5f526786d --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/approval-line.test.ts" apps/desktop/src/renderer/view/approval-line.ts apps/desktop/src/renderer/view/stages.ts apps/desktop/src/renderer/themes.css apps/desktop/src/renderer/index.html apps/desktop/src/renderer/shared.ts
agentic red: red (exit 1 with the paths as 5f526786d holds them, exit 0 at HEAD 0a336bbf2; 0 of 5 paths did not stand at 5f526786d, and 0 files of HEAD's were taken out; 48.4s)
```

**Mutation claims of the units the phase adds.** In `apps/desktop/src/renderer/view/approval-line.ts`: the skip of a place out of the route taken out, `placeStarted`'s clause on a skip taken out, the skip's state made `no-agent`, its note made "Not started", and a place out of the route that something says of skipped as well:

```
agentic mutate apps/desktop/src/renderer/view/approval-line.ts --replace '!inRoute.includes(role) ? SKIPPED' 'false ? SKIPPED' --replace ' && place.note !== SKIPPED.note' '' --replace '{ state: "skipped", note: "Skipped", label: "Skipped"' '{ state: "no-agent", note: "Skipped", label: "Skipped"' --replace '{ state: "skipped", note: "Skipped", label: "Skipped"' '{ state: "skipped", note: "Not started", label: "Skipped"' --replace 'reached !== NOT_STARTED ? reached' 'reached !== NOT_STARTED && inRoute.includes(role) ? reached' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/view-approval-line.test.ts test/view-inspection.test.ts --bail 1" --out <scratch>/mutants-approval-line
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (81.9s)
```

The rule `.state.skipped` of `apps/desktop/src/renderer/index.html`: its colour made `--state-waiting`, its line made the asleep shape, and the rule renamed so no mark takes it. Mutant 1 is the red of the new pin of the rule in `apps/desktop/test/themes.test.ts`:

```
agentic mutate apps/desktop/src/renderer/index.html --replace '.state.skipped { --state: var(--state-no-agent);' '.state.skipped { --state: var(--state-waiting);' --replace '.state.skipped { --state: var(--state-no-agent); --part-line: var(--shape-skipped);' '.state.skipped { --state: var(--state-no-agent); --part-line: var(--shape-no-agent);' --replace '      .state.skipped {' '      .state.skipped-not {' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/themes.test.ts" --out <scratch>/mutants-index-themes
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.4s)
```

The shapes of `apps/desktop/src/renderer/themes.css`: Register's dark skip made the asleep box, and Night watch's dark skip made `none`. Mutant 1's failing line, `expected [ 'register dark no-agent skipped' ] to deeply equal []`, is the red of the new check that no two states of a block share their shapes:

```
agentic mutate apps/desktop/src/renderer/themes.css --replace $'--shape-skipped: path("M3 3h10v10H3zM5.5 8h5");\n  --shape-skipped-fill: none;\n}\n\n/* Register, light' $'--shape-skipped: path("M3 3h10v10H3z");\n  --shape-skipped-fill: none;\n}\n\n/* Register, light' --replace $'--shape-skipped: path("M2.4 8h11.2");\n  --shape-skipped-fill: none;\n}\n\n/* Night watch, light' $'--shape-skipped: none;\n  --shape-skipped-fill: none;\n}\n\n/* Night watch, light' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/themes.test.ts" --out <scratch>/mutants-themes-3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.5s)
```

The `flex: 1` of the rule `.place > .press` taken out. The case that failed is the one opening "makes each place of the view that has started a button", at its check that the proofer's button fills its place:

```
OWLERY_BACKGROUND=1 agentic mutate apps/desktop/src/renderer/index.html --replace '.place > .press { flex: 1; display: flex;' '.place > .press { display: flex;' --timeout 400 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/approval-line.test.ts" --out <scratch>/mutants-index-app
red: the cases failed against the mutation (exit 1) (218.0s)
```

**Mutation claims of the seams the change touches.** A skipped place is drawn by `apps/desktop/src/renderer/shared.ts#approvalSection`, which makes a button of a started place and gives the mark the place's state. Both were broken. Mutant 1 failed the case opening "draws, for a work item whose committed routing" at `expected [ [ 'framer', true, false ], …(3) ] to deeply equal [ [ 'framer', false, false ], …(3) ]`. Mutant 2 failed the case opening "draws one section headed":

```
OWLERY_BACKGROUND=1 agentic mutate apps/desktop/src/renderer/shared.ts --replace 'if (pick === undefined || !placeStarted(place)) {' 'if (pick === undefined) {' --replace 'const head = row(iconOf(place.state, words)' 'const head = row(iconOf("no-agent", words)' --timeout 400 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/approval-line.test.ts" --out <scratch>/mutants-shared
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (254.0s)
```

`apps/desktop/src/renderer/view/inspection.ts#hasBack` reads `placeStarted` over the places, which now always include the skipped ones. With every place read as started, `apps/desktop/test/view-inspection.test.ts` failed on the case opening "gives the strip the back's tab where the work item's inspection is an inspection", at its line 145:

```
agentic mutate apps/desktop/src/renderer/view/inspection.ts --replace '(approvalPlaces(workItem)?.some(placeStarted) ?? false)' '(approvalPlaces(workItem)?.some(() => true) ?? false)' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/view-inspection.test.ts test/view-approval-line.test.ts" --out <scratch>/mutants-inspection
red: the cases failed against the mutation (exit 1) (6.2s)
```

**The suites of the phase boundary.** The set is the files `node apps/desktop/scripts/tests-reading.mjs` lists for the paths the phase changed, run from `<root>`: 47 files of the logic layer, 1 of the process layer, 1 of the daemon layer and 60 built-app files, `apps/desktop/test/view-approval-line.test.ts`, `apps/desktop/test/view-inspection.test.ts`, `apps/desktop/test/themes.test.ts` and `apps/desktop/test/approval-line.test.ts` among them. The commands, in `apps/desktop`: `node scripts/test-in-electron.mjs <the 49 files of the logic, process and daemon layers>`, then `OWLERY_BACKGROUND=1 pnpm run test:app`, which runs every built-app file, then `pnpm run typecheck`. `agentory/config.json` declares no `Fast checks` key, so no such run was taken.

In the batch of `pnpm run test:app` at `62e3e1734`, every case passed, and one file failed after its cases. `apps/desktop/test/slowed-page.test.ts` failed in its `afterAll` with `Error: ENOTEMPTY, Directory not empty` where `apps/desktop/test/built-app.ts#removeUserData` removed the app's temporary user data. Run alone at the same commit, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/slowed-page.test.ts` exited 0. The file fails in one run of two, on the removal of a temporary folder no change of this phase reads, so the phase does not chase it.
