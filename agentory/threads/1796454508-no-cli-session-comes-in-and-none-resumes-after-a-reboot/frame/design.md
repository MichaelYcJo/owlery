# Design: 1796454508-no-cli-session-comes-in-and-none-resumes-after-a-reboot

The work keeps each Claude Code pane's conversation in a record that outlives the daemon, offers a pane whose process ended again in its work item's view, resumes it on the person's word in the same pane, and lets a person bring a conversation the CLI already has for the repository's folders into a work item. Words used below: a *conversation* is what the agent's CLI keeps under one session id and resumes with `--resume`; a *pane record* is the daemon's record of one pane's conversation; *the live listing* is the CLI's own list of the conversations that run now, which for Claude Code is `claude agents --json`.

## Grounding

The tree as read at `0eccac15`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *What a session survives* | The record of each pane in the run folder with its latest id, the offer in the work item's view after any end of the daemon, the resume on the person's word, the check that no process runs the conversation, the cut turn named, and no shell brought back: *Scope* items 1 to 3. |
| `docs/architecture.md` *Rules that keep it portable* | Only neutral shapes and the kind's feature list cross the protocol: *Data & interfaces* H2 to H5, and *Scope* item 7. |
| `docs/architecture.md` *Agent adapters* | What is Claude Code's alone stands behind the adapter, and the fake adapter answers the same shape in the cases: *Scope* item 6 and H6. |
| `docs/architecture.md` *Overall layout* | Each new subject stands in a module of its own, the daemon's root only wires, a handler reaches the parts named in its signature, and no file passes 1,000 lines unless listed: the files of *Scope* items 1, 3, 4, 6 and 9, and the `left to the build` row on `daemon.ts` in `plan.md`. |
| `docs/architecture.md` *State lives in three places* | A pane's record is the daemon's state in its run folder and nothing of it is written in the person's repository: H1. |
| `docs/architecture.md` *The phone: the terminal session as a chat* | Hooks are added only to the sessions Owlery launches, and the user's own settings files are not changed: *Scope* item 6 reads the CLI's files and writes none. |
| `docs/architecture.md` *Authentication of the Claude adapter* | A change of a pane's account resumes its conversation by the latest id, and is refused where the two accounts' folders keep other conversations: the account rule of *Scope* item 3, and *Scope* item 8. |
| `docs/architecture.md` *Options for launching Claude Code* | A pane's Claude Code is launched on any version, so a version whose live listing cannot be read must refuse a resume: *Scope* item 3. |
| `docs/architecture.md` *Measure before building* | The time and tokens of a resume are unmeasured, stopped within 5 minutes and older apart: `frame/questions.md` Q2, and *Scope* item 10. |
| `docs/testing.md` *The layers*, *Stand-ins* and *The runs of a work item* | Every case starts panes through stand-ins and no case starts a real `claude`; the suites and commands of each phase's *Verified by* cell. |
| `docs/design.md` *A pull request that changes the window carries its screenshots* | The pull request carries shots of the pane's offer and of the list of conversations: *Scope* item 9. |
| `CLAUDE.md` *Framing and research* | *What the daemon could do beyond the issue*, and the inventory of *The nearest product's surfaces*. |

Facts the scope edges and decisions stand on, each labelled.

