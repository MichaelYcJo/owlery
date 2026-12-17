# Phase 1: 1797483336-a-dialogs-foot-covers-the-card-edge-on-the-hosted-runner

## What this phase found

The frame held as written, with no correction row to apply: each coordinate of `frame/design.md` G1 to G9 that the build opened stood as stated, and the build departs from no `chosen` row and no handover. The probe file of the hosted run stayed off the branch.

**The choice from the `left to the build` row** (`frame/plan.md` *Alternatives considered*, the row "How the crafter starts the built app at one pixel to the point"). The build started the app at one pixel to the point in a clone of its own under `<scratch>/clone`, where a commit of the clone alone adds `--force-device-scale-factor=1` to the argument list of `BuiltApp.start` in `apps/desktop/test/built-app.ts`, taken only where the environment variable `SCALE1` is set. Each run at one pixel to the point below ran `SCALE1=1` in that clone's `apps/desktop`, and the work item's `built-app.ts` is unchanged. Grounds: the row names this clone and this switch as the build's choice, and G3 used the same switch. Judged against `frame/plan.md` *Alternatives considered*. The proofer and the inspector read the runs below.

**The reading's form.** The first case returns, for each dialog, a list of lines, one for each side and part whose box stands less than the edge's width inside the card, and the case expects an empty list. A line reads, for example, `left side: div.row.end stands 0 points inside the card, the edge is 1 points`. Grounds: `frame/design.md` *Scope* item 3 asks the failure to name the side, the part and how far inside the card it stands. The parts read are the foot and every element inside it that has a box.

**What the runs showed.**

- The case at the owner's display's scale, 2 pixels to the point, passed in 3 of 3 cases, at full speed and once with `OWLERY_TEST_SLOW=1`. The same file in the clone at 1 pixel to the point passed in 3 of 3 cases (S2).
- The old reading of the case was red at 1 pixel to the point, which also shows that the switch took effect (`frame/design.md` G3 gave the same, for the same 27 dialogs).
- `node apps/desktop/scripts/tests-reading.mjs docs/testing.md docs/testing.ko.md apps/desktop/test/dialog-foot.test.ts` printed three files. Two are of the layer `logic`, `citations.test.ts` and `file-sizes.test.ts`, and passed (24 of 24 cases) under `node scripts/test-in-electron.mjs`. The third is `dialog-foot.test.ts`. `node scripts/documents-check.mjs` printed `The documents' leg passed: 8 documents, each with its Korean twin.`
- The `Fast checks` key is not declared in `agentory/config.json`, so no run of it was taken. The repository's typecheck is the broad gate's and was not run.

**Seen red.** The old reading against the clone at 1 pixel to the point:

```
agentic red --from f2928dd67 --tests "sh -c 'cd apps/desktop && SCALE1=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts'" apps/desktop/test/dialog-foot.test.ts
agentic red: red (exit 1 with the paths as f2928dd6 holds them, exit 0 at HEAD edc9818f; 0 of 1 paths did not stand at f2928dd6, and 0 files of HEAD's were taken out; 89.4s)
```

`edc9818f` is the clone's own commit that holds the switch. The same old reading passes at 2 pixels to the point (G3), so the red is at 1 pixel to the point alone.

**Seen red for S3 and S4, each guard of the new reading against a break of the foot's rule or of `--card-edge`.** Each run is `agentic mutate` of one file with `--bail 1` in `--tests`, in `<root>/apps/desktop` (the work item's tree, 2 pixels to the point) and in the clone (1 pixel to the point, `SCALE1=1`). Here `<scratch>` is the build's scratch directory.

The left break, the right break and a break that takes the lower margin of the foot's rule to 0 were one call at each scale, each mutant a `--replace` of the `margin:` declaration of the rule whose comment opens "A dialog's foot" in `apps/desktop/src/renderer/index.html`:

```
agentic mutate apps/desktop/src/renderer/index.html --replace <margin with 0 on the left> --replace <margin with 0 on the right> --replace <margin with 0 below> --tests "env OWLERY_BACKGROUND=1 X=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <root>/apps/desktop --timeout 900 --out <scratch>/mutants-index-s2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (116.4s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace <margin with 0 on the left> --replace <margin with 0 on the right> --replace <margin with 0 below> --tests "env OWLERY_BACKGROUND=1 SCALE1=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <scratch>/clone/apps/desktop --timeout 900 --out <scratch>/mutants-index-s1
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (23.4s)
```

