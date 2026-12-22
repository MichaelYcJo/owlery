# Phase 2: 1797902740-a-crafter-opens-the-section-each-step-names

## What this phase found

Gap of the frame, filled: *Scope* item 8 does not name `apps/desktop/test/claude-adapter-cases.ts`. Its stand-in bundle writes only the documents a shipped stage carries, so after H1 it held no verify skill, and the case of `claude-role-launch.test.ts` on a repository's own inspector module, which names that skill, was refused. The stand-in now writes the verify skill too. The case is unchanged and holds S4 for a document that no shipped stage carries. The round reads it. Judged against S4.

Choice taken from the `left to the build` row on how S3 to S13 are cut and titled: S3 is one case of `apps/desktop/test/role-bundle-opens.test.ts`. It holds each step's cited parts by inclusion, so a citation that phase 3 adds to step 6 leaves it standing, and it holds that each cited part stands in its file.

Choice taken from the `left to the build` row on further places: none found beyond those the frame names. The list is a sample, from `git grep -n -i -E 'in your rules|your rules (hold|carry)|already (in|hold)|verify skill|implement skill|implement and verify|two documents' -- apps/desktop/role-bundle apps/desktop/src apps/desktop/scripts`, run at the phase's tree.

The existing cases that H1 and H4 change, and the S3 case, seen red against the texts as `ae201d823` holds them:

```
agentic red --from ae201d823 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/claude-roles.test.ts test/workflow.test.ts test/role-bundle-shared-skills.test.ts test/role-bundle-opens.test.ts" apps/desktop/role-bundle/workflows/owl-chain.json apps/desktop/role-bundle/agents/crafter.md apps/desktop/role-bundle/skills/verify/SKILL.md
agentic red: red (exit 1 with the paths as ae201d823 holds them, exit 0 at HEAD b13ccf064; 0 of 3 paths did not stand at ae201d823, and 0 files of HEAD's were taken out; 4.1s)
```

The S3 case's bar on following the implement skill whole and the verify case's bar on a claimed whole carry pass where the sentences they forbid are absent, so each is seen red with only that sentence put back; `<scratch>` in `--out` stands for the phase's scratch directory:

```
agentic mutate apps/desktop/role-bundle/agents/crafter.md --replace 'Open these parts of `skills/implement/SKILL.md`, and no other part of it' 'Open `skills/implement/SKILL.md` and follow it, these parts of it' --replace 'Open `skills/verify/SKILL.md` *Scope: cheap and often, broad and once*,' 'Open the scope section,' --replace $'open the paragraph\n   `skills/implement/SKILL.md` *A row' $'open the paragraph\n   *A row' --replace $'"A `specs/` the project kept before the\n   plugin"' '"A reference root"' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/m-crafter"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (6.8s)
agentic mutate apps/desktop/role-bundle/skills/verify/SKILL.md --replace 'party making the claim.' 'party making the claim. The build stage rules file carries this file whole.' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-shared-skills.test.ts" --out "<scratch>/m-verify3"
red: the cases failed against the mutation (exit 1) (7.4s)
```

The other breaks, of a cited heading of the implement skill and of the two stages' documents, which are also the seam the change touches, the behaviour that a build and a fix pass carried those skills:

```
agentic mutate apps/desktop/role-bundle/skills/implement/SKILL.md --replace '### 4. The closing memo' '### 4. The memo' --replace '**A record names a commit only after `git` read it' '**A record names a commit' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/role-bundle-opens.test.ts" --out "<scratch>/m-implement"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.0s)
agentic mutate apps/desktop/role-bundle/workflows/owl-chain.json --replace '"documents": [], ' '"documents": ["skills/verify/SKILL.md"], ' --replace '"documents": ["skills/implement/fix-pass.md"]' '"documents": ["skills/implement/SKILL.md", "skills/implement/fix-pass.md"]' --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/claude-roles.test.ts test/workflow.test.ts" --out "<scratch>/m-chain"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (7.1s)
```

Suite commands, in `apps/desktop`. `node scripts/test-in-electron.mjs` over the 72 files below the layer `app` of the 77 that the listing printed for the paths of `44ff309ea` exited 1 at that tree, with one case failing, the one of the gap above. At `b13ccf064`, the files the listing prints for `apps/desktop/test/claude-adapter-cases.ts` exited 0 with 10 files and 157 cases passed, and `pnpm --filter @owlery/desktop run typecheck` and `node ../../scripts/documents-check.mjs` exited 0. At `b13ccf064`, `OWLERY_BACKGROUND=1 pnpm run test:app` exited 0 with 60 files passed and 12 skipped, 441 cases passed and 18 skipped. `git grep -n -F 'Open `skills/implement/SKILL.md` and follow it' -- apps/desktop/role-bundle`, from the repository's root, printed nothing and exited 1. `node scripts/file-sizes-notice.mjs --grew origin/release/next` named `apps/desktop/test/role-bundle-texts.test.ts`, 867 lines and 858 at the merge base, a file this phase does not change.