- **The daemon already keeps a pane's latest id in memory, from any event.** `apps/desktop/src/daemon/daemon-panes.ts` sets the session's conversation from every hook event whose `session_id` is a UUID, whatever else the input names, and a change of the pane's account resumes it. Nothing of it reaches a file. (read)
- **A pane's command already resumes by id.** `apps/desktop/src/daemon/hooks.ts` puts `--resume <id>` in place of `--continue` where a start names an id. (read)
- **No file of the run folder keeps a pane.** The state files of `apps/desktop/src/daemon/` are `accounts.json`, `repositories.json`, `keep-awake.json`, `last-look.json`, `limits.json`, `agent-memory.json`, `record-times.json`, `stage-models.json`, `stage-ranges.json` and `daemon.json`, read by `git grep -n '\.json"' -- 'apps/desktop/src/daemon/*.ts'` at `0eccac15`. (executed)
- **A pane that is not alive changes no line state and keeps no daemon from its idle exit.** `apps/desktop/src/shared/line-state.ts` reads live panes alone, and the idle check of `apps/desktop/src/daemon/daemon-clients.ts` counts alive panes alone. (read)
- **The pane kinds are a shell and Claude Code, and only Claude Code's declares `continues`.** `apps/desktop/src/daemon/pane-kinds.ts`. The change of an account in `daemon-panes.ts` and its offer in `apps/desktop/src/renderer/view/accounts.ts` read `continues` as the mark of a kind whose pane can be started again on its conversation. (read)
- **An account folder Owlery made shares the person's `projects` and not `sessions`.** `apps/desktop/src/daemon/adapters/claude-accounts.ts` links `projects` and leaves `sessions` out of its list of linked names. (read)
- **Each ledger entry of a role session names the session's own id.** The `session` field of `apps/desktop/src/shared/protocol-ledger.ts`. (read)
- **The live listing of Claude Code 2.1.335 answers per config folder, fast, and writes only a new folder's state file.** `claude agents --json` printed a JSON array whose entries hold `cwd`, `kind`, `name`, `pid`, `sessionId`, `startedAt` and `status` (`busy` or `idle`, `kind` `interactive`). Under the config folder of this session it listed 3 sessions, under the default `~/.claude` 2, and none was in both, so it lists the sessions of the folder `CLAUDE_CONFIG_DIR` names alone. Three runs took 0.12, 0.12 and 0.14 seconds (`/usr/bin/time -p`). On an empty config folder it printed `[]` and exited 0, and wrote `.claude.json` and `backups/` there; a second run changed neither the file's hash nor its time. On a copy of this session's populated config folder, its `.claude.json`, `settings.json`, `keybindings.json`, `CLAUDE.md`, `history.jsonl` and `sessions/`, it listed 3 sessions, and `shasum` and `stat -f '%m'` of every file and folder in the copy, compared before and after with `diff`, printed no difference and no new path. (executed, 2026-12-05)
- **Claude Code 2.1.335 resumes by its id a conversation kept under another folder.** A transcript written by hand under the project folder of folder `A`, in a config folder in the scratch directory, was resumed from folder `B` with no login, an API key that is no key and `ANTHROPIC_BASE_URL=http://127.0.0.1:9`, so no request left the machine. `claude -p --resume <id> "say ok"` went past the lookup to the API call (`ECONNREFUSED`), and an unknown id answered `No conversation found with session ID: <id>`. `claude --resume <id>` in a pseudo-terminal showed the conversation's earlier turns and took input. The resumed turns were appended to the same file under `A`'s project folder, with the same `sessionId` and with `cwd` naming `B`. (executed, 2026-12-05)
- **An interactive Claude Code ends when the process that holds its terminal lets go of it.** The same resume in a pseudo-terminal, idle at its prompt, exited with status 0 within 0.86 seconds after its holder closed the terminal's master side without a signal. It was not run during a turn, nor under a login. (executed, 2026-12-05)
- **A transcript's lines name the conversation's folder, branch and title, and the project folder's name does not settle the folder.** In a transcript of Claude Code 2.1.335 the lines of type `user`, `assistant`, `system` and `attachment` carry `cwd`, `gitBranch`, `sessionId`, `timestamp` and `version`; lines of type `ai-title` carry `aiTitle`, and `last-prompt` carries `lastPrompt`. A project folder is named by the folder's path with every character other than a letter or a digit written as `-`, so two paths can share a name, and a conversation resumed elsewhere stays in its first folder's file (the fact above). A subagent's transcript stands in `<id>/subagents/`, and its lines carry the parent's `sessionId` with an `agentId`. (executed, 2026-12-05; keys and counts read, no line's text)
- **A person's transcripts are too large to read whole at each listing.** The person's `projects` folder held 35 project folders and 83 transcripts, 611 MB in all, the largest 57 MB. (executed, 2026-12-05)
- **The files this work grows, measured.** Under `apps/desktop/src`: `daemon/daemon.ts` 880 lines, `daemon/daemon-panes.ts` 723, `daemon/daemon-handlers.ts` 147, `daemon/daemon-clients.ts` 361, `daemon/hooks.ts` 324, `daemon/adapters/adapter.ts` 168, `daemon/adapters/fake.ts` 140, `shared/protocol.ts` 241, `shared/protocol-sessions.ts` 118, `renderer/work-item-view.ts` 264, `renderer/view/pane.ts` 335. The guide is 800 lines and the limit 1,000 (`scripts/file-sizes.mjs`); `renderer/index.html` is listed past the limit. (executed, `wc -l` at `0eccac15`)
- **#36's study decided how a conversation comes back.** Its frame, read at `cbb2e69e` as `seal/threads/1795339000-sessions-outlive-the-daemon/frame/plan.md`, chose one daemon as the holder and the resume by id on the person's word (row A), dropped presetting the id with `--session-id` (row H), and left the check by a recorded process id to this work, with the live listing as the default (row J). (read)

## The nearest product's surfaces

Orca, read at `stablyai/orca` `da669f0d2c16bad0ca080f4118c1a799343c2595` (2026-12-04), a shallow clone in the framer's scratch directory. Its user document `docs/site/content/docs/agents/session-history.mdx` and the code under `src/renderer/src/components/right-sidebar/ai-vault/` and `src/renderer/src/components/terminal-pane/pty-connection/startup/` were read; the app was not run. (read)

| Surface a person touches | The job the person does there | Where Orca's code stands | What this work takes |
|---|---|---|---|
| The right sidebar's "Agent Session History" panel, with a count and a search box | Finds a past conversation of any of about twenty CLIs | `ai-vault/panel/`, `ai-vault/search/` | The list, scoped to the repository, with words that filter it (*Scope* item 9) |
| The scope toggle: Workspace, Project, All | Narrows the list to the worktree or the project | `ai-vault/scope/ai-vault-scope-state.ts` | The work item's own folder first, then the repository's other folders; no list of the whole machine |
| View options: agents, sort, group, hide empty | Chooses which CLIs are scanned and how rows are ordered | `ai-vault/scope/ai-vault-view-defaults.ts` | Newest first only; one pane kind resumes today |
| A row's details: folder, branch, model, message count, first prompt with Copy, latest turns | Recognises the conversation before resuming it | `session-history.mdx`, *Resume a session* | Title, folder, branch, age and account on the row |
| Resume, and dragging a row into the workspace | Opens a new terminal in the conversation's own folder on `--resume` | `ai-vault/session-actions/ai-vault-session-resume.ts`, `src/shared/agent-launch/startup/agent-resume-argv.ts` | Resume into the work item the person is in (*Scope* item 5) |
| Copy resume command, Copy session ID, Copy log path, Open log, Reveal log, Open cwd | Runs the resume in another terminal, or reads the raw transcript | `ai-vault/session-actions/ai-vault-session-log-open.ts`, `ai-vault-session-path-actions.ts` | Nothing; a follow-up of *What the daemon could do beyond the issue* |
| Delete a session | Removes a transcript | `ai-vault/session-actions/ai-vault-session-delete-action.ts` | Nothing: Owlery writes none of the CLI's files |
| Fork to the CLI with `--fork-session` | Continues a chat's conversation in a terminal without two writers | `ai-vault/session-actions/ai-vault-session-cli-fork.ts` | Nothing: a second writer is refused, not forked (`plan.md` *Alternatives considered*) |
| A pane restored after a reboot | Gets the agent back with no step: Orca resumes saved panes by itself | `terminal-pane/pty-connection/startup/cold-restore-resume-startup.ts`, `src/main/ipc/pty/host-env/saved-resume-admission.ts` | The offer, resumed on the person's word |
| A restored pane whose folder is gone | Reads a notice that the terminal started at the workspace's root instead | `terminal-pane/pty-connection/startup/startup-cwd-fallback-notice.ts` | The pane names the gone folder and resumes nowhere else |
| A resume whose conversation runs elsewhere, with Retry | Learns the conversation is open in another pane | `terminal-pane/pty-connection/startup/pane-resume-owned-elsewhere.ts` | The refusal names the process or the pane |

