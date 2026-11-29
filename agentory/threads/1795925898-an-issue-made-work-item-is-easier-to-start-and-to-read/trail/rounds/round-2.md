# Review round 2: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read

```iadd
target: 6f5174224a12a2b0d00295be3e32a2693e639a8d, fixes f8cd54d78e8f8e326112d2c559773377f1ee7a59..6f5174224a12a2b0d00295be3e32a2693e639a8d
```

This round reads two things in the range `f8cd54d7..6f517422`. The first is round 1's fix pass: `de902f42`, `83750524`, `1d8b7828` and the fold `e094af1a`. The second is phase 2, #399's paragraph that tells a Claude Code pane where `issue.md` stands: `85833e59`, `a1f16d41`, the phase's close `dccf0b13`, the shots `a987c6ca` and the fold `6f517422`. The range holds the merge `ceb3cf57` of the release branch's tip `d475473f`, which brought #220 (`f8111b09`), #445, #449, #450, #452 and #459. The code this round reviews is what `git log --no-merges -p f8cd54d7..HEAD ^origin/release/v0.3.0` prints and what `git show --cc ceb3cf57` prints. The text the merge brought in is other work items', and this round holds this work item's diff and records against the merged tree. `git diff d475473f ceb3cf57 --stat` lists only this work item's files, so the merge dropped nothing of the release's side.

The files read whole at the target: `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md`, `trail/phases/phase-2.md` and `trail/rounds/round-1.md`. No `pr.md` or `pr.<lang>.md` stands yet. The shots `screenshots/night-watch-dark-issues-found.png` and `screenshots/night-watch-light-issues-found.png` were opened.

Carried from round 1, not established again: the coordinates of `issues.ts#searchIssues`, `view.ts#issueRows`, `issue-field.ts#refused`, `protocol.ts`'s `searchIssues`, and the probe that gh wraps the words in parentheses before its own `repo:` and `state:open` (round 1's `## Probes`). The probe's command was run again below, and its verdict is this round's own.

Every commit of `origin/release/v0.3.0..HEAD` carries the trailer `IADD-Routing: 1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read`, except the two merges `9df0404c` and `ceb3cf57`, which carry `IADD-Routing: no work item`. No commit carries another work item's trailer (executed: `git log --format='%h %(trailers:key=IADD-Routing,valueonly,separator=%x2C)' origin/release/v0.3.0..HEAD`).

## Findings

### 1. The closing memo says the issue picker's shots were not taken again, and `a987c6ca` took them again

```iadd
severity: should
location: `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/gaps.md:17`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/trail/phases/phase-2.md:52`
evidence: executed `grep -rn -F "taken again" agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/` and `git show --stat a987c6ca` at the target; read `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/frame/plan.md:77`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/screenshots/night-watch-dark-issues-found.png`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/screenshots/night-watch-light-issues-found.png`
```

Why it matters: `gaps.md` `## Not done` opens "The shots under `screenshots/` were not taken again", and leaves to the orchestrator "Whether the pull request carries shots of the merged scene". The tree says otherwise. `a987c6ca`, "take the issue picker's shots again on the merged tree", rewrote all six files under `screenshots/`. The fold's row at `frame/plan.md:77` says "the issue picker's six shots are taken again on the merged tree". The two Night watch shots opened at the target draw the merged scene: the inbox counts 11 work items, among them "Check the columns of the expo…" and "Fix a typo in the README", which the release's views added. So the memo states a decision as still open after it was taken. The inspector and the orchestrator read `## Not done` as what is left. A reader who trusts it takes the shots a second time, or reads the pull request's shots as the pre-merge ones. The grep printed two lines: `gaps.md:17`, the memo, and `frame/plan.md:77`, the fold's row, which is true. The search ran on the memo's own words, so a statement of the same fact in other words escapes it. A sample of the other places, `changelog.md` and `trail/phases/phase-2.md`, found one more: `phase-2.md:52` points at the memo for what the run at `a1f16d41` showed. Once the memo no longer holds that observation, the pointer names nothing. The fix moves the observation into the phase record, where the run stands, and leaves `## Not done` with nothing.

```markdown
<!-- gaps.md, the whole of `## Not done` -->
## Not done

