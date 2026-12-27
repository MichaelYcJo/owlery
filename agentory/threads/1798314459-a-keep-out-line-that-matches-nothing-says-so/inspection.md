# Inspection: 1798314459-a-keep-out-line-that-matches-nothing-says-so

## Claims re-run

Each command ran in a clone of the inspection's own at the audited commit, from `apps/desktop`. `<launcher>` is `node scripts/test-in-electron.mjs`, and `<out>` a folder of the inspection's scratch directory. The clone's `git status --porcelain` printed nothing before the first run and after the last.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of `test/idle-patterns.test.ts` watch how a line is judged, an empty pattern, the words of a Save and the field a setup holds | `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, and the answers of findings 1 and 2 in `trail/rounds/round-1.md` | `agentic mutate src/daemon/idle-patterns.ts --replace 'isEmpty(pattern) ? false : ' '' --replace 'included.keptOut)).size > 0' 'included.keptOut)).size >= 0' --replace 'included.ignored)).length > 0' 'included.ignored)).length >= 0' --replace 'A file such a line was meant to keep out may be copied into new worktrees.' 'A file such a line was meant to keep out is copied where one stands.' --replace 'return idle.length === 0 ? {} :' 'return' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>` | holds: 5 mutants, 5 red |
| They watch what counts as kept out, also for a folder taken in again file by file, whose break survived at first | `trail/phases/phase-1.md` | `agentic mutate src/daemon/included-paths.ts --replace '!covers(copied, path) && !parted.has(path)' '!parted.has(path)' --replace '!covers(copied, path) && !parted.has(path)' '!covers(copied, path)' --replace 'for (const name of step.out) out.add(name);' '' --tests "<launcher> test/idle-patterns.test.ts --bail 1" --out <out>` | holds: 3 mutants, 3 red |
| The daemon's cases watch the text in the answer, and its absence where a later Save changed the patterns | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `agentic mutate src/daemon/daemon-repositories.ts --replace 'said === undefined ? done : { ...done, said }' 'done' --replace '.patterns === patterns ? idleSays(idle) : undefined' '.patterns !== null ? idleSays(idle) : undefined' --tests "<launcher> test/daemon-person-setup.test.ts --bail 1 -t #2036" --out <out>` | holds: 2 mutants, 2 red, each on the case that names what was broken |
| A setup judges the lines its files were copied by, and a case holds it | the answer of finding 7 in `trail/rounds/round-1.md` | `agentic mutate src/daemon/worktree-setup.ts --replace 'await idleKeepOuts(repo, first.patterns, included)' 'await idleKeepOuts(repo, kept().own.patterns, included)' --tests "<launcher> test/worktree-setup.test.ts --bail 1" --out <out>` | holds: red, on "names the idle keep-out lines of the patterns the files were copied by" |
| The take of a ready worktree names the lines idle at the take | `trail/phases/phase-2.md` | `agentic mutate src/daemon/ready-worktree.ts --replace 'takenReady: true, ...idle }' 'takenReady: true }' --tests "<launcher> test/ready-worktree-person.test.ts --bail 1" --out <out>` | holds: red, on "names, of the keep-out lines at the take" |
| The view keeps the white space at a line's end in sight | the answer of finding 6 in `trail/rounds/round-1.md` | `agentic mutate src/renderer/view/facts.ts`, the quotation marks put on after `shownText`, `--tests "<launcher> test/view-facts.test.ts --bail 1" --out <out>` | holds: red |
| The built app's cases watch that the settings stay open for a field changed over a Save, and that a field set back after a text is sent | the answer of finding 3 in `trail/rounds/round-1.md` | `agentic mutate src/renderer/repository-dialogs.ts --replace 'return text ?? (changed ?' 'return text ?? (false ?' --replace '      ownOpened = sent;' '' --tests "<launcher> test/setup-approval-window.test.ts --bail 1" --out <out>` | holds: 2 mutants, 2 red. The acts and reads of the new cases of this file were read whole: each stands on a wait for the state it needs |
| The daemon's new cases fail against the code before the change | `trail/phases/phase-1.md`, `trail/phases/phase-2.md` | `git restore --source=3d05d710c -- src`, then `<launcher> test/daemon-person-setup.test.ts -t '#2036'` | holds: 4 of 4 failed, on the absent text, the absent field and the reading that never begins |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A person who saves a line that starts with `!` and leaves nothing out is told so, with the line, before a work item gets a file they meant to keep out | `apps/desktop/src/daemon/daemon-repositories.ts#setRepository`, `apps/desktop/src/daemon/idle-patterns.ts`, `apps/desktop/src/renderer/dialog.ts#answered`, `apps/desktop/src/renderer/repository-dialogs.ts#saveSettings`, and the shot `screenshots/night-watch-dark-settings-setup.png` | holds: the answer to the Save names each such line whole, and the settings stay open and show it |
| A line that names nothing yet may stay | `apps/desktop/src/daemon/daemon-repositories.ts#setRepository`; the case "stays open at a save whose line keeps nothing out" | holds: the Save is stored before the lines are read, and a second "Save" or "Cancel" leaves the line |
| Excepted: a line that keeps out some other file, and a line with a space before its `!` that an earlier build stored; deferred by the orchestrator on 2026-12-27 05:02 KST | `git log --format='%h %cI' origin/release/next..HEAD`, and the issue's last change at 05:02:33 KST | holds: the branch's first commit outside `agentory/` is `0b12f677c` of 06:13 KST, so the exception is part of the item. `changelog.md` tells the person of both |
| A case holds each way that Owlery cannot read as the person meant it | `apps/desktop/test/idle-patterns.test.ts`, the table of `idleLines` | holds: a mistyped path, a space before the `!`, `?` and a bracket for one Korean letter, a capital letter outside ASCII where git ignores case, and a slash after a link to a folder each have a row, each beside a line that does act |
| The sentences the diff writes in `README.md`, `docs/architecture.md`, `docs/design.md`, `docs/product.md`, their Korean editions, the comments and the messages | the code at HEAD | holds: none is contradicted |
| `changelog.md` | the code at HEAD, the issue's body and the measurement of `trail/rounds/round-1.md` | holds: none of its sentences is contradicted |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-2.md`, *Choices taken from the rows*: "A line that is idle for a tab at its end reads there as one without it" | `apps/desktop/src/renderer/view/facts.ts:548` puts the quotation marks on first, so the tab stands in sight. The answer of finding 6 says so already |

```aicd
target: e3e926052fb55b2a944b3ddf9ff1519c59e67a58 against 3d05d710c2183275ea48ee930570d15907ec8bc7
Verdict: cleared
```
