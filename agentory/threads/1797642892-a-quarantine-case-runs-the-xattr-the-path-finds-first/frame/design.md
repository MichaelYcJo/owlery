# Design: a quarantine case runs the xattr the PATH finds first (#1566)

## Grounding

The tree as read at `717d653e7`, whose code is the code of the release branch's base, `3bf67c6cd`. The work item's base is `origin/release/v0.11.0`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *`check` on GitHub*, the paragraph opening **A case holds on GitHub's runner as it holds on the owner's Mac** | A case reads no fact of the machine it runs on that its own fact does not name. Which program the `PATH` finds for the name `xattr` is such a fact, so *Scope* item 1 names macOS's own tool by its path, and no policy sentence changes. |
| `docs/roadmap.md` *Releases and the tracker*, the bullet opening **Each release is built on a release branch of its own** | The first pull request of a release moves the version. The release's milestone orders this work item first, so *Scope* item 2 and H1 carry the move. |

In this section and the files beside it, `<home>` stands for the home folder of the owner's Mac, and `<scratch>` for the framer's scratch folder of this work item.

- **G1, what produces the failure.** `executed`: in the shell an agent of this run gets on the owner's Mac, on 2026-12-19, `command -v xattr` printed `<home>/.pyenv/shims/xattr`, and `pyenv which xattr` printed `<home>/.pyenv/versions/3.12.11/bin/xattr`, the `xattr` program of Python's `xattr` package. The `PATH` holds `<home>/.pyenv/shims` before `/usr/bin`. `ls -l /usr/bin/xattr` showed macOS's own tool standing.
- **G2, how the two programs answer the case's three calls.** `executed`: `sh <scratch>/test_tmp_xattr.sh <scratch>/probe1` ran each of the case's three forms on a folder of its own, once through the name `xattr` and once through `/usr/bin/xattr`. Through the name: `-r -w com.apple.quarantine <value> <folder>` exited 64 with `option -r not recognized`, and `-r <folder>` exited 64 the same way. Through `/usr/bin/xattr`: `-r -w` exited 0, `-p com.apple.quarantine <file>` exited 0 and printed the value written, and `-r <folder>` exited 0 and listed the attributes. So the case's write and its list fail through Python's `xattr`, and its read works there only because that form exists in both programs.
- **G3, the case calls the tool by its bare name.** `read`: the quarantine case of `apps/desktop/test/daemon-files-starts.test.ts`, the one that runs only on macOS, starts `xattr` by its bare name three times: to write the attribute on every file of a stand-in app folder (`-r -w`), to read it back from each file (`-p`), and to list the copy's attributes (`-r`). None of the three passes an environment of its own, so each child takes the `PATH` of the suite's process. The file's comment at its top says the attributes are read with macOS's `xattr`.
- **G4, the suite passes the person's `PATH` on.** `read`: `apps/desktop/scripts/test-in-electron.mjs` gives the run the caller's environment, and on macOS it puts at most one folder before the caller's `PATH`, a folder that holds a link to `git` alone. So the program the case runs is the one the person's shell set-up finds first. What produces the failure stands in the repository: the case's bare name. G1 and G2 show the program it then meets.
- **G5, no Node API writes an extended attribute.** `executed`: `node -e "console.log(Object.keys(require('fs')).filter(k=>/xattr/i.test(k)))"` printed `[]` under Node v22.14.0. The case keeps a spawned tool to write and read the attribute.
- **G6, the tree names macOS's own tools by their path.** `read`: `apps/desktop/src/daemon/keep-awake.ts`, `apps/desktop/src/daemon/machine.ts` and `apps/desktop/src/main/update-trust.ts` name `/usr/bin/caffeinate`, `/usr/bin/du`, `/usr/bin/ditto` and `/usr/bin/codesign` by path, and `apps/desktop/test/file-edit.test.ts` starts `/usr/bin/nc` by path.
- **G7, the other tools the suite starts by a bare name.** `executed`: `git grep -nE '(spawnSync|execFileSync|execSync|spawn|execFile)\(\s*"[a-z][a-z0-9_-]*"' -- apps/desktop scripts`, without the lines naming `git`, `gh`, `node`, `pnpm`, `npm`, `npx`, `claude` or `codex`, listed bare starts of `xattr`, `ps`, `pgrep`, `du`, `tar`, `chflags`, `mkfifo`, `chmod`, `sw_vers`, `lsappinfo`, `footprint`, `ssh-keygen`, `sh`, `bash`, `sleep` and `python3`. In the shell of G1, `command -v` found each of them in `/bin` or `/usr/bin` except `python3`, which pyenv's shim answers. The cases that run `python3` pass `PATH: process.env.PATH` on purpose (`read`, `apps/desktop/test/routing-declaration.test.ts` among them). The search matches only a literal name, so it is a sample: a start whose command is a variable is not in it. `xattr` is the one name of the list that the owner's `PATH` finds outside macOS's folders.
- **G8, where the version stands.** `executed`: `git grep -n "0\.10\.4" -- ':!agentory/threads' ':!docs/roadmap*' ':!**/CHANGELOG*'` printed the `version` line of `apps/desktop/package.json` and three lines of `.github/workflows/owlery-inspection.yml`, the step's name and its two clone lines, and nothing else. `executed`: `git show --stat 02071c567`, the squash merge of #1572 that `origin/main` holds, changed those two files for the move to 0.10.4. `read`: `apps/desktop/test/records-place-workflow-text.test.ts` holds this repository's own workflow equal to the text `apps/desktop/src/daemon/records-place.ts` writes for the version in `apps/desktop/package.json`, so the two files move in one commit.
- **G9, the release's number.** `executed`: `gh api repos/MichaelYcJo/owlery/milestones/43 --jq .title` printed `release: 0.11.0` on 2026-12-19, after the owner moved the release from 0.10.5 to 0.11.0 that day, as the milestone's description states. `git ls-remote origin 'refs/heads/release/*'` printed `release/v0.11.0` at `3bf67c6cd` the same day.
- **G10, the file's size.** `executed`: `wc -l` gave 148 lines for `apps/desktop/test/daemon-files-starts.test.ts`. `read`: `scripts/file-sizes.mjs` sets the guide at 800 lines. The change does not bring the file near it.
- **G11, the hosted runner.** `unverified`: that `/usr/bin/xattr` stands on GitHub's `macos-latest` runner, where `check` runs the suite on a pull request into `main` (`read`, `.github/workflows/check.yml`). The tool is part of macOS's system. The orchestrator answers it by reading `check` of the release's pull request into `main`.

