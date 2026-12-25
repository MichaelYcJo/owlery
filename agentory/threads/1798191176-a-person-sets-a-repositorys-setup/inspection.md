# Inspection: 1798191176-a-person-sets-a-repositorys-setup

Every run stood in a clone of the inspection's own at the audited commit, `<clone>`, with the installed dependencies copied in. `git -C <clone> status --porcelain` printed nothing before the runs and nothing after them. `<scratch>` is the inspection's scratch folder. Each `--tests` below runs from `apps/desktop`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Whether a command may run, and whose it is said to be, follow the person's command | `trail/phases/phase-1.md` *The cases shown able to fail*, the run `m2` | `agentic mutate apps/desktop/src/daemon/setup-command.ts --cwd apps/desktop` with the claim's two replacements, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/person-setup.test.ts'` | holds: 2 mutants, 2 red |
| A setup reads the person's patterns after the repository's, asks no approval of the person's command, and reads the store again after the copy | `trail/phases/phase-1.md`, the run `m3` | `agentic mutate apps/desktop/src/daemon/worktree-setup.ts --cwd apps/desktop` with the claim's four replacements, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts'` | holds: 4 mutants, 4 red |
| A take of the ready worktree refuses a setup saved while it reads, the keeper follows a save of the person's command, and a switch keeps the command the save leaves | `trail/phases/phase-1.md`, the runs `m4` and `m4b`, the first mutant of which had survived before a case was added | `agentic mutate apps/desktop/src/daemon/ready-worktree.ts --cwd apps/desktop` with three of the claim's replacements, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts'` | holds: 3 mutants, 3 red |
| A plan names the person's command, and carries the repository's own text beside it | `trail/phases/phase-1.md`, the run `m8` | `agentic mutate apps/desktop/src/daemon/daemon-creation.ts --cwd apps/desktop` with the claim's two replacements, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts'` | holds: 2 mutants, 2 red |
| The box that approves the repository's command is clear and takes no press while the person has a command, and a Save then leaves the approval | `trail/phases/phase-2.md` *The cases shown able to fail*, the run `m3` | `agentic mutate apps/desktop/src/renderer/view/setup-approval.ts --cwd apps/desktop` with the claim's two replacements, the first in its text at the audited commit, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts'` | holds: 2 mutants, 2 red |
| In the built app, a Save sends the person's setup, and the settings show the repository's patterns | `trail/phases/phase-2.md`, the run `m9` | `agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop` with the claim's replacements of `ownField` and of `settingsPatternsPart.hidden`, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts'` | holds: 2 mutants, 2 red. The unbroken run before them passed every case of the file, the run on the real path among them. The cases wait for each state before the act or the read that stands on it |
| The label of the approving box counts lines from two on, and characters where a line passes 100 | `trail/rounds/round-1.md` finding 1, its `answer:` | `agentic mutate apps/desktop/src/renderer/view/setup-approval.ts --cwd apps/desktop --replace 'lines.length > 1' 'lines.length > 2' --replace '[...line].length > 100' '[...line].length > 100000' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-setup-approval.test.ts'` | holds: 2 mutants, 2 red |
| Git reads the person's patterns after the repository's as one list, and one that opens with `!` takes a path out | `frame/plan.md` row C2 | `git ls-files --others --ignored --exclude-from=<repository's> --exclude-from=<person's> --directory -z`, then `git check-ignore --stdin -z`, in a repository of the probe's | holds for a path that a pattern of files matched, in a folder git ignores too. Where the repository's pattern names a whole folder, as `config/`, `!config/prod.env` takes nothing out: the folder is copied whole, as the syntax of `.gitignore` has it |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| *Done when* 1, showing: the repository's settings show its setup command and its listed files | `apps/desktop/src/renderer/repository-dialogs.ts#showSettingsCommand`, `apps/desktop/src/renderer/view/repository-setup.ts`, the shot `screenshots/night-watch-dark-settings-setup.png`, and the built-app case at `apps/desktop/test/setup-approval-window.test.ts:147` | holds: both texts stand in the settings, also while the person has a setup of their own |
| *Done when* 1, editing, as part 2 of the owner's comment of 2026-12-25 gives it: a command and patterns of the person's own, which Owlery keeps and never writes into the repository | `apps/desktop/src/daemon/repository-settings.ts#setupOwnSetting`, `apps/desktop/src/daemon/repositories.ts#setRepository`, the same built-app case | holds: a Save keeps both in the daemon's store, and `git status --porcelain` of the main checkout is as it was. The app edits neither file of the repository, which the comment and `docs/architecture.md` *State lives in three places* both say, so the reading cuts nothing the issue as commented asks |
| The comment's part 2: the person's command runs in place of the repository's, and their patterns add to its | `apps/desktop/src/daemon/person-setup.ts#newSetup`, `apps/desktop/src/daemon/worktree-setup.ts#beginSetup` and its callers in `daemon-creation.ts`, `daemon-archive.ts` and `daemon-panes.ts`, and `apps/desktop/src/daemon/ready-worktree.ts` | holds on a creation, a hand-over, a restore, "Run setup again" and a ready worktree |
| *Done when* 2, which the comment's part 1 gives to the first pull request: the person is asked before a repository's committed command first runs | `apps/desktop/src/daemon/setup-command.ts#mayRun`, `beginSetup` and `apps/desktop/src/renderer/view/setup-approval.ts#setupAsk` at the audited commit | holds over both parts: with no command of the person's, a repository's command runs only as approved and shown. The form asks, and no text of a file becomes the person's command |
| The release note | `changelog.md`, each sentence against the code at the audited commit | holds |

## Notes

No note.

```aicd
target: 3946d945ea25b904cbc643005bc4a4815fe34e73 against 49d2504a6e8237b4399d4c0443d55dafe53b35e4
Verdict: cleared
```