The tools a person uses every day for the same job are Claude Code's own: `claude --continue` and `claude --resume` with its picker in a terminal, and `/resume` inside a session. Owlery keeps `--continue` as a choice of the pane bar, and the list of *Scope* item 9 is the picker scoped to the repository. A person who types `/resume` inside a pane moves it to another conversation, and the pane record follows the latest id (*Scope* item 2).

## What the daemon could do beyond the issue

| What | Why the daemon can | Mark |
|---|---|---|
| Write one log line at each resume's first hook event, with the milliseconds from the resume's start, the pane's id and no path or title | It starts the resume and receives the first event; every real resume then measures the time half of `frame/questions.md` Q2 | cheap and in scope: *Scope* item 10 |
| Leave out of the list each conversation the ledger names as a role session's | Role sessions write transcripts in the worktrees too, and the ledger names their ids | cheap and in scope: *Scope* item 4 |
| Count on the summary after a restart how many panes wait to resume, and mark their work items' lines | The daemon reads the pane records at its start | follow-up issue |
| End the process of a Claude Code pane idle past a set time and resume it when the person comes back (the issue's first comment) | It keeps each pane's id and state | follow-up issue, after #75 measures an idle process's memory |
| Open a role session's own conversation from its stage on the approval line (the issue's third comment) | The ledger names each stage's session id, and *Scope* item 5 resumes any conversation into a pane | follow-up issue |
| Show each listed conversation's cost so far, marked as converted where it is | The transcript's end holds a cost line, and the ledger's rule says how a cost is marked | follow-up issue |
| Copy a conversation's resume command or open its transcript from the list | The daemon knows the id and the file | follow-up issue |

## Scope

In.

1. **The pane records** stand in `apps/desktop/src/daemon/pane-records.ts`, which reads and writes `panes.json` of the run folder (H1). A Claude Code pane of a work item gets a record once a hook event carried its id (*Scope* item 2), and the record is written again when its id, its account, its agent's last state, its tab's name or colour, or its process's end changes. A close of the pane, a delete of its work item and a removal of its repository take the record out. An archive and a stop of the daemon keep it. A shell pane, a setup pane and a sign-in pane get none.
2. **The id comes from the pane's own events.** The daemon takes a pane's latest id only from a hook event whose input names no `agent_id`, so a subagent's event never moves the pane to the subagent's id. This changes the reading in `apps/desktop/src/daemon/daemon-panes.ts`, and the change of an account then resumes the same id.
3. **The resume** stands in `apps/desktop/src/daemon/daemon-resume.ts`, a subject the root wires and the handler table reaches. At the daemon's start it lists each pane record as a pane of its work item whose process has ended, with its tab's name and colour. It offers a resume on every listed pane of a kind that resumes whose process has ended and whose id is known, a pane that ended while the daemon ran among them (H2). At a `resume` (H3) it refuses, with a sentence and nothing started, in this order: the work item is not listed, is archived or is being deleted; its worktree's folder does not exist; the work item names a branch that no longer exists in its repository; the agent no longer keeps the conversation; a live pane of this daemon runs it; the live listing names it under a config folder that keeps the same conversations; the live listing of such a folder cannot be read; a resume of the pane waits already. Otherwise it starts the CLI with `--resume <id>` in the same pane, under the record's account where the daemon still keeps it, and otherwise under the account the work item gives where that account's folder keeps the same conversations, at the size the window last gave the pane. Where the agent was working at the record's last event, the pane prints a line that its turn was cut, before the CLI's first output.
4. **The list of a repository's conversations** stands in `apps/desktop/src/daemon/daemon-conversations.ts`. At a `conversations` request (H4) it lists the conversations the adapter finds under each distinct conversations folder of the accounts the daemon keeps, System default's among them, whose newest line naming a folder names the repository's main checkout or a folder under it, or a worktree folder of one of the repository's work items, archived ones among them. It leaves out each conversation the ledger names as a role session's, and each subagent's. Each entry says whether its folder and its branch still exist, and which live pane of this daemon runs it, where one does.
5. **Bringing a conversation into a work item.** At a `bringIn` (H5) the daemon starts a new Claude Code pane in the work item's worktree on `--resume <id>`, under the work item's account where that account's folder keeps the conversation, and otherwise under the first account, in the daemon's order, whose folder keeps it. It refuses as *Scope* item 3 refuses, except on the conversation's own folder and branch, since the person picked the place. The new pane gets a record at its first event like any pane.
6. **Claude Code's part** stands in `apps/desktop/src/daemon/adapters/claude-conversations.ts`. It finds the conversations of a config folder and reads, from a bounded part at each transcript's start and end, each one's newest folder and branch, its newest title or else its first prompt, and its file's modified time. It runs `claude agents --json` under a config folder and reads the ids it lists, and only under a folder that already holds the CLI's state file `.claude.json`: a folder without it has never run the CLI, so no conversation runs under it, and the adapter answers no running ids there without running the command, which would write that file and `backups/` into it. Under a folder that holds the file, the command left every file byte for byte and in its time (*Grounding*, the live listing). It opens every file of the CLI for reading alone and writes none. The adapter's interface gains the members of H6, which `apps/desktop/src/daemon/adapters/adapter.ts` declares and the fake adapter of `apps/desktop/src/daemon/adapters/fake.ts` answers from a folder of stand-in transcripts and a stand-in live listing.
7. **The protocol** carries the fields and messages of H2 to H5. The types of a listed conversation stand in `apps/desktop/src/shared/protocol-conversations.ts`. The pane kind of Claude Code declares `resumes`, and the shell's does not.
8. **A change of a pane's account reads `resumes`.** The daemon's refusal of a change for a kind that resumes nothing reads the kind's `resumes`. The window's offer of the change reads `resumes` where the daemon sends the field, and `continues` where a daemon of an earlier build sends none.
9. **The window.** A pane that offers a resume shows a control that resumes it, and a pane whose place is gone shows why in place of the control; the view stays as it is against a daemon that sends no offer. The pane bar of a work item, for a kind that declares `resumes`, offers a list of the repository's conversations: the work item's own folder first, then the repository's other folders, each newest first, each row with its title, folder, branch, age and account, a mark where its folder or branch is gone or a pane runs it, and words that filter the rows. Choosing a row brings it into this work item. The list is drawn by `apps/desktop/src/renderer/conversations-dialog.ts`, and its rows and words are composed in `apps/desktop/src/renderer/view/conversations.ts`. The pull request carries the screenshots `docs/design.md` asks of each view it changes.
10. **A log line at a resume's first event.** The daemon writes one line into its log at the first hook event of a pane it resumed or brought in: the pane's id, whether the resume came from a pane record, an ended pane or the list, and the milliseconds from the start of the CLI to that event. It holds counts and no path, title or id of a conversation.
11. **The cases.** Each new module's cases stand in the test file along it: `apps/desktop/test/pane-records.test.ts`, `apps/desktop/test/daemon-resume.test.ts`, `apps/desktop/test/daemon-conversations.test.ts`, `apps/desktop/test/claude-conversations.test.ts` and `apps/desktop/test/view-conversations.test.ts`. Every pane starts through a stand-in shell, and no case starts a real `claude`.

