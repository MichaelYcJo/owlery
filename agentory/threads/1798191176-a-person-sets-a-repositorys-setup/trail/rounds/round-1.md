# Review round 1: 1798191176-a-person-sets-a-repositorys-setup

```aicd
target: 17bfc9658 against origin/release/next
```

This is the first round, so it carries no fact from an earlier record. In the commands below, `<root>` is the repository's top, and `<scratch>` is the round's scratch folder, which holds a clone of the branch at the target with the installed dependencies copied in. Every run of the round ran in that clone.

## Findings

### 1. The form's box approves a repository's command whose last lines stand below what the window shows, with no sign that more follows

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/form.ts:248`, `apps/desktop/src/renderer/view/shown-command.ts:24`, `apps/desktop/src/renderer/index.html:1519`, `docs/design.md:529`, `docs/design.ko.md:529`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` from `apps/desktop`, the case P1 of `## Probes`
```

Why it matters: a person can tick "Run this repository's setup command" and press "Create" while the part of the command that does the harm is out of view, so they approve a text they did not read. The approval then stands for every later worktree of the repository.

The probe wrote a `.worktreesetup` of one line, 80 empty lines and a last line, and opened the "New work item" form in the built app, in a window of 1440 by 900. The dialog showed the rows from 16 to 884 of its 2046 and stood at its top. The box stood at 367, the command's first line at 390, and "Create", which keeps its place at the dialog's foot, at 836. The command's last line stood at 1619 and the sentence under the command at 1641, both below the 884 the dialog shows. Nothing in view says the text goes on: the label of the box names no length, and a scroll bar is drawn only where the person's system setting draws one at rest.

`shown-command.ts#shownText` drops the line breaks at the text's ends and keeps those inside it, as row S11 of `frame/design.md` has it, so the frame did not foresee this and the build named it as left. The work's `changelog.md` says of the shown text "So the command you approve is the one you read", which this command contradicts. The settings are not open to it: there the box stands under the command (`index.html:1621`), so a person who reaches the box has passed every line. A run of lines that are not empty reaches the same place in the form, so a sign for empty lines alone would not close it.

The smallest sign that holds for every such text is the count of the lines, said in the label of the box, since the label is the one text that is in view whenever the box takes a press. The fix adds the count where the shown text holds more than one line:

```ts
// apps/desktop/src/renderer/view/shown-command.ts
/** How many lines a setup's text holds as the window shows it, which a box that approves the text says where the text may reach past what the window shows. */
export function shownLines(text: string): number {
  return shownText(text).split("\n").length;
}

// apps/desktop/src/renderer/form.ts, in showAsk, after the command is drawn
const lines = shownLines(asked.command);
approveWords.textContent = lines > 1 ? `Run this repository's setup command, of ${lines} lines` : "Run this repository's setup command"; // NAME NOT IN TREE: approveWords, a span around the label's words at index.html:1519
```

The fix also owes the row "The setup's choice of the "New work item" form" of `docs/design.md` and of `docs/design.ko.md`, which states the label's words, a case of `apps/desktop/test/view-repository-setup.test.ts` for `shownLines`, and a case of `apps/desktop/test/setup-approval-window.test.ts` that reads the label over a command of several lines. It assumes nothing of the operating system.

```aicd
verdict: fixed 425ecbe53
answer: Holds. The box's label now adds how long the command is, in the form and in the settings, from one place, `view/setup-approval.ts#commandRow`, whose field `length` both draw. It counts the lines of the text as `shown-command.ts#shownText` draws it, blank ones inside it too and none at its ends, where there is more than one: ", of 82 lines". The other state the prompt asked to weigh, one line so long that it wraps past the window, is real, since `.setup-text` wraps anywhere, and lines pushed out sideways are not, for the same reason. So the label also says the characters of the whole text where a line holds more than 100, a bound the builder chose, a line that the dialog wraps: ", of 5,000 characters", or ", of 2 lines and 5,007 characters". The settings say it too, since the start of a long command can stand above the window there. The paste-ready fix was not applied as written: it left out the long line and the settings, and its function `shownLines` is a unit the frame does not name, so the count stands in the body of `commandRow`, which `setupAsk` now reads. Both editions of `docs/design.md` state it in "A setup's text", and the rows of the two boxes cite that row, with an item of `frame/design.md` `## Rule changes` for each. `changelog.md` says it. Cases: two in `test/view-setup-approval.test.ts`, red under six breaks of the count, its trimming, both sides of the bound, the character count and the form's reading, and the two labels in `test/setup-approval-window.test.ts`, each red with its drawing line taken out. No mutant survived.
```

### 2. No case fails where the settings stop handing the typed setup to the row that keeps a worktree ready

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/repository-dialogs.ts:94`, `apps/desktop/src/renderer/repository-dialogs.ts:202`, `apps/desktop/test/menu-dialogs.test.ts`
evidence: executed `agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop --replace 'keepReadyField(repository, settingsReady.checked, settingsPlan, ownNow())' 'keepReadyField(repository, settingsReady.checked, settingsPlan)' --replace 'readyRow(repository, settingsPlan, Date.now(), ownNow())' 'readyRow(repository, settingsPlan, Date.now())' --tests 'node scripts/test-in-electron.mjs --bail 1 test/menu-dialogs.test.ts test/dialog-keeps-place.test.ts test/view-repository-setup.test.ts test/view-ready-worktree.test.ts' --timeout 500 --out <scratch>/b7`
```

Why it matters: the build made the box "Keep a worktree ready" take a tick once a setup is typed and not yet saved, in a repository whose main checkout holds neither file, so that one "Save" sets the setup and turns keeping on (`trail/phases/phase-2.md`, *Departures and gaps filled*). The two calls that hand the dialog's fields to `view/ready-worktree.ts#readyRow` and `#keepReadyField` are what make it so. With the first call broken, the box takes the tick and "Save" keeps the setup and sends no switch, so the person reads a ticked box that turned nothing on. With the second broken, the box takes no tick.

