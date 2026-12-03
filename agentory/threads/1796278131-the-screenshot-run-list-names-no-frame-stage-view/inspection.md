# Inspection: 1796278131-the-screenshot-run-list-names-no-frame-stage-view

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `29e2ab25` against `e71a17ad`, and only records follow it | `trail/gate.md`, `gaps.md` first row | `git log --ignore-submodules=none --no-merges --name-only 29e2ab25..HEAD ^e71a17ad` | holds (read): the one later commit, `cf50aa07`, touches only `gaps.md` and `trail/gate.md` under this work item's directory; the gate file names no file `failing in one run of two` |
| The pull request body is `pr.md` above the records' text | the prompt's body file | `agentic pr-body <item> --body <file> --base e71a17ad --check` | holds (executed): exit 0, "matches" |
| Both editions name the frame stage's view in the words the scene gives it (*Done when* 1) | `changelog.md`; issue *Done when* 1 | `git diff e71a17ad...HEAD -- docs`, read against `apps/desktop/test/screenshots.ts:11` | holds (read): `docs/design.md` adds "the view of a work item whose frame stage failed, with the failure under its approval line", the scene's "whose frame stage failed, whose approval line marks the framer's place failed with the stage's failure under it"; `docs/design.ko.md` adds the same entry at the same place, between the direct-judged view and the build view, "설계 단계" being the edition's own word for the frame stage (`docs/design.ko.md`) |
| The list names every view the run takes and no other (*Done when* 2) | `gaps.md` second row; issue *Done when* 2 | counted the entries of the English list against `VIEWS` at `screenshots.ts:12` in order | holds (read): `VIEWS` holds 38 views and the English list names 38 in the same order, `frame` now between `judged-direct` and `build`; the Korean edition adds the one phrase and no other change |
| The screenshot run passed at `5f3d6cb3`, one shot per view in each appearance, `frame` among them | `gaps.md` second row | counted and opened the files in the run's output folder | holds (executed): 76 files; `night-watch-dark-frame.png` opened, it shows the framer's place failed with "The frame stage left no ... frame/plan.md" under the approval line |
| The diff changes no path under `apps/desktop/src/`, so no shot is committed | `gaps.md` *Not done* | `git diff --stat e71a17ad...HEAD` | holds (read): the paths are the workflow, `apps/desktop/package.json`, the two design editions and this directory |
| The version moves to 0.3.4 and the inspection workflow reads the check at 0.3.4, from the tag and then the release branch | `changelog.md` second bullet, `routing.md` | `git diff e71a17ad...HEAD -- .github apps/desktop/package.json`; `git grep -n "0\.3\.3"` outside the records | holds (read): the step name and both clone branches read 0.3.4 and `release/v0.3.4`, the package version reads 0.3.4; the remaining `0.3.3` text is `docs/roadmap.md` and `docs/roadmap.ko.md` rows describing release 0.3.3, outside this item's scope |
| `routing.md` *Why this way* quotes the owner's words with their date, and its rows follow its grounds | `routing.md` | read against the diff | holds (read): three quotes dated 2026-12-03; the "no frame" and "straight to the PR" grounds describe a two-paragraph documentation change and a version chore, which the diff is |
| `pr.md` `Closes #495` | `pr.md` | read against `gh issue view 495` | holds (read): the issue is #495, no other line owed |
| No `## Removes` row and no removal in the changelog | `changelog.md` | read | holds (read): there is no frame and the changelog names no removal |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| The design | none: no frame, the route's ground is the issue's *Done when* (`routing.md`) | the issue body and the diff | none |
| The build | the session added one entry to each edition of `docs/design.md`'s list, moved the version and the workflow pin | the issue's *Done when*, the scene's wording and order, the changelog | none |
| The last round | none: the route is straight to the PR, no round stands | none owed | none |
| The changelog | the frame stage's view named in both editions in the run's order, the version and pin move | the diff, `routing.md`, the screenshot run | none |
| The orchestrator's part of the pull request body | `Closes #495` | the issue, `agentic pr-body --check` | none |

```iadd
target: cf50aa07 against e71a17ad
Verdict: cleared
```
