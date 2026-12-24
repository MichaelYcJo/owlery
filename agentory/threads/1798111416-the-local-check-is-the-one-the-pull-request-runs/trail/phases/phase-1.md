# Phase 1: 1798111416-the-local-check-is-the-one-the-pull-request-runs

## What this phase found

For phase 2:

- `scripts/records-check.mjs` exports `recordsCheck(top, base, { inspecting, body }, say)` and `CouldNotRun`. `recordsCheck` gives 0 or 1, and throws a `CouldNotRun` whose message is the one sentence of exit 2. The gate goes on where it catches one. `say` takes the command's own lines, and the check's lines go straight to the standard output. `top` has to be the top of the worktree.
- A signal during the run ends the run's processes, removes its folder and then ends the process that called `recordsCheck`, by that signal. So the gate needs no handling of its own there.
- The repository the cases of `apps/desktop/test/repository-gate.test.ts` build holds no workflow, so the check answers with a `CouldNotRun` there before it reaches the network. A case that needs a check takes the address of the workflow to a repository of its own with git's `url.<base>.insteadOf`, as `apps/desktop/test/records-check.test.ts` does.
- For the changelog, what changed for a reader: before a pull request opens, a person can run `node scripts/records-check.mjs <base>` in Owlery's own repository. It runs the same check of the records that the pull request will meet, names each refusal, and leaves nothing in the worktree. The app changes in nothing.

Departures from the frame, for the framer and the round:

- H1 takes "the first that can be fetched" of the refs. The command takes the first that stands at its address, and an address that does not answer ends the run with exit 2. Passing to the next ref after a call that failed could judge with another copy than the job's, and H2 has 0 and 1 say what the job would do.
- S7 names uncommitted changes under the records root. The command also says in a line of its own where other files are not committed, because the check opens the files a rule's `check:` line names in the worktree (`pr-check/.github/scripts/rules.py`), so such a file passes here and is refused at the pull request.
- S12 stands in `apps/desktop/test/pr-check-folder.test.ts`, whose layer moves from `logic` to `process`, since the case starts Python.

Gaps of the frame filled, for the framer and the round:

- A `HEAD` on no branch ends with exit 2. The check reads the work item from the branch's name, so on no branch it would judge none and exit 0.
- An error Python stopped the check with ends with exit 2 and not 1, though Python exits with 1 for it. Its cause may be this machine, and it names no refusal.
- The check is handed the base's commit and not the name typed, since a name such as `:/text` does not read inside the paths the check asks git for. Its sentences therefore name the commit, and the command's first line gives both.
- The names a git hook sets, such as `GIT_DIR`, are taken out of the environment of every call. With them, the call that chooses the folders of the copy would have chosen them for the person's worktree.

Choices from the `left to the build` rows of `frame/plan.md`:

- Each call that may reach the network ends after 60 s. The value stands in `BOUND_MS`, with the limits outside the repository beside it.
- The copy is a clone of depth 1 whose files are the folder `pr-check/` and the files at the top. On 2026-12-24 it took 2.1 s, where the whole clone took 7.1 s.

The run at the real path, in a clone with GitHub as `origin`, whose `origin/release/next` was set to the base of that day, on the branch name of #1966. At `f7d6de13b66694b2c154a21110fd7b02b54e10a9` the command printed the refusal of run 51555711700, `## Rule changes` does not parse, and exited 1. At `d3c17e23144b0c7599122aa73132aec150578568` it exited 0. `git status --short --ignored` printed nothing after either. A direct run of this phase's `chain_check.py` there added nothing to it, and the same run of the script as #1966 held it left three `__pycache__` folders.

Each mutant of `scripts/records-check.mjs` was seen red. `agentic mutate` gave a verdict on three before its bound of 280 s ran out while the run waited for the machine's slots, so the 19 mutants ran together in one run of the suite, each as a copy of the command that a copy of the case file `test_tmp_<mutant>.test.ts` started. Each file failed at the case that holds what its mutant broke, and the copies are removed:

```
node scripts/test-in-electron.mjs test/test_tmp_
      Tests  42 failed | 243 passed (285)
```

S12's case was seen red against `chain_check.py` as it stood before the phase:

```
agentic red --from 1a85bba85 --timeout 1200 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/pr-check-folder.test.ts" pr-check/skills/code-review/scripts/chain_check.py
agentic red: red (exit 1 with the paths as 1a85bba85 holds them, exit 0 at HEAD 33854404b; 0 of 1 paths did not stand at 1a85bba85, and 0 files of HEAD's were taken out; 6.6s)
```

The suite ran over each file that `node apps/desktop/scripts/tests-reading.mjs` prints for the changed paths but `scripts/suite-reads.mjs`, and over each file that names that module. Every test file reads it through `apps/desktop/test/own-repository.ts`, so the listing for it is the whole suite, which is the broad gate's. The phase adds to its lists the readers that `test/records-check.test.ts` needs and nothing else.
