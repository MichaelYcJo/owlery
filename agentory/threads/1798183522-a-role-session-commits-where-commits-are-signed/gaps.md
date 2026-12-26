# Closing memo: 1798183522-a-role-session-commits-where-commits-are-signed

## Not verified

```aicd
unverified: 1
item: the full suite, the repository-wide lint and the typecheck over the merged tree
answerer: the broad run
state: closed
closure: recorded in `trail/gate.md`: the broad gate passed at `7c6ba84fa`, and the file names each test file a plain run skips
```

```aicd
unverified: 2
item: the runs of the person's own CLI in the real sandbox after the merge with #470, which changed the places a role's commands may write
answerer: before the preflight: the orchestrator
state: closed
closure: ran `pnpm --filter @owlery/desktop run role:refusal:crafter` at `c62938c513ae8b3c65061703852a3488d30e6738`: exit 0, one case passed, after the merge `e48687650`. `role:refusal:crafter:build` ran at the same commit with the same result, and nothing under `apps/desktop/src/daemon/adapters` changed since
```

## Not done

- A settle's commits of a release stay unsigned where the person's settings sign, since `git commit-tree` reads no such setting. They were so before this work, and *Scope* leaves Owlery's own commits as they are. It is a line of #2006.
- The suite's launcher keeps the names of H1 where a role session runs the suite, so a case whose daemon signs takes them out itself, as `apps/desktop/test/chain-role-signing.test.ts` does.
- The window heads the decision on the unsigned commits "Changed on the machine", as it heads every heavy decision of the kind `local`, and a failed stage's commit that holds it alone keeps the subject of such commits, "chore: record what a failed stage changed on the machine". The sentence of the decision itself says what was decided. Another head is a change of the window, which the frame leaves out. It is a line of #2006.