nothing
```

```markdown
<!-- trail/phases/phase-2.md:52, in place of its last sentence "`gaps.md` *Not done* says what it showed of this work item's shots." -->
It wrote each of this work item's six `issues-found` files with other bytes. Its `night-watch-dark-issues-found.png`, opened beside the committed one, draws the same form, "Found on GitHub" and "#38 Keep the scroll position of a pane", over an inbox that holds the work items the merged release adds to the scene, and the other five were compared by their bytes alone. The crafter wrote no shot; `a987c6ca` took the six again on the merged tree.
```

```iadd
verdict: fixed e795155368440d8bbcb4f2bfa99684e95732648b
answer: Both paste-ready fixes applied word for word, after reading them against `a987c6ca` (`git show --stat` lists the six `*-issues-found.png` files rewritten) and the run phase 2's record names at `a1f16d41`: `gaps.md` `## Not done` now reads `nothing`, and the observation of the screenshot run stands at the end of the screenshot line of `trail/phases/phase-2.md`. The finding's command, `grep -rn -F "taken again" agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/`, run again at `6d83a266`, prints `frame/plan.md:77`, the fold's row, which is true, and lines of this round record alone besides: the finding's own heading, evidence and grounds, which quote the old memo, and this answer, which quotes the command; it prints no line of `gaps.md` or `trail/phases/phase-2.md`. `agentic unverified` reads the memo with no unreadable line (exit 0, 6 open, 1 closed).
```

### 2. No case holds the paragraph at the relaunch after a change of the pane's account, which phase 2 added

```iadd
severity: should
location: `apps/desktop/test/daemon-word.test.ts:1116`, `apps/desktop/src/daemon/daemon.ts:2299`
evidence: executed `git grep -l '"changeAccount"' -- test` and `git grep -l 'issueRecord\|append-system-prompt ' -- test` in `apps/desktop` at the target; read `apps/desktop/src/daemon/daemon.ts:2299`, `apps/desktop/src/daemon/daemon.ts:2973-2984`, `apps/desktop/test/daemon-word.test.ts:1116-1170`, `apps/desktop/test/daemon-work-items.test.ts:672-692`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/trail/phases/phase-2.md:41`
```

Why it matters: `frame/design.md` *Scope* item 8, as folded in `6f517422`, has `Daemon#paneStart` give `issueRecord` at both launches of a work item's pane, its start and its relaunch after a change of its account. `changelog.md` tells the person the paragraph "stays after `--continue`, `--resume`, `/clear` and a change of the pane's account". The code holds it today. Read: `changeAccount` builds its launch from `this.paneStart(held.item.id, session.cwd, false, this.foldersOf(to).accountDir)` with the conversation's `resume` (`daemon.ts:2299`). `paneStart` spreads `paneIssue`, and `paneCommands` turns `start.issueRecord` into the paragraph for a Claude Code pane (`hooks.ts:201`). That answers `gaps.md`'s row on the change, which names this round's reading as its answerer. Reading is not a case, though. The first search printed one file, `test/daemon-word.test.ts`, as the only one that sends `changeAccount`. The second printed `daemon-inbox`, `daemon-work-items`, `hooks`, `issue-record` and `screenshots`, which contain no change of account. The work item in `daemon-word.test.ts:1131` is made with no issue and no branch, so `paneIssue` gives nothing there. The phase record shows the gap ran: at `85833e59` the mutant "the field dropped from the change of account" survived (`phase-2.md:41`). The refactor `a1f16d41` routed both launches through `paneStart`. Now dropping the spread from `paneStart` goes red through scenario 12, but a later change that builds the relaunch's start without `paneStart` still goes red nowhere. That is a behaviour the diff changed that no case holds, so it is the regression test *Probes and regression tests* owes. The case belongs beside the change of account's case in `test/daemon-word.test.ts`. Its names are too many to paste-ready without guessing, so here it is in sentences. Under `changing(made)`, create the work item on a branch rather than with "No branch yet". Write into its worktree the records root's `README.md` (`MARKER`), a `routing.md` whose `Branch` row names that branch, and an `issue.md` from `issueRecordText`, as `daemon-inbox.test.ts:1906` and its `withDirectory` do. Wait for the inbox to carry the work item's `issue`. Start its Claude Code pane under account 1 and give it a conversation's id, as the existing case does. Then change the account to 2 and expect the third launch, `(await launches(pane.id, 3))[2]`, to end with ` --append-system-prompt ${shellQuote(issueRecordSays(7, <the path>))} --resume '${CONVERSATION}'`. Show it red with only the spread of `paneStart` taken out of `changeAccount`'s start, as contract rule 15 asks.

