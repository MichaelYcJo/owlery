# Review round 1: 1797642892-a-quarantine-case-runs-the-xattr-the-path-finds-first

```aicd
target: 2a742fc75 against origin/release/v0.11.0
```

This is the work item's first round, so no fact is carried from an earlier round: each fact below was read or run at the target. No `agentory/parity.json` is declared, so no parity comparison applies. In this record `<home>` stands for the home folder of the owner's Mac, and `<clone>` for this round's clone of the branch at the target, made in the proofer's scratch folder with `git clone --no-local`, with the worktree's two dependency folders copied in.

## Findings

The round found no defect.

## Confirmations

What matched: the change does what issue #1566 asks. Its *Done when* asks that the case set the attribute with `/usr/bin/xattr` and pass on a Mac whose `PATH` finds another `xattr` first. The three calls of the quarantine case read the constant `XATTR = "/usr/bin/xattr"` (`apps/desktop/test/daemon-files-starts.test.ts:123`, `:133`, `:136`, `:141`), read. On this round's shell, `which -a xattr` printed `<home>/.pyenv/shims/xattr` before `/usr/bin/xattr`. On that `PATH` the file passed at the target, and failed with `expected 64 to be +0` with the constant set back to the bare name, executed (`## Probes`).

What matched: what worked before still works. A spawn by an absolute path does not search the `PATH`, so on a Mac whose `PATH` finds `/usr/bin/xattr` first the case runs the same program as before, read. `/usr/bin/xattr -h` on this Mac lists `-r` for the write and the list and `-p` for the read, executed. The case's assertions, its stand-in app folder and its `it.runIf(process.platform === "darwin")` gate are unchanged in the diff, read.

What matched: the version move is the two files the release's previous move changed. `git show --stat 02071c567`, the move to 0.10.4, changed `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, and the diff changes those two files, executed. `git grep -n -F '0.10.4'` outside `agentory/` and `pnpm-lock.yaml` prints only the 0.10.4 rows of `docs/roadmap.md` and `docs/roadmap.ko.md`, which are history, executed. The clone step's name and its two clone lines match the text `apps/desktop/src/daemon/records-place.ts:110-115` writes for `version` 0.11.0 word for word, read. `git ls-remote origin refs/heads/release/v0.11.0 refs/tags/v0.11.0` printed the branch and no tag, so the step's second clone line fetches the check until the tag stands, executed.

What matched: the tests protect the change. The changed case fails on this Mac where its tool is named by its bare name again (`## Probes`), executed. The diff touches no seam of the row of `skills/verify/SKILL.md` *The narrow command still has to be able to fail* that names seams: it wires in no call a split moves, and it removes, moves or narrows no assertion, read. The break the round ran is that case's own red, which the phase record's `agentic red` line claims, and it confirms that claim.

What matched: the class of the defect, a case that starts a system tool by its bare name, was listed by `git grep -n -E '(spawnSync|execFileSync|execFile|spawn|execSync|exec)\(\s*"[a-z][a-z0-9_-]*"' -- apps/desktop/test apps/desktop/src scripts apps/desktop/scripts`, executed. Besides `xattr` it lists `ps`, `pgrep`, `chflags`, `tar`, `mkfifo`, `chmod`, `ssh-keygen`, `lsappinfo`, `sw_vers`, `footprint`, `xcrun` and `du`. Each flag those calls pass is one the common replacement on a Mac also takes, such as GNU `tar`, `chmod`, `mkfifo` and `du` and Homebrew's `ssh-keygen`, read. The search matches only a literal name, so it is a sample: a start whose command is a variable is not in it. The bare `du` of `apps/desktop/src/daemon/worktree-archive.ts:93` already has issue #1586, executed with `gh issue list`.

The case-candidates line, `gated apps/desktop/test/daemon-files-starts.test.ts:125`, stands: its gate is `process.platform === "darwin"`, and the suite's runs are on macOS, the owner's Mac for a pull request into the release branch and the `unit` jobs of `.github/workflows/check.yml` on `macos-latest` for one into `main`, so a run the repository makes runs the case, and the probe's break shows it fails when its fact breaks.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.11.0` named no file: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, executed. No `One subject:` line is owed.

The changed case calls `xattr` through `spawnSync`, which returns once the program has ended, so the case acts on no program that answers in its own time, and `skills/code-review/when-a-case-acts.md` gives it no reading of when it acts, read.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the typecheck and the repository-wide lint at the target. The crafter's hand-back leaves them to the broad gate, and the suite stays `unverified` here. | the target as a whole | the orchestrator, by its broad run |
| Row S2 on GitHub's hosted `macos-latest` runner: that `/usr/bin/xattr` stands there and the case passes. `check` runs the suite only on a pull request into `main` (`.github/workflows/check.yml:114`), and the row of `gaps.md` `## Not verified` names that run and its reader. | `agentory/threads/1797642892-a-quarantine-case-runs-the-xattr-the-path-finds-first/gaps.md` | the orchestrator of the release, reading `check` of the release's pull request into `main` |
| Row S3 on GitHub: that the run of `owlery-inspection.yml` on this pull request clones the check from `release/v0.11.0` and passes. | `.github/workflows/owlery-inspection.yml:38-44` | the orchestrator, through `agentic pr-wait` once the pull request opens |

## Probes

| Command | Result |
|---|---|
| In `<clone>`, `const XATTR = "xattr";` written in place of the path at `apps/desktop/test/daemon-files-starts.test.ts:123` through the `Edit` tool, then from `<clone>/apps/desktop`, on a `PATH` where `which xattr` printed `<home>/.pyenv/shims/xattr`: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-starts.test.ts` | Exit 1. The quarantine case failed with `AssertionError: expected 64 to be +0`, the write's status, and the file's other case passed: `Tests 1 failed | 1 passed (2)`. |
| The same file restored to the target's line through the `Edit` tool, `git -C <clone> status --porcelain` printing nothing, then the same command on the same `PATH` | Exit 0: `Tests 2 passed (2)`. This run is the break's control, which shows that the failure above came from the bare name and not from the clone. |
