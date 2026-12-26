# Design: a keep-out line that matches nothing says so (#2036)

The tree as read at `060c452a2`.

## Scope

The words of this frame: the **person's patterns** are the text of "Your files to copy" in a repository's settings, and the **repository's patterns** are the text of `.worktreeinclude`. A line of the person's patterns that opens with `!` is a **leave-out line**. Each other line that is neither blank nor a comment is a **take-in line**. An **idle line** is a line of the person's patterns that does nothing now:

- a leave-out line is idle where no path it matches is kept out: each path it matches, or stands below one it matches, is copied all the same, or none stands among what the texts name to copy;
- a take-in line is idle where it names nothing that git ignores.

In:

1. **The daemon says which of the person's lines are idle.** This is a new subject in a module of its own, `apps/desktop/src/daemon/idle-patterns.ts`. Git says what each line matches, asked as `apps/desktop/src/daemon/included-paths.ts` asks it, and that file stays the one place that reads which paths a new worktree gets. Rows S1 to S8.
2. **A Save that sets the person's patterns is answered with the idle lines (H1).** The Save is stored first, as today, and the reading follows it. Rows S1, S9 to S12.
3. **The repository's settings stay open at such an answer and show its text**, in the place where the dialog shows a refusal. Rows S1, S2 and S9.
4. **A work item's setup keeps the leave-out lines that were idle when its files were copied (H3), and its view says them** in the section "Setup", above the copied paths. It holds for each way to a setup: a creation, a restore, a setup run again, and a worktree that the repository kept ready, whose lines are read as a work item takes it. The words stand in `apps/desktop/src/renderer/view/facts.ts`, which holds the section's words today. Rows S13 to S18.
5. **The documents and both READMEs say it**: `## Rule changes`, and the paragraph of `README.md` and `README.ko.md` that describes "Your files to copy".
6. **The screenshot run draws both texts** in views it has already: the settings in `settings-setup`, whose scene stands as before once the view is left, and the section "Setup" in `setup-failed`, whose work item the run stores with its setup.

Out:

- **Refusing the Save.** A line for a file that does not exist yet is one a person may keep.
- **The state of a setup and the line of its work item.** An idle line fails no setup. The view alone says it.
- **Taking a file out of a worktree that has it.** It is the work item's own copy, as #2033 decided. The view says that it stays.
- **The repository's own patterns.** Other tools read `.worktreeinclude` too, and the person's settings do not write it.
- **Reading a line in another way than git does**, such as `?` for one Korean letter or a space before the `!`. The person is told of the line instead.

### Cases left out

| The issue's words | Case left out | What the tree gives in it once the work is built | Why it is left out | What handling it would take | Decision |
|---|---|---|---|---|---|
| "a space before the `!`, which makes the line one that adds" | Such a line saved under an earlier build, in patterns no Save has changed since | A new worktree gets the file, and the view does not name the line, since git reads it as a take-in line and H3 holds leave-out lines alone. The next Save that changes the patterns names it | Only an entry that an earlier build stored leads there: from this build on, the Save that stores such a line names it (S3) | H3 holding each idle line, and the view naming a take-in line that copies nothing, such as `.env` in a fresh clone, at each work item | deferred 2026-12-27, nothing owed: only an entry an earlier build stored leads there, and from this build on the Save names such a line |
| "to keep a secret out of new worktrees" | A line that keeps out some file and not the one the person meant, such as `!config/비*.env` beside a secret named otherwise | The settings close, and the file is copied | Owlery knows what a line matches and not what the person meant | A list, in the settings, of the paths the lines keep out | deferred 2026-12-27, #2006: the line did something, and what the person meant instead stands nowhere Owlery can read |

## User scenarios & acceptance *(mandatory)*