Out, each with why.

- **A resume without the person's word**, at the daemon's start or when a window connects: `plan.md` *Alternatives considered*.
- **Shell panes' tabs after a restart**: a shell has no conversation and its process is not brought back (`docs/architecture.md` *What a session survives*).
- **Another CLI's conversations.** No pane kind of another CLI exists (`apps/desktop/src/shared/protocol-sessions.ts`); a kind added later declares `resumes` only once its resume is checked, and until then its panes get no record and offer nothing.
- **The time and tokens of a resume, and the run of each promise on a real login**: no agent of this release runs a real `claude` login session, so both are the owner's (`frame/questions.md` Q1 and Q2).
- **The three rows the settle of release 0.0.2 carried to this issue.** Whether a Claude Code pane's process ends when its daemon stops is answered for a pane at its prompt by the probe of *Grounding*, and the check of *Scope* item 3 holds whichever way a working pane ends. Whether a subagent's hook events carry the pane's own id no longer changes what is built, since *Scope* item 2 takes the id from the pane's own events alone. Whether Owlery's hooks reach a `claude --bg` session stays with the row "Holding the terminals apart from the daemon" of `docs/architecture.md` *Open decisions*.
- **The follow-ups** of *What the daemon could do beyond the issue*.

## How the issue's *Done when* is met

| *Done when* | Reading the frame takes | What it leaves |
|---|---|---|
| 1, the id kept with the work item in state that outlives the daemon | *Scope* items 1 and 2, H1 | Nothing |
| 2, the session from before a reboot offered and resumed | *Scope* item 3, H2 and H3 | The run on a real login, the owner's (`frame/questions.md` Q1) |
| 3, the CLI's conversations of a repository listed and brought in | *Scope* items 4 to 6 and 9, H4 and H5 | The run on a real login, the owner's (Q1) |
| 4, a gone branch or folder named and not resumed elsewhere | *Scope* item 3, H2's `why` and H4's marks | Nothing |
| 5, the time and tokens of a resume measured and written into `docs/architecture.md` | Not met by this work: no agent of this release runs a real login session | The whole item, the owner's (Q2); *Scope* item 10 logs the time half of each real resume |
| 6, the CLI's files read only and the user's settings files unchanged | *Scope* item 6 and S13 | Nothing |
| 7, the protocol carries a session's id and its "can resume" as a feature of the pane's kind, with no vendor field | Met narrower than its words: the kind carries `resumes`, a listed conversation carries its id as an opaque text, and a pane record's id stays in the daemon, by `docs/architecture.md` *What a session survives* (`plan.md` *Alternatives considered*, row 11) | The id of a pane's own conversation over the protocol, which policy keeps in the daemon |

