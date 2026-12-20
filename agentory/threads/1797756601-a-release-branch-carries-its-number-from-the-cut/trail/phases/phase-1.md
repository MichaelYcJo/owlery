# Phase 1: 1797756601-a-release-branch-carries-its-number-from-the-cut

## What this phase found

`<root>` below is the repository's top, and `<scratch>` the crafter's scratch directory for this phase, outside the repository.

**The frame holds against the tree.** The build read `frame/design.md` *Grounding* and `frame/plan.md` *Technical context* against `3dc2f4738`, the frame's commit on top of `5db719b3c`. `apps/desktop/src/daemon/records-place.ts` held 796 lines and the numbered fallback of G1. `git ls-remote origin` printed `release/next` and `release/v0.14.0` at `5db719b3c`, and no tag `v0.14.0`. `frame/plan.md` *Judgments of the run* holds no correction row.

**Choice from the `left to the build` row on each further place that states the numbered fallback.** The build searched with `git grep -n -I 'release/v' -- . ':(exclude)agentory/threads'`, and with `git grep -n -I -i "release's branch\|until the tag\|tag exists\|태그가 생기기\|릴리스의 브랜치"` over the same tree. It changed these places: the comment above the clone step in `workflowText` and in `.github/workflows/owlery-inspection.yml`, the docstrings of `workflowText` and `pinnedVersion`, and the title of the first case of `apps/desktop/test/records-place-workflow-text.test.ts`. It kept these:

- Each "release's branch" in `apps/desktop/src/daemon/release-*.ts`, `daemon-release-*.ts`, `daemon-releases.ts`, `settle-removal.ts` and `apps/desktop/src/shared/protocol-release.ts` names the branch the daemon cuts for a connected repository's release. `frame/design.md` *Scope*, *Out, and why* leaves that branch to the two issues of Q1.
- The case title "holds Owlery's own workflow to the one a setup writes for the app's version, so the pull request that moves the version rewrites it" still holds. Under H4 the settle's pull request moves the version and rewrites the workflow.
- The lines of `docs/roadmap.md` and `docs/roadmap.ko.md` are phase 2's, by its row of *Phases*.

The proofer reads this choice, as the row names.

**Choice from the `left to the build` row on the size of `apps/desktop/src/daemon/records-place.ts`.** The file stays whole at 808 lines, past the guide of 800 and under the limit of 1000 (`scripts/file-sizes.mjs`). `node scripts/file-sizes-notice.mjs --grew 3dc2f4738` printed `apps/desktop/src/daemon/records-place.ts: 808 lines, past the guide of 800, and 796 at the merge base with 3dc2f4738.` The lines added are the integration branch's constant and the pin reader's second spelling. Both belong to the subject the file already holds: the workflow a setup writes and the version it pins. Judged against `docs/architecture.md` *Overall layout*.

**Decisions taken while writing the code.**