In S1 to S7 git ignores `config/` whole, `.worktreeinclude` names `config/`, and `config/prod.env` stands.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. A mistyped path | Given the settings are open, when the person saves `!config/prdo.env`, then the patterns are stored, the settings stay open, and their text says that the settings are saved, holds that line as the person wrote it, and says that it does nothing now, that a file it was meant to keep out may be copied into new worktrees, and that it can stay for a file that does not exist yet | The run on the real path of `frame/plan.md`; a case that reads the idle lines with git |
| S2. The next press | Given S1, when the person corrects the line and presses "Save", then the correction is stored and the settings close. When the person changes nothing and presses "Save", or presses "Cancel", then the settings close and what was saved stays. A Save after S1 sends what the person changed since S1's Save, so a field set back to what it held at the opening is stored too | The run on the real path, for the correction and for a Save with nothing changed; a case of the window for the field set back |
| S3. A space before the `!` | Given ` !config/prod.env`, then the line is idle, since git reads it as one that adds, and the text lets the person see the space | A case that reads the idle lines with git |
| S4. A wildcard for one Korean letter | Given `config/비밀.env`, then `!config/비?.env` and `!config/비[밀번].env` are idle, and `!config/비*.env` is not | The same |
| S5. A capital letter outside ASCII | Given `config/ét.env` in a repository where git ignores case, then `!config/Ét.env` is idle, and `!config/PROD.env` is not | The same |
| S6. A slash after a link | Given `config/sec`, a link to a folder, then `!config/sec/` is idle, and `!config/sec` is not | The same |
| S7. Lines that act on one path | Given `!config/` and `!config/prod.env` in either order, then neither is idle. Given `!config/prod.env` and a later `config/`, then the first is idle, since the file is copied. Given `!config/` and a later `config/dev.env`, then neither is idle | The same |
| S8. A take-in line, a blank line and a comment | Given a line that names a file git tracks, or one git does not ignore, or nothing that stands, then it is idle. A line that names what the repository's patterns name already is not. A blank line and a comment never are, and `!` alone is | The same |
| S9. No idle line | Given that each line does something, or the Save clears the patterns or leaves them as they were, then the settings close with no word, as today. Where the person changed a field between the press and the answer, the settings stay open, say that they are saved as they were at the press, and save the change at the next press | A case of a running daemon that reads the answer, the cases of the settings that stand, and a case of the window that changes fields over a held Save |
| S10. Git or a folder cannot be read | Given that the lines cannot be read, then the Save stands, the settings stay open, and their text says that the settings are saved, that Owlery could not tell what the patterns name, and why. The Save is not reported as failed | A case that has git fail |
| S11. The dialog, the window or the daemon goes before the answer | Given that the person closes the settings while the daemon reads, then the Save stands and the status line shows the text. Given that the window or the daemon ends meanwhile, then the Save stands, and the lines are told of at the next Save that changes the patterns, and an idle leave-out line in each work item made from then on (S13) | A case of the window for the closed settings; for the end, the Save is stored before the reading (S1's case) |
| S12. An earlier build on either side | Given a window of an earlier build, then its settings close and its status line shows the text. Given a daemon of an earlier build, then the settings close with no word | The case of a running daemon that reads H1; a case of the window for an answer with no text |
| S13. A line that became idle after its Save | Given that `!config/prod.env` kept its file out at its Save, and the file is `config/production.env` now, when a work item is created, by a person or by the daemon, then its view holds that line under "Setup" and says that it kept nothing out, that a file it was meant to keep out may have been copied into this worktree, and that correcting the line takes nothing out of this worktree. The copied paths stand in the list as today. The same holds for a line saved under an earlier build, and for one the person kept at S1 | A case of a running daemon that renames the file between the Save and the creation and reads H3; a case that reads the section's words; the run on the real path of `frame/plan.md`, for a line kept at S1 |
| S14. A setup with no idle leave-out line | Given that each leave-out line keeps something out, or none stands, then the section reads as today, also where a take-in line is idle | The cases of the section that stand, and a case of a running daemon |
| S15. The setup's state | Given S13, then the setup's state, its failure and the words of the work item's line are what they are without the idle line | The case of S13 |
| S16. A worktree kept ready | Given a repository that keeps a worktree ready, when a work item takes it, then its view names the lines that are idle at the take. So a line whose file came to stand after the worktree was made, and was kept out, is not named, and one that was idle all along is | A case of the keeper of ready worktrees for each |
| S17. A restore, and a setup run again | Given either, then the section names the lines idle at that copy, in place of those it named before | A case of a running daemon for the setup run again; the restore begins its setup by the same call (`frame/grounding.md` F11) |
| S18. A failure, and an earlier build | Given that the paths to copy cannot be read, then the setup fails with why and names no line, as today. Given a setup that an earlier build stored, or a daemon or a window of an earlier build, then the section reads as it does today | The cases of the setup that stand; a case that reads a stored setup without the field |

## User flow

A person who saves a repository's settings with an idle line now meets the settings still open, with a text to read and a choice to correct the line or to close. A person who creates a work item while a leave-out line is idle meets the line in the work item's view, and corrects it in the settings. The work changes both flows and owes `user-flow.md`, which draws them as one: the line meets the person at the Save, and again at each work item while it stays idle.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The `done` that answers a `setRepository` carries `said`, the optional text that message has already, where the message set `setupOwn.patterns` to a text and a line of it is idle, or the lines could not be read. It holds one text for a person: that the settings are saved, then each idle line in the order the person wrote them, without its line end, or why the lines could not be read. It is absent too where a later Save stored other patterns before the lines of this one were read. In every other case `said` is absent. A refused `setRepository` is an `error`, as today, and reads no line | The window of this build, for its settings and its status line, and the window of an earlier build, for its status line |
| H2 | `apps/desktop/src/daemon/idle-patterns.ts` gives, for a repository and the person's patterns, the idle lines in the order the person wrote them, each as written without its line end and with whether it is a leave-out line, or why they could not be read | Phase 2 |
| H3 | `WorktreeSetup` gains the optional field `idleKeepOuts`, a list of texts: the leave-out lines that were idle at the reading of the setup's copy, or at the take of a worktree kept ready, in the order the person wrote them, each as written without its line end. It is absent where there is none, where the paths could not be read, and from an earlier build. A stored setup whose field is no list of texts is read as every setup with a field of a wrong form is today | The window, for the section "Setup". A window of an earlier build shows the setup without the lines. A daemon of an earlier build that reads the store takes the setup without them |

## Rule changes

| Rule | Document |
|---|---|
| A Save of the person's patterns is stored, and its answer names each of their lines that does nothing now, as git reads the lines. The setup kept with a work item holds the lines that start with `!` and kept nothing out at its copy, or at the take of a worktree kept ready | `docs/architecture.md` *State lives in three places*, and `docs/architecture.ko.md` *상태는 세 곳에 둡니다* |
| A person who saves a line that does nothing now is told so in the settings, with the line, and can correct it or keep it. A work item's view names each line that starts with `!` and kept nothing out of its worktree | `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, and `docs/product.ko.md` *바탕: 작업함, Owl Chain, 검수 시트, 그리고 불러 쓰는 터미널* |
| The repository's settings stay open after a Save that the daemon answers with a text, and show the text in the place of a refusal. They also stay open where the person changed a field between the press and the answer, and say so there, in the row "The setup of your own of a repository's settings" | `docs/design.md` *Components and their states*, and `docs/design.ko.md` *부분과 그 상태* |
| The section "Setup" of a work item's view names the lines that start with `!` and kept nothing out, above the copied paths and in the form of the section's own sentence, each line shown as the row "A setup's text" has it, with the spaces and tabs at its ends | `docs/design.md` *Components and their states*, and `docs/design.ko.md` *부분과 그 상태* |

## Statements of a rewritten fact

### R1 what the `done` of a dialog's request says, and that it closes the dialog

*Scope* items 2 and 3, and H1.

```
git grep -n -E '`said` is set where|`done` closes the dialog, and a refusal|What git left of it is said here|its `done` closes|closes it where it changed nothing' -- apps docs README.md README.ko.md
git grep -n -E 'type: "setRepository"|a client.s `setRepository`, and answers it' -- apps/desktop/src
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol.ts`, "Answers a request that was carried out and has no other answer" | `rewritten` |
| `apps/desktop/src/shared/protocol.ts`, "Sets on a repository what a person sets", whose last sentence says that the daemon answers with `done` | `rewritten` |
| `apps/desktop/src/daemon/daemon-repositories.ts`, "Sets a repository's name, icon, base, account" | `rewritten` |
| `apps/desktop/src/renderer/dialog.ts`, "Takes the daemon's answer to a dialog's request" | `rewritten` |
| `apps/desktop/src/renderer/renderer.ts`, "What the request changed arrives in the `inbox` that follows" | `rewritten` |
| `apps/desktop/src/renderer/repository-dialogs.ts`, "Sends what the settings dialog changed, and closes it where it changed nothing" | `stands`, since a Save with nothing changed closes the settings as before |
| `apps/desktop/src/renderer/repository-dialogs.ts` and `apps/desktop/src/renderer/menus.ts`, the messages that send the settings, set an icon, and hide or show a repository; and the message's own line in `apps/desktop/src/shared/protocol.ts` | `stands`, since the message keeps its form |
| `apps/desktop/src/renderer/work-item-dialogs.ts`, "Sends the change the route dialog holds" | `stands`, since the route dialog closes at its `done` as before |

### R2 what the setup kept with a work item holds, and what the section "Setup" says

*Scope* item 4, and H3.

```
git grep -n -E "the setup.s other fields are|What the daemon did to set up a work item|The \"Setup\" section of a work item, or nothing|What the \"Setup\" section of the preview|A copy of a setup with only|with every field of the protocol" -- apps/desktop/src
git grep -n -E "view (says|shows) what was copied|its view says|작업 화면은 무엇을" -- docs README.md README.ko.md
```

| Statement | The build |
|---|---|
| `apps/desktop/src/shared/protocol-work-item.ts`, "What the daemon did to set up a work item's worktree" | `rewritten` |
| `apps/desktop/src/shared/protocol-work-item.ts`, "True on the setup of a work item whose creation took the worktree its repository kept ready", which says that the other fields are that worktree's setup as it ended | `rewritten`, since H3 is read at the take |
| `apps/desktop/src/renderer/view/facts.ts`, "The "Setup" section of a work item, or nothing where its repository named" | `rewritten` |
| `apps/desktop/src/renderer/view/facts.ts`, "What the "Setup" section of the preview and a view says" | `stands`, since it names the section and not its parts |
| `apps/desktop/src/daemon/worktree-setup.ts`, "Whether a value read from a file is a setup" and "A copy of a setup with only the protocol's fields" | `stands`, since both hold of the field added |
| `docs/product.md` *Foundation: the inbox, the Owl Chain and the inspection sheet, with terminals on call*, "The work item's view says what was copied", with its Korean edition | `rewritten` |
| `README.md`, "its view says what was copied and how the command ended", with "작업 화면은 무엇을 복사했는지" of `README.ko.md` | `stands`: it tells of a setup that fails, and *Scope* item 5 adds the lines to the same paragraph |
| `README.md`, the paragraph on a worktree kept ready; `docs/architecture.md`, the paragraph on a release's close; `docs/design.md`, the paragraph on the screenshot run; `docs/product.md`, the paragraphs on the questions of a hand-over and on keeping a worktree ready | `stands`, since what each says of a view is no list of what "Setup" holds |

## Removes

- nothing
  why: the work adds one judgment and two texts that tell of it, and no unit, case or rule stops being needed.

## What the daemon could do beyond the issue

The work takes none of these.

- **Show in the settings which paths the person's lines keep out.** It would answer the row of *Cases left out* on a line that keeps out another file than the one meant. It costs a message of the protocol, a list in the dialog, and one reading of the named folders at each look.
- **Name the worktrees that still hold a file the person has just left out.** The daemon knows each worktree and what its setup copied. It costs a reading of each worktree at a Save, and a decision on what the person can press.

Framed 2026-12-27 by framer, before the build.