So the work's pull request names the issue as `Part of #61`, and the issue stays open on item 5 (`docs/roadmap.md` *Releases and the tracker*, the bullet opening "A pull request closes an issue only where it meets every item").

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 A pane comes back after the daemon | Given a Claude Code pane of a work item whose events carried an id, named and coloured by the person, when the daemon stops and another starts on the same run folder, then the new daemon lists a pane of that work item whose process has ended, with the same name and colour, offering a resume. | `daemon-resume.test.ts` |
| S2 The resume | Given S1, when the person resumes the pane, then the daemon starts the CLI with `--resume <id>` in that pane, in the work item's worktree, under the pane's account, and the pane is alive. | `daemon-resume.test.ts` |
| S3 An ended pane | Given a Claude Code pane whose process ended while the daemon ran, when the person resumes it, then the same happens as in S2. | `daemon-resume.test.ts` |
| S4 The cut turn | Given a pane record whose agent was working at its last event, when it is resumed, then the pane prints that the turn was cut before the CLI's output; a record whose agent was waiting or finished prints no such line. | `daemon-resume.test.ts` |
| S5 The latest id | Given a pane whose events carried one id, then a second, and then an event with an `agent_id` and a third id, when the daemon restarts and the pane is resumed, then the resume names the second id. | `daemon-resume.test.ts` |
| S6 A gone place | Given a pane record whose work item's worktree folder was removed, or whose work item names a branch that no longer exists, or whose conversation the agent no longer keeps, then the pane says which and offers no resume, and a `resume` is refused with that sentence. | `daemon-resume.test.ts` |
| S7 One conversation, one process | Given a conversation that a live pane of this daemon runs, or that the live listing names under a folder keeping the same conversations, when a resume or a bring-in names it, then it is refused with the pane or the process named, and nothing starts. Two resumes of one pane sent at once start one process. | `daemon-resume.test.ts` |
| S8 A listing that cannot be read | Given an adapter whose live listing fails, or prints no JSON array, or an adapter with no live listing, when a resume is asked, then it is refused with a sentence that the daemon cannot tell whether another process runs the conversation. | `daemon-resume.test.ts` |
| S9 The records' lifetime | A close of the pane, a delete of its work item and a removal of its repository take the record out; an archive keeps it, and the view of the restored work item offers it again; a shell pane gets none. | `daemon-resume.test.ts`, `pane-records.test.ts` |
| S10 The records file | A missing `panes.json` reads as no records. A file that holds no JSON, or whose shape this build does not read, is kept aside as `panes-unread-<UTC time>.json`, the daemon starts with no records, and its log says so. A record this build cannot read, inside a file it reads, is kept in the file at each write and offered nowhere. A field this build does not know is kept as it stands. | `pane-records.test.ts` |
| S11 The repository's conversations | Given stand-in transcripts under two accounts' folders, one in the main checkout, one in a work item's worktree, one in a subfolder, one resumed into a worktree from a folder outside the repository, one outside the repository, one a role session's id in the ledger and one a subagent's, when the window asks for the repository's conversations, then the list holds the first four, newest first, each with its folder, branch, title and accounts, and marks a removed folder and a deleted branch. | `daemon-conversations.test.ts`, `claude-conversations.test.ts` |
| S12 Bringing one in | Given S11, when the person brings a listed conversation into a work item, then a new Claude Code pane of that work item starts on `--resume <id>` in its worktree under the account rule of *Scope* item 5, and a conversation no kept account's folder holds is refused. | `daemon-conversations.test.ts` |
| S13 Reading only | A listing reads no transcript whole, and leaves every file of the stand-in config folders as it was, byte for byte and in its modified time. The check of running ids runs the live listing only under a config folder that holds `.claude.json`, with that folder in `CLAUDE_CONFIG_DIR`, and answers no running ids for a folder without it, having run nothing there. Under a populated config folder the live listing of Claude Code 2.1.335 left every file as it was. | `claude-conversations.test.ts`, with a stand-in for `claude` that notes each run and its variable; the probe of *Grounding* on a copy of a populated config folder |
| S14 The window | A pane with an offer shows its control, a gone place shows its reason, and the list draws its rows, filters by words and brings a chosen row in; against a daemon of an earlier build that sends no `resumes`, the window shows neither. | `view-conversations.test.ts`, the built-app run, the screenshots |
| S15 Older and newer builds | A window of this build against a daemon that sends no `resumes` and refuses `conversations` shows no offer and no list; a daemon of this build answers a window of an earlier build as before, with the ended panes listed as panes whose process has ended. | `daemon-resume.test.ts` |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `panes.json` in the daemon's run folder holds `{"records": [...]}`. Each record holds `id`, a number the store gives and never gives again within the file; `workItemId`; `kind`, a pane kind; `conversation`, the latest id, a UUID; `accountId`, a number or null; `name` and `colour` as `SessionInfo` holds them; `working`, true where the agent's state at its last event was `working`; and `endedAt`, the daemon's clock when its process ended, or null while it runs or where its daemon ended first. The daemon writes the whole file at once (`apps/desktop/src/daemon/whole-file.ts`). | Each later daemon of this build and of every build after it, through `pane-records.ts` |
| H2 | `PaneKindInfo` gains `resumes?: boolean`, true where a pane of the kind can start again on its conversation by the conversation's id; absent reads as false. `SessionInfo` gains `resume?: PaneResume \| null`, where `PaneResume` is `{ can: true; cut: boolean } \| { can: false; why: "folder-gone" \| "branch-gone" \| "conversation-gone" \| "archived" }`; null or absent where the pane offers nothing because it is alive, its kind resumes nothing, or no id is known. No field names a vendor, and no field carries a pane's id of a conversation. | The window of this build; a window of an earlier build ignores both |
| H3 | Client message `{ type: "resume"; requestId: number; id: number }`, with the pane's id. The daemon answers `done` once the CLI started, or `error` with the sentence of the refusal of *Scope* item 3. | The window, and a later client such as the phone |
| H4 | Client message `{ type: "conversations"; requestId: number; repoId: number }`. The daemon answers `{ type: "conversations"; requestId: number; conversations: ListedConversation[]; unread: number }`, where `ListedConversation` is `{ conversation: string; title: string \| null; folder: string; branch: string \| null; folderGone: boolean; branchGone: boolean; lastAt: number; accountIds: number[]; paneId: number \| null }` and `unread` counts the transcripts the adapter could not read. `conversation` is an opaque text the window sends back unchanged. | The window; a later client |
| H5 | Client message `{ type: "bringIn"; requestId: number; workItemId: number; conversation: string; cols: number; rows: number }`. The daemon answers `started` with the new pane's `SessionInfo`, or `error` with its sentence. | The window; a later client |
| H6 | The adapter's interface gains two optional members, named neutrally. One lists the conversations a config folder keeps, each with its id, its newest folder and branch, its title or first prompt, its file's modified time, and whether the adapter could read it. The other answers the ids of the conversations that run now under a config folder, or rejects where it cannot tell. An adapter without them lists nothing, and the daemon refuses every resume. | Phase 2, which lists through the first; phase 1, which checks through the second |

## Rule changes

- change
  file: docs/architecture.md
  section: What a session survives
  from: Whether a Claude Code pane takes it has not been run, and the first real session of issue #61's work answers it.
  to: A Claude Code pane takes it: Claude Code 2.1.335, resumed on a conversation in a pseudo-terminal with no login, exited 0.86 seconds after the process that held its terminal let go of it (probed 2026-12-05, at its prompt and not during a turn).
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: Claude Code 칸이 그 신호에 끝나는지는 아직 돌려 보지 않았고, 이슈 #61 작업의 첫 실제 세션이 답합니다.
  to: Claude Code 칸은 그 신호에 끝납니다. Claude Code 2.1.335를 로그인 없이 가상 터미널에서 한 대화로 이어 띄웠더니, 터미널을 쥔 프로세스가 터미널을 놓은 뒤 0.86초 안에 끝났습니다(2026-12-05에 실험했고, 턴 중이 아니라 입력을 기다릴 때였습니다).
