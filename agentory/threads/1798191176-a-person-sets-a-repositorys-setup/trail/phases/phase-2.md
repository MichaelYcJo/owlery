# Phase 2: 1798191176-a-person-sets-a-repositorys-setup

## What this phase found

### Departures and gaps filled

- **Scope item 6 and row S11 are the build's.** The last row of `frame/plan.md` *Judgments of the run* asked for them, and they stand in `frame/design.md` with their items of `## Rule changes` in both editions. Two readings were taken there. The two fields that edit the person's setup hold their text as it stands, since a sign put in a field would be saved, and the settings show the signs under them. The patterns a repository names are shown the same way as its command, since a hidden character in one changes which files are copied.
- **The words that say whose command runs reach the ready worktree's row and the restore dialog.** The frame's items for those two rows of `docs/design.md` named the command alone, and each was rewritten with it.
- **The screenshot run gained the view `settings-setup`.** The settings dialog is taller than the window, so the view `settings` does not reach the new fields. The sentence of `docs/design.md` on the scene says what the view draws, in both editions.
- **The box "Keep a worktree ready" takes a tick once a setup is typed**, before it is saved, where neither file names one. One Save then sets the setup and turns keeping on, as H2 has the daemon judge it.

### Choices taken from `left to the build` rows

- *The words of each sentence*: "your setup command" and "the repository's setup command" stand in `view/shown-command.ts#whoseCommand`, which each place reads. The sentences of the two fields stand in `view/repository-setup.ts`.
- *The file each case stands in*: `view-repository-setup.test.ts` for what the window says and sends, and `setup-approval-window.test.ts` for the built app, which already starts the app on a repository with a setup, so no second start is paid.

### What the window does not say

- A work item's "Setup" section names the command and not whose it is, since the setup's record keeps no source and the person's command can change after the run. Row S1 asks for the command there and no more.
- A sign is text, so a file that holds the letters `⟨U+202E⟩` themselves shows the same as one that holds the character. The command then holds something no plain command holds, which is what the sign tells the person.

### The run on the real path

`setup-approval-window.test.ts` starts the built app on a repository whose main checkout holds both files. The settings show both texts, and a Save sets a command of two lines and a pattern. A work item made in the form then holds the output of both lines, the file the repository's pattern names and the one the person's names, and not a third ignored file that neither names. `git status --porcelain` of the main checkout prints the same before the Save, after it and after the creation.

### The search for each fact the change removed or changed

The facts: the command a setup runs is the one `.worktreesetup` holds (R1); the paths copied are those `.worktreeinclude` names (R2); a repository with neither file has no setup (R3); the window says "Then runs:" of a setup's command; a command is shown with nothing changed but the white space at its ends.

```
git grep -n -E -e '(worktreesetup. holds|worktreesetup holds|worktreesetup.이 담은|worktreesetup.의 명령|worktreesetup. still holds|worktreesetup.이 여전히|worktreesetup. held|worktreesetup. changed|worktreesetup changed|worktreesetup.이 바뀌어)' -- docs README.md README.ko.md apps/desktop/src
git grep -n -E -e '(worktreeinclude. names|worktreeinclude names|names in .\.worktreeinclude|pattern of its|include file names|worktreeinclude. matches|worktreeinclude. stands|worktreeinclude.가 가리키는|worktreeinclude.에 적은)' -- docs README.md README.ko.md apps/desktop/src
git grep -n -E -e '(worktreeinclude. nor|worktreeinclude nor|worktreeinclude.도|INCLUDE_FILE. nor|holds neither gets|둘 다 없는 저장소|names no setup|neither setup file|repository names neither)' -- docs README.md README.ko.md apps/desktop/src
git grep -n -E -e '([Tt]hen runs:|names no command|the command \.worktreesetup|setup file)' -- docs README.md README.ko.md apps/desktop/src apps/desktop/role-bundle apps/desktop/test scripts
git grep -n -E -e '(white space at its ends|setup command)' -- docs/testing.md docs/roadmap.md apps/desktop/role-bundle apps/desktop/src/renderer
```

What stays:

- `apps/desktop/src/daemon/person-setup.ts`, `docs/architecture.md`, `docs/product.md`, `docs/architecture.ko.md` and `docs/product.ko.md`: each names a file to say what the person's setup stands in place of or beside.
- `apps/desktop/src/shared/protocol.ts` and `protocol-work-item.ts`: each names the file as one of the two sources.
- `apps/desktop/src/daemon/repository-settings.ts` "A blank text names no command": it is said of an approval.
- `apps/desktop/test/daemon-panes-setup-no-pane.test.ts` "names in a plan the command .worktreesetup holds" and `apps/desktop/test/fixtures/sample-pane.sh`: each is of a repository whose person set nothing.
- The places the searches print for a broad gate's or a check's command, for a setup file of the test configuration, and for a group's or a message's white space: each states another subject.
- The places the frame's tables mark `stands`, read again and true.