In the output files of both calls, mutant 1 fails the case on `left side: div.row.end stands 0 points inside the card, the edge is 1 points` in 27 dialogs, and mutant 2 fails on the same line for `right side` in 2 dialogs, `discard-edit-dialog` and `close-pane-dialog`, the two whose scroll bar takes no width (`frame/design.md` S3). Mutant 3 went red on `lastAbove`, not on the edge: the lower margin moves the foot's place and the part above it. So the lower guard was not shown by that mutant, and the build broke the sticky offset of the same rule in a call of its own, `bottom: calc(1px - var(--space-7))` to `calc(0px - var(--space-7))`:

```
agentic mutate apps/desktop/src/renderer/index.html --replace "position: sticky; bottom: calc(1px - var(--space-7));" "position: sticky; bottom: calc(0px - var(--space-7));" --tests "env OWLERY_BACKGROUND=1 X=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <root>/apps/desktop --timeout 2400 --out <scratch>/mutants-lower-s2
red: the cases failed against the mutation (exit 1) (1880.7s)
```

```
agentic mutate apps/desktop/src/renderer/index.html --replace "position: sticky; bottom: calc(1px - var(--space-7));" "position: sticky; bottom: calc(0px - var(--space-7));" --tests "env OWLERY_BACKGROUND=1 SCALE1=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <scratch>/clone/apps/desktop --timeout 2400 --out <scratch>/mutants-lower-s1
red: the cases failed against the mutation (exit 1) (141.2s)
```

Each of the two calls fails the case on `lower side: div.row.end stands 0 points inside the card, the edge is 1 points` in 25 dialogs and on no other field. The long time of the first is the launcher's wait for the machine's slots, not the run.

S4, the token at 2 points in the theme the suite's app starts in (`apps/desktop/src/renderer/themes.css`, the first `--card-edge`), one call at each scale:

```
agentic mutate apps/desktop/src/renderer/themes.css --replace "--card-edge: inset 0 0 0 1px rgba(243, 239, 230, 0.06);" "--card-edge: inset 0 0 0 2px rgba(243, 239, 230, 0.06);" --tests "env OWLERY_BACKGROUND=1 X=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <root>/apps/desktop --timeout 900 --out <scratch>/mutants-themes-s2
red: the cases failed against the mutation (exit 1) (39.7s)
```

```
agentic mutate apps/desktop/src/renderer/themes.css --replace "--card-edge: inset 0 0 0 1px rgba(243, 239, 230, 0.06);" "--card-edge: inset 0 0 0 2px rgba(243, 239, 230, 0.06);" --tests "env OWLERY_BACKGROUND=1 SCALE1=1 node scripts/test-in-electron.mjs test/dialog-foot.test.ts --bail 1" --cwd <scratch>/clone/apps/desktop --timeout 900 --out <scratch>/mutants-themes-s1
red: the cases failed against the mutation (exit 1) (13.0s)
```

Each fails the case on `left side` and `lower side: div.row.end stands 1 points inside the card, the edge is 2 points` in the dialogs with a scroll bar, and with `right side` as well in `discard-edit-dialog` and `close-pane-dialog`. The first attempt of these calls passed `-x` in `--tests`, which the suite's launcher refuses (`Unknown option -x`), so each ended with `no baseline`, and the calls above use `--bail 1`.

**The seam the change touches.** The case's reading stands on the foot's rule and on `--card-edge` in `apps/desktop/src`, which the change leaves as they were. The breaks above are the seam's break: the rule's left, right and lower guards and the token each turn the case red at both scales, so the case holds the seam it held before with the boxes in place of the points. The `foot` null check (`no foot`) and the walk over the foot's inner elements were not broken by a mutant of their own: no dialog of the tree lacks a foot or has an inner box near the edge, so a break of either stays green by the tree's own shape.

**A departure not to fold.** The failure line reads `1 points` where the distance is 1, as the template of the line does not pluralise. It is a wording of the failure's text and no frame statement.
