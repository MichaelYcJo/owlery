# Inspection: 1796195988-the-form-decides-for-the-person-what-create-does

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `85ee49ab`, and only this work item's records follow it | `trail/gate.md`, its `run:` line | `git -C . log --ignore-submodules=none --no-merges --name-only 85ee49ab..HEAD ^5f460565` (`executed`) | holds: `6464d8a1` and `227b560c` touch `gaps.md` and `trail/gate.md` under this work item's directory alone |
| The pull request body is `pr.md` above the records' own text | the prompt's body file | `agentic pr-body <item> --body <file> --base 5f460565 --check` (`executed`) | holds: exit 0, "matches" |
| `pr.md` holds the `Closes` line, the title's prefix as two quote lines and the attribution, and nothing else it owes | `pr.md`; `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared*, the list of `pr.md` | read against `frame/questions.md` (no row for a person), `frame/plan.md` *Alternatives considered* (no row left standing against the orchestrator) and the two language keys of `agentory/config.json` (both English, so no `pr.<lang>.md`) | holds: `Closes #539` is borne out by the issue's *Asked* and *Done when*; the third *Done when* item is the settle's, as the prompt and `## Rule changes` say |
| Round 1's finding 1 (the status line drops "could not keep your choice" where the base's fetch answers after Create), closed by `a7b1d705` and `7ba9ff91`, is held by two cases that were seen red | `trail/rounds/round-1.md` finding 1, its `answer:`; `trail/rounds/round-2.md` | a clone at `<scratchpad>/1796195988-the-form-decides-for-the-person-what-create-does/at-base/`, HEAD with `apps/desktop/src/renderer/form.ts` restored from `a7b1d705^`, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form-choice.test.ts` in `apps/desktop` (`executed`) | holds: 9 passed, 2 failed, each on the line it names. After the keep: expected `Owlery could not keep your choice, so…`, received the fetch's sentence alone. Before the keep: expected `could not be fetched (origin did not answer in 10 seconds)`, received the keep's sentence alone. (Run by name with `-t`, the two cases fail at HEAD too, on "the window never showed the plan's bases", since they stand on the earlier cases' push; the red above is of the whole file.) |
| The same file passes at HEAD | `trail/rounds/round-2.md` *Probes* | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form-choice.test.ts` in the worktree (`executed`) | holds: 1 file, 11 cases passed |
| The logic cases of the remembered choice pass at HEAD | `trail/phases/phase-1.md` and `trail/phases/phase-2.md`, *Seen red and mutations* | `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/create-choice.test.ts test/view-create-choice.test.ts` in `apps/desktop` (`executed`) | holds: 2 files, 27 cases passed. The `seen red` of `view-create-choice.test.ts` (4 failed before the code) stands on a module that is absent at the base, so it is red by construction; the mutations the phase records name were read, not re-run (`read`) |
| Each `## Removes` row is gone from the tree | `frame/design.md` `## Removes` | `git grep -n -i "chosen at each pick\|handed over unless\|chooses \"Nothing\|which chooses \"Nothing\|chooses it where it is offered\|a pick of one issue does\|which Open hands over\|Q1 of #55\|#55, Q1" -- . ':!agentory/threads'`; `git grep -n "hand-over" -- apps/desktop/test/screenshots.ts apps/desktop/test/screenshots-views.ts apps/desktop/test/screenshot-command.test.ts` (`executed`) | holds: the old phrases stand only in `docs/design.md` and `docs/product.md`, which the settle rewrites from `## Rule changes`; the view `hand-over` is replaced by `pick-asks` and `pick-remembered` in `screenshots.ts`, `screenshots-views.ts` and the pin in `screenshot-command.test.ts`; the remaining "hand-over" hits are the remembered value `"hand-over"` |
| The shots show S1, S3 and S6 | `trail/rounds/round-1.md` *What matched*, the shots; `frame/design.md` S1, S3, S6, S11 | opened `screenshots/night-watch-dark-pick-asks.png`, `screenshots/night-watch-light-pick-remembered.png`, `screenshots/desk-light-app-settings.png` (`executed`) | holds: the asking form shows "Open" on "Choose what Create does", the question's sentence and the unchecked box, with Name and Branch standing; the remembered form shows "Nothing: Owlery builds it" with its sentence and "Your remembered choice. Settings changes it.", no box, Name and Branch hidden; Settings shows "Open, with one issue picked" after "Open files in" and its sentence, before "Frames", with its sentence under it. The asking form is taller than the window and its Cancel and Create stand below the fold, as round 1 read |
| `trail/gate.md` holds a line `failing in one run of two` | `trail/gate.md` | read the whole file (`read`) | holds nothing to answer: the file holds one `run:` block and no such line |
| The chain's records arm and the fix after the last record | `skills/code-review/scripts/chain_check.py` | `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline 5f460565 --root . --inspecting` (`executed`); `git diff --name-only c33c5a9e..HEAD` outside this work item's directory (`executed`) | holds: it prints only the arm this inspection answers; no path outside `agentory/threads/<item>/` follows the last record's target `c33c5a9e`; round 1's one finding is read by round 2, which carries the `confirms:` line, so no confirmation is owed to this run |
| The merge `c33c5a9e` resolved nothing by hand | `trail/rounds/round-2.md` | `git show --remerge-diff --format= --name-only c33c5a9e` (`executed`) | holds: prints no path |

