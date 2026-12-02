# Review round 1: 1796167008-a-pane-under-an-account-asks-at-every-memory-write

```iadd
target: c8ed9a51 against origin/release/v0.3.2
```

This is the first round, so no earlier record carries a coordinate or a verdict into it, and every fact below was established at the target. The branch's merge base with `origin/release/v0.3.2` is that branch's tip, `ec9d0fbe`, which holds #564's squash merge (#625), so the frame's *Overlap with the release* row on #564 has been met and no merge is left to review.

## Findings

### 1. A pane given the memory folder also moves each subagent's local-scope memory out of the working copy, which the frame neither weighs nor guards

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/adapters/claude-memory.ts:65-79`, `apps/desktop/src/daemon/hooks.ts:143`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/frame/design.md:25`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/frame/design.md:75`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/frame/design.md:93`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/frame/design.md:98`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/frame/questions.md:14`, `agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write/changelog.md:6`
evidence: read the executable of Claude Code 2.1.334 (the `claude` on this machine's `PATH`) at byte offsets 322817092 and 322817283, found by searching it for `CLAUDE_CODE_REMOTE_MEMORY_DIR` with a Python `re.finditer` over the mapped file; executed `git grep -n -F "user-scope memory" -- agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write apps/desktop docs`
```

Why it matters: the frame chose H1's condition (e) so that the variable never moves a subagent's memory without a word. Its *Alternatives considered* row on H1's conditions gives the reason: "a memory moved without a word is not found until it is missed". The executable shows the variable also moves memory the frame does not name. In Claude Code 2.1.334, the function that places a subagent's memory folder by scope reads `case"local":return _f(r)`, and `_f` reads:

```js
function _f(e){if(process.env.CLAUDE_CODE_REMOTE_MEMORY_DIR)return je(process.env.CLAUDE_CODE_REMOTE_MEMORY_DIR,"projects",aW(r5(Pr())??Pr()),"agent-memory-local",e)+Ye;return je(fe(),".claude","agent-memory-local",e)+Ye}
```

Without the variable, a subagent that declares `memory: local` keeps its notes in the working copy, under `.claude/agent-memory-local/<agent>/`. With the variable, they go to `D/projects/<project>/agent-memory-local/<agent>/`, so its earlier notes are no longer read. That folder is also shared by every worktree of the repository, where before each working copy had its own. No folder condition can guard this the way (e) guards `agent-memory`: every launch that sets the variable moves this memory. So it reaches every pane that H1 names a folder for, under an account and under System default alike.

The frame's *Grounding* claimed: "The executable's other readers of the variable are the paths it treats as Claude Code's own when it judges a file tool's call, and a clean-up that walks `<folder>/projects`". `design.md:25` states that, and the executable contradicts it. The build kept H1 word for word (`claude-memory.ts:65-79`, `hooks.ts:143`), so this gap is the frame's, not the build's.

The fact stands in records that a later step acts on, and a reader acting on each of them would act wrongly:
- the settle writes the rule at `design.md:93` (and its Korean edition at `design.md:98`), which says the folder conditions exist "since the variable also moves a subagent's user-scope memory" and names no other move;
- the owner answers Q1 (`questions.md:14`), whose question and option (a) list what the variable costs and leave this cost out;
- the release notes are drawn from `changelog.md:6`.

The `git grep` above printed those lines, plus `design.md:47`, `design.md:75`, `plan.md:25-26` and `questions.md:8`, the comment at `claude-memory.ts:12` and the title of the case at `apps/desktop/test/claude-memory.test.ts:111`. A search on one wording is a sample, so a fix pass owes the same reading of each other statement of what the variable moves.

No Owlery or AgenticSeal agent declares `memory:` (an executed `grep -rn "^memory:"` over the plugin's `agents/` and `apps/desktop/role-bundle` printed nothing). The readers who break are therefore a person's own subagents that declare `memory: local`.

No run confirmed the move: this round read the executable and took no session through a subagent. The framer's probe for `memory: user` (*Grounding*, `design.md:25`) is the run that answers it.

```text
The choice the frame leaves open: whether a Claude Code pane may move a
subagent's local-scope memory (`memory: local`) from the working copy's
`.claude/agent-memory-local/<agent>/` to `D/projects/<project>/agent-memory-local/<agent>/`,
which every launch that sets CLAUDE_CODE_REMOTE_MEMORY_DIR does on Claude Code 2.1.334.
The frame answers it as it answered the user-scope case: by a condition the
launch can read (for example on what stands at the pane's working copy's
`.claude/agent-memory-local`), by accepting the move and stating it in the
rule, S7, Q1's options and the changelog, or by returning Q1 to the owner
with this cost named. It also corrects the Grounding sentence that lists
the variable's other readers.
```

```iadd
verdict: fixed 5440edeb
answer: The framer's fold `fcca87a9` answered the frame's part: it rewrote *Grounding*, S6, S7, H1, the rule and its Korean edition, Q1 and *Operational impact*, and it gave H1 condition (f). This pass built (f) and adds no unit. `claude-memory.ts#memoryFolderOf` takes the folder the pane opens in as a second parameter, and after condition (e) it names no folder where anything stands at that folder's `.claude/agent-memory-local`, a link that leads nowhere among it, with the `because` value `agent-memory-local kept`. `hooks.ts#paneCommands` passes `start.folder`, the pane's working directory. The comments of `claude-memory.ts` now name both moves and both conditions, and so do the comments of `hooks.ts` at `claudePaneCommand` and `paneCommands`, the title of the case at `claude-memory.test.ts:46`, and `changelog.md:6`, which also states where a subagent's first local-scope notes stand. The fix adds a guard and replaces no mechanism. New cases: two in `apps/desktop/test/claude-memory.test.ts` and one in `apps/desktop/test/hooks.test.ts`. The refusal case (a folder, and a link that leads nowhere) and the command case were seen red against `a463fe45`, each because a folder was named. The case where `.claude` holds only `agent-memory` has no red against `a463fe45`, so it was seen red on a mutant that checks `.claude` in place of `.claude/agent-memory-local` (`claude-memory.test.ts:136`). Every mutant of the fix was red. The `agentic mutate` runs over `claude-memory.ts` covered (f) never read, `.claude` checked in its place, a dangling link not counted, and the wrong `because`; the failing lines were read at `claude-memory.test.ts:143`, `:136`, `:148` and `:143` and at `hooks.test.ts:372`. The run over `hooks.ts` made the call pass `"/nowhere"` and failed at `hooks.test.ts:372`. `apps/desktop/test/pane-memory.test.ts` passes the stand-in case's folder and the pane's repository at its calls, and an empty folder at the real pane case's precondition. The comment at `apps/desktop/test/daemon-panes-claude.test.ts:328` now names the worktree's empty `.claude/agent-memory-local`. The evidence command `git grep -n -F "user-scope memory" -- agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write apps/desktop docs` was run again at `5440edeb`. Each place it printed stands. `changelog.md:6`, `design.md:48`, `:77` and `:95`, and `claude-memory.ts:13` state both moves. `plan.md:28` is a rejected row whose failure is the user-scope move alone. `claude-memory.test.ts:116` is condition (e)'s case. `round-1.md:17` and `:31` are this finding's own text. Runs at `5440edeb`, in `apps/desktop` (executed): `node scripts/test-in-electron.mjs` over the 81 files of the layers `logic`, `process` and `pty` that `node apps/desktop/scripts/tests-reading.mjs` printed for the changed paths exited 0, with 1436 cases passed and 3 skipped. The same three files as in phase 1 ran past the `pty` budget (`chain-pull-request`, `chain-judgments` and `chain-start`), and this pass changes none of them. `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0, with 258 cases passed and 11 skipped. `pnpm run typecheck` exited 0. `node apps/desktop/scripts/citations.mjs` exited 0. `env -u OWLERY_PANE_ACCOUNT pnpm run pane:memory` exited 0 on Claude Code 2.1.334: the stand-in case passed and the two real pane cases were skipped. Those real pane cases cover `hooks.ts`, which this pass changed, and the open rows of `gaps.md` *Not verified* already hold them for the orchestrator, so no row was added. The read of the range: `agentic range agentory/threads/1796167008-a-pane-under-an-account-asks-at-every-memory-write --from c8ed9a51 --out <scratch>/range.txt` printed `agentic range: c8ed9a510024da38064688a5302fe6251bbd8a20..5440edebc1ca948611548bd9e33b31ee136f32cc`, `wrote: <scratch>/range.txt, 1261 lines` and `bound: 40 lines, printed hunks cut at it: 3`, and it was read to its last line at `5440edeb`. No file this pass writes holds a statement HEAD contradicts. One frame line it does not write is left for the orchestrator: in `frame/design.md` *Scope* Out, the fold moved "An account folder Owlery made is not in the first case, since its link leads to the person's own `projects`. This narrows the issue's second *Done when* item, and Q1 names it." from the bullet on a `projects` link of another name to the bullet on a first local-scope note, where "the first case" no longer names that link. The sample: `git grep -n -F "user-scope"`, `git grep -n -F "agent-memory" -- apps docs scripts CLAUDE.md README.md` and `git grep -n -i "moves a subagent\|also moves"` printed no other statement of the conditions outside this work item's records. `docs/` has none until the settle, and `trail/phases/phase-1.md`, which lists five `because` values, is the phase's dated record and stands. The search is a sample, and statements in other words stand unread.
location: `apps/desktop/test/claude-memory.test.ts`, `apps/desktop/test/pane-memory.test.ts`, `apps/desktop/test/daemon-panes-claude.test.ts`, `apps/desktop/test/hooks.test.ts`
```

## Confirmations

What matched: H1, word for word. The claim was that `claude-memory.ts#memoryFolderOf` answers each condition of H1. `apps/desktop/src/daemon/adapters/claude-memory.ts:65-79` checks them in H1's order:
- (a) a null folder;
- (b) `realpathSync` of `C/projects`;
- (c) that real path against the real path of `C` followed by `projects`;
- (d) the last name `projects`, with `D` as its parent;
- (e) `lstat` of `C/agent-memory`, where a link that leads nowhere counts as something, and otherwise one real path with `D/agent-memory`.

`D` comes from `realpathSync`, so it is absolute. `apps/desktop/src/daemon/hooks.ts:143` sets the variable in the same `env` word as `CLAUDE_CONFIG_DIR`, after it, and leaves the command as it was where neither variable is given (read).

What matched: H2, word for word. `apps/desktop/package.json` adds `pane:memory`, which sets `OWLERY_PANE_MEMORY=1`. `apps/desktop/test/pane-memory.test.ts:61` runs nothing without that variable. The stand-in case checks three things: the refused write under a linked `projects` with nothing set (`:127-130`), the write made under the judged folder (`:133-139`), and the worktree's memory folder against a session of the repository (`:142-147`). The real pane cases skip unless `OWLERY_PANE_ACCOUNT` is set (`:239`, `:244`). They check that no `PermissionRequest` event arrived (`:214-217`) and that `PostToolUse` arrived (`:230`), and they remove the file (`:225`, `:231`) (read). The stand-in case passed on Claude Code 2.1.334 (executed, *Probes*).

What matched: H3. The two check lines in `## Rule changes` (`frame/design.md:94`, `:99`) name `apps/desktop/test/hooks.test.ts` and `apps/desktop/test/claude-memory.test.ts`, and both files exist at the target (read).

What matched: the `chosen` rows of *Alternatives considered*. The variable is set on the command line, and the shared `--settings` file is unchanged. Conditions (c) to (e) stand as in the row. `PANE_VARIABLES` gains `memory` (`hooks.ts:169`), which `withoutPaneVariables` drops for a pane spawned by `daemon-panes.ts:543` and for the gate at `gate.ts:110`. The judgment lives in its own module. H2's cases run only from their own command (read). The rows `left to the build` were judged as code, and the phase's choices are sound: `PaneStart.configDir` is optional, so a start that names none is read as an unknown folder and gets today's command. `daemon-panes.ts:409` and `:514` pass the whole answer of `foldersOf` at the first start and at a change of account.

What matched: the placement of the subject. *Scope* item 2 places the judgment in `claude-memory.ts`. `hooks.ts:216` calls `memoryFolderOf`, which is wiring, and `hooks.ts` adds no logic of the judgment (read).

What matched: S1, S2, S3, S5, S8 and S9 at the command and the daemon. The new `paneCommands` case at `apps/desktop/test/hooks.test.ts:341` holds:
- an account, and System default with a linked folder;
- a resume;
- a config folder with its own `projects`;
- a start that names no folder;
- a shell.

The `claudePaneCommand` case at `hooks.test.ts:247` holds the quoting and the order of the two variables. The new case at `apps/desktop/test/daemon-panes-claude.test.ts:119` holds S2 at a `Daemon`: the variable is on the command line alone, and a shell gets none. The two changed cases at `:306` and `:364` hold S1 and S8 across a change of account. The `withoutPaneVariables` case at `hooks.test.ts:388` holds S9. The existing command cases on the settings file still pass unchanged (S5). All of it was executed, as *Probes* lists.

What matched: S4, S6, S7 (user scope) and S10. S4 and S10 are held by the stand-in case (executed). Each condition of S6 has its own case in `apps/desktop/test/claude-memory.test.ts`, at `:67`, `:71`, `:83`, `:93` and `:111`. S7's user scope is held at `:56`, `:102` and `:111` (executed). The phase's mutant that renames the variable shows that S10's stand-in case fails on a CLI that drops it (read in `trail/phases/phase-1.md`). Without the variable, the executable falls back to the config folder's own path (`function i2t(){if(process.env.CLAUDE_CODE_REMOTE_MEMORY_DIR)return process.env.CLAUDE_CODE_REMOTE_MEMORY_DIR;return rt()}`, read at offset 320484441). Finding 1 names the one move S7 does not cover.

What matched: the phase record's claims. It claimed each new case was seen red and that each mutant in its table was red. This round read the cases and found that each asserts the `because` of the one condition it names, so a mutant of that condition changes the case's answer. The mutation runs were not run again (read). It claimed that the check `node apps/desktop/scripts/citations.mjs` passed. `claude-accounts.ts#linkOwn`, cited at `claude-memory.ts:7`, is a top-level export, which `apps/desktop/test/claude-memory.test.ts:11` imports (read).

What matched: each new test, read against its group, covers something no earlier case did: the new module, a new parameter of `claudePaneCommand`, the new field of `PaneStart`, and a new member of `PANE_VARIABLES`. The case at `apps/desktop/test/claude-memory.test.ts:37` pins only the variable's name. The command cases of `hooks.test.ts` pin the same name too, but this case is the only one that pins it in the module's own group, and it holds H1's name, so no finding is opened for it.

What matched: file size. The largest file the change touches is `apps/desktop/src/daemon/daemon-panes.ts`, at 723 lines. The change added 2 lines to a file that was already over the 500-line aim, and it stays under 800. The new module has 79 lines (executed, `wc -l`). `agentory/config.json` declares no `File length` key.

What matched: the records a later step acts on, apart from what finding 1 names. `routing.md`, the dated *Overlap with the release* row, the `Judgments of the run`, `gaps.md` and `pr.md` agree with the target:
- `gaps.md` names the orchestrator for the broad gate and for each real pane run;
- `pr.md` quotes Q1's question and its default, as the row asks;
- the repository has no pull request template and no contribution guide, so it asks nothing more of `pr.md`.

`Commit and pull request language` is English, so no `pr.<lang>.md` is owed (read).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's three *Done when* items in a real pane: an account, System default, and the hooks reaching every pane (S1, S2, S3, S5, `frame/questions.md` Q2). Each case starts a signed-in session and spends a person's usage, so this round did not run it. | `apps/desktop/test/pane-memory.test.ts:239`, `apps/desktop/test/pane-memory.test.ts:244` | the orchestrator, by `OWLERY_PANE_ACCOUNT=<folder> pnpm run pane:memory` in `apps/desktop`, as `gaps.md` names |
| The broad gate: the whole suite, the lint and the typecheck. This round ran only the test files the change touches, and the suite stays `unverified`. | the work item's tree | the orchestrator's broad run |
| Whether a subagent that declares `memory: local` reads and writes its notes under `D/projects/<project>/agent-memory-local/` in a session run with the variable. Finding 1 rests on reading the executable, not on a run. | `apps/desktop/src/daemon/hooks.ts:143` | the framer, by a probe like the one in `frame/design.md` *Grounding* for `memory: user` |

Nothing is left for the round itself. Once the fix pass answers finding 1, the orchestrator's runs on the real path come due, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives, and the inspector's spawn after them.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/claude-memory.test.ts test/hooks.test.ts --reporter=default` in `apps/desktop` | exit 0: 2 files and 41 cases passed |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-panes-claude.test.ts --reporter=default` in `apps/desktop` | exit 0: 15 cases passed |
| `env -u OWLERY_PANE_ACCOUNT pnpm run pane:memory` in `apps/desktop` | exit 0 on Claude Code 2.1.334: the stand-in case passed, and the two real pane cases were skipped |
| a Python `re.finditer` over the mapped executable of Claude Code 2.1.334 for `CLAUDE_CODE_REMOTE_MEMORY_DIR` | it printed each place that reads the variable, among them `_f`, the folder of a subagent's local-scope memory, which the frame's *Grounding* does not list |
| `grep -rn "^memory:"` over the plugin's `agents/` and `apps/desktop/role-bundle` | printed nothing: no agent of either declares a memory scope |
