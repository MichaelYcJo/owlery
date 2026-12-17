# Closing memo: 1797483309-a-neutral-check-reads-as-passed

## Not verified

| Item | Who must answer |
|---|---|
| closed The pin's clone of the tag, `git clone --depth 1 --branch v0.10.1`, run after the release's close: no tag `v0.10.1` stands before the release pull request merges into `main` (`frame/design.md` G9), so the clone of the tag first reaches a tree only after that merge. The fallback clone of `--branch release/v0.10.1` is answered: the crafter ran it on 2026-12-17 against GitHub and it exited 0 with a tree holding `agentory`, `apps` and `docs` (`trail/phases/phase-1.md`). | A measurement no record asks for. The answer would decide whether the check `inspection` of a pull request into the next release serves Owlery 0.10.1 from the tag `v0.10.1` or from the workflow's fallback, the branch `release/v0.10.1`, which the crafter's clone already reached. Both hold the release's tree, because the tag is pushed on the merge of that branch into `main`. #1383's *Done when* names no clone, and no open issue, failed run or design rests on which line serves. The settle of release 0.10.1. |

## Not done

Nothing. The sentences "Owlery merges once every check has passed" of `apps/desktop/src/daemon/chain/pull-request.ts` and `apps/desktop/src/daemon/release-close.ts` stand, as `frame/design.md` *Scope*, Out, states.
