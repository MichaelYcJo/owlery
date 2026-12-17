# Closing memo: 1797483309-a-neutral-check-reads-as-passed

## Not verified

| Item | Who must answer |
|---|---|
| The pin's clone of the tag, `git clone --depth 1 --branch v0.10.1`, run after the release's close: no tag `v0.10.1` stands before the release pull request merges into `main` (`frame/design.md` G9), so the clone of the tag first reaches a tree only after that merge. The fallback clone of `--branch release/v0.10.1` is answered: the crafter ran it on 2026-12-17 against GitHub and it exited 0 with a tree holding `agentory`, `apps` and `docs` (`trail/phases/phase-1.md`). | the orchestrator, at the close of release 0.10.1, after it pushes the annotated tag `v0.10.1`: it runs the clone of the tag in its scratch directory and reads exit 0 and a tree holding `agentory`, `apps` and `docs` |

## Not done

Nothing. The sentences "Owlery merges once every check has passed" of `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts` stand, as `frame/design.md` *Scope*, Out, states.
