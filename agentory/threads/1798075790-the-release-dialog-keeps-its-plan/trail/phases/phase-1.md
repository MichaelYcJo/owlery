# Phase 1: 1798075790-the-release-dialog-keeps-its-plan

## What this phase found

**The fields named as moves were read against the daemon, and the frame's list holds.** Of a release, `apps/desktop/src/daemon/daemon-releases.ts#planRelease` reads the repository, the version, the state and the branch. The repository and the branch are written at the opening and by nothing after it, so they are not compared. `apps/desktop/src/daemon/daemon-release-close.ts#keep` and the steps of an opening write each change of the remote or GitHub into one of the compared fields. The hand-over's `request` is the one field an opening's step writes that is not compared: it names the hand-over the work items were made in, tells of no change of the remote or GitHub, and the step that writes it ends in a stop or in the state `open`, which are compared.

**Choices taken from the `left to the build` rows.**

- The function is `apps/desktop/src/renderer/view/release.ts#releaseMoves`. It gives one text, as the comparison before it did, and the text of no release is what the dialog holds when it opens.
- The built app's case takes a later `readAt` with no wait for the daemon's timer: it hands the window's own connection the last `inbox` message the daemon sent, with the close's `readAt` and its sentence changed. The sentence shows in the row, so the case waits for the drawing that took the lists. The daemon's own timed read was taken once by the probe below.
- The new cases stand in `apps/desktop/test/view-release.test.ts`, in the case of `apps/desktop/test/release-dialog.test.ts` that keeps the plan over reads, and in the first case of `apps/desktop/test/release-dialog-word.test.ts`, which already gives an open release another number with a version typed. The files start no further app.
- No further comment stated the old comparison. `git grep -n -i "milestone's reading\|moves no release\|drops the plan\|plan dropped" -- apps/desktop/src docs` was read; it is a search of wordings, so it is a sample.

**The timed read on the real path** (the plan's first *Done when* item). A probe started the built app with an open release, typed a version, waited until the daemon's own timer had written a later `readAt` (119 s), had the lists sent by a new commit and a refresh, and saw the window take that `readAt`. The plan stood, and the window had sent one `planRelease` before and after. The probe is removed.

**The word on the real path** (the second item) is the case of `apps/desktop/test/release-dialog-word.test.ts`: the daemon refuses the plan of the version typed with the release's number in its sentence, and the sentence reads the new number after the word.

Mutation claim. Mutants 1 to 11 each take one compared field out of `releaseMoves`, mutant 12 compares a release with no close as no `false`, and mutant 13 compares every field of a release, on which the case names each change that is no move:

```
agentic mutate apps/desktop/src/renderer/view/release.ts <thirteen --replace pairs> --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/view-release.test.ts </dev/null'"
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (15.4s)
```

The seams in `apps/desktop/src/renderer/release-dialog.ts`: "Hand over" left on while a press waits (S6), and the comparison as it stood before the phase, which asks the plan a second time (S1):

```
agentic mutate apps/desktop/src/renderer/release-dialog.ts <two --replace pairs> --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog.test.ts </dev/null'"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (176.6s)
```

The first fails on "the window never showed every Hand over held while the press waits", the second on the count of `planRelease`, `[1, 2]` against `[1, 1]`.

The same `version`, left out of `releaseMoves`, under the built app's case of the word (S2). The case fails on "the window never showed the plan of the version typed, asked again after the word":

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace <the line of version taken out> --timeout 1500 --tests "sh -c 'cd apps/desktop && OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/release-dialog-word.test.ts </dev/null'"
red: the cases failed against the mutation (exit 1) (374.3s)
```
