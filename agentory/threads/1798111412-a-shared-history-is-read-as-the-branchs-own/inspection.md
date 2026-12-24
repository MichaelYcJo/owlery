# Inspection: 1798111412-a-shared-history-is-read-as-the-branchs-own

`<clone>` is a clone of the branch at the audited commit in the inspector's scratch folder, and `<phase-1>` one at `ffa488d9e`. The launcher is `node scripts/test-in-electron.mjs`, run in `apps/desktop` of the clone named.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A verdict that names another commit than the one its prompt gave is refused | `changelog.md:9` | in `<clone>`, a probe through the chain command: `main` gains a commit before `owed`, whose prompt gives `<inspected> against main@<main's tip>`; then `inspect` with the answer's line `<inspected> against main@<the tip's parent>` | does not hold: exit 0, `"recorded":"inspection"`, `"verdict":"cleared"`, and `inspection.md` holds the line with the older commit. `apps/desktop/src/daemon/stage-records.ts#answeredTarget` takes any whole commit the base is or holds |
| A file the other work deleted and the branch holds again lapses the inspection, and so does one the branch edited, unless the branch changed that edited file's mode too | `changelog.md:10` | `base_gained.py#read` over 36 restored files in one built history: the old mode 644 and 755, the text the same, edited, appended to, prepended to, rewritten and emptied, and held again as 644, 755 and a link; then `base-gained.ts#takenFromGained` over the same history | holds: each file held again as a regular one answers as the sentence says, and both readers name the same 14 paths. One held again as a link in the place of a file is no edit of it, and stands |
| Nine of phase 1's twelve new cases fail against the code before the change, and three pass | `trail/phases/phase-1.md:32` | in `<phase-1>`, the nine files restored from `412c7f43b`, then the launcher over `test/chain-command-shared-commits.test.ts` and `test/pr-check-shared-commits.test.ts` | holds: 9 failed and 17 passed, and the three new ones that pass are the three the record names |
| A failed merge of a file read as standing makes the case of S10 fail, in each reader | `trail/rounds/round-2.md`, the close of finding 2 | in `<clone>`, `lacksChange` and `_lacks_change` each broken so, one at a time, then the launcher over `test/pr-check-base-gained.test.ts -t "S10, S14"` | holds: the case failed both times, at `added-too.txt`, where the two readers then differ |
| A deleted file held again always read as taken back makes it fail at `remade.txt` | the same close | `base_gained.py#_took_back` broken so, the same case | holds: failed, naming `remade.txt` |
| Each condition of the new reading can be shown to fail a case | `trail/phases/phase-3.md:30` | in `<clone>`, one at a time: `--theirs` in the place of `--ours` in `base-gained.ts`; `takenFromGained` giving no path; `chain_check.py#since_cleared` asking `base_gained.py` nothing; the inspection's prompt with no path of the base | holds: 1, 10, 10 and 2 cases failed. The unbroken code passed the 36 cases of the four files run |
| One real inspection through a pane's chain command recorded a target line with the whole id of the base's commit, and the clone's check exited 0 | `gaps.md`, row 2 | read the run's committed `inspection.md` at the run's head, whose branch stands on `a2844da2b`, and ran that clone's `chain_check.py --baseline probe-base` again | holds: `target: 284b8634c39b8a31c7c2f75ebad44f091ab609ce against probe-base@61634ac84941ea11b8de264676043bf3a8f103fb`, which is `probe-base`'s commit, `Verdict: cleared`, exit 0. Since then `git diff a2844da2b HEAD` changes neither `stage-records.ts`, `inspection-records.ts` nor `chain-command-stages.ts`, so what the run showed stands |
| The screenshot run showed the sentence of the lapsed work item, and what followed does not touch it | `gaps.md`, row 5 | `git diff --name-only a2844da2b HEAD` over the paths of the `screenshots` entry of `Check inputs` | holds as to what followed: it names `src/shared/protocol.ts`, comments alone, and `docs/design.md`, prose alone. `hand-git.ts#wayBackSays` gives the sentence the row quotes. The run itself was not taken again, and the work item commits no shot |
| No close waits for a confirmation, and no commit after round 3's record is unread | `trail/rounds/round-3.md` | `chain_check.py --baseline 750d8b241 --root <root> --inspecting`, and `git log --name-only 66f16ecf4..HEAD` | holds: exit 0, no finding named. The one commit after round 3's target changes `changelog.md` and the round's record |
| Nothing is taken out of the tree | `frame/design.md` *Removes* | read the row and the diff's removed lines | holds: `chain_check.py#merge_base` became `forked_from`, and no sentence outside the records names the old one |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| #1938: round 1's diff names the branch's own work alone, held by a case | `commit-reads.ts#diffBetween` through `sinceFork`; `chain-command-shared-commits.test.ts`, the case of S1, S2, S3 | holds |
| #1938: the config changes in the inspection's prompt | `gate-checks.ts#checkChanges` through `branchedAt`; the same case, and the one on a value at each shared commit | holds |
| #1938: where a build's phases start | `build-stages.ts#forkOf` through `branchedAt`; the case of S4 | holds. The start of the heavy runs keeps the paths a merge of the base brought, and the comment on `runsSince` says why |
| #1938: the check's list of a pull request's paths | `chain_check.py#changed` through `forked_from`; `pr-check-shared-commits.test.ts`, the cases of S5 and S5a | holds |
| #1938: where a reader does not, its documentation says why | `docs/aicd.md:156` and its Korean edition | holds: where git makes no merge the readers take the one commit `git merge-base` prints, and the text says so |
| #1948: a cleared inspection does not stand where the pull request now removes work the base gained and the inspected commit had taken back, in the daemon and in the check | `base-gained.ts`, `base_gained.py`, their calls in `commit-reads.ts#pathsSinceCleared` and `chain_check.py#since_cleared`; `pr-check-base-gained.test.ts` | holds, before the branch merges the base and after |
| #1948: what a fix has to decide, the base's content at the inspection or a comparison of the two diffs | `inspection-records.ts#baseWord`, `readBaseWord` | holds: the verdict's target line keeps the base's commit |
| The sentences of the documents, the role bundle, both README files and `pr-check/README.md` | the code at HEAD, both editions | holds |
| The release note, `changelog.md` | HEAD and both issues | does not hold at line 9: a verdict that names an older commit of the base than its prompt gave is recorded. The other sentences hold, the one changed after round 3 among them |

