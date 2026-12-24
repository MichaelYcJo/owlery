# Phase 2: 1798075792-cases-read-before-what-they-read-has-arrived

## What this phase found

The frame held for this phase, with one read more than F1 of `frame/grounding.md` names. In `daemon-repositories.test.ts`, the case of the work items of an earlier build also compared the repository whole from `ready`. With the read of git held, `ready` lacked its field `hotfix`, so the case failed at that line once its work items were read through `listsRead`. The case now reads both from the lists `listsRead` gives.

Choices taken, each judged against `frame/design.md` *Scope* items 3 to 7 and H1:

- From the `left to the build` row on how `listsRead` numbers its requests: it counts from 100000, above the ids the cases give their own.
- From the row on how the red runs hold git: the framer's probe, and no case keeps the held read.
- The two cases of a gate wait for a newest stage that is a gate at work and does not wait for the machine. What they compared of it, its process id among it, they compare as before.
- `chain-gate.test.ts` grew by 2 lines, to 839, past the guide of 800.

The sort of the clears stands: `git grep -c 'messages.length = 0' -- apps/desktop/test` gives the same count for each file at `5d64f8d7f` and after the merge of the base, 61 lines in 26 files. No case new to the suite was written, so no case has a red run of its own beside the ones below.

The probes ran in the worktree on temporary edits, put back from a copy, and not in a clone, because the disk is shared. "Before" is the suite's files as `e705d1b33` holds them:

| Probe | Before | After |
|---|---|---|
| F1, `readyWaitMs` 0 and the late lists held | the cases of `daemon-work-items`, `daemon-reads-branches`, `daemon-creation-panes`, `daemon-repositories`, `daemon-diffs` and `daemon-work-items-archive-panes` failed, 90 of 96 cases passed | the seven files passed: all but `daemon-repositories` in one run of 96 cases, and that file in a second run after the repair above |
| F1 in `daemon-unsaved-edits`, the held lists let go right after the case took its count | `expected 2 to be 1` | passed |
| F4, each message 400 ms late | the three rows of H4 and the case of one gate at a time failed | 29 cases of the two files passed |
| F5, the drafts answered 1 s late | K4 failed with `expected 3 to be 2` | 14 cases passed |

`daemon-unsaved-edits` passed before the change in the first run of F1, since the probe let the lists go 4 s later, past the case's count. So the second row lets them go at that line.

Four mutants of the product show that a repaired case still fails for what it names. They send the lists before the answer of a restore, send them twice as an unsaved edit is let go, leave the process id out of a running gate's stage, and give the keyboard to another control where its own is gone. Each is named here by its path, its file of cases and its pattern:

```
agentic mutate apps/desktop/src/daemon/daemon-archive.ts, daemon-work-items-archive-panes.test.ts -t "only where the archive names the pane"
red: the cases failed against the mutation (exit 1) (4.7s)
agentic mutate apps/desktop/src/daemon/daemon-unsaved-edits.ts, daemon-unsaved-edits.test.ts -t "keeps a hand-over once"
red: the cases failed against the mutation (exit 1) (5.2s)
agentic mutate apps/desktop/src/daemon/daemon-gate.ts, chain-gate.test.ts -t "runs one broad gate at a time"
red: the cases failed against the mutation (exit 1) (12.0s)
agentic mutate apps/desktop/src/renderer/keyboard.ts, keyboard-place.test.ts -t "K4"
red: the cases failed against the mutation (exit 1) (8.0s)
```

The runs, in `apps/desktop`, exited 0: `pnpm run typecheck`; `node scripts/test-in-electron.mjs` once at speed over the 15 files of the *Verified by* cell with `layers` and `case-candidates`, 234 cases; and once with `OWLERY_TEST_SLOW=1` over the ten files the cell names for it, 139 cases, `keyboard-place` with the built app among them.
