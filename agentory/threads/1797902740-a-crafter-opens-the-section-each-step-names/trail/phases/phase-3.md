# Phase 3: 1797902740-a-crafter-opens-the-section-each-step-names

## What this phase found

Gap of the frame, filled: the frame does not name the rule **Break every unit that adds behaviour, one break at a time** of `apps/desktop/role-bundle/agents/crafter.md`, whose last sentence said that a unit only renamed or moved owes no break. The row of H4 has a move that touches a seam owe that seam's break, so the sentence now says that such a move owes a break only where it touches a seam. The case of S12 holds the sentence. The round reads it. Judged against H4.

Choice taken from the `left to the build` row on how S3 to S13 are cut and titled: S12 is a case of its own in `apps/desktop/test/role-bundle-opens.test.ts`, whose header now names the seams. S13 is a case of its own in `apps/desktop/test/role-bundle-review.test.ts`, beside the case on what a round lists. The S3 case gained the citations of step 6.

Choice taken from the `left to the build` row on further places: step 5 of the crafter's *Order of work* and *2. Implement test-first, and let each rule name its test* of the implement skill keep their sentences that a rename or a move is proved with no case written new. Both speak of the moved unit, as the row of H4 still does, and a seam's case is the seam's. The round reads that. The list is a sample, from `git grep -n -i -E 'no break|nothing to break|owes no case|no case written|renamed or moved|a rename or a move|seam|removes, moves' -- apps/desktop/role-bundle apps/desktop/src docs` and `git grep -n -i -E 'mutat|break (it|the|each|every) unit|breaks? (it )?by hand' -- apps/desktop/role-bundle apps/desktop/src/daemon/chain`.

The S3, S12 and S13 cases, seen red against the four texts as `e9a2a524c` holds them:

```
agentic red --from e9a2a524c --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts test/role-bundle-review.test.ts" apps/desktop/role-bundle/agents/crafter.md apps/desktop/role-bundle/skills/implement/SKILL.md apps/desktop/role-bundle/skills/verify/SKILL.md apps/desktop/role-bundle/skills/code-review/SKILL.md
agentic red: red (exit 1 with the paths as e9a2a524c holds them, exit 0 at HEAD 6e74bcfb5; 0 of 4 paths did not stand at e9a2a524c, and 0 files of HEAD's were taken out; 3.2s)
```

Each text apart, seen red under breaks of its own sentences; `<scratch>` in `--out` stands for the phase's scratch directory:

```
agentic mutate apps/desktop/role-bundle/agents/crafter.md --replace 'Break each seam your change touches the same' 'Read the seams your change touches the same' --replace 'owes a break only where it touches a seam' 'owes no break' --replace '*Break each seam the change touches,' '*Each seam,' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/m-crafter"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.1s)
agentic mutate apps/desktop/role-bundle/skills/implement/SKILL.md --replace 'or writes a case that fails on the break.' 'or goes on.' --replace 'on both sides of the' 'on one side of the' --replace 'it writes the
seam, the command' 'it writes the
command' --replace '**Break each seam the change touches, and keep' '**Break a seam the change touches, and keep' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/m-impl"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.4s)
agentic mutate apps/desktop/role-bundle/skills/verify/SKILL.md --replace 'A move that touches a seam of the next row owes that seam'"'"'s break. ' '' --replace 'does not hold the call. ' '. ' --replace 'No party breaks a seam at the base to decide whether a case is owed.' '' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/m-ver"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (5.0s)
agentic mutate apps/desktop/role-bundle/skills/code-review/SKILL.md --replace 'that the claim names each seam' 'that the claim names a seam' --replace 'a rename or a move that touches no seam that section'"'"'s table names owes no case written new and no break,' 'a rename or a move owes no case written new and no break,' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-review.test.ts" --out "<scratch>/m-rev"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.6s)
```

The phase moves no unit and removes, moves or narrows no behaviour a case held, so it breaks no seam.

Suite commands, in `apps/desktop`, at `6e74bcfb5`. `node scripts/test-in-electron.mjs` over the 69 files below the layer `app` of the 74 that `node apps/desktop/scripts/tests-reading.mjs` printed for the phase's paths exited 0 with 888 cases passed. `OWLERY_BACKGROUND=1 pnpm run test:app`, run beside it, exited 1 with 440 cases passed, 18 skipped and one failed, a case of `test/draft-releases-view.test.ts` on a key not sent in 30 s; the phase changes no file the window's inbox reads. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/draft-releases-view.test.ts`, run alone, exited 0 with 7 cases passed. `pnpm --filter @owlery/desktop run typecheck` and, from the repository's root, `node scripts/documents-check.mjs` exited 0. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named `apps/desktop/test/role-bundle-texts.test.ts`, a file this phase does not change.
