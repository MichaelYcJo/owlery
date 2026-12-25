# Phase 1: 1798157571-a-repositorys-setup-is-seen-and-asked-about

## What this phase found

### The paths that begin a setup

`git grep -n "beginSetup(\|startSetup(\|runReadySetup(" -- apps/desktop/src` at the phase's commit gives the places where a setup's command can start. Each asks the approval through `setup-command.ts`, and each is broken alone in the mutants below.

| Path | Where the approval is asked | Its case |
|---|---|---|
| A creation, from an issue or not | `daemon-creation.ts`, at `beginSetup` | `daemon-setup-approval.test.ts` S1, S2, S3 |
| Each work item of a hand-over from the form | `daemon-creation.ts#handIssuesOver` | `daemon-setup-approval.test.ts` S4 |
| A release's opening, its continue and its take-on | the same method, through `handOverFrom`, which carries no approval of its own | `daemon-releases.test.ts`, the case of #1094. The continue runs the opening's own steps, and no case of its own reads its setup |
| A restore that puts a folder back | `daemon-archive.ts` | `daemon-setup-approval.test.ts` S5 |
| "Run setup again" | `daemon-panes.ts` | `daemon-setup-approval.test.ts` S5 |
| The making of a ready worktree, at the switch, at a refresh and at the daemon's start | `ready-worktree.ts#settle` | `ready-worktree-approval.test.ts` S7, S8 |
| Each start of the ready setup's command, after its wait for the machine's turn and after a run gave its turn up | `ready-worktree.ts#runSetup` | `ready-worktree-approval.test.ts`, the case where the approval is taken back during the wait |
| A creation's take of a ready worktree | `ready-worktree.ts#take` | `ready-worktree-approval.test.ts` S7 |

A resume of a pane, a change of a pane's account and the daemon's own start begin no work item's setup: the start marks a setup it cut as failed, as before.

### Departures and gaps filled

- **An approval of another text is judged before the text the form showed.** Where the person approved a command and the file holds another, the setup says that the command changed since it was approved, whichever text the form showed. Where no command is approved and the file holds another text than the one shown, the setup is failed with the sentence of a file changed after it was shown. So `docs/product.md` says that *the command the form showed* does not run where nothing is approved, and the item of `frame/design.md` `## Rule changes` was rewritten with it, in both editions. Judged against row S3 and the statement of R1 that a file changed after it was shown still gives "Setup failed".
- **A copy that fails with an unapproved command leaves the setup failed**, with `unapproved` beside it, since a failed copy is a failure on its own. Judged against `docs/product.md`, "Setup failed where a copy failed".
- **A creation's approval is kept only where the file holds the text shown** as the daemon takes the message. An approval sent by the settings is kept as sent, as row S6 has it, and a blank one is refused with a sentence.
- **An approval in `repositories.json` that is no text refuses the whole file**, as each other field of the store does. The daemon then sets the file aside, holds no approval and runs nothing. Judged against `docs/architecture.md` *State lives in three places*.
- **The restore's plan says whether its command is approved outside the plan's stamp**, so a restore whose approval changed since is not refused, and it runs the command only where it is approved then.
- **The rules' `check:` lines name the new cases.** The frame's items name no check line. The lines under the three changed paragraphs of `docs/architecture.md` and `docs/product.md` now name `setup-command.test.ts`, `daemon-setup-approval.test.ts`, `daemon-releases.test.ts` and `ready-worktree-approval.test.ts`, in both editions.

- **The phase's run took a part of the files its *Verified by* cell names.** `tests-reading.mjs` over the change lists nearly every test file, since each imports the protocol. The run took the files of the four layers that name the setup, the keeper or the repositories' store, and the built-app files `release-dialog.test.ts` and `menu-dialogs.test.ts`. The rest stands in `gaps.md`, for the broad gate.

### Choices taken from `left to the build` rows

- *The words of each sentence*: the daemon says ".worktreesetup changed since you approved its command, so no command ran." of a setup, and "You have not approved the command .worktreesetup holds, so no worktree is kept ready until you approve it in the repository's settings." of a ready worktree. The new cases stand in `setup-command.test.ts`, `daemon-setup-approval.test.ts` and `ready-worktree-approval.test.ts`, beside those added to the files that already held the subject.
- *Each further place that states a fact*: the documentation comments of `protocol-repository.ts#ReadyState` and of `daemon-panes.ts#startSetup` stated R1's old condition and were rewritten.
- *How the daemon orders an approval that arrives with the creation that adds the repository*: it adds the repository and writes the approval before the first setup begins, and a hand-over does so once, before its first work item.

### What phase 2 needs

- The window sends no approval yet, so at this phase's commit a command of a repository runs in no worktree made from the window. Phases 1 and 2 merge together.
- `createWorkItem` takes `approvesSetup: true`, and `setRepository` takes `setupApproved`, a text or null. `workItemPlan`, `releasePlan` and `restorePlan` carry `setupCommandFrom`, a repository carries `setupApproved`, and a setup carries `unapproved`.
- Two files of the layer `app`, `release-dialog.test.ts` and `menu-dialogs.test.ts`, and the screenshot scene `screenshots-ready.ts` need an approved command. The first two send it through `test/approve-in-app.ts`. No screenshot run was taken in this phase.

