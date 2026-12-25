# Phase 2: 1798157571-a-repositorys-setup-is-seen-and-asked-about

## What this phase found

### Departures and gaps filled

- **An approval of a command the file no longer holds is refused.** The frame had the settings keep such an approval and compare it with nothing, and had a creation make its work item and keep no approval. The spawn for this phase has the daemon refuse the text where the file moved on, with the new text shown. So `worktree-setup.ts#refuseMovedApproval` refuses the `setRepository` and the `createWorkItem` that approve such a text, and neither sets nor makes anything. The form and the settings then ask their plan again and show the command the file holds now, its box clear. Row S6, H2, H4 and the items of `## Rule changes` in `frame/design.md` were rewritten with it, in both editions. A creation that approves nothing is not refused, and its setup ends as the frame has it.
- **The settings' part is not drawn before the daemon answers the plan**, since only the plan holds the command. The frame's item had it drawn disabled until then, and was rewritten.
- **The form's row in `docs/design.md` names only a command the person approved.** A command the person sets has no place in this part of the work, so the words "or set" were taken out of the item.
- **The paragraph of `docs/product.md` names the places that say a command does not run**, in place of "each other place", and says that a moved-on approval is refused.
- **The screenshots' scene approves its command while it is made**, since two of its work items show a setup that runs, and takes the approval back before the first shot. So the form, the restore dialog and the release dialog draw a command that is not approved, and the view `settings` draws the approved one. `docs/design.md` says so, in both editions. No shot draws the "Setup" section of a command that was not approved: the case of the layer `app` reads its words.

### Choices taken from `left to the build` rows

- *The words of each sentence*: they stand in `view/setup-approval.ts`, `view/restore.ts`, `view/release.ts`, `view/facts.ts` and `setup-command.ts`. A setup that failed for a changed command now says that the repository's settings approve the new one. The new cases stand in `view-setup-approval.test.ts`, `setup-approval-window.test.ts` and the files that already held each view.
- A box's mark is of the command and the folder it was pressed for, so a plan that names another text, or another folder, leaves the box clear. The settings' box follows the approval other clients give or take back until the person presses it. Judged against row S13 and the text's whole-text approval.

### What the later phases need

- The settings' part stands after the settle's box and before the account's menu, and the settings dialog is taller than the window in the shots, so a new part under it is reached by a scroll.
- `user-flow.md` is not drawn yet. The orchestrator has the builder draw it once the rounds end.

### The run on the real path

`setup-approval-window.test.ts` starts the built app on a repository whose main checkout holds a `.worktreesetup`. Return in the form makes a work item and runs nothing. A tick and "Create" run the command, whose line the case reads in the new worktree. The settings then approve the command, and "Run setup again" runs it for the first work item.

The narrow set was the files of the test folder that name the setup, the approval or the dialogs this phase changed, in place of each file the *Verified by* cell's lister prints, since nearly every file imports the protocol. The rest stands in `gaps.md`, for the broad gate.

### The cases shown able to fail

Each unit is new or gains a check, so each was `seen red` by a mutant that takes the check out. The first run of the mutants of `form.ts` left one standing, the plan asked again after a refusal: the case typed the folder anew, whose later plan showed the new command by itself. The case no longer types it, and the run below is the second.

```
agentic mutate apps/desktop/src/renderer/view/setup-approval.ts --replace ' && mark.command === command }' ' }' --replace ' && mark.repo === shown.repo' '' --replace ' || shown.setupCommandFrom !== "unapproved"' '' --replace 'ask.shown && ask.ticked' 'ask.shown' --replace 'setupApproved === undefined || plan' 'plan' --replace 'mark.repo === repository.folder && mark.command === command' 'mark.repo === repository.folder' --replace 'setupApproved === null ? {} : { setupApproved: null }' '{}' --replace 'setupApproved !== null && setupApproved !== command' 'false' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-setup-approval.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-approval
agentic mutate: 8 mutants, 8 red, 0 SURVIVED, 0 with no verdict (31.9s)
```

```
agentic mutate apps/desktop/src/renderer/view/restore.ts --replace 'unapproved(plan) ?' 'false ?' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-restore.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-restore
red: the cases failed against the mutation (exit 1) (3.9s)
```

```
agentic mutate apps/desktop/src/renderer/view/release.ts --replace 'if (unapproved(setup))' 'if (false)' --replace 'unapproved(plan) ?' 'false ?' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-release.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-release
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --replace 'setup.unapproved === true ?' 'false ?' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-facts.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-facts
red: the cases failed against the mutation (exit 1) (3.2s)
```

```
agentic mutate apps/desktop/src/renderer/view/form.ts --replace ' || shown.setupCommandFrom === "unapproved"' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/view-form.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-planline
red: the cases failed against the mutation (exit 1) (3.0s)
```

```
agentic mutate apps/desktop/src/daemon/worktree-setup.ts --replace 'if ((await readSetup(repo)).command !== command) throw' 'if (false) throw' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-daemon
red: the cases failed against the mutation (exit 1) (123.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-creation.ts --replace '    await refuseMovedApproval(await repositoryOf(message.repo), shown);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-creation
red: the cases failed against the mutation (exit 1) (89.7s)
```

```
agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --replace 'await refuseMovedApproval(approving.folder, settings.setupApproved);' '{}' --tests "node scripts/test-in-electron.mjs --bail 1 test/daemon-setup-approval.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-settings
red: the cases failed against the mutation (exit 1) (1108.7s)
```

```
agentic mutate apps/desktop/src/renderer/form.ts --replace '...approvesField(formAsk()), ' '' --replace '  commandMark = null;' '' --replace '    if (approveBox.checked) askPlan();' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-window-form-2
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (505.9s)
```

```
agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --replace '...approvalField(repository, settingsCommandRow(repository)), ' '' --replace 'if (repository && settingsDialog.open) askSettingsPlan(repository);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-window-settings
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (74.6s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --replace 'setupCommandFrom: message.setupCommandFrom, ' '' --replace '    settingsRefused(message.requestId);' '' --tests "node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts" --cwd apps/desktop --timeout 2400 --out <scratch>/mutants-window-plan
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (73.0s)
```

### The search for each fact the change removed or changed

The facts: a repository's command runs where the file still holds the text shown (R1); the settings' approval is kept whatever the file holds; the form's setup line names each command as run; the restore dialog's sentence on the command.

```
git grep -n -e 'person was shown' -e 'were shown' -e 'was shown, so' -e 'after it was shown' -e 'form showed it' -e 'still holds it' -e '사람이 본' -- docs README.md README.ko.md apps/desktop/src
git grep -n -e 'approvesSetup' -e 'setupApproved' -e 'keeps nothing' -e 'keeps no approval' -e 'compares the text' -- apps/desktop/src docs
git grep -l -e 'names the command before the person creates' -e 'Run setup again' -e 'Then runs:' -e 'then runs:' -- docs README.md README.ko.md apps/desktop/src apps/desktop/role-bundle
```

What stays:

- `apps/desktop/src/daemon/leftover-ends.ts`, `request-hold.ts`, `daemon-repositories.ts` "still holds its records", `apps/desktop/src/renderer/keyboard.ts`, `sidebar.ts`, `view/notifications.ts` and `work-item-view.ts` "where that still holds it": each states another subject.
- The places the second search prints for "keeps nothing" in the daemon's other subjects, in `apps/desktop/src/renderer/line-comments.ts`, `docs/architecture.md` and `docs/testing.md`: each states another subject.
- `apps/desktop/src/daemon/repository-file.ts` "Run setup again": it names the press and no condition of the run.
- The places the frame's table of R1 marks `stands`, read again and true.
