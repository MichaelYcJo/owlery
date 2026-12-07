# Review round 3: 1796602702-a-new-worktrees-install-leaves-electron-unable-to-start

```iadd
target: f09d3534, fixes b0f86a41..f09d3534
```

This is the verifying round after round 2 and after the two merges of the base. Its range runs from `b0f86a41`, round 2's target, to `f09d3534`. The branch's own commits in the range are `aa6ee90e` (round 2's record and the closing fence of round 1's close block), `285bcf3b` (the close of round 2's finding and a *Judgments of the run* row) and `f09d3534` (phase 3's record, a `gaps.md` row and the changelog's launcher bullet). The range holds two merges of the base. `ade0309b` brought #977, merged as #1006, with its refusal of an empty list of files, and #997. `6906ae81` brought #1018, the slots of the machine in place of the launcher's one turn and the gate's one course. `origin/release/v0.5.0` stands at `eb6a6eae`, which is the branch's merge base at the target.

So the round read `skills/code-review/merge-round.md` and reviewed by it. It read `git log --no-merges -p b0f86a41..f09d3534 ^origin/release/v0.5.0` and `git show` of both merges, with the hand-resolved paths of each: `apps/desktop/scripts/test-in-electron.mjs` and `scripts/suite-reads.mjs` in both, and the auto-merged `apps/desktop/test/suite-turn.test.ts`. It held this work's whole diff against the merged tree (`git diff origin/release/v0.5.0 f09d3534`), and read the work item's records whole at the target. It also read #1018's `frame/design.md` *Scope* items 1 to 3 and its operations on `docs/testing.md` in `## Rule changes`, `apps/desktop/scripts/suite-turn.mjs` where the launcher calls it, `apps/desktop/test/launcher-list.test.ts` whole, and `docs/testing.md` at the target. The text the merges brought in is other work items', and the round reviewed none of it. `agentory/parity.json` is not declared, so no parity comparison ran.

Carried from rounds 1 and 2, as coordinates and not as verdicts: that `suiteTurn` returns at once on `OWLERY_TEST_TURN=held`, that `launcherTree` makes no `test/` folder unless a case makes one, and that `shellWord` is the body of `src/daemon/hooks.ts#shellQuote`. The round did not re-judge the axes rounds 1 and 2 confirmed on code that no commit of the range changed: *Scope* items 1, 2 and 4, H2, S5, S7, `## Removes`, and `installed-electron.mjs`'s judgment and sentences. Each fact below about the range and the merged tree was opened at the target.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So the round judges no file's subjects for it. The chain check printed no notice at a line of `frame/design.md`, and no line for the `File length` key.

## Findings

### 1. After #977's refusal merged in, the case of the check before the turn never reaches the turn, and fails on vitest's missing package in place of the slots' line

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/installed-electron.test.ts:137`, `apps/desktop/test/installed-electron.test.ts:143`
evidence: executed `node scripts/test-in-electron.mjs test/installed-electron.test.ts` in `apps/desktop` of `round-3/clone`, a `git clone --no-local` of `f09d3534`, three times: as it stands, with the check moved after `suiteTurn`, and with that move and the case's words changed to `--all held`; read `apps/desktop/scripts/test-in-electron.mjs:139-150`, `apps/desktop/scripts/test-in-electron.mjs:171-209`, `apps/desktop/test/installed-electron.test.ts:134-145`
recurs: round-1#1
```

Why it matters: S4 of `frame/design.md` promises that the launcher "exits 1, takes no turn, starts no vitest and downloads nothing". Round 1's finding 1 asked for a case that holds the "takes no turn" part, and its fix pass wrote the case "writes the sentence before it takes the machine's turn, in a run that would take one" (`installed-electron.test.ts:134-145`). Both findings stand in the callback of the `describe` block "the launcher before it loads Electron". The case gives the launcher the one word `held`. Its comment says the word selects a `pty` file, and that a port that is no port has the turn write its own line to the error output. That held at round 2's target, where the launcher went from the check straight to its turn.

The merge `ade0309b` put #977's refusal between the check and the slots. `launcherWords` imports vitest's reader of the command line (`vitest/node`) for words that hold no `--all` (`test-in-electron.mjs:139-150`). The case's tree is a copy of four scripts under a temporary folder with no vitest. So a launcher that checks after its slots never reaches them. It stops at the import before the slots are asked for.

Phase 3 claims the case "still tells the two orders apart under #1018 (read)", because "a launcher that took its slots before the check would write that line ahead of the sentence". The probe shows otherwise. With the check and `require("electron")` moved to just after `suiteTurn` in the clone's launcher, the case failed. But its received error output was `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'vitest' imported from <tmp>/apps/desktop/scripts/test-in-electron.mjs`, and no line of the slots stood in it. The three other launcher cases failed on the same line. The case is red only because of a second guard, the import of vitest's reader, so by contract rule 15 it pins nothing of the turn it names. Today it still goes red for every order that puts the check after the slots, since `suiteTurn` takes the words `launcherWords` gives. It stops going red for such an order once the reader loads in a copied tree, or once `launcherWords` reads the words without vitest. A later edit could do either, and the order would then go unpinned.

The fix gives the case `--all` before `held`. With `--all`, `launcherWords` loads no reader (`test-in-electron.mjs:141`), and `slotsAsked` still selects the `pty` file `held` names. The probe ran the case that way. With the check moved after `suiteTurn`, the case failed, and its received output opened with `held starts without the machine's slots: port no port could not be bound (ERR_SOCKET_BAD_PORT).` ahead of the sentence. With the launcher as it stands, the file passed 11 cases. Neither the frame nor the code changes. The fix touches the case's words and its comment, the two statements of how the case reaches the slots. The phase record's claim is a record no later step acts on, so the fix owes it nothing.

```ts
// apps/desktop/test/installed-electron.test.ts, lines 137 and 143
    // A word that selects a `pty` file makes the run ask for a slot, and a port that is no port has the slots write their own line to the error output. `--all` keeps the launcher from loading vitest's reader of its words, which this tree does not hold, so a launcher that took its slots before the check would reach them.
    const run = spawnSync(process.execPath, [launcher, "--all", "held"], { encoding: "utf8", env: { ...rest, ELECTRON_RUN_AS_NODE: "1", OWLERY_TEST_TURN_PORT: "no port" } });
```

## Confirmations

```iadd
confirms: round-2#1
```
What holds: round 1's close block of finding 2 now closes its fence. `round-1.md:87` opens the block, `:88` and `:89` hold `verdict: fixed 6dd72e91` and its `answer:`, and `:90` is the closing fence, which `aa6ee90e` inserted (read). The chain check at the target printed no unclosed fence in `round-1.md` and no finding of round 1 as open (executed). The close changed one line of a record and no code, so its `answer:` owes no list of what replaced code handled.

What matched: the check stands before the refusal and before the slots at the target. In `main()`, `electronProblem` is called at `test-in-electron.mjs:175`, and its sentence and exit 1 come at `:176-179`. That is before `launcherWords` at `:181`, `require("electron")` at `:186`, the run's folder at `:190` and `suiteTurn` at `:207` (read). The case "writes the sentence before it takes the machine's turn" holds that order only as finding 1 states. Rounds 1 and 2 left the order against #977's refusal unjudged, and this round reads it with both changes in place. The `left to the build` row of `frame/plan.md` leaves that order to the build, and the build kept the check first. That costs no reader anything. A checkout whose Electron has no binary fails every run, so a run that names no file gets the sentence that matters more. The refusal then loads vitest's reader only on a checkout whose Electron can start. `ade0309b`'s commit message gives the same grounds.

What matched: the resolution of `scripts/suite-reads.mjs` at `6906ae81`. `installed-electron.test.ts` copies `test-in-electron.mjs`, `suite-turn.mjs`, `layers.mjs` and `installed-electron.mjs` by `ownPath` (`installed-electron.test.ts:105`), and the case "leaves a tree with an unnamed layer to vitest" copies the same four (`suite-turn.test.ts:422`). `PATH_READERS` names each of the two files among the readers of each script it copies (`suite-reads.mjs:64-68`). `suite-turn.mjs` at the target imports `layers.mjs` alone, and `layers.mjs` imports no script, so the copy lists still hold every module the launcher imports (read). `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/installed-electron.mjs` printed `launcher-list.test.ts` and `suite-environment.test.ts` with the files that copy the module, since the listing follows the launcher's import (executed). The comment over `suite-turn.mjs`'s entry says "A case copies the launcher", and two do; round 1 read the same comment as no finding.

What matched: the auto-merged `suite-turn.test.ts`. This work's one line, the copy list at `:422`, stands inside #1018's case "leaves a tree with an unnamed layer to vitest" (`:418-432`). That case starts the copied launcher under `ELECTRON_OVERRIDE_DIST_PATH`, where the check reads nothing (S6), and expects no connection and no line. Every other case of the file that starts the launcher starts the one in place, beside the module it imports (read).

What matched: `launcher-list.test.ts`, which #977 added, against this work's check. Its cases that start the launcher give it `ELECTRON_OVERRIDE_DIST_PATH` (`:93`, `:112`, `:146`), where the check reads nothing. Its third case starts the launcher in place, where `require.resolve("electron")` finds the checkout's own package (read).

What matched: the frame's sentences that say the check comes before "the machine's turn", in S4, H1, `## Rule changes` and the `left to the build` row of `frame/plan.md`. They state a name that is not yet folded, and no statement to fold. `docs/testing.md`, as the merge left the policy root, still calls the port a run takes "the machine's turn" (`docs/testing.md:114`), since #1018's operations on that section wait for the settle. #1018's own `to` for that paragraph keeps "the port of the turn", which a run holds while it takes its slots. The check comes before `suiteTurn`, which takes that port and the slots, so each sentence is true at the target. Its readers are the inspector, who reads each sentence against HEAD, and the settle, which writes the `to` into *The layers* after #1018's paragraph. Neither would do anything wrong by the word.

What matched: `frame/plan.md` *Overlap with the release* names no #1018, and that is no finding. The template asks the section for each other open work item of the release that this work meets, and the orchestrator reads its *Merges first* cells to order merges. #1018 merged into the base at `eb6a6eae` before this branch took it, so no order between the two is left to state. The section's rows of #977 and #67 state commits read on 2026-12-07, which the target does not contradict. Its sentence that this work's rounds read the launcher with #977's change in place is what this round did.

What matched: the records the range changed. The changelog's launcher bullet says the check comes before the launcher "refuses a run that names no test file, takes the machine's slots or starts vitest", which `main()` does (read). The new `gaps.md` row names 315 of 325 files left to the broad gate. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/test-in-electron.mjs scripts/suite-reads.mjs apps/desktop/test/suite-turn.test.ts` printed 325 lines, and `apps/desktop/test` holds 325 test files (executed). At the target `scripts/gate.mjs` runs every test file at a work item's first gate (`scripts/gate.mjs:12-15`), so the row's answerer and act hold. The *Judgments of the run* row of `285bcf3b` records that the gate waits for #977's merge. That merge is `ade0309b`.

What matched: no statement of how Electron's binary arrives came in with the merges. `git grep -n -i -e "electron's binary" -e "downloads electron" -e "electron binary" -e "path\.txt" HEAD -- docs CLAUDE.md apps/desktop/role-bundle README.md README.ko.md .github` printed `README.md:47` alone, this work's line. The same search for `postinstall`, `install-electron` and `onlyBuiltDependencies` printed the comments over the install steps of `check.yml` and `package.yml`, which G9 keeps, and this work's own lines (executed). Both searches are samples of the wordings they name.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the merged tree. The suite stays `unverified`, and the label is honest: `gaps.md` `## Not verified` gives the files no phase ran, now 315 of 325 after phase 3, to the orchestrator's broad gate | the work item's whole diff at `f09d3534` | The orchestrator, at its broad run (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*) |
| An install whose Electron download goes over the network, its time and its failure on a hosted runner | the install steps of `.github/workflows/check.yml` | The orchestrator, from the pull request's `check` run, as `gaps.md` `## Not verified` row 2 gives it |
| Phase 3's set run of 10 files and its slowed runs of `installed-electron.test.ts` and `suite-turn.test.ts`. The round read their account and ran only `installed-electron.test.ts` | `trail/phases/phase-3.md` *The set run, and the slowed runs* | The orchestrator, at the broad gate, which runs every test file at the work item's first gate |

## Probes

| Command | Result |
|---|---|
| `git clone --no-local` of the worktree into `round-3/clone` of the work item's scratch folder, checked out at `f09d3534`, with its two `node_modules` folders linked to the worktree's, whose lockfile is the same | the clone's Electron package held `path.txt` and `dist/` |
| `node scripts/test-in-electron.mjs test/installed-electron.test.ts` in `apps/desktop` of that clone | exit 0, 1 file and 11 cases passed |
| The same run, with the check and `require("electron")` of the clone's `main()` moved to just after `suiteTurn` | exit 1, 4 failed and 7 passed. The case "writes the sentence before it takes the machine's turn, in a run that would take one" received `Error [ERR_MODULE_NOT_FOUND]: Cannot find package 'vitest' imported from <tmp>/apps/desktop/scripts/test-in-electron.mjs` and no line of the slots, as did the other three launcher cases (finding 1) |
| The same moved launcher, with the case's words changed to `--all held` | exit 1, 4 failed and 7 passed. That case received `held starts without the machine's slots: port no port could not be bound (ERR_SOCKET_BAD_PORT).` ahead of the sentence (finding 1's fix) |
| The launcher taken back with `git checkout` in the clone, the case's words kept at `--all held` | exit 0, 1 file and 11 cases passed. The case's words were then taken back with `git checkout`, and the clone holds no change |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/installed-electron.mjs` in the worktree | printed 7 files: `citations.test.ts`, `installed-electron.test.ts`, `launcher-list.test.ts`, `stand-ins.test.ts`, `suite-environment.test.ts`, `suite-turn.test.ts`, `test-failures.test.ts` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree | exited 0, and named no file past the guide that the change grew |
| `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.5.0 --root <the branch worktree> --worktree`, before this record was written | exited 0. It printed that git carries no `trail/gate.md` and no `inspection.md`, and no unclosed fence, open finding or notice at a line of `frame/design.md` |