Both breaks survived the cases above, and the same two survived `test/setup-approval-window.test.ts`. The cases of `view-repository-setup.test.ts` hold the two functions, and no case draws the dialog over a repository with no setup file. The probe is a sample of the cases that could hold the wiring: it ran the four files that read the dialog or the two functions.

The case belongs in `apps/desktop/test/menu-dialogs.test.ts`, beside its cases of the row, on a repository whose main checkout holds neither file:

```ts
it("takes a tick to keep a worktree ready once a setup of the person's own is typed, and one Save sets the setup and turns keeping on (S6)", async () => {
  await openSettingsOf(bare); // NAME NOT IN TREE: openSettingsOf and bare, the settings of a repository with neither .worktreeinclude nor .worktreesetup
  await app.until(`document.getElementById("settings-ready").disabled && document.getElementById("settings-ready-says").textContent === ${JSON.stringify(READY_NO_SETUP_SAYS)}`, "the box off with no setup");
  await value(`(() => { const field = document.getElementById("settings-own-command"); field.value = "make mine"; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
  await app.until(`!document.getElementById("settings-ready").disabled`, "the box taking a tick");
  await app.click("#settings-ready");
  await app.click("#settings-submit");
  await app.until(`!document.getElementById("settings-dialog").open`, "the settings closed");
  // The daemon's list then holds the setup and the switch with the command the save left.
  expect(await listed(bare)).toMatchObject({ setupOwn: { command: "make mine" }, readyWorktree: { command: "make mine" } }); // NAME NOT IN TREE: listed, the repository as the daemon's lists hold it
});
```

```aicd
verdict: fixed ba47d238f
answer: Holds. Two cases stand in `test/menu-dialogs.test.ts`, over the repository `second`, whose main checkout holds neither file at that point. One types a command, sees the box that keeps a worktree ready take a press, empties the field and sees it off again. The other types a command, ticks the box, and reads after one Save the kept command, the ticked box and the ready worktree in git's list, then turns both off in one Save and reads the worktree gone. Under the finding's two breaks, run apart with `agentic mutate`, the first case failed where `readyRow` lost the typed setup, on the box still off, and the second where `keepReadyField` lost it, on "the window never showed the setup kept and keeping on". No mutant survived, and no code changed.
```

## Confirmations

What matched: whether the change does what the issue asks. The issue's first *Done when* item, as the owner's comment of 2026-12-25 on the issue gives its build, is kept: the settings show the texts of both files (`apps/desktop/src/renderer/repository-dialogs.ts:122`, from `workItemPlan.repositorySetup`), edit a command and patterns of the person's own, and the daemon keeps them in its store and writes neither file. The built-app case `apps/desktop/test/setup-approval-window.test.ts:147` holds it, and failed under the third break of the run `<scratch>/b6`. The second item, which the base holds, still stands: a repository's command runs only as approved wherever the person set no command (`apps/desktop/src/daemon/setup-command.ts:52`, `apps/desktop/src/daemon/worktree-setup.ts:427`).

What matched: which command runs on every path. The round listed each caller of `beginSetup`, `copyIncluded`, `includedPaths`, `readSetup`, `filesNow`, `madeFromNow` and `planRestore` with `git grep`, and each reads the person's setup from the store: a creation, each work item of a hand-over, a release's plan, a restore and its plan, "Run setup again" and the keeper of ready worktrees. A command runs only where it is the text the press showed, and it is the person's own or the approved one. No text of a file becomes the person's command: only `setRepository.setupOwn` sets it (`apps/desktop/src/daemon/daemon-repositories.ts:165`). Breaking the store's read on each path failed a case, as the rows of `## Probes` say.