## The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | The form asks where no choice is remembered, uses a remembered one and says so, keeps the choice for every repository in `create-choice.json`, and Settings shows, changes and forgets it; `## Removes` takes out #55's fixed hand-over; `docs/` is the settle's | the issue's *Asked* and its three *Done when* items (the third is the settle's through `## Rule changes`); the tree: the diff holds `main/create-choice.ts`, `renderer/view/create-choice.ts`, the form's and the dialog's wiring, and each `## Removes` row is gone; H1 and S7 as phase 1 folded them (the main process keeps any non-empty string, the window reads an unoffered kind as none) | none |
| the build | Phase 1 and phase 2 each have a record and a commit in the Status cell (`9ed65dca`, `76e9e00a`); the real-path runs, the mutations and the sizes are named | the diff; the cases re-run above; the design's scenarios S1 to S11 | none, but the screenshot run of the whole list at HEAD was not taken (the gaps row below) |
| the last round | Round 2, a verifying round over `a7b1d705`, `7ba9ff91` and the merge, no finding, confirming round 1's finding 1 | the re-run above of both cases red on the old `form.ts` and green at HEAD; the merge's empty remerge diff | none |
| the changelog fragment | The form asks, a remembered choice is used and named, the file `create-choice.json`, the Settings field and its Save rule, the refusal that goes, the new views | the diff, the shots and the cases | none |
| the orchestrator's part of the pull request body | `Closes #539`, and the title's `feat:` with its grounds | the issue; `frame/plan.md` *Judgments of the run*; `routing.md` (the diff changes code, so the grounds fit); the body check | none |

## Not closed

`gaps.md` `## Not verified` holds one open row: "The screenshot run over the whole list of views at the head, unchanged: it stops at the view `tabs` … (issue #560); the shots here came from a run whose `tabs` view dispatched a `contextmenu` event, a change no commit holds". It answers a run a phase's *Verified by* cell gives (`frame/plan.md` *Phases*, phase 2), it names a work item and no person, and it stands open at HEAD. The shots it produced are read and hold (above), but no run of the committed tree reached them. Issue #560 is open.

