# Implementation Plan: a Claude Code pane of a work item made from an issue is told where the issue's record is

## Technical context

The tree as read at `32137876791d0d14000ca8738a7e2a3d5ac8da9d`.

- **A pane's command.** `apps/desktop/src/daemon/hooks.ts:131-138#claudePaneCommand` builds `exec [env CLAUDE_CONFIG_DIR=…] claude --settings <file>[ --plugin-dir <bundle>][ --append-system-prompt-file <head>][ --resume <id> | --continue]`. The paragraph goes after the carried options and before the conversation's option. `hooks.ts:186-203#paneCommands` calls it for a Claude Code pane and `loginShell` for a shell, from a `PaneStart`.
- **A pane's start.** `apps/desktop/src/daemon/daemon.ts:370-380#PaneStart`. `daemon.ts:2991`, inside `startSession`, and `daemon.ts:2289`, the relaunch under a changed account, each build one from `paneBase` and `paneRoute` (`daemon.ts:2955-2970`). `paneIssue(workItemId)` stands beside those two.
- **The record at a pane's start.** `daemon.ts:921-971#readRecord` reads `issue.md` from `decision-record.ts:279#workItemDirectory`, an absolute path, into `RecordRead.issue`, kept in `this.recordsRead` (`daemon.ts:612`). It runs at every pass, and at a creation from an issue before the first pane (`daemon.ts:1218`). `paneIssue` reads that map and the same directory, and reads no file itself.
- **The paragraph.** `apps/desktop/src/daemon/issue-record.ts` holds `ISSUE_FILE` and the record's writer and reader, and reads no file. `issueRecordSays` stands there, beside the record whose shape it describes.
- **The cases that compare a whole start or command.** `test/hooks.test.ts:180-225` pins whole commands for each carried head (layer `process`). `test/daemon-work-items.test.ts` compares `PaneStart` objects (layer `pty`). `test/pane-session.test.ts` (layer `app`) starts panes in the built app. An `issue` that is absent where no record stands keeps every one of those expectations.

**Failure scenario of the chosen approach, six months on.** A Claude Code release refuses `--append-system-prompt` beside `--append-system-prompt-file`, or keeps only one. A pane of an issue's work item on the Owl Chain then loses its head or its paragraph, and no case of the suite sees it, since none runs a real `claude`. The sign is a pane that does not know the chain or the issue. The way out is the alternative *One file per launch*, and the probe in `frame/design.md` *Grounding* is what to run again on the new version.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A paragraph through `--append-system-prompt`, beside whatever head the pane carries | The scenario of *Technical context* | **Chosen.** The premise that keeps `claudePaneCommand`'s one head file, checked: Claude Code 2.1.332 put the file's text and then the inline text into one system prompt (`frame/design.md` *Grounding*, executed) |
| One file per launch, replacing the shared head files: the daemon writes, for each pane, a file holding the carried head and the paragraph, and passes it with one `--append-system-prompt-file` | One more file per pane in the run folder, written at each launch and removed by nothing that exists, beside the heads `pane-chain.ts#writePaneChain` writes once at the daemon's start. Its premise, that Claude Code takes only one appended text, is refuted by the probe | Rejected. It is the way out if a release breaks the chosen one |
| A variable `OWLERY_ISSUE` in the pane's environment, named by a sentence of the chain's head | A pane that carries no head (a records place with no Owlery check) and a pane on the direct route are never told, and a session reads no variable it is not told of | Rejected |
| Owlery's `SessionStart` hook prints the path, which Claude Code adds to the session's context | The hook relays every event to the daemon's socket and always exits 0, so a session goes on without Owlery (`hooks.ts`, the comment above `RELAY`, read). Printing the path needs the daemon to answer the hook before the session starts, at every start of every pane | Rejected |
| Type a line into the pane's conversation at its start | It spends a turn, sits in the person's conversation, and is gone after `/clear`; `docs/design.md` principle 2 says the window does not converse | Rejected |
| The path relative to the worktree, in place of absolute | A session that `cd`s elsewhere reads a wrong path, and in local mode the records root may stand outside the worktree | Rejected: the daemon holds the absolute path already |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | `frame/design.md` *Scope* items 1 to 5, with the cases of *User scenarios* rows 1 to 4 | In `apps/desktop`, the unit suite's command `node scripts/test-in-electron.mjs <files>`: `test/issue-record.test.ts test/hooks.test.ts test/pane-chain.test.ts` in one command, and `test/daemon-work-items.test.ts` alone, since it is of the layer `pty`. The built-app suite's command with `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-session.test.ts` alone, since it starts panes, and `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the phase changes the daemon the built app is built from. From the repository's top, `node scripts/documents-check.mjs`, since the phase changes `docs/architecture.md` and `docs/architecture.ko.md`. Each new case is seen red with only the guard it names removed (contract rule 15): the paragraph on a pane with no head, after the chain's head, after the direct head, and before `--continue` and `--resume`; no paragraph for a shell; the start's `issue` for a work item from an issue, and none for one without or with a refused record | |

## Overlap with the release

Read on 2026-11-29 from the local remote-tracking refs, since no fetch could run in this session. The prompt names no other work item with this base. The ones below meet this work in the tree.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #397 with #399, `origin/feat/397-an-issue-made-work-item-is-easier-to-start-and-to-read` at `f59ff21` | The same scope: its *Scope* items 8 and 9 and its phase 2 (Status empty) are this issue, in `hooks.ts#claudePaneCommand`, `daemon.ts#PaneStart` and `#startSession`, `issue-record.ts`, `pane-chain.ts`'s docstrings, their three cases, and `docs/architecture.md` *What each session loads* and *Options for launching Claude Code*, both editions | #397 | It framed this issue first and has run a round, and its `pr.md` plan closes #399. By `CLAUDE.md` *Work items across sessions and machines*, this line stops where another branch holds the issue. Two branches building the same lines would conflict at every one of them, and only one of the two can carry them (Q1) |
| #220, an Owl Chain pane asks the route, `origin/feat/220-an-owl-chain-pane-asks-the-route` at `51bff5b` | `hooks.ts#paneCommands`, where #220 adds `in` to `OWLERY_ROUTE`; `daemon.ts#PaneStart`, `#paneRoute` and `#startSession`; `pane-chain.ts`, where #220 changes the head, and this work rewrites the docstrings *Removes* names; `docs/architecture.md` *What each session loads* | #220 | #220 has recorded its broad gate (`51bff5b`), so it is the likelier to be cleared first. Its edits and this work's stand in different lines of the same functions, so this work's build reads them again after #220 merges |

## Operational impact

- A Claude Code pane of a work item made from an issue is launched with one more option, `--append-system-prompt`. A pane of any other work item is launched as before.
- No migration, no new environment variable and no new dependency. The minimum Claude Code version, 2.1.329, is not raised: the option is listed by 2.1.332's `claude --help`, and the frame did not read 2.1.329's (Q2).
- This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