## Scope

1. The quarantine case of `apps/desktop/test/daemon-files-starts.test.ts` starts macOS's own tool by its path, `/usr/bin/xattr`, in each of its three calls: the write, the read and the list (G3). Every assertion of the case, and the stand-in app folder it builds, stay as they are. The comment at the file's top holds as it stands. Results: *User scenarios & acceptance* rows S1 and S2.
2. The release's version move, as H1 states it (G8, G9). Result: row S3.

Out of scope:

- **The other tools the suite starts by a bare name** (G7). No failure is reported for any of them, and on the owner's Mac each resolves to macOS's own tool. `python3`, `git` and `gh` are found on the `PATH` on purpose, for the stand-ins and for the runner's Python. A rule over every case would change `docs/testing.md` and many test files, which is more than this issue asks.
- **`apps/desktop/src/daemon/worktree-archive.ts` starts `du` by its bare name**, where `apps/desktop/src/daemon/machine.ts` names `/usr/bin/du`. It is the daemon's code and not a case, and no failure is reported for it.
- **The folder that broad gates of release 0.10.4 put first on the `PATH`.** It stands in no file of the tree: `git grep -n xattr -- ':!agentory/threads'` printed the test file and the release 0.10.4 row of `docs/roadmap.md` and of `docs/roadmap.ko.md`, and nothing else (`executed`). After this work no case needs it, and the orchestrator's broad gate runs without it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 | Given a Mac whose `PATH` finds another `xattr` before `/usr/bin/xattr`, such as Python's (G1), when the suite runs `daemon-files-starts.test.ts`, then the quarantine case passes. | The phase's run on the owner's Mac, in *Phases* of `plan.md` |
| S2 | Given a Mac whose `PATH` finds `/usr/bin/xattr` first, as GitHub's runner does, when the suite runs the file, then the case passes as before. | The same run, and `check` of the release's pull request into `main` (G11) |
| S3 | Given the release's later pull requests, when `owlery-inspection.yml` runs on each, then it clones the check at the release's tag, or at the release's branch until the tag exists, as H1 states. | `apps/desktop/test/records-place-workflow-text.test.ts` |

## User flow

The work changes no flow a user follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `apps/desktop/package.json` holds `"version": "0.11.0"`, the number of milestone 43's title as read on 2026-12-19 (G9). The step of `.github/workflows/owlery-inspection.yml` that clones the check is named `the check, at Owlery 0.11.0`, and clones `--branch v0.11.0`, or else `--branch release/v0.11.0`. The whole file equals the text `apps/desktop/src/daemon/records-place.ts` writes for that version. | GitHub's run of `owlery-inspection.yml` on each later pull request of the release; the case of `apps/desktop/test/records-place-workflow-text.test.ts`; the release's settle and its tag, which read the version file |

## What the daemon could do beyond the issue

- **Tell a case that fails on one machine from a case the change broke.** The daemon keeps every work item's broad gate record and the failed cases of each run. Where one case fails at the same tree in the gates of several work items, as this one did in release 0.10.4, the daemon could say that the case fails on this machine whatever the change, and offer to file it. That is a feature of its own, outside this issue.
- **Name the program a case's bare name found.** A kept failure could carry which program a spawned name resolved to on that machine. That too stands outside this issue.

## Rule changes

- nothing
  why: docs/testing.md already holds that a case reads no fact of the machine its own fact does not name; the work brings one case to it.

## Removes

- nothing
  why: the work changes how the case names its tool and moves the version; it takes no code, case or sentence out of the tree.

Framed 2026-12-19 by framer, before the build.