### The cases shown able to fail

Each unit is new or gains a condition, so each was `seen red` by a mutant that takes the condition out. The first run of the mutants of `repository-dialogs.ts` left one standing, the field of the command that keeps its text from the last opening. The case gained an opening after a text typed and not saved, and the block before the last is the run with it.

```
agentic mutate apps/desktop/src/renderer/view/shown-command.ts --cwd apps/desktop --replace '\p{C}' '' --replace '\p{Z}' '' --replace '\p{Default_Ignorable_Code_Point}' '' --replace '(?![\n\t ])' '(?![\t ])' --replace '.replace(/^[\n\t ]+|[\n\t ]+$/gu, "")' '.trim()' --replace 'from === "person" ?' 'false ?' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m1
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (10.1s)
```

```
agentic mutate apps/desktop/src/renderer/view/repository-setup.ts --cwd apps/desktop --replace 'plan.repositorySetup === undefined ? plan.setupCommand : plan.repositorySetup.command' plan.setupCommand --replace 'now[key] === opened[key] || ' '' --replace 'isBlank(now[key]) ? null : now[key]' 'now[key]' --replace 'holdsUnseen(text) ?' 'false ?' --replace ' && isBlank(fields.patterns)' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m2
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.7s)
```

```
agentic mutate apps/desktop/src/renderer/view/setup-approval.ts --cwd apps/desktop --replace '  if (holdsCommand(own)) return { shown: true, command, ticked: false, enabled: false, says: REPLACED_SAYS };' '' --replace ' || !row.enabled' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m3
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

```
agentic mutate apps/desktop/src/renderer/view/ready-worktree.ts --cwd apps/desktop --replace ' || holdsSetup(own)' '' --replace ' && !holdsSetup(own)' '' --replace 'shownText(runs)' 'runs.trim()' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m4
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.7s)
```

```
agentic mutate apps/desktop/src/renderer/view/form.ts --cwd apps/desktop --replace 'shownText(shown.setupCommand)' 'shown.setupCommand.trim()' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m5
red: the cases failed against the mutation (exit 1) (2.8s)
```

```
agentic mutate apps/desktop/src/renderer/view/release.ts --cwd apps/desktop --replace 'shownText(setup.setupCommand ?? "")' '(setup.setupCommand ?? "").trim()' --replace ': ${shownText(setup.setupCommand)}' ': ${setup.setupCommand.trim()}' --replace 'approve it: ${shownText(plan.setupCommand)}' 'approve it: ${plan.setupCommand.trim()}' --replace 'whoseCommand(plan.setupCommandFrom)}: ${shownText(plan.setupCommand)}' 'whoseCommand(plan.setupCommandFrom)}: ${plan.setupCommand.trim()}' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m6
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.9s)
```

```
agentic mutate apps/desktop/src/renderer/view/restore.ts --cwd apps/desktop --replace 'null : shownText(plan.setupCommand)' 'null : plan.setupCommand' --replace 'whoseCommand(plan.setupCommandFrom)' '"the command"' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts test/view-restore.test.ts' --out <scratch>/m7
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.1s)
```

```
agentic mutate apps/desktop/src/renderer/view/facts.ts --cwd apps/desktop --replace 'shownText(setup.command)' 'setup.command.trim()' --tests 'node scripts/test-in-electron.mjs --bail 1 test/view-repository-setup.test.ts' --out <scratch>/m8
red: the cases failed against the mutation (exit 1) (2.8s)
```

```
agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop --replace '...ownField(ownOpened, ownNow()), ' '' --replace 'commandRow(repository, settingsPlan, settingsMark, ownNow())' 'commandRow(repository, settingsPlan, settingsMark)' --replace '  settingsCommand.disabled = !row.enabled;' '' --replace '  settingsOwnCommand.value = own?.command ?? "";' '' --replace '  settingsPatternsPart.hidden = ownOpened === null || patterns === null;' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts' --out <scratch>/m9
agentic mutate: 5 mutants, 4 red, 1 SURVIVED, 0 with no verdict (93.1s)
```

```
agentic mutate apps/desktop/src/renderer/renderer.ts --cwd apps/desktop --replace 'repositorySetup: message.repositorySetup, ' '' --tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts' --out <scratch>/m10
red: the cases failed against the mutation (exit 1) (11.0s)
```

```
agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop --replace '  settingsOwnCommand.value = own?.command ?? "";' '' --replace '  settingsOwnPatterns.value = own?.patterns ?? "";' '' --replace 'shownText(row.command)' 'row.command.trim()' --tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts' --out <scratch>/m11
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (53.6s)
```

```
agentic mutate apps/desktop/src/renderer/form.ts --cwd apps/desktop --replace 'shownText(asked.command)' 'asked.command.trim()' --tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts' --out <scratch>/m12
red: the cases failed against the mutation (exit 1) (86.8s)
```