```iadd
verdict: fixed 9be8e702045ee5d71377d6c06c4c12c2333ef1a9
location: `apps/desktop/test/daemon-word.test.ts`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/gaps.md`, `agentory/threads/1795925898-an-issue-made-work-item-is-easier-to-start-and-to-read/trail/phases/phase-2.md`
answer: `9be8e702` adds the case "tells a Claude Code pane of a work item made from an issue where the issue's record stands again when a change of its account starts it on the pane's conversation (scenario 12, #399, round 2, finding 2)" after the change of account's case in `test/daemon-word.test.ts`, as the finding's sentences describe it, with two departures: the branch is made in the repository with `git branch` and checked out by `createWorkItem`'s `branch`, since `branch` names an existing branch, and the case asserts the first launch's whole command line too, so the paragraph is seen at the start before the change. It passed alone, and `agentic mutate src/daemon/daemon.ts` with `issueRecord: undefined` written after the `paneStart` spread in `changeAccount`'s start, the field dropped from the change of account's start, read `red` (exit 0) at `test/daemon-word.test.ts:1198`, the relaunch's command line, while the first launch's line held; the file was restored from the command's copy and `git status` printed nothing. A scratch tsconfig over the file passed `tsc` (exit 0). `6d83a266` closes `gaps.md`'s row on the change of account, naming this case, and rewrites the last sentence of `trail/phases/phase-2.md`'s `daemon.ts` mutant line, which pointed at that row, which is why this block names those two paths. The finding's commands, run again at `6d83a266` in `apps/desktop`: `git grep -l '"changeAccount"' -- test` prints `test/daemon-word.test.ts` alone, and `git grep -l 'issueRecord\|append-system-prompt ' -- test` prints `daemon-inbox`, `daemon-word`, `daemon-work-items`, `hooks`, `issue-record` and `screenshots`, `daemon-word` now among them for this case. After the fixes, each command alone from `apps/desktop`: `node scripts/test-in-electron.mjs test/daemon-word.test.ts`, 54 passed, and `node scripts/test-in-electron.mjs test/layers.test.ts`, 6 passed, since it reads every test file's first line. `test/daemon-word.test.ts` is of the unit suite whose command phase 2's *Verified by* cell names, though the cell does not name the file.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: both halves of round 1's finding 1 are closed at the target. `issues.ts#searchIssues` asks `--json <LIST_FIELDS>,state` and keeps the entries whose `state` is `OPEN`, by index into the same answer. `issuesOf` maps the answer one to one or throws, so the indices line up. `cut` reads the count before the filter, as its docstring says. `view.ts#issueRows` holds each found issue to `listedRepository(list)` through `ofRepository`, and shows no found row where the list names no repository. Executed: round 1's probe run again, `gh issue list --state open --search "scroll ) OR ( zzqqnothing" --limit 5 --json number,url,state`, printed 5 issues, none of `MichaelYcJo/owlery`, each with `state` `OPEN`. The window's guard is what drops them. `gh issue list --state open --search "zzqqnothing ) OR ( repo:MichaelYcJo/owlery is:closed" --limit 5 --json number,url,state` printed 5 issues with the states `CLOSED` and `OPEN`, so the field `state` and its value `CLOSED` are what `gh` gives past `state:open`. Executed: `node scripts/test-in-electron.mjs test/issues.test.ts test/view.test.ts test/issue-record.test.ts` passed 677 cases. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` passed 18, the built app rebuilt at the target by that run. The close's claims of red, its mutants, and the docstring and `docs/design*.md` edits were read in `83750524`, and the protocol's comment in `1d8b7828`. The fold `e094af1a` makes *Scope* items 1 and 4 say what the code does.

```iadd
confirms: round-1#2
```
What holds: `de902f42` adds the two `change` entries of round 1's paste-ready fix, word for word, after this frame's two entries for the section. Executed: round 1's two greps, run again at the target, print #50's `to:` lines at `agentory/threads/1795908399-a-work-item-starts-from-a-github-issue/frame/design.md:141` and `:146`. They also print this frame's `from:` lines at `frame/design.md:149` and `:154`, which quote #50's sentence as an entry's grammar asks. `grep -n -F "where the newest stand alone, they stand with no heading"` prints this frame's `to:` at `:150`.

```iadd
confirms: round-1#3
```
What holds: `work-item-form.test.ts` takes the stand-in's `search.exit` arm and the case "says under the field why a search was refused, and searches the same words again once they are typed again (scenario 6, round 1, finding 3)". The stand-in's comment and the file's opening comment name the refused search. Executed: the file passed 18 cases at the target, that case among them. The `older` half, a daemon of an earlier build, is named in `gaps.md` `## Not verified` with the owner as its answerer, as the finding asked the fix pass to name it.

What matched: the merge `ceb3cf57` keeps both sides' meaning in each of the seven files `git show --cc ceb3cf57` prints. `test/daemon-work-items.test.ts`: the search's case, with the fix pass's `state` and `,state`, stands before #449's four cases of the route's judgment, and `picking()` with no arguments stays valid beside #449's third parameter. `test/screenshots.test.ts`: #449's `SHOWN_GROUNDS` and phase 1's `FOUND_WORD` and `FOUND_ISSUE` stand. The count is 150 plus this work item's 6, so 156, its last at index 155, and the opening comment holds both sides' views. `test/screenshots.ts`: `VIEWS` holds #445's `reviewed`, `inspection-only` and `direct`, with `issues-found` after `issues`, and the docstring's clause for it stands after the clause for `issues`. `test/view.test.ts`: the imports hold `ROUTE_OPTIONS`, `RouteName` and `ListedIssue`. `test/work-item-form.test.ts`: the opening comment lists the search, the refused search, the `gh` that is not logged in and #452's hook, and the import holds #452's `TestContext`. `docs/design.md` and `docs/design.ko.md`: the list of views holds #445's three and this work item's form with words typed, in each edition. Executed: `node scripts/documents-check.mjs` from the repository's top passed ("8 documents, each with its Korean twin").

