# Phase 1: 1797484851-test-probe-for-1374-s-run-on-the-real-pa

## What this phase found

The frame holds against the tree at `68c98c37`, the head the build started from. Each check below ran before the edit. `docs/name.md` held 43 lines and ended with a newline. `grep -c '^#'` gave 5 and `grep -c '^|'` gave 0 for both `docs/name.md` and `docs/name.ko.md`. `git merge-base --is-ancestor 59a1f079 HEAD` exited 0. The build found no departure from the frame and no gap in it, and the plan leaves no choice to the build.

The phase changes prose only, in a document. By the table in `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, what can fail is whatever parses the file. Here that is the documents' leg. `scripts/documents-check.mjs` reads each `docs/*.md` that is not a `.ko.md` (its lines 45 to 50, read), so the run opened `docs/name.md`. The phase adds no behaviour, so it writes no case and owes no break by hand. The repository configures no linter or formatter for Markdown.

The suite the *Verified by* cell names, run at `12a5c1f0`:

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

It exited 0. The run on the real path of row *The probe line* is a read of the file at `12a5c1f0`. `tail -n 2 docs/name.md | od -c` prints `\n` and then `This line is a probe for #1374 and is never merged.\n`. `git diff --numstat origin/release/v0.10.1...HEAD -- docs/name.md` prints `2	0	docs/name.md`. Row *Nothing else changes* ran at the same commit:

```
git diff --name-only origin/release/v0.10.1...HEAD -- ':(exclude)agentory/threads/'
docs/name.md
```

`node apps/desktop/scripts/tests-reading.mjs docs/name.md` printed nothing and exited 0. The same command over `apps/desktop/src/shared/` prints test files, so the empty result says that no test file of `pnpm --filter @owlery/desktop run test` reads `docs/name.md`. The phase therefore ran no test file, as the *Verified by* cell states. It owes no typecheck, because it changes no file a checker reads (contract rule 2). It owes no heavy command, because no input in `Check inputs` holds `docs/name.md`.

Rows *The pull request opens* and *Closed unmerged* are given by the *Verified by* cell to the orchestrator, after the inspector clears the work. The build took neither. Each stands as a row of `gaps.md` `## Not verified` that names the orchestrator. The build gives no `leaves:` block for either: the cell gives both to the orchestrator and not to the person, and Owlery itself opens the pull request.