What matched: whether what worked before still works. With no command of the person's, `setup-command.ts#mayRun` and the approval in `worktree-setup.ts#beginSetup` decide as the base did, and `test/ready-worktree-approval.test.ts` failed where the keeper's check at the command's start was taken out.

What matched: the patterns. The probe P2 handed git patterns that name a path above the repository, an absolute path outside it and a link whose target stands outside it. Git listed only ignored paths inside the main checkout, the link was copied as a link, a file that already stood in the worktree kept its text, the main checkout's `git status --porcelain` printed what it printed before, and no folder of the patterns' file was left in the temporary folder.

What matched: a store and a keeper's file across builds. The base's `apps/desktop/src/daemon/unknown-fields.ts` writes back a repository's field it does not know, and its keeper compares the kept command with the file's, so a ready worktree that ran the person's command is held there and taken by no creation. A ready worktree's reading written without `own` differs from one with it (`apps/desktop/src/daemon/ready-made-from.ts:110`), so it is made again after the upgrade. Read, not run.

What matched: a daemon that stops between the store's write and the keeper's. The store is written first (`apps/desktop/src/daemon/ready-worktree.ts:260`), and a keeper that starts with the old command holds the ready worktree and gives it to no creation, which `test/ready-worktree-person.test.ts:70` holds. A "Save" with the box ticked then sends the switch again.

What matched: both editions of each changed policy document. The probe `test_tmp_rule_changes.py` read each item of `frame/design.md` `## Rule changes`: the `to:` text of each of the 44 items it read stands in its file.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of repositories and their work items, and the change adds one field of a repository with its read and its write, whose meaning stands in `person-setup.ts`.

One subject: `apps/desktop/src/renderer/index.html` holds the window's one page, its markup and its styles, and the change adds the fields of one part of the settings dialog.

One subject: `apps/desktop/test/daemon-releases.test.ts` holds the cases of the releases' subject of the daemon, and the change adds the person's command to its case of a release's plan.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of the store of repositories, and the change adds the case of the field `setupOwn`.

One subject: `apps/desktop/test/screenshots-views.ts` holds the views the screenshot run draws, and the change adds the view `settings-setup`.

The lines of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, each judged:

- `paired bodies 15 tokens`, `test/setup-again.test.ts:36`: the case stands. It pins the sentence a refused run again says, and the bodies paired with it share only the form of one comparison.
- `paired bodies 28 tokens`, `test/view-repository-setup.test.ts:46`: the case stands. It pins which characters `shownText` drops at a text's ends, a fact none of the paired cases holds.
- `paired titles`, `test/person-setup.test.ts:51` with `test/setup-command.test.ts:25`: both stand. One reads the person's setup of a repository and the other its approval, through two functions.
- `paired titles`, `test/ready-worktree-approval.test.ts:49` with `test/ready-worktree-person.test.ts:111`: both stand. One guard refuses the start, and the two cases reach it by the two branches of `mayRun`, an approval taken back and a command of the person's saved.
- `unasserted`, `test/setup-approval-window.test.ts:195`: the case stands. Its assertions are the waits of its helper `says`, which fail the case where the window does not come to show the text.
- `unreached export`, `test/screenshots.ts:13`, `VIEWS`: it stands. The file's own `View`, `LAST_VIEWS` and list of shots read it, and the change added one view to it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck, which `gaps.md` labels as not verified and gives to the broad run. The label is honest: the round ran only its probes and breaks | `gaps.md` *Not verified* | the orchestrator, in its broad run |
| Whether a person's system draws a scroll bar in the form of finding 1 while the dialog rests. The probe measured places and no drawing | `apps/desktop/src/renderer/index.html:921` | the orchestrator, where it judges finding 1 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` from `apps/desktop`, case P1 | In the built app, over a `.worktreesetup` of 82 lines of which 80 are empty: window 1440 by 900, dialog shown from 16 to 884, scrolled to 0 of 2046, box at 367, the command's first line at 390, its last line at 1619, the sentence under it at 1641, "Create" at 836 |
| The same run, case P2 | `includedPaths` listed `a.env`, `held.env` and `link-out` for patterns that also named `../outside.txt`, `/../outside.txt` and the outside file's absolute path. `copyIncluded` copied `a.env` and `link-out`, the link as a link. `held.env` kept the worktree's text. No `owlery-patterns-` folder stood in the temporary folder before or after |
| `python3 <scratch>/test_tmp_rule_changes.py <root>` | 44 items read. Each `to:` text stands in its file. Three `from:` texts stand too, each as a part of its own `to:` text |
| `agentic mutate apps/desktop/src/daemon/ready-worktree.ts --cwd apps/desktop --replace 'const named = newSetup(files, own);' 'const named = newSetup(files, { command: null, patterns: own.patterns });' --replace 'if (!this.mayRun(repo, command)) throw new Error("its command is not one you approved or set.");' '' --replace 'if (named.unread === null && !named.includes && named.command === null) throw new Error(noSetupSays(repo));' 'if (named.unread === null && !named.includes && named.command === null) { save?.set(); throw new Error(noSetupSays(repo)); }' --tests 'node scripts/test-in-electron.mjs --bail 1 test/ready-worktree-person.test.ts test/ready-worktree-approval.test.ts' --out <scratch>/b1` | Three red. The first failed `ready-worktree-person.test.ts` "runs the person's command with no approval", the second `ready-worktree-approval.test.ts` "starts nothing at the command's turn where the approval was taken back", the third `ready-worktree-person.test.ts` "writes the rest of a save before it keeps the switch" |
| `agentic mutate apps/desktop/src/daemon/daemon-panes.ts --cwd apps/desktop --replace 'shownCommand(message), () => keptIn(this.store, held.repository.folder)' 'shownCommand(message), () => ({ ...keptIn(this.store, held.repository.folder), own: { command: null, patterns: null } })' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts' --out <scratch>/b2` | Red: "runs the person's command in each work item of a hand-over, at a restore, whose plan and stamp hold it, and in a setup run again" |
| The same replacement in `apps/desktop/src/daemon/daemon-archive.ts`, `--out <scratch>/b3` | Red: the same case |
| The same replacement of `() => keptIn(this.store, place.repo)` in each of the two calls of `beginSetup` in `apps/desktop/src/daemon/daemon-creation.ts`, `--out <scratch>/b4` | Two red. The hand-over's call failed the case above, and the creation's "runs the person's command in place of the repository's under no approval" |
| `agentic mutate apps/desktop/src/daemon/daemon-repositories.ts --cwd apps/desktop --replace 'own: changedPersonSetup(ownBefore, settings.setupOwn), set: write' 'own: ownBefore, set: write' --tests 'node scripts/test-in-electron.mjs --bail 1 test/daemon-person-setup.test.ts' --out <scratch>/b5` | Red: "judges a switch of the ready worktree by the setup the same save leaves" |
| `agentic mutate apps/desktop/src/renderer/repository-dialogs.ts --cwd apps/desktop` with the two replacements of finding 2 and a third that empties the body of the fields' `input` listener, `--tests 'node scripts/test-in-electron.mjs --bail 1 test/setup-approval-window.test.ts' --timeout 400 --out <scratch>/b6` | The two of finding 2 survived. The third was red: "shows both files in the settings, takes a command and patterns of the person's own there" |
| The command on finding 2's `evidence:` line, `--out <scratch>/b7` | Both survived: no case failed |
| The three searches of `frame/design.md` `## Statements of a rewritten fact`, R1, R2 and R3, run at the target from `<root>` | 23, 8 and 11 lines. Each line the round read states the fact as the work leaves it: none says that a setup's command is the file's alone, that the copied paths are the file's alone, or that a repository with neither file has no setup |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` from `<root>` | The five files of the `One subject:` lines above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` from `<root>` | The six lines judged under `## Confirmations` |