What matched: *Scope* item 8 and *Data & interfaces*. `PaneStart.issueRecord` (`daemon.ts:374`) is set only by `paneIssue` (`daemon.ts:2973-2979`). That gives nothing where the work item is gone, the last read named no issue, or `workItemDirectory` is null. Otherwise the path is relative to `item.worktree`, which is the `cwd` both callers of `startSession` for a work item's pane pass (`daemon.ts:1170-1172`, `:1225`). `rootOf` gives `agentory` inside the worktree alone, so the path never leaves it. A setup pane and a sign-in pane run through `commandOf` and never reach `commandFor`, so neither is told. `hooks.ts#claudePaneCommand` puts ` --append-system-prompt <quoted>` after the carried options and before ` --continue` or ` --resume`. `paneCommands` passes it to `kind === "claude"` alone. `issueRecordSays` gives the frame's example word for word, the directory read by `posix.dirname`. Executed: `node scripts/test-in-electron.mjs test/hooks.test.ts test/pane-chain.test.ts` passed 38. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items.test.ts -t "a work item made from an issue"` passed 14, scenario 12 among them.

What matched: *Scope* item 9 and *Removes*' third row. `hooks.ts#claudePaneCommand`, `pane-chain.ts`'s opening comment, `#paneHead` and `#directHead` now say the head is appended. Executed: `git grep -n -E "system prompt ends|ends (its|the) system prompt|system prompt (of a pane )?ends with" -- apps docs` prints only `docs/architecture.md:161`, which is about a role session and stands.

What matched: the four `docs/architecture*.md` entries of `## Rule changes` against the merged tree. #220 wrote its head's fourth sentence into `docs/architecture.md:167` in its own pull request, and no other unsettled frame names *What each session loads* or *Options for launching Claude Code* for a pane. Executed: `grep -n -F "What each session loads" agentory/threads/*/frame/design.md`. The sentence "a Claude Code pane there is launched with nothing of the bundle" at `:167` stays true, since the paragraph is no part of the bundle.

What matched: the phase record's "A search of the tree … printed one line, `docs/architecture.md:161`", and its claim that `a1f16d41` builds both launches through one function. Both match the target. The phase record says the `paneCommands` case's assertion that a shell is told nothing was never red, since `loginShell` takes no paragraph. That assertion pins no guard the diff added (`test/hooks.test.ts:353`). It leaves the code as the frame says, and this round opens no finding for it.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether an interactive Claude Code pane keeps both the head's file and the paragraph in its system prompt, and whether the paragraph survives `/clear`, which `changelog.md` and the `docs/architecture*.md` entry state and no probe ran | `frame/questions.md` Q1, `gaps.md` `## Not verified` | the orchestrator or the owner, by hand in the built app |
| The whole suite, the typecheck and `pnpm run test:app`, labelled `unverified`; this round ran the narrow files only | `gaps.md` `## Not verified` | the orchestrator, at the broad gate |
| The screenshot run; this round opened two of the six committed shots and ran nothing, as its spawn forbids | `screenshots/` | the orchestrator |
| The search against a real repository through the built app, the 300 ms pause, and the field against a daemon of an earlier build | `gaps.md` `## Not verified`, `frame/questions.md` Q3 | the owner, by hand in the built app |

## Probes

| Command | Result |
|---|---|
| `gh issue list --state open --search "scroll ) OR ( zzqqnothing" --limit 5 --json number,url,state` | exited 0, 5 issues, none of `MichaelYcJo/owlery`, each `OPEN` |
| `gh issue list --state open --search "zzqqnothing ) OR ( repo:MichaelYcJo/owlery is:closed" --limit 5 --json number,url,state` | exited 0, 5 issues, 3 of `MichaelYcJo/owlery`, states `CLOSED` and `OPEN` |
| `node scripts/test-in-electron.mjs test/issues.test.ts test/view.test.ts test/issue-record.test.ts` | exit 0, 3 files, 677 passed |
| `node scripts/test-in-electron.mjs test/hooks.test.ts test/pane-chain.test.ts` | exit 0, 38 passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-work-items.test.ts -t "a work item made from an issue"` | exit 0, 14 passed, 123 skipped |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form.test.ts` | exit 0, 18 passed |
| `node scripts/documents-check.mjs` | exit 0, "The documents' leg passed: 8 documents, each with its Korean twin." |
