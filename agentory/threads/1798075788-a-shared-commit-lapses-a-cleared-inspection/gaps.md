# Closing memo: 1798075788-a-shared-commit-lapses-a-cleared-inspection

## Not verified

| Item | Who must answer |
|---|---|
| closed The rest of the suite over phase 1: the test files that read a changed path only through other modules, and the repository-wide lint | recorded in `trail/gate.md` |
| closed The rest of the suite over phase 2: the test files that read a changed path only through other modules, and the repository-wide lint | recorded in `trail/gate.md` |

## Not done

The history in which the branch took back the common commit before its inspection, and the base then gained that commit, lapses in neither reader (`trail/phases/phase-1.md` *A history the frame does not list, which stands*). The conditions on the paths are out of `frame/design.md` *Scope*, so the build adds none for it, and #1948 holds it.

The inspection prompt's sentences on what the branch changed of the check still say "since the commit it last shared with its base" where there is more than one (`apps/desktop/src/daemon/chain/test-runner-lines.ts`). No answer of a reader stands on them.

A submodule whose changes git is told to ignore can still hide a change from the readers. It was so before this work, round 1 found it (`trail/rounds/round-1.md`, finding 3), and #783 holds it.
