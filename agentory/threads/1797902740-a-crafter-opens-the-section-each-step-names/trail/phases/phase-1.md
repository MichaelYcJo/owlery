# Phase 1: 1797902740-a-crafter-opens-the-section-each-step-names

## What this phase found

Gap of the frame, filled: *Scope* item 8 does not name two expectations of `apps/desktop/test/role-bundle-shared-skills.test.ts` that rules 23 and 24 change. The list of the contract's numbers now ends with 23 and 24, and the made-up citation of a number past the highest moved from `rule 23` to `rule 25`. The round reads both. Judged against H5.

Departure from the *Phases* paragraph on which files a phase runs: `node apps/desktop/scripts/tests-reading.mjs` prints 658 files for the changed paths, because `scripts/suite-reads.mjs`, which *Scope* item 7 changes, stands in the import graph of nearly every case. The whole suite is the broad gate's, so the run took the 74 files the command prints for the other changed paths, and the broad run takes the rest (`gaps.md`).

Choices taken from the `left to the build` row on how S3 to S13 are cut and titled:

- `apps/desktop/test/role-bundle-opens.test.ts` holds S4 and S5 in one case, S6, S7, S11 and the citation of rule 24 by H7.
- `apps/desktop/test/role-bundle-wait.test.ts` holds S8 in two cases, one of them on the exit-code file with a PID that still runs, and S9 and S10. It runs each under `/bin/sh` and `/bin/zsh`.

Choice taken from the `left to the build` row on how the wait's case bounds its time: a stand-in `sleep` on the wait's `PATH` notes each call, so the bound of 540 s is 108 notes. The S10 case therefore lets the wait run to its bound and counts 108, where S10's *Verifiable how* cell says the case stops it by its PID after the first check. It holds the same fact and the bound with it.

Choice taken from the `left to the build` row on further places: the comment of `role-bundle-texts.test.ts` that said a build's launch carries the verify skill, and the headers of `role-bundle.test.ts`, `role-bundle-texts.test.ts` and `role-bundle-shared-skills.test.ts` on where the bundle's cases stand, are rewritten. The list is a sample, from `git grep -n -i -E 'poll|longer than one call|in the background|kill -0' -- apps/desktop/role-bundle` and `git grep -n -i -E 'read by range|by range' -- apps/desktop/role-bundle apps/desktop/src apps/desktop/test`.

For phase 2: S3 joins `role-bundle-opens.test.ts`. The case of `role-bundle-shared-skills.test.ts` on the verify skill's opening still holds the sentence H4 replaces there.

The wait's two commands, seen red under each break but the last, which the second S8 case holds; `<scratch>` in `--out` stands for the phase's scratch directory:

```
agentic mutate apps/desktop/role-bundle/skills/verify/SKILL.md --replace "kill -0 \"\$(cat <scratch>/<run>.pid)\" 2>&1 | grep -qi 'no such process' ||" "! kill -0 \"\$(cat <scratch>/<run>.pid)\" 2>/dev/null ||" --replace "kill -0 \"\$(cat <scratch>/<run>.pid)\" 2>&1 | grep -qi 'no such process' ||" "" --replace '[ "$i" -ge 540 ]' '[ "$i" -ge 600 ]' --replace 'echo $? > <scratch>/<run>.exit' 'true' --replace '[ -f <scratch>/<run>.exit ] ||' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-wait.test.ts"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (114.5s)
```

The cases on rules 23 and 24 and on the poll, seen red:

```
agentic mutate apps/desktop/role-bundle/skills/agent-contract/SKILL.md --replace 'No shell `grep`, `find` or `rg`' 'A shell `grep`' --replace 'prints its paths first' 'prints its lines' --replace 'A part your rules already hold is read there.' '' --replace '## 23 Keep' '## 25 Keep' --replace 'A call'"'"'s output stays in your context' 'A call'"'"'s output stays in your context. Poll the run for it.' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/mutants-contract"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (8.0s)
```

The case on the framer's read, seen red with the citation replaced and, apart, with the old range form added back:

```
agentic mutate apps/desktop/role-bundle/skills/implement/framing.md --replace 'as contract rule 24 states' 'by range' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts"
red: the cases failed against the mutation (exit 1) (2.8s)
agentic mutate apps/desktop/role-bundle/skills/implement/framing.md --replace 'and not a measured limit.' 'and not a measured limit, as `sed -n '"'"'<a>,<b>p'"'"'` reads it.' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts"
red: the cases failed against the mutation (exit 1) (3.5s)
```

The changed expectations on the verify skill and on the contract's numbers, seen red against the texts as `94dcc75be` holds them:

```
agentic red --from 94dcc75be --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts" apps/desktop/role-bundle/skills/verify/SKILL.md
agentic red: red (exit 1 with the paths as 94dcc75be holds them, exit 0 at HEAD 6e24ac6a5; 0 of 1 paths did not stand at 94dcc75be, and 0 files of HEAD's were taken out; 4.1s)
agentic red --from 94dcc75be --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts" apps/desktop/role-bundle/skills/agent-contract/SKILL.md
agentic red: red (exit 1 with the paths as 94dcc75be holds them, exit 0 at HEAD 6e24ac6a5; 0 of 1 paths did not stand at 94dcc75be, and 0 files of HEAD's were taken out; 2.7s)
```

The phase moves no unit and removes no case, so it breaks no seam.

Suite commands, in `apps/desktop`. At `6e24ac6a5`, `node scripts/test-in-electron.mjs` over the files below the layer `app` of the 74 exited 0 with 69 files and 885 cases passed, and `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 with 60 files passed and 12 skipped, 441 cases passed and 18 skipped. The later commits change test file headers, and the files run again after them passed. `pnpm --filter @owlery/desktop run typecheck` exited 0 at `c55612055`. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.