```iadd
target: 227b560c847eb7a5b52e7bc6e8fca8cae0b4a915 against 5f460565b923ee771d1f5a704eaac1d0db3a7124
Verdict: withheld reason: `gaps.md` `## Not verified` row "The screenshot run over the whole list of views at the head, unchanged" stands open: it is the run of `frame/plan.md` phase 2's Verified by cell for S11, it names the work item that fixes #560 and no person, and the committed tree has not passed it (the shots came from a run with an uncommitted change to the view `tabs`); the orchestrator closes it, or asks the owner whether the pull request may open with it open, since #560 is open and fails on the base too
```

## Second inspection, at `165009c8`

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `87c4f19a` against `9d668096`, and only this work item's records follow it | `trail/gate.md`, its newest `run:` line | `git -C . log --ignore-submodules=none --no-merges --name-only 87c4f19a..HEAD ^9d668096` (`executed`) | holds: `165009c8` touches `gaps.md` and `trail/gate.md` under this work item's directory alone |
| The pull request body is `pr.md` above the records' own text | the prompt's body file | `agentic pr-body <item> --body <file> --base 9d668096 --check` (`executed`) | holds: exit 0, "matches" |
| `pr.md` holds `Closes #539`, the title's prefix as two quote lines and the attribution, and nothing else it owes; no `pr.<lang>.md` | `pr.md`; `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* | read (`read`) | holds, as the first block found; nothing in `frame/questions.md` or `routing.md` adds a line |
| The merge `131dd5fe` of the base keeps both sides' changes in `apps/desktop/test/screenshots-views.ts` | the file at HEAD | `git show --remerge-diff --format= 131dd5fe` (`executed`: prints nothing, so git resolved it with no hand edit); `git diff 9d668096...HEAD -- apps/desktop/test/screenshots-views.ts` (`executed`); `git diff 131dd5fe^1...131dd5fe^2 -- <file>` (`executed`) | holds: the base's `rightPress`, the strip scroll and the wait for the marked tabs stand in the file (the diff against the base does not touch them), and the diff against the base holds only this work's `pickOneIssue`, `pick-asks`, `pick-remembered`, the `app-settings` remembered choice and the `dialog` scroll to Cancel |
| The closed gaps row of the full screenshot run holds against the run's output | `gaps.md` row "closed The screenshot run over the whole list of views"; the run's folder `shots-full/` | `ls shots-full \| wc -l` gives 228 (`executed`); each of the 18 committed shots compared with the run's same-named shot (`cmp`: every pair differs in bytes, as two PNG draws do, `executed`; opened `register-dark-pick-asks`, `desk-light-pick-remembered`, `night-watch-dark-app-settings` of each, `executed`) | holds: the three pairs show the same content; the one difference is the form's scrollbar, which the committed `pick-asks` shot shows and the run's does not, as the row says; `desk-dark-tabs.png` stands in the run's folder. The run itself was not taken again (`read`: its pass of every view rests on the folder and the row, not on a rerun) |
| `trail/gate.md` holds no line `failing in one run of two` | `trail/gate.md` | read the whole file; `grep -c` gives 0 (`executed`) | holds nothing to answer |
| The chain's records arm and the fixes after the last record | `skills/code-review/scripts/chain_check.py` | `python3 <plugin>/skills/code-review/scripts/chain_check.py --baseline 9d668096 --root . --inspecting` (`executed`) | holds: exit 0, it prints only the arms this inspection answers; no finding is owed a confirmation. The one commit after the last record's target `c33c5a9e` that touches paths outside the work item's directory is the merge `131dd5fe`, whose own changes are the base's, empty remerge diff |
| The earlier block's claims on code (`a7b1d705` red, the cases, the `## Removes` rows) | the earlier block | `git diff --name-only ce25c200..HEAD -- . ':!agentory'` shows only `apps/desktop/test/screenshots-views.ts` and the base's own files, none a coordinate of those claims | not re-run: no commit since the earlier block's target touched them; carried from the first block |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as the first block read it | the issue and the tree at HEAD; `## Removes` rows stay gone (`git grep` of the first block's phrases touched no path since) | none |
| the build | the phase records and the commits in `frame/plan.md`'s Status cells | the diff; the run of every view now passes at the merge | none |
| the last round | round 2, no finding, confirming round 1's finding 1 | the earlier block's re-run of the cases | none |
| the changelog fragment | the form asks, the choice is remembered and named, Settings changes it | the diff and the shots | none |
| the orchestrator's part of the pull request body | `Closes #539`, the `feat:` prefix and its grounds | the issue; `routing.md`; the body check | none |
| `gaps.md` | the row the earlier block held open is closed, and no row stands open | the run's folder and the shots, read above; the gate record at `87c4f19a` | none |

## Not closed

Nothing stands open. `gaps.md` `## Not verified` holds only closed rows, and `## Not done` names the settle's `docs/` and the uncommitted shots of unchanged views.

