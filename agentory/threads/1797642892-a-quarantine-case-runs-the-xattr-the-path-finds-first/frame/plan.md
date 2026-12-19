# Implementation Plan: a quarantine case runs the xattr the PATH finds first (#1566)

## Technical context

The tree as read at `717d653e7`.

- `apps/desktop/test/daemon-files-starts.test.ts`, whose quarantine case starts `xattr` by its bare name (`frame/design.md` *Grounding* G3).
- `apps/desktop/scripts/test-in-electron.mjs`, which passes the caller's `PATH` on to the case (G4).
- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, which hold the version, and `apps/desktop/test/records-place-workflow-text.test.ts`, which holds the two together (G8).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The case starts `/usr/bin/xattr` by its path in each of its three calls (*Scope* item 1). | Where macOS moved the tool out of `/usr/bin`, the case would fail at its write with a status that is not 0, loudly, on every Mac at once. | chosen: the case was written against macOS's tool and its flags (G2), the tree names macOS's own tools by path elsewhere (G6), and `docs/testing.md` *`check` on GitHub* bars a case from reading which program a machine's `PATH` finds. |
| The broad gate's command puts a folder holding only `/usr/bin/xattr` first on the `PATH`, as release 0.10.4's gates did. | It fixes the symptom alone. What produces the failure is the case's bare name, which stands in the repository (G4). Every other run of the file, a crafter's or a proofer's run among them, still fails on that Mac, and pyenv's shim puts its own folder first again in any process started through it. | rejected |
| The case's three calls pass an environment whose `PATH` is `/usr/bin:/bin`. | The case still reads a `PATH` to find its tool, only one it wrote itself. A later edit that merges `process.env` into that environment brings the failure back with no sign in the call. | rejected |
| The case skips itself where the `PATH`'s `xattr` takes no `-r`. | On the Mac the issue names, the case then holds nothing about the copy's attributes, and the suite reports it as skipped rather than as held. | rejected |
| The case writes and reads the attribute through Node, with no tool started. This replaces the structure the case keeps, a spawned tool. | Node's `fs` exports no extended-attribute API (G5), so this needs a native module the suite does not hold. | rejected: the premise that keeps the spawned tool, no Node API for the attribute, was checked by G5. |
| The case writes the attribute file by file with `-w`, a form Python's `xattr` also takes, and keeps the bare name. | The case's list of the copy uses `-r`, which Python's `xattr` refuses (G2). Every call still runs whichever program the `PATH` finds, so the case's result still depends on the machine. | rejected |
| The work names every tool the suite starts by a bare name by its path (G7). | It changes many test files and a policy sentence for tools for which no failure is reported, and `python3`, `git` and `gh` must stay found on the `PATH`. The pull request grows past the issue it closes. | rejected: *Scope*'s out-of-scope list keeps it for an issue of its own. |
| This work item's phase carries the release's version move (*Scope* item 2, H1). | Where a later item of the release merged first, its pull request's `owlery-inspection.yml` would still clone the check of the release before. | chosen: the release's milestone orders this item first and names it as the one that moves the version (G9). |
| Whether `/usr/bin/xattr` stands in one named constant of the test file or is written at each of the three calls. | | left to the build: the path stays inside one test file, so no other person, no other program and no later phase reads which form the build takes. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The quarantine case runs macOS's own `xattr` whatever a Mac's `PATH` finds first, and the release's version moves. *Scope* items 1 and 2; H1. | From `apps/desktop`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts test/records-place-workflow-text.test.ts`. The run on the real path for the issue's *Done when* item is that same run on the owner's Mac, in a shell where `command -v xattr` prints a program other than `/usr/bin/xattr`, as G1 shows it does, with no folder put first on the `PATH`. The crafter records the `command -v xattr` line beside the run's last line in the phase record. Before the change, the same file run on that `PATH` at the code before the change fails the quarantine case at its write, exit 64, which shows the case red as contract rule 15 asks. The run of `records-place-workflow-text.test.ts` reads the tree's own `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, so it is the run on the real path for S3. No run of this cell goes to the orchestrator: none spawns an agent, and the build's machine is the Mac the promise names. The broad gate stays the orchestrator's, and it runs with the machine's own `PATH`. | `9284a63b4` |

## Overlap with the release

On 2026-12-19 the framer read the issues of #1574, #1477, #1445, #1140, #1436, #139 and #1096, and the remote branches of the first five, which held their `routing.md` alone. No issue names `apps/desktop/package.json`, `.github/workflows/owlery-inspection.yml` or `apps/desktop/test/daemon-files-starts.test.ts`, so none meets this work as read. An item whose frame later changes the workflow text that `apps/desktop/src/daemon/records-place.ts` writes meets H1's case, and merges after this item, since the milestone orders this item first.

## Operational impact

This pull request carries the release's version move. Phase 1's commit that adds `changelog.md` carries it, and the phase reads the version from `gh api repos/MichaelYcJo/owlery/milestones/43 --jq .title`, which printed `release: 0.11.0` on 2026-12-19. No migration, environment variable or dependency changes.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-19 | Whether the rounds end at round 1 or go on to round 2: they end at round 1. | Round 1 at `2a742fc75` recorded no finding; it ran the case on this Mac's `PATH`, which finds Python's `xattr` first, red with the bare name and green with the path, and compared the version move with #1517's (`02071c567`). | `docs/running/the-run.md` *The rounds* |
| 2026-12-19 | Which prefix the pull request's title takes: `test:`. | The change is a case of the suite and the version move every release's first pull request carries; nothing a person sees changes. | `docs/roadmap.md` *Releases and the tracker* |
| 2026-12-19 | Under which `PATH` the broad gate runs on this Mac: the session's own, with no folder put first. | This work item's change is what let release 0.10.4's gates drop the folder of `/usr/bin/xattr`: the case now starts `/usr/bin/xattr` by its path, so the gate's run of `daemon-files-starts.test.ts` on this `PATH` is the issue's own *Done when*. | The plugin's `skills/verify/orchestration.md` *The broad gate* |
| 2026-12-19 | Correction of *Phases* row 1's *Verified by* cell, for S2: the check before the merge is phase 1's run of the case on the owner's Mac, on a `PATH` whose `xattr` is Python's; the later act is the run of `check` on the release's pull request into `main`, whose `macos-latest` job runs the suite, as `.github/workflows/check.yml` runs it only where the base is `main`; the party is the orchestrator of release 0.11.0, which reads that run before it hands the release's merge to the owner. | The inspector withheld `03c1433ac` on `gaps.md`'s row S2, since the cell named neither the later act nor its party; `frame/design.md` G11 and S2's *Verifiable how* cell named them, and this row brings them into the cell. | The plugin's `agents/inspector.md` step 4 |
