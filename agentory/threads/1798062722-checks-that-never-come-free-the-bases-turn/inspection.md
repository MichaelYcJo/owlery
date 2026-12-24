# Inspection: 1798062722-checks-that-never-come-free-the-bases-turn

Each case ran in a clone at the audited commit, in `apps/desktop`, with `node scripts/test-in-electron.mjs test/<file>.test.ts`, and `-t <words>` where the command below names words. Each break was made in the clone and taken back after its run. The clone's status was empty before the first run and after the last.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The case of S1 is red with `mergeOwed` reading no conflict | `trail/phases/phase-1.md`, "The daemon case of S1" | `daemon-merge-pass -t 1903`, with `const conflicts = false;` in `chain/pull-request.ts` | holds: green at the audited commit, and red with the break, where the chain never rests |
| Each of the six breaks of `mergeOwed` is red | `trail/phases/phase-1.md`, "The mutants of" | `pull-request-owed`, once for each break | holds: six red, each in the cases on a pull request in conflict |
| The daemon's cases are red with `daemon-pull-request.ts` as it stood before phase 2 | `trail/phases/phase-2.md`, "Five of the daemon's cases were seen red" | `daemon-stage-turn -t 1903`, with that file as `ba0844315` holds it | holds: 11 pass at the audited commit, and 7 of them fail with the earlier file |
| The breaks of `holderRead` and `heldWith` are red | `trail/phases/phase-2.md`, "The mutants of `apps/desktop/src/daemon/base-bring-up.ts#holderRead`" | `base-bring-up`, once for each of seven of the eight breaks; the one that keeps the length over a read with nothing running was not run | holds: seven red |
| The breaks of what the bring-up keeps in memory are red | `trail/phases/phase-2.md`, "The mutants of `apps/desktop/src/daemon/daemon-bring-up.ts`" | `base-turn-reads`, once for each of six of the nine breaks; the three that keep the memory at a take or a free were not run | holds: six red. The break that counts the read of a hand-over fails there on a null, and the seam's break below fails on the sentence itself |
| The breaks of the seams between the watch and the bring-up are red | `trail/phases/phase-2.md`, "The breaks of the seams" | `daemon-stage-turn -t 1903` with the hand-over's read counted, and `-t S6` with the call of `onUnanswered` dropped | holds: both red, the first in the case "is freed with no sentence that says so" alone |
| The cases that say what is kept are red with their guard broken | `trail/phases/phase-2.md`, "The cases that say what is kept" | `daemon-stage-turn` with `-t S7` where no ask is needed, `-t S5` where the runs are not read, and `-t "S4\|S6"` where a read of another work item asks for nothing | holds: each red |
| The breaks of `readRunUnended` and of the option's wiring are red | `trail/phases/phase-2.md`, "The mutants of `apps/desktop/src/daemon/head-runs.ts#readRunUnended`" | `head-runs`, once for each of two breaks, and `daemon-stage-turn -t S8` with `checksLimitMs` not passed on | holds: three red |
| The case that kept the turn through several failed reads is gone | `frame/design.md` *Removes* | read of `apps/desktop/test/daemon-stage-turn.test.ts`, the case of #1894's S5, and `git grep` for the turn that is kept and freed | holds: the case keeps one failed read, and one after an answered read |
| The sentence that no merge reads what GitHub says of the merge is gone | `frame/design.md` *Removes* | `git grep -n -i "no merge reads\|which no merge\|어떤 머지도"` outside the records | holds: the one line left, in `docs/architecture.md`, speaks of the fast checks |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A holder whose pull request conflicts with its base and lists no check frees the turn or has its merge handed over, and a daemon case holds it | `chain/pull-request.ts#mergeOwed`, `daemon-pull-request.ts#PullRequestSubject.mergeRead` and `daemon-bring-up.ts#BringUpSubject.onTip`; `daemon-merge-pass.test.ts`, the case of S1, and `daemon-stage-turn.test.ts`, the cases of S1 and H1 | holds: the missing check is judged after the base's tip, the merge of the base is handed over, and the turn is freed where nothing starts. No merge of the pull request is owed on that path |
| What ends the turn while a check never ends is decided, and a daemon case holds it | `base-bring-up.ts#holderRead` and `CHECKS_LIMIT_MS`; `daemon-stage-turn.test.ts`, the case of S8 | holds: a read that finds the checks running six hours or more after the first that did at the same head |
| What ends the turn while `gh pr view` fails for that pull request alone is decided, and a daemon case holds it | `base-bring-up.ts#holderRead`, `daemon-bring-up.ts#BringUpSubject.onUnanswered`; `daemon-stage-turn.test.ts`, the cases of S6 and S7 | holds: the second such read in a row, where GitHub answered another work item that asked for the turn between the two |
| The turn is kept while GitHub lists no check | `daemon-bring-up.ts#BringUpSubject.onRead`, `head-runs.ts#readRunUnended`; `daemon-stage-turn.test.ts`, the cases of S4 and S5 | holds: the second read in a row with no check and no unended workflow run ends it, under the same condition |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `changelog.md`, "Checks that do not end give the turn on after six hours" | It leaves out two edges that `docs/architecture.md` states. A read that finds no check and no unended run starts the six hours again, and a read past the six hours that GitHub does not answer does not give the turn on by them, which the bullet before it says of one such read. A wording that names both: "Owlery counts from the first read that found them running at the same commit, and from none again after a read that found nothing running. An answered read made six hours or more after that one, which still does not find them ended, gives the turn on." |
| `changelog.md`, "After the reason it is not merged, it names the base" | Where the pull request carries no such reason, as after a stage whose first reads GitHub did not answer, the sentence stands alone (`base-bring-up.ts#heldWith`) |
| `trail/phases/phase-2.md`, "so `daemon-bring-up.test.ts` and `watch-merge.test.ts` are not touched" | It holds of the phase. At HEAD the work item changes `daemon-bring-up.test.ts`: the act `storeHeld` in one case, and a comment |

```aicd
target: 6ae13e60f5ce69fd326ae4b1cca28f571cd05f67 against 9cf8742b8e5aca2e78e3d139a94b9fe97b4a23b6
Verdict: cleared
```
