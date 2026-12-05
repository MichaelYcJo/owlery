# Closing memo: 1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: whether a command an agent runs in a real Claude Code pane of a work item sees `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT` (`frame/design.md` S5, `frame/questions.md` Q1). The cases hold the environment the daemon gives the pane's process, and the run on the real path held a shell pane; no agent of this release runs a real `claude` login session | closed: read and executed together. `apps/desktop/test/hooks.test.ts` S5 ("gives a shell and a Claude Code pane of a work item that holds a block its first port in OWLERY_PORT and PORT…") and `daemon-creation-ports.test.ts` S5 hold that the daemon starts a Claude Code pane's process with the block, and passed in the broad gate at `be5d5cdb`; that Claude Code's Bash tool runs its commands with the environment of the process it was started from was executed on 2026-12-05 on this Mac in the orchestrator's own signed-in Claude Code session, started in another app's terminal pane: `env | grep -o '^ORCA_[A-Z_]*'` run by its Bash tool printed that pane's variables, and `ps -o comm= -p $PPID` printed `claude`. No Claude Code pane of Owlery itself was started for it |
| Phase 1: the whole suite, the broad gate of `agentory/config.json` | closed: `caffeinate -s -i agentic gate --base release/v0.5.0 --record agentory/threads/1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own` at `be5d5cdb`, the merge of `release/v0.5.0` at `7d064efb` into the branch, read by its exit 0 and its report `BROAD GATE PASSED`, with the suite's `pnpm -r run check` at exit 0 (`trail/gate.md`) |
| Phase 2: the whole suite, the broad gate of `agentory/config.json`, over the view's fact "Ports", the README's section and the case of the check's environment | closed: `caffeinate -s -i agentic gate --base release/v0.5.0 --record agentory/threads/1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own` at `be5d5cdb`, the merge of `release/v0.5.0` at `7d064efb` into the branch, read by its exit 0 and its report `BROAD GATE PASSED`, with the suite's `pnpm -r run check` at exit 0 (`trail/gate.md`) |
| Phase 2: *Scope* item 7, the rules of `frame/design.md` `## Rule changes` written into `docs/architecture.md`, `docs/product.md`, `docs/design.md` and their Korean editions. The settle after the release that carries this work applies the promise first, so no run of this phase reaches it; before the merge, the review round reads the rule changes | the settling session, at the settle after the release that carries this work |

## Not done

nothing
