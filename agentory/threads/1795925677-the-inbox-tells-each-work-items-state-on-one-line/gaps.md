# Closing memo: 1795925677-the-inbox-tells-each-work-items-state-on-one-line

## Not verified

| Item | Who must answer |
|---|---|
| closed Done when 4 and 6 with a real Claude Code pane: a work item whose chain runs a stage and whose pane is a real Claude Code session that asks for a permission shows `waiting`, `pane` on its line, and `working`, `stage` once the session works again. Phase 1's pty cases of `apps/desktop/test/daemon-inbox.test.ts` reach the daemon through the hook command Claude Code runs, sent by a shell in place of the agent, and start no agent. | Run on 2026-12-03 at `a508332c`, closed: the tree's daemon code built from HEAD with `node build.mjs` into a scratch folder, and driven from a vitest case outside the worktree on a scratch repository, on the fake adapter with a built work item's chain started by `Daemon#startChain` and its round held open, then a Claude Code pane opened in that work item through the daemon, with the hook settings of `hooks.ts#hookSettings` and the pane's command of `hooks.ts#paneCommands` (with `--model sonnet --permission-mode default` added to its `claude` line, so the session asks). The session's `SessionStart` hook names the model `claude-sonnet-5-5`. It was asked to run `touch probe.txt`; the daemon's `inbox` then read the work item's `state` as `{ is: "waiting", why: "pane" }` with the chain `running`, and after the permission was answered (Enter on Yes) as `{ is: "working", why: "stage" }` with the chain still `running`, its `since` the stage's start in both (the case's fixed clock). The pane's later `Stop` read the session as finished, and the work item stayed `working`, `stage`. Not shown: the window's line (phases 2 and 3 read the field), a chain whose stage is a pane's own session, a `ls` prompt (a read-only command asks no permission in this setup, so the first session ran `ls` with no ask and the run was repeated with `touch`), and any stage of the chain beyond the held round. |

## Not done

The shots of the summary, the inbox and its narrowed sidebar in each theme's dark and light appearances, and of the views of the cleared, the lapsed, the reviewed, the direct and the judged-direct work items in Night watch's two (`trail/phases/phase-4.md`).

- ![desk-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-inbox.png?raw=true)
- ![desk-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-narrowed.png?raw=true)
- ![desk-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-dark-summary.png?raw=true)
- ![desk-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-inbox.png?raw=true)
- ![desk-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-narrowed.png?raw=true)
- ![desk-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/desk-light-summary.png?raw=true)
- ![night-watch-dark-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-direct.png?raw=true)
- ![night-watch-dark-finished](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-finished.png?raw=true)
- ![night-watch-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-inbox.png?raw=true)
- ![night-watch-dark-judged-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-judged-direct.png?raw=true)
- ![night-watch-dark-lapsed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-lapsed.png?raw=true)
- ![night-watch-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-narrowed.png?raw=true)
- ![night-watch-dark-reviewed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-reviewed.png?raw=true)
- ![night-watch-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-dark-summary.png?raw=true)
- ![night-watch-light-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-direct.png?raw=true)
- ![night-watch-light-finished](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-finished.png?raw=true)
- ![night-watch-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-inbox.png?raw=true)
- ![night-watch-light-judged-direct](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-judged-direct.png?raw=true)
- ![night-watch-light-lapsed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-lapsed.png?raw=true)
- ![night-watch-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-narrowed.png?raw=true)
- ![night-watch-light-reviewed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-reviewed.png?raw=true)
- ![night-watch-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/night-watch-light-summary.png?raw=true)
- ![register-dark-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-inbox.png?raw=true)
- ![register-dark-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-narrowed.png?raw=true)
- ![register-dark-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-dark-summary.png?raw=true)
- ![register-light-inbox](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-inbox.png?raw=true)
- ![register-light-narrowed](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-narrowed.png?raw=true)
- ![register-light-summary](../blob/7669a389ca0c6aaa308905bdf136a6c0e531df75/agentory/threads/1795925677-the-inbox-tells-each-work-items-state-on-one-line/screenshots/register-light-summary.png?raw=true)
