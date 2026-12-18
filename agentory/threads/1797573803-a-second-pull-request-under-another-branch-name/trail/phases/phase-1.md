# Phase 1: 1797573803-a-second-pull-request-under-another-branch-name

## What this phase found

The frame held against the tree at HEAD: `sendHead`, `pushBranch`, `openPullRequests`, `createPullRequest`, `pushedAs` and `branchRefs` stand as `frame/design.md` G1 and G4 read them, and the four operations of `## Rule changes` each matched their `from` once and were written into `docs/architecture.md` and `docs/architecture.ko.md`. No departure from the frame and no gap needed a fill.

Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*:

- The words of the stage's sentence where git cannot be read: `Owlery could not read the branch's upstream, so it pushes nothing: <git's first line>`. The person reads it after "The pull request stage failed:", and `apps/desktop/test/pull-request-send-head.test.ts` pins it (contract rule 14).
- Further places that state where the sending pushes or lists: besides the places of G9 (the head comment and docstring of `sendHead`, the docstring of `pushBranch`, the docstring of `runPullRequest`, the head comment of `pull-request-find.ts`), no other place found stated it. The search was a sample of the words of G9 and read the four files' own comments; the reader is the proofer.

Decisions of the build:

- `pushBranch` takes the remote's branch as a fifth argument `as`, required, and the one existing caller and the two existing calls of `apps/desktop/test/pull-request.test.ts` pass it. Grounds: a default of the local name would let a caller that forgets the name make the second branch again. Judged against `frame/design.md` H1.
- `pushedTo` and its helper `upstreamOf` stand in `apps/desktop/src/daemon/pull-request-find.ts` and `pushedAs` is rewritten to read through `upstreamOf`, so the look and the sending read one rule of the upstream. The look's cases of `pushedAs` pass unchanged.
- The case of a git that cannot be read puts a `git` stand-in first on `PATH` for the one send, since a broken `.git/config` or `packed-refs` also breaks the reads of git the send makes before it (`pushTarget`, the head's reads) and so gives another sentence.

Seen red, each as a mutation of the unit the phase adds or changes, run with `agentic mutate` after the phase's commit; each batch ended with every mutant red and none surviving.

```
agentic mutate src/daemon/pull-request-find.ts --replace <pushedTo takes any remote's upstream> --replace <pushedTo always the local name> --replace <upstreamOf takes the base> --tests "node scripts/test-in-electron.mjs test/pull-request-find.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.1s)
```

The seams, each broken by a mutant that stayed red under the cases of `apps/desktop/test/pull-request-send-head.test.ts` (the sending to `pushBranch`, `openPullRequests` and `createPullRequest`, and the read of git to the push) and of `apps/desktop/test/pull-request.test.ts` (`pushBranch`'s refspec and upstream write):

```
agentic mutate src/daemon/pull-request-send.ts --replace <push as the local name> --replace <list by the local name> --replace <create with the local name> --replace <fall back where git cannot be read> --tests "node scripts/test-in-electron.mjs test/pull-request-send-head.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (240.2s)
agentic mutate src/daemon/github.ts --replace <upstream written as the local name> --replace <refspec to the local name> --tests "node scripts/test-in-electron.mjs test/pull-request.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (40.3s)
```

The phase's runs, at 785085ff8: the 232 files `node apps/desktop/scripts/tests-reading.mjs` lists for the phase's paths ran under `node scripts/test-in-electron.mjs`, 224 passed and 7 skipped, and `test/file-edit.test.ts` failed in that run, on clicks of the Files tab's "Save" that waited 30 s under a machine another worktree also loaded. It passed alone (1 file) and in `OWLERY_BACKGROUND=1 pnpm run test:app` (53 files passed, 7 skipped); it reads nothing the phase changed. `OWLERY_TEST_SLOW=1` ran `test/pull-request-send-head.test.ts` and `test/pull-request.test.ts` once more, both passed. `pnpm run typecheck` exited 0. `agentory/config.json` holds no `Fast checks` key, so no run of that command was made.
