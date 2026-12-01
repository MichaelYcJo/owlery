# Closing memo: the role bundle's texts hold what it ships

## Not verified

| Item | Who must answer |
|---|---|
| Phase 1: the repository's typecheck and the broad gate at the phase's last commit. Under the rules this build runs by, the typecheck is the broad gate's (`frame/plan.md`, the sentence under *Phases*), so the phase ran none. The phase's change to `src/daemon/chain.ts` adds one string to an array of strings, and its tests add strings to arrays the cases already loop over | the broad gate, run by the orchestrator |
| Phase 2: the repository's typecheck and the broad gate at the phase's last commit, for the same reason as phase 1's row. The rule this phase writes binds the sessions that load the new bundle, not this build. The phase's change to `src/daemon/chain.ts` adds a sentence to two template strings, and its tests add a sentence to two expected strings | the broad gate, run by the orchestrator |
| Phase 3: the repository's typecheck and the broad gate at the phase's last commit, for the same reason as phase 1's row. The phase changes no file of `src/`, and its one TypeScript change is the new case in `apps/desktop/test/role-bundle.test.ts`, which the typecheck reads | the broad gate, run by the orchestrator |
| The fix pass of round 1: the repository's typecheck and the broad gate at the pass's last commit, for the same reason as phase 1's row. The pass changes two template strings and two docstrings of `src/daemon/chain.ts`, and its tests add one case and change three expected strings and two case titles | the broad gate, run by the orchestrator |

## Not done

The case "tells the framer what it writes, what it reads and what it never does" in `apps/desktop/test/role-bundle.test.ts` still reads the paths under the four folders that `agents/framer.md` cites, and checks that each stands in the bundle. The citation case of phase 3 reads the same paths in every text, so that loop holds nothing more. `frame/design.md` *Removes* names only the read in #54's case, which phase 3 removed, so the framer's loop stays for a change that weighs it.