- change
  file: docs/architecture.md
  section: What a session survives
  from: The table says what each event does once the two rules below it are built: the run's rule is built, and the panes' rule names the issue that builds it.
  to: The table says what each event does under the two rules below it.
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 아래 표는 그 밑의 두 규칙을 만든 뒤에 일마다 어떻게 되는지를 적은 것입니다. 실행 쪽 규칙은 만들어졌고, 칸 쪽 규칙은 그것을 만드는 이슈를 밝힙니다.
  to: 아래 표는 그 밑의 두 규칙 아래에서 일마다 어떻게 되는지를 적은 것입니다.
- change
  file: docs/architecture.md
  section: What a session survives
  from: The daemon keeps a record of each pane in its run folder: its work item, its kind, its folder, the name and the colour a person gave its tab, and the session id that its agent's hook events carry. Until that record is built, a pane's name and colour live on the daemon's session, as long as the pane. It keeps the latest id, because a person can move a pane to another conversation, as Claude Code's `/resume` does.
  to: The daemon keeps a record of each pane of a kind that resumes, once its agent's hook events carried a session id, in `panes.json` of its run folder: its work item, its kind, the account it runs under, the name and the colour a person gave its tab, the latest session id, and whether its agent was working at its last event. It keeps the latest id, because a person can move a pane to another conversation, as Claude Code's `/resume` does, and it takes the id only from an event whose input names no subagent's `agent_id`. A close of the pane, a delete of its work item and a removal of its repository take the record out, and an archive keeps it. A shell pane's name and colour live on the daemon's session, as long as the pane.
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 데몬은 칸마다 기록을 실행 폴더에 둡니다. 그 칸의 작업, 종류, 폴더, 사람이 그 탭에 준 이름과 색, 그리고 에이전트의 훅 이벤트에 실려 오는 세션 ID입니다. 그 기록이 생기기 전까지 칸의 이름과 색은 데몬의 세션에 있고, 칸이 있는 동안만 있습니다. ID는 가장 나중 것을 둡니다. 사람이 Claude Code의 `/resume`처럼 칸을 다른 대화로 옮길 수 있기 때문입니다.
  to: 데몬은 이어 갈 수 있는 종류의 칸마다, 에이전트의 훅 이벤트에 세션 ID가 실려 온 뒤로 기록을 실행 폴더의 `panes.json`에 둡니다. 그 칸의 작업, 종류, 칸이 도는 계정, 사람이 그 탭에 준 이름과 색, 가장 나중 세션 ID, 그리고 마지막 이벤트 때 에이전트가 일하던 중이었는지입니다. ID는 가장 나중 것을 둡니다. 사람이 Claude Code의 `/resume`처럼 칸을 다른 대화로 옮길 수 있기 때문입니다. ID는 입력이 하위 에이전트의 `agent_id`를 밝히지 않는 이벤트에서만 받습니다. 칸을 닫거나 그 작업을 지우거나 그 저장소를 빼면 기록이 빠지고, 보관해도 기록은 남습니다. 셸 칸의 이름과 색은 데몬의 세션에 있고, 칸이 있는 동안만 있습니다.