- The branch's name stands once, in the module-private constant `INTEGRATION_BRANCH` of `records-place.ts`, and both the writer and the reader use it. The cases spell `release/next` literally, so a change of the constant turns the case of A1 red (mutant 5 below). Grounds: H1 and H2 of `frame/design.md` *Data & interfaces* name the branch, and a constant the cases do not import keeps the name pinned by the text a person reads.
- The pin reader keeps the numbered spelling's rule as it stood: every `--branch release/v<version> \` line has to name the tag's version, also where a `--branch release/next \` line stands beside it. Grounds: H2 and the last sentence of A4 in `frame/design.md`.
- The earlier spelling reaches the cases through `earlierWorkflow` in `apps/desktop/test/records-place-cases.ts`. It takes this build's text and respells the fallback line alone as `--branch release/v<version> \`. It throws where this build's text holds no `release/next` fallback, so no case reads this build's spelling under the earlier name. The comment above the step still reads as this build writes it, which the pin reader does not read. Grounds: A3's *Verifiable how* asks for a case of the move that writes the earlier spelling as its own text.
- The case of the move from the earlier spelling (A3) stands in `apps/desktop/test/records-place-workflow.test.ts` beside the other cases of the move, and the cases of the read (A2 to A4) in the pin case of `apps/desktop/test/records-place-workflow-text.test.ts`. Judged against `skills/implement/SKILL.md` *A new test starts from its group*.

**Seen red against the code before the change**, the case of A1 failing on its assertion of the clone step and the case of A5 on its equality with the app's text:

```
agentic red --from 3dc2f4738 --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts" apps/desktop/src/daemon/records-place.ts
agentic red: red (exit 1 with the paths as 3dc2f4738 holds them, exit 0 at HEAD ca596195f; 0 of 1 paths did not stand at 3dc2f4738, and 0 files of HEAD's were taken out; 3.7s)
```

In that run the pin case failed at the guard of `earlierWorkflow`, `the workflow written for 0.0.4 holds no fallback to release/next`, which is no line of the reader. The reader's red is the mutation run below.

**Mutation claim** over `records-place.ts`, five mutants in one call. Mutant 1 drops the reading of `--branch release/next \`, and the pin case failed at `expected [ null, '0.0.4' ] to deeply equal [ '0.0.4', '0.0.4' ]`, with every case of the move that writes this build's text. Mutant 2 drops the reading of the numbered spelling. Mutant 3 drops the comparison of the numbered lines with the tag's line, and the pin case failed at `expected '0.0.4' to be null`. Mutant 4 writes the numbered fallback back into `workflowText`, and mutant 5 renames the constant: under each, the case of A1 failed at `expected '# The pull request check of Owlery: a…' to contain 'git clone --quiet --depth 1 --branch …'`, and the case of A5 at its equality. The seam the change touches is the read of a workflow an earlier build wrote: before the change every case of the move held it through `workflowText`, and after it only the case "offers the move of the check from a workflow a build before #1122 wrote" of `apps/desktop/test/records-place-workflow.test.ts` holds it, through `records-place.ts#readRecordsPlace` and `records-place.ts#planRecords`. Mutant 2 broke that seam, and that case failed at `expected null to be '1.2.2'`, with the pin case. Each mutant's output stands in `<scratch>/mutants-records-place/mutant-<n>.txt`.

```
agentic mutate apps/desktop/src/daemon/records-place.ts --cwd <root>/apps/desktop --replace 'if (first === undefined || (numbered.length === 0 && !integration)) return null;' 'if (first === undefined || numbered.length === 0) return null;' --replace 'if (first === undefined || (numbered.length === 0 && !integration)) return null;' 'if (first === undefined || !integration) return null;' --replace 'return [...tags, ...numbered].every(' 'return [...tags].every(' --replace '          || git clone --quiet --depth 1 --branch ${INTEGRATION_BRANCH} \\' '          || git clone --quiet --depth 1 --branch release/v${version} \\' --replace 'const INTEGRATION_BRANCH = "release/next";' 'const INTEGRATION_BRANCH = "release/nxt";' --tests "node scripts/test-in-electron.mjs test/records-place-workflow-text.test.ts test/records-place-workflow.test.ts" --out <scratch>/mutants-records-place
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (34.6s)
```

**The runs of the phase boundary**, at `ca596195f`. Phase 2 stands on this phase, so the set is each test file that reads a path the phase changed. `node apps/desktop/scripts/tests-reading.mjs` over the paths of `git diff --name-only 3dc2f4738 ca596195f` printed 303 files: 237 of the layers the suite `pnpm --filter @owlery/desktop run test` runs, and 66 of the layer `app`.

```
pnpm run typecheck
exit 0
```

```
node scripts/documents-check.mjs
The documents' leg passed: 8 documents, each with its Korean twin.
```

```
node scripts/test-in-electron.mjs <the 237 files>
      Tests  1 failed | 3146 passed (3147)
```

The failed case is `test/daemon-work-items-archive-panes.test.ts`, "archives a work item whose pane runs only where the archive names the pane", at `expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`, on the replay of a pane. The phase changed nothing the pane's replay reads. The file then passed alone, so it is a file failing in one run of two, and the build did not chase it:

```
node scripts/test-in-electron.mjs test/daemon-work-items-archive-panes.test.ts
      Tests  8 passed (8)
```

The case the phase added to the layer `process` ran slowed once:

```
OWLERY_TEST_SLOW=1 node apps/desktop/scripts/test-in-electron.mjs test/records-place-workflow.test.ts
      Tests  17 passed (17)
```

The 66 files of the layer `app` read the bundle that holds `records-place.ts`, so they ran in one batch in `apps/desktop`:

```
OWLERY_BACKGROUND=1 pnpm run test:app
      Tests  1 failed | 435 passed | 13 skipped (449)
```

The failed case is `test/pane-links.test.ts`, "shows a card under a link the pointer rests on, with what a click does, and copies the address from its row", at `Error: the window never showed the card of the address, again`. The phase changed nothing a pane's link card reads. The file then passed alone, so it is a file failing in one run of two, and the build did not chase it:

```
OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-links.test.ts
      Tests  9 passed (9)
```

That run skipped seven files whole, each behind a variable of its own script in `apps/desktop/package.json`: `test/role-session.test.ts`, `test/screenshots.test.ts`, `test/pane-session.test.ts`, `test/editor-typed.test.ts`, `test/editor-measurement.test.ts`, `test/launch.test.ts` and `test/memory.test.ts`. What each reaches stays unrun by this run. The listing names them because they read the app's bundle, and none of them is a case of a promise this phase delivers: the cases of A1 to A5 stand in the layers `logic` and `process`, and ran above.

**The run on the real path, A6**, the builder's by the *Verified by* cell of phase 1. The clone step was taken from `.github/workflows/owlery-inspection.yml`, which the case of A5 holds equal to `workflowText` for the version `0.14.0` of `apps/desktop/package.json`. It ran in bash in `<scratch>`, with `RUNNER_TEMP` set to `<scratch>/runner-temp` and a bound of 300 s, on 2026-12-20 from 09:18:35Z to 09:18:38Z:

```
RUNNER_TEMP=<scratch>/runner-temp GIT_TERMINAL_PROMPT=0 perl -e 'alarm 300; exec @ARGV' bash <scratch>/clone-step.sh
exit 0
```

The first command printed `fatal: Remote branch v0.14.0 not found in upstream origin`, and the fallback cloned `release/next`. `git -C <scratch>/runner-temp/owlery log --oneline -1` printed `5db719b chore: move the desktop app's version to 0.14.0 (#1671)`, and `pr-check/skills/code-review/scripts/chain_check.py` stood in the clone. The run read GitHub and wrote nothing there.
