# Design: 1797912780-a-crafter-runs-the-repositorys-fast-checks-before-a-hand-back

The tree as read at `424a56711`.

## Scope

A repository can name, under one key of `agentory/config.json`, the checks that read its whole tree in seconds, and a crafter the daemon starts runs them before it hands back.

1. **The key.** `Fast checks` holds one command line. A repository without it works as before, but for one line of the prompt that says none is named (S2).
2. **The prompt.** Each prompt that ends with the block of heavy runs names the command after that block's other lines: a phase's build, a fix pass, a pass on a batch of line comments and a pass on a failed check (S1, S2, S3). The four share `apps/desktop/src/daemon/chain/prompts.ts#heavyRunsLines`, and the chain command of a pane reads the same block for its fix pass.
3. **What the crafter does with the result** (S4, S5, S6): the rule stands once, in the role bundle's `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*, which a crafter opens at the step that runs the *Phase boundary* set and in a fix pass. The crafter's definition and contract rule 2 point there.
4. **This repository names `node scripts/documents-check.mjs`** (S7).

Out of scope:

- The daemon running the command itself after a crafter's stage: *Alternatives dropped* of `frame/grounding.md`.
- A gate on the run. The broad gate runs the same checks, so nothing a merge stands on reads this run.
- The pass that resolves a merge's conflicts, whose prompt carries no block of heavy runs. A round and the broad gate read its result.
- The setup that proposes values for a repository's keys. It proposes the broad gate alone today, and a repository's fast checks are no script name it could read.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 The command is named | Given `Fast checks` holds a command line at the branch's head, when the daemon starts a crafter's stage of any of the four kinds, then the prompt names the command and says to run it once over the tree before the hand-back | a case over the block's lines, and one over each of the four prompts, or over the one function where the prompt's own case already holds that it ends with it |
| S2 No key | Given no such key, then the prompt says in one line that the repository names none, and asks for no run | a case over the block's lines |
| S3 The key does not read | Given a value that is no text, or white space alone, then the prompt says so in one line, names no command, and the stage starts | a case over the reader of the key, and one over the block's lines |
| S4 A failure of the branch's own | Given the command fails on a path the branch changed, then the same crafter repairs it, commits the repair, and runs the command again until it exits 0 | a case that reads the rule in the bundle's text; whether a session follows it is the run of S8 |
| S5 A failure elsewhere | Given the command fails on another path, as one a merge of the base brought, then the crafter repairs nothing there, and names the path and the check in the hand-back and, in a build, in the phase's record | the same case |
| S6 The command cannot run | Given the sandbox refuses it or its tool is missing, then it is one open row of `gaps.md` under `the broad gate`, as a typecheck that cannot run is | the same case |
| S7 This repository | Given this repository's `agentory/config.json`, then `Fast checks` reads `node scripts/documents-check.mjs`, and the command exits 0 on the tree in under a second | a case that reads the file in the tree with the key's own reader, and a timed run |
| S8 A real crafter | Given a work item of a temporary repository whose fast check fails on what the phase asks for, when the built app's daemon starts the crafter, then the session runs the command, repairs the path and hands back with the command's last exit 0 | a run of the built app that starts an agent, which the orchestrator takes |

## User flow

The work changes no flow a user follows: a person writes one key into a file, and the window shows nothing new.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | `Fast checks` of `agentory/config.json`: one JSON text, a command line run from the worktree's top. It changes no file, ends in seconds, exits 0 where the tree holds to its checks, and names no command of `Heavy commands` and no test suite. It is read at the branch's head, as `Heavy commands` is | the daemon and the chain command, for a crafter's prompt; a person who writes it |

The key's spelling is the one the AgenticSeal plugin reads, so a repository both run in names its checks once.

## Rule changes

| Rule | Document |
|---|---|
| `agentory/config.json` may hold `Fast checks`, the command of the whole-tree checks that end in seconds, which a person writes and the daemon and the chain command read at the branch's head for a crafter's prompt | `docs/aicd.md` and `docs/aicd.ko.md`, the heading that holds the list item on `agentory/config.json` |
| A crafter's prompt also names the command of `Fast checks`, which the crafter runs once over the tree before it hands back; what a failure asks of the crafter; that nothing gates on the run; what the value may not be; and the reading of the ledger that shows whether the key acts | `docs/architecture.md` and `docs/architecture.ko.md`, the heading that holds the paragraph opening "A crafter's prompt, for a phase's build and for a fix pass" |

The build writes each rule in both editions, then the orchestrator writes these rows as the items the settle reads, with the text the documents hold.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The sentence of contract rule 2 that no agent runs the repository-wide lint, as an absolute | `apps/desktop/role-bundle/skills/agent-contract/SKILL.md` *2 Narrow and often; the broad gate is Owlery's* | the same paragraph, which excepts the command of `Fast checks` |
| "nothing broad" in the row *Handoff to review* | `apps/desktop/role-bundle/skills/verify/SKILL.md` *Scope: cheap and often, broad and once* | the same row, which names the command |

## The reading that shows the change acted

For one repository, before and after the commit that names the key: the entries of the stage `gate` in the daemon's ledger that failed, and the records under `trail/gate-failures/` whose failing check is one the command holds. The key acts where such failures stop and the crafter's stages cost no more than before within their spread. No figure is claimed ahead of that reading.

## What the daemon could do beyond the issue

- The daemon could read from its ledger which check of a broad gate failed most often within seconds and propose it as the key's value. This is a feature with no reading behind it, for `backlog: ideas`, once a repository has used the key.

Framed 2026-12-22 by the orchestrator, before the build.
