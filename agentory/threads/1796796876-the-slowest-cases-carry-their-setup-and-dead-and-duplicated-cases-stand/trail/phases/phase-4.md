# Phase 4: 1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand

## What this phase found

### H4, the measured runs after

The orchestrator took both runs at `a0e443f1`, phase 3's last commit, in H1's form, from the worktree's top, with no merge of the base since H1's `f86ba68d`: `git log --merges --format=%h f86ba68d..a0e443f1` prints nothing (executed). The records stand in `<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/h4/` as `test-times-<n>.json`, `case-times-<n>.json`, `run-<n>.log` and `runs.txt`, and the figures of `runs.txt` are these (read):

| Run | Commit | Load before | Load after | real, s | user, s | sys, s | Result |
|---|---|---|---|---|---|---|---|
| 1 | `a0e443f1` | 4.34 | 16.19 | 302.33 | 925.46 | 786.04 | `445 passed \| 7 skipped (452)` |
| 2 | `a0e443f1` | 16.19 | 8.61 | 293.59 | 926.80 | 792.50 | `445 passed \| 7 skipped (452)` |

The hand-over named run 1 as failing #1155's flake; that was H1's first run, and both runs after passed, as `runs.txt` and each `run-<n>.log` print.

### How the figures were read

`<scratchpad>/1796796876-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand/phase-4/h5.py`, run as `python3 h5.py <scratchpad folder of the work item>`, reads each of H1's and H4's `test-times-<n>.json` and `case-times-<n>.json` and prints, for each run, the account's wall time and slot wait, each group's span, sum, bound, gap, last file to start and longest file, the files past their budget, the files' sum, the sums of the case bodies' and hooks' `ms`, the same over the class's eleven files, and each file of #630 and #650 (executed). A case skipped has no `ms` in the record and counts as none. Its sums of the case bodies in each second run, 1,813.6 s before and 1,798.9 s after, are the hand-over's; the section states each run's own. The means, changes and spreads of the section were worked from those figures (read).

### What the section states, and its grounds

`apps/desktop/measurements/suite-times.md` *The slowest cases' setup, before and after issue #1045*, after #1030's section, with a sentence of the file's opening paragraph naming it, and the file's title now naming issue #1045. It holds what H5 lists:
- the four runs, in the columns of #1030's *The runs*, and each group of each run, in those of its *What set each run's wall time*;
- the sums of the case bodies and the hooks, over all files and over the class;
- the wall time's change beside the files' summed time, with each pair's spread;
- each file of #630 and #650 against its budget in each run after, and for the two past it, `chain-judgments.test.ts` and `chain-pull-request.test.ts`, the cases whose time it is and why it stays, from phases 2 and 3's H3;
- what the class's time is made of, from those tables;
- #1030's hosted runs 48066899725 and 48069375180, copied from the closed row of `agentory/threads/1796721120-the-suites-wall-time-and-the-gate-and-load-after-the-cases-moved/gaps.md` that names them.

The section's answer is what the numbers show: the wall time's change, 2.9 s in the mean by the account, stands inside the two runs' spread on each side, 22.7 s and 18.9 s, and by `real` the mean rose 1.3 s. The files' summed time fell 7.2 s: by #1030's account the first group's fall of 16.0 s moves its bound about 2.0 s down and the built-app group's rise of 8.7 s moves its bound about 1.5 s up, under a second in all. In each pair one run's group stood about 23 s above its bound, which is the spread. The judgment the section makes is no more than that, and what a later work would change to lower the wall time follows from the class's tables. Whether the release's goal is met is the owner's to read from it.

### The frame, judged before the build

- **H5 lists "each run's account of each group"** and the hosted runs, which the section gives; it does not name the account's own line, which the section's group table holds in #1030's columns.
- **`frame/design.md` *Scope* item 7 and A7 read as though the measured runs would show the setup's cut.** They show no change above the spread, since phases 2 and 3 found the class's time in its cases' facts; the section says so, and the framer may fold the frame's expectation.

### The phase's runs

- `node scripts/documents-check.mjs` from the top at `3dcef7ee`: `The documents' leg passed: 8 documents, each with its Korean twin.` (executed).
- `node apps/desktop/scripts/tests-reading.mjs apps/desktop/measurements/suite-times.md` printed `citations.test.ts`, which passed alone at `3dcef7ee`: `15 passed` (executed).
- On the real path, H1's and H4's runs are the orchestrator's, as the phase's *Verified by* cell gives them, and the inspector reads H5 against their records (`gaps.md` `## Not verified`).