```iadd
target: 165009c8f1585c2c9be9d13b39be519d4ca9e21a against 9d668096b2e1a8a9ea52ddc0281340e0c74c5ee1
Verdict: cleared
```

## Third inspection, at `2b4a54dc`

### Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The broad gate passed at `4392bc3e` against `3be65ee7`, and only this work item's records follow it | `trail/gate.md`, its newest `run:` line | `git log --ignore-submodules=none --no-merges --name-only 4392bc3e..HEAD ^3be65ee7` (`executed`) | holds: `166ef29b` touches `trail/gate.md` and `2b4a54dc` touches `pr.md`, both under this work item's directory |
| The merge `4392bc3e` of the base kept both sides | the merge commit | `git show --remerge-diff --format= 4392bc3e` (`executed`: prints nothing, git's own resolution); `comm -12` of the paths the merge brought (`git diff --name-only 165009c8 4392bc3e`) and the paths this work changes against the base (`git diff --name-only 3be65ee7...HEAD`), outside `agentory/` (`executed`) | holds: no path in common; the base brought the daemon's merge-resolution reads, `pr-check/` and README lines, none under this work's `apps/desktop/src/{main,renderer,preload,shared}` paths or its tests |
| `trail/gate.md` holds no line `failing in one run of two` | `trail/gate.md` | `grep -c` gives 0 (`executed`) | holds nothing to answer |
| The pull request body is `pr.md` above the records' own text | the prompt's body file | `agentic pr-body <item> --body <file> --base origin/release/v0.3.3` regenerated, then `--check` (`executed`) | holds: exit 0, "matches" |
| `pr.md` holds `Closes #539`, the title's prefix as two quote lines, one link per committed screenshot and the attribution | `pr.md`; `skills/code-review/orchestration.md` *Orchestrator: the pull request opens once the work item is cleared* | read (`read`) | holds; no `pr.<lang>.md` stands |
| Each of the 18 files under `screenshots/` has one link, and commit `76e9e00a` holds it byte for byte as HEAD does | `pr.md`; `screenshots/` | `grep -c '^!\['` gives 18, `ls screenshots \| wc -l` gives 18; per file `git rev-parse 76e9e00a:<path>` against `git rev-parse HEAD:<path>` (`executed`: 18 equal blob ids); `git merge-base --is-ancestor 76e9e00a HEAD` (`executed`: ancestor) | holds |
| Each alt text is true of its shot | `pr.md`; three shots opened | opened `desk-dark-pick-asks.png`, `register-light-pick-remembered.png`, `night-watch-light-app-settings.png` (`executed`) | holds: the first shows "Choose what Create does" with the remember box, the second the remembered "Nothing: Owlery builds it" with "Your remembered choice. Settings changes it.", the third Settings' "Open, with one issue picked" field; the theme and view each name matches. The other 15 are read by their names alone (`read`) |
| The chain's records arm | `chain_check.py` | `--baseline 3be65ee7 --root . --inspecting` (`executed`) | holds: exit 0; it names the lapse of the earlier inspection by `2b4a54dc`, which this run answers; no finding is owed a confirmation |
| The earlier blocks' claims on code | the earlier blocks | `git diff --name-only 165009c8..HEAD -- . ':!agentory'` is the base's paths alone (`executed`) | not re-run: no commit since the earlier block's target touched a coordinate of them |

### The parties

| Party | Says | Agrees with | Disagrees with |
|---|---|---|---|
| the design | as the earlier blocks read it | the issue and the tree | none |
| the build | the phase records and `frame/plan.md`'s Status cells | the diff | none |
| the last round | as the earlier blocks read it | the tree | none |
| the changelog fragment | the form asks, the choice is remembered, Settings changes it | the diff and the shots | none |
| the orchestrator's part of the pull request body | `Closes #539`, the `feat:` prefix, the 18 links | the issue, `routing.md`, the shots and the body check | none |

## Not closed

Nothing stands open.

```iadd
target: 2b4a54dc265c3360ede010989349b94e16b47349 against 3be65ee771ea6de7e989416adbb36c1ccc88bfd3
Verdict: cleared
```