### The cases shown able to fail

Each unit is new or gains the check, so each was `seen red` by a mutant that takes the check out. The first run of the mutants of `ready-worktree.ts` and of `worktree-setup.ts` ended without a verdict while another worktree's run held the machine's slots, and the run below is their second. The mutant of the hand-over's keeping in the first command replaced the call with an early return, which breaks more than the check, so the second command over `daemon-creation.ts` takes out the call alone.

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace 'took.taken?.setup ?? (await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => approvedIn(this.store, place.repo)' 'took.taken?.setup ?? (await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => shownCommand(message)' --replace 'const setup = await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => approvedIn(this.store, place.repo)' 'const setup = await beginSetup(place.repo, place.worktree, this.options.now ?? Date.now, shownCommand(message), () => shownCommand(message)' --replace '        this.keepApproval(place.repo, approves);' '' --replace 'this.keepApproval(first.place.repo, given.approves);' 'return [];' --replace 'message.approvesSetup !== true || ' '' --replace 'named?.command === shown ? shown : null' shown --replace ' === true) void this.ready.refresh(repo);' ') return;' --replace '...(repo === null ? {} : commandFrom(this.store, repo, named.command)), ' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-daemon-creation.ts
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (71.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-archive.ts --replace '() => approvedIn(this.store, held.repository.folder)' '() => shownCommand(message)' --replace ', ...commandFrom(this.store, held.repository.folder, planned.setupCommand)' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-daemon-archive.ts
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (31.8s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-panes.ts --replace '() => approvedIn(this.store, held.repository.folder)' '() => shownCommand(message)' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-daemon-panes.ts
red: the cases failed against the mutation (exit 1) (39.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --replace 'if (settings.setupApproved !== undefined && repository !== undefined) void this.ready.refresh(repository.folder);' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-daemon-repositories.ts
red: the cases failed against the mutation (exit 1) (68.4s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-releases.ts --replace '        ...commandFrom(this.uses.store, folder, setup.command),' '' --replace '? message.setupCommand : null, approves: null' '? message.setupCommand : null, approves: typeof message.setupCommand === "string" ? message.setupCommand : null' --replace 'setupCommand: opening.setupCommand, approves: null' 'setupCommand: opening.setupCommand, approves: opening.setupCommand' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-releases.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-daemon-releases.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (186.6s)
```

```
agentic mutate apps/desktop/src/daemon/setup-command.ts --replace 'command === approved' 'command.trim() === approved?.trim()' --replace 'approved === null ? "unapproved" : "changed"' '"unapproved"' --replace 'repository.folder === repo' true --replace 'if (command === null) return {};' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-command.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-setup-command.ts
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (8.3s)
```

```
agentic mutate apps/desktop/src/daemon/repositories.ts --replace '(value.setupApproved === undefined || typeof value.setupApproved === "string")' true --replace 'if (setupApproved === null) delete repository.setupApproved;' 'if (setupApproved === null) return true;' --replace '        ...(setupApproved === undefined ? {} : { setupApproved }),' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-repositories.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (7.0s)
```

```
agentic mutate apps/desktop/src/daemon/repository-settings.ts --replace ' || value.trim() === ""' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/repository-settings.test.ts' --cwd apps/desktop --timeout 280 --out <scratch>/mutants-repository-settings.ts
red: the cases failed against the mutation (exit 1) (2.3s)
```

```
agentic mutate apps/desktop/src/daemon/ready-worktree.ts --replace ' || !this.mayRun(repo, keeping.command)) return null;' ') return null;' --replace '    if (!this.mayRun(repo, keeping.command)) return this.hold(repo, keeping, UNAPPROVED_READY);' '' --replace 'if (!this.mayRun(repo, command)) throw new Error("you have not approved its command.");' '' --replace 'approval === "approved" || approval === "none"' 'approval !== "unapproved"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-approval.test.ts' --cwd apps/desktop --timeout 2400 --out <scratch>/mutants2-ready-worktree.ts
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (190.6s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace '    if (first !== undefined) this.keepApproval(first.place.repo, given.approves);' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts' --cwd apps/desktop --timeout 2400 --out <scratch>/mutants2-daemon-creation.ts
red: the cases failed against the mutation (exit 1) (19.7s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace '  if (approval === "changed") return endedSetup(setup, { exitCode: null, failure: COMMAND_CHANGED_SINCE_APPROVED }, now());' '' --replace '  if (approval === "unapproved") return endedSetup({ ...setup, unapproved: true }, { exitCode: null, failure: null }, now());' '' --replace '  if (named.command !== shown) return endedSetup(setup, { exitCode: null, failure: COMMAND_CHANGED }, now());' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/worktree-setup.test.ts' --cwd apps/desktop --timeout 2400 --out <scratch>/mutants2-worktree-setup.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (37.8s)
```