## Notes

No note.

```aicd
target: 0b4ff631f958ef21c29a0fcc724f8fb4326f7410 against 750d8b24123eec6c7fe76847af22e306a9a4f3d7
Verdict: withheld reason: the crafter's sentence at `changelog.md:9`, "A verdict that names another commit than the one its prompt gave is refused", is contradicted by `apps/desktop/src/daemon/stage-records.ts#answeredTarget`, which records in a pane a verdict that names any whole commit the base is or holds, an older one than the prompt gave among them (run: `inspect` exited 0 and recorded it as cleared)
```

# Run 2, over what followed the first verdict

The branch's one commit since is `2bcc760f6`, which changes `changelog.md`, `inspection.md` and `trail/gate.md` alone. No merge followed.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A verdict whose line does not name the base with a whole commit that the base is or holds is refused | `changelog.md:9` | in `<clone>`, whose code is HEAD's, a probe through the chain command: once with the base `main`, and once with `OWLERY_BASE` naming the base by a commit's first 10 characters | does not hold where the base is given by a commit. With `main`, the lines with the name alone, a cut commit, an unknown one, one `main` does not hold and the commit alone each exited 1, and an older commit of `main` was recorded. With the short commit, the prompt gave `<inspected> against 20347e5fb6`, and the answer with that line exited 0 and was recorded as cleared |
| The prompts of the first round and of the first inspection name a file at which the shared commits conflict | `changelog.md:8` | read `build-stages.ts#roundStage`, `stage-records.ts#inspectionStage` and the case of S5a, which passed in the first run | holds |
| The broad gate's run answers for the audited commit | `trail/gate.md` | `git log --ignore-submodules=none --no-merges --name-only 0b4ff631f..HEAD ^origin/release/next` | holds: it passed at `0b4ff631f`, and only paths of this work item's records follow |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The first verdict's reason, on a verdict that names an older commit of the base | `changelog.md:9` | settled: the sentence no longer says that such a verdict is refused |
| The release note, on a base given by a commit | `inspection-records.ts#baseWord`, `readBaseWord`; `base_gained.py#recorded` | does not hold in two sentences. Line 9 is the row above. Line 10 says that an inspection an earlier version recorded names no commit of the base and is read as before, while one recorded against a base given by a commit names that commit alone, which both readers take as the recorded one |

## Notes

No note.

```aicd
target: 2bcc760f6aa21d763ab50de912c61052dfc3c915 against 750d8b24123eec6c7fe76847af22e306a9a4f3d7
Verdict: withheld reason: two sentences of `changelog.md` are contradicted where the base is given by a commit. Line 9, in the inspector's own words of the first run, says a verdict whose line does not name the base with a whole commit is refused, while `apps/desktop/src/daemon/inspection-records.ts#baseWord` gives a base named by a shortened commit as it stands and `inspect` recorded that line as cleared. Line 10 says an inspection of an earlier version names no commit of the base and is read as before, while one recorded against such a base names it, and `readBaseWord` and `pr-check/lib/base_gained.py#recorded` read it
```