- change
  file: docs/architecture.md
  section: What a session survives
  from: After a restart of the daemon, a crash or a restart of the Mac, the work item's view offers the pane again, and on the person's word the daemon starts the agent's CLI on that conversation, which is `claude --resume <session ID>` for Claude Code. The process is new, so a turn that was under way is cut, and the pane says so. Before it resumes, the daemon checks that no process still runs that conversation: a process that ignores the hangup of its terminal outlives the daemon (probed 2026-11-22 with a stand-in for the agent), and one conversation is not opened in two processes. The id stays in the daemon. The protocol carries only that a kind of pane can resume ([Rules that keep it portable](#rules-that-keep-it-portable)).
  to: After a restart of the daemon, a crash or a restart of the Mac, the work item's view offers the pane again as a pane whose process has ended, and a pane whose process ended while the daemon ran is offered the same way. On the person's word the daemon starts the agent's CLI on that conversation in the same pane, which is `claude --resume <session ID>` for Claude Code. The process is new, so a turn that was under way is cut, and the pane says so before the CLI's first output. The daemon does not resume where the work item's worktree no longer exists, where the work item's branch no longer exists, or where the agent no longer keeps the conversation, and the pane names which. Before it resumes, it checks that no process still runs that conversation: none of its own panes, and none of the sessions the agent lists as running under each config folder that keeps the same conversations, which for Claude Code is `claude agents --json`. A process that ignores the hangup of its terminal outlives the daemon (probed 2026-11-22 with a stand-in for the agent), and one conversation is not opened in two processes. Where that listing cannot be read, the daemon does not resume and says so. The id of a pane's conversation stays in the daemon. The protocol carries that a kind of pane can resume, and why a pane that has ended cannot ([Rules that keep it portable](#rules-that-keep-it-portable)).
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 데몬이 다시 시작했거나 죽었거나 Mac이 다시 시작된 뒤에는 그 작업의 화면이 칸을 다시 내놓고, 사람이 시키면 데몬이 에이전트의 CLI를 그 대화에서 시작합니다. Claude Code에서는 `claude --resume <세션 ID>`입니다. 프로세스는 새것이므로 하던 턴은 끊기고, 칸이 그렇게 알립니다. 이어 가기 전에 데몬은 그 대화를 아직 돌리는 프로세스가 없는지 확인합니다. 터미널이 끊기는 신호를 무시하는 프로세스는 데몬보다 오래 살고(2026-11-22에 에이전트 대신 세운 프로세스로 실험), 한 대화를 두 프로세스에서 열지 않기 때문입니다. ID는 데몬 안에만 둡니다. 프로토콜에는 그 종류의 칸이 이어 갈 수 있다는 것만 싣습니다([이식할 수 있게 지키는 규칙](#이식할-수-있게-지키는-규칙)).
  to: 데몬이 다시 시작했거나 죽었거나 Mac이 다시 시작된 뒤에는 그 작업의 화면이 칸을 프로세스가 끝난 칸으로 다시 내놓고, 데몬이 도는 동안 프로세스가 끝난 칸도 똑같이 내놓습니다. 사람이 시키면 데몬이 에이전트의 CLI를 같은 칸에서 그 대화로 시작합니다. Claude Code에서는 `claude --resume <세션 ID>`입니다. 프로세스는 새것이므로 하던 턴은 끊기고, 칸이 CLI의 첫 출력보다 먼저 그렇게 알립니다. 작업의 워크트리가 없어졌거나, 작업의 브랜치가 없어졌거나, 에이전트가 그 대화를 더는 갖고 있지 않으면 데몬은 이어 가지 않고, 칸이 그중 무엇인지 밝힙니다. 이어 가기 전에 데몬은 그 대화를 아직 돌리는 프로세스가 없는지 확인합니다. 자기 칸 가운데 없어야 하고, 같은 대화를 갖는 설정 폴더마다 에이전트가 돌고 있다고 꼽는 세션 가운데에도 없어야 합니다. Claude Code에서 그 목록은 `claude agents --json`입니다. 터미널이 끊기는 신호를 무시하는 프로세스는 데몬보다 오래 살고(2026-11-22에 에이전트 대신 세운 프로세스로 실험), 한 대화를 두 프로세스에서 열지 않기 때문입니다. 그 목록을 읽지 못하면 데몬은 이어 가지 않고 그렇게 알립니다. 칸의 대화 ID는 데몬 안에만 둡니다. 프로토콜에는 그 종류의 칸이 이어 갈 수 있다는 것과, 끝난 칸이 이어 갈 수 없을 때 그 까닭을 싣습니다([이식할 수 있게 지키는 규칙](#이식할-수-있게-지키는-규칙)).
- change
  file: docs/architecture.md
  section: What a session survives
  from: Issue #61 builds the panes' part in milestone 4. Until then a Claude Code pane returns to the latest conversation of its folder with `--continue` ([Options for launching Claude Code](#options-for-launching-claude-code)).
  to: A new Claude Code pane can still start on the latest conversation of its folder with `--continue` ([Options for launching Claude Code](#options-for-launching-claude-code)).
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: 칸 쪽은 이슈 #61이 마일스톤 4에서 만듭니다. 그때까지 Claude Code 칸은 `--continue`로 그 폴더의 가장 최근 대화로 돌아갑니다([Claude Code를 띄우는 옵션](#claude-code를-띄우는-옵션)).
  to: 새 Claude Code 칸은 지금도 `--continue`로 그 폴더의 가장 최근 대화에서 시작할 수 있습니다([Claude Code를 띄우는 옵션](#claude-code를-띄우는-옵션)).
- change
  file: docs/architecture.md
  section: What a session survives
  from: check: apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/repositories.test.ts
  to: check: apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/pane-records.test.ts apps/desktop/test/daemon-resume.test.ts
- change
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  from: check: apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/repositories.test.ts
  to: check: apps/desktop/test/chain-handover-cut.test.ts apps/desktop/test/repositories.test.ts apps/desktop/test/pane-records.test.ts apps/desktop/test/daemon-resume.test.ts
- add
  file: docs/architecture.md
  section: What a session survives
  to: **A person brings a conversation the agent's CLI already has into a work item, from a list of the conversations of the work item's repository.** The list holds each conversation that the agent keeps under the config folder of an account the daemon keeps, System default's among them, and whose newest line naming a folder names the repository's main checkout, a folder under it, or the worktree of one of its work items. A role session's conversation, which the ledger names, and a subagent's are left out. The work item's own folder comes first, then the repository's other folders, each newest first, and each row says its title, folder, branch, age and account, and whether its folder or its branch is gone or a pane runs it. Choosing one starts a Claude Code pane of the work item on that conversation in the work item's worktree, under the work item's account where that account's folder keeps it, after the same check that no process runs it. Claude Code 2.1.335 resumed by its id a conversation kept under another folder, and wrote the turns after it into the same file (probed 2026-12-05 with no login). The list reads the agent's files and writes none. Claude Code keeps its conversations in `projects/` of its config folder, one file to a conversation, and the format is not public, so the daemon reads a bounded part at each file's start and end, a person's folder having held 611 MB of them (2026-12-05), and a file it cannot read is counted and left out. The protocol names a listed conversation by its id, as a text the window sends back unchanged, and no field names a vendor.
    check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts
- add
  file: docs/architecture.ko.md
  section: 세션이 견디는 것
  to: **사람은 에이전트의 CLI에 이미 있는 대화를 작업의 저장소 대화 목록에서 골라 작업으로 가져옵니다.** 목록에는 데몬이 두는 계정(System default 포함)의 설정 폴더에 에이전트가 갖고 있는 대화 가운데, 폴더를 밝히는 가장 나중 줄이 저장소의 메인 체크아웃이나 그 아래 폴더, 또는 그 저장소 작업의 워크트리를 가리키는 대화가 오릅니다. 비용 장부가 밝히는 역할 세션의 대화와 하위 에이전트의 대화는 뺍니다. 작업 자신의 폴더가 먼저, 그다음 저장소의 다른 폴더가 오고, 저마다 최근 것이 먼저입니다. 줄마다 제목, 폴더, 브랜치, 지난 시간, 계정과 함께, 폴더나 브랜치가 없어졌는지와 그 대화를 돌리는 칸이 있는지를 밝힙니다. 하나를 고르면 아무 프로세스도 그 대화를 돌리지 않는지 같은 확인을 거친 뒤, 작업의 워크트리에서 그 대화로 작업의 Claude Code 칸을 띄웁니다. 계정은 작업의 계정 폴더가 그 대화를 가지면 그 계정입니다. Claude Code 2.1.335는 다른 폴더에 둔 대화를 ID로 이어 띄웠고, 그 뒤의 턴을 같은 파일에 적었습니다(2026-12-05에 로그인 없이 실험). 목록은 에이전트의 파일을 읽기만 하고 아무것도 쓰지 않습니다. Claude Code는 대화를 설정 폴더의 `projects/`에 대화마다 파일 하나로 두고, 그 형식은 공개되지 않았습니다. 한 사람의 폴더가 611 MB를 담고 있었으므로(2026-12-05) 데몬은 파일마다 앞과 끝의 정해진 부분만 읽고, 읽지 못한 파일은 세기만 하고 뺍니다. 프로토콜은 목록의 대화를 창이 그대로 돌려보내는 글자인 ID로 부르고, 어떤 필드도 회사 이름을 밝히지 않습니다.
    check: apps/desktop/test/daemon-conversations.test.ts apps/desktop/test/claude-conversations.test.ts apps/desktop/test/view-conversations.test.ts
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: | `--resume <session ID>`, `--session-id <uuid>` | Resumes a stopped session, and lets the daemon set the session ID in advance. The time and tokens of resume have not been measured yet |
  to: | `--resume <session ID>`, `--session-id <uuid>` | `--resume` starts a pane whose process has ended on its conversation, and a pane a person brings a conversation into, in a new process under the same id; `--fork-session` would give it a new one. Claude Code 2.1.335 resumed by its id a conversation kept under another folder, in print mode and in a terminal (probed 2026-12-05 with no login). `--session-id` sets the id in advance, and no pane uses it. The time and tokens of a resume are not measured yet ([Measure before building](#measure-before-building)) |
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: | `--resume <세션 ID>`, `--session-id <uuid>` | 멈춘 세션을 이어 실행하고, 데몬이 세션 ID를 미리 정합니다. resume의 시간과 토큰은 아직 재지 않았습니다 |
  to: | `--resume <세션 ID>`, `--session-id <uuid>` | `--resume`은 프로세스가 끝난 칸과 사람이 대화를 가져온 칸을 같은 ID의 새 프로세스에서 그 대화로 시작합니다. `--fork-session`을 붙이면 새 ID가 됩니다. Claude Code 2.1.335는 다른 폴더에 둔 대화를 출력 모드에서도 터미널에서도 ID로 이어 띄웠습니다(2026-12-05에 로그인 없이 실험). `--session-id`는 ID를 미리 정하고, 칸은 쓰지 않습니다. 이어 띄우기의 시간과 토큰은 아직 재지 않았습니다([만들기 전에 잴 것](#만들기-전에-잴-것)) |
- change
  file: docs/architecture.md
  section: Options for launching Claude Code
  from: It is the way back to a conversation until sessions are resumed by their id (milestone 4 of [roadmap.md](roadmap.md#milestones))
  to: A pane whose process has ended resumes its own conversation by its id instead ([What a session survives](#what-a-session-survives))
- change
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  from: 세션을 ID로 이어 실행하기 전까지(로드맵의 마일스톤 4, [roadmap.ko.md](roadmap.ko.md#마일스톤)) 대화로 돌아가는 길입니다
  to: 프로세스가 끝난 칸은 이것 대신 자기 대화를 ID로 이어 갑니다([세션이 견디는 것](#세션이-견디는-것))
- add
  file: docs/architecture.md
  section: Options for launching Claude Code
  to: | `claude agents --json` | Lists the sessions that run under the config folder `CLAUDE_CONFIG_DIR` names, each with `sessionId`, `pid`, `cwd` and `status`, and starts none. The daemon runs it before a resume under each config folder that keeps the conversation's, and only under one that holds the CLI's state file `.claude.json`, and resumes nothing where it cannot read the answer. Claude Code 2.1.335 answered in 0.12 to 0.14 seconds, listed only the sessions of the folder named, printed `[]` for a folder with none, wrote `.claude.json` and `backups/` into a folder that had never run it, and changed no file of a folder that had (probed 2026-12-05) |
- add
  file: docs/architecture.ko.md
  section: Claude Code를 띄우는 옵션
  to: | `claude agents --json` | `CLAUDE_CONFIG_DIR`이 가리키는 설정 폴더에서 돌고 있는 세션을 `sessionId`, `pid`, `cwd`, `status`와 함께 꼽고, 세션은 띄우지 않습니다. 데몬은 이어 띄우기 전에 그 대화를 갖는 설정 폴더마다, CLI의 상태 파일 `.claude.json`이 있는 폴더에서만 이것을 돌리고, 답을 읽지 못하면 이어 띄우지 않습니다. Claude Code 2.1.335는 0.12초에서 0.14초 사이에 답했고, 가리킨 폴더의 세션만 꼽았으며, 세션이 없는 폴더에는 `[]`를 찍었고, 한 번도 CLI를 돌리지 않은 폴더에는 `.claude.json`과 `backups/`를 썼으며, 돌린 적이 있는 폴더의 파일은 하나도 바꾸지 않았습니다(2026-12-05에 실험) |

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence that a pane's name and colour wait for the pane's record | `docs/architecture.md` *What a session survives*, and its Korean edition | The record rule of `## Rule changes`, which keeps them for a pane that resumes and leaves a shell's on the daemon's session |
| The sentences that issue #61 builds the panes' part and that `--continue` is the way back until then | `docs/architecture.md` *What a session survives* and *Options for launching Claude Code*, and their Korean edition | The resume this work builds; `--continue` stays a choice of the pane bar |
| The sentence that the first real session of issue #61's work answers whether a pane takes its terminal's hangup | `docs/architecture.md` *What a session survives*, and its Korean edition | The probe of *Grounding* answers it for a pane at its prompt |

Framed 2026-12-05 by framer, before the build.
