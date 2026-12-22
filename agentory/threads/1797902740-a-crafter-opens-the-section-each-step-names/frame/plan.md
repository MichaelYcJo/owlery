# Implementation Plan: 1797902740-a-crafter-opens-the-section-each-step-names

## Alternatives considered

Each alternative a `chosen` row was weighed against is a row of `frame/grounding.md` `## Alternatives dropped`. `F<n>` is a fact of that file.

| Approach | Failure scenario | Verdict |
|---|---|---|
| Take `skills/implement/SKILL.md` out of the launch of a build and a fix pass, and have each step of the crafter's definition open its parts | A crafter skips a part and builds without it. A part opened in a call of its own costs a turn at the whole context | chosen: the launch is what produces the cost (F1). The definition names each part at the step that works from it, and has it opened in a call the step makes anyway (F4) |
| Take `skills/verify/SKILL.md` out of a build's launch in the same change | A build no longer holds the sections no step cites, such as the counterfeits list | chosen: it is the same producer, and a fix pass already works so (F2). Contract rule 4 holds the labels |
| State the forms of a search and of a read once, in contract rules 23 and 24 | Every role pays 3,524 bytes on each turn, the roles that search little among them | chosen: every role reads files, and one statement reaches each. The issue's reading put shell results at 48.6 % of what a crafter's tools returned before its first edit |
| Read the words `kill -0` prints, and not its exit code, to tell a killed run from a live one | A shell that words the error otherwise makes the wait run to its bound | chosen: it holds in a sandbox and outside one, in bash and in zsh (F5), and its failure costs one bounded wait |
| A bound of 540 seconds in the wait | A run of an hour takes seven calls | chosen: it stands under the longest call Claude Code runs, by one minute (F6) |
| The builder breaks each seam, and the round reads the claim | A builder that lists too few seams hides one | chosen: only the builder's tree holds the dependencies (F7), and the round makes its own list from the diff |
| `a77887e2` goes to #1182, with a comment there | The plan's last phase goes on running files the broad run runs again | chosen: that issue asks for a measure first, and a policy document states today's set (F9) |
| No release in `apps/desktop/role-bundle/taken.json` moves | The listing goes on naming the commits this work weighed | chosen: the file holds one release for a text, and each text still lists an unweighed commit (F10). A comment on #1469 names what is left |
| How the cases of `frame/design.md` S3 to S13 are cut and titled, and which file holds the cases on seams | None | left to the build: no other person, program or later phase reads a case's title or its file, beyond the two files *Scope* item 7 names |
| How the wait's case puts values in place of the placeholders of H4, and how it bounds its own time | None | left to the build: only that file reads it. `docs/testing.md` *Waits* binds it |
| Any further place outside the policy root that states what a rules file carries or how a crafter opens a skill | A comment stays that says the old fact | left to the build: the round reads what the build corrected in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

A phase runs its test files in `apps/desktop` with `node scripts/test-in-electron.mjs test/<file>`, the files being those that `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the paths it changed. The bundle is an input of the built app, so each phase also owes `OWLERY_BACKGROUND=1 pnpm run test:app` there, as `docs/testing.md` *The runs of a work item* states. Each phase runs `pnpm --filter @owlery/desktop run typecheck` before its hand-back. The whole suite is the broad gate's.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every role's contract says where a shell command may read and how a search and a file are read, and a party waits on a long run with a bound inside its command. *Scope* items 3, 4 and 7, and of item 8 the expectation in `apps/desktop/test/role-bundle-texts.test.ts` on the suite's command. H5, H7, and the wait of H4 | The files the listing prints, the built-app files and the typecheck above. The issue's second and fourth *Done when* items, and the second half of its third, are what files of the tree state, so the cases of S6, S7 and S11 read them in the tree. The first half of the third is S8 to S10: `apps/desktop/test/role-bundle-wait.test.ts` runs the stated commands on real processes. Whether the wait holds inside a role session of the daemon is F5's open part: in the run of phase 2's cell the orchestrator reads whether a crafter used the wait and what it returned. Where none did, the item stays with the cases, and `frame/questions.md` Q2 holds what the owner sees after the release | c55612055 |
| 2 | H5 | A crafter's launch carries neither skill whole, and each step of its definition opens the parts it needs. *Scope* items 1, 2 and 6, and the rest of item 8. `## Rule changes`, both items. H1, H2 but for step 6, and the openings of H3 and H4 | The files the listing prints, the built-app files, the typecheck above and `node scripts/documents-check.mjs`. The issue's first *Done when* item is what a file of the tree states, so the case of S3 reads it. `git grep -n -F` for `` Open `skills/implement/SKILL.md` and follow it `` over `apps/desktop/role-bundle` prints nothing and exits 1 (F13). What a crafter does under the texts: `OWLERY_ROLE_KEEP=<folder> pnpm run role:run:crafter` in `apps/desktop`, whose kept ledger entries hold an empty `given.documents`, and whose two sessions' transcripts show each part opened and neither skill read whole. It spawns agents, so the orchestrator takes it | b13ccf064 |
| 3 | H2, H3, H4 | A builder breaks each seam its change touches and keeps a case that fails on the break, and a round reads that claim. *Scope* item 5. Step 6 of H2, the paragraph of H3, the two rows of H4, and H6 | The files the listing prints, the built-app files and the typecheck above. S12 and S13 are what files of the tree state, and the cases read them there. No *Done when* item of the issue names seams | 6e74bcfb5 |

**Where the work is cut.** Each phase is a whole that can merge alone, in this order. Phase 1 changes no launch and needs no other work item, so it can merge first where phase 2 waits for the reading of `frame/questions.md` Q1. Phase 3 needs phase 2 only for the numbering and the wording of step 6's neighbours. The work is planned as one pull request, since the three phases change the same few texts and one set of rounds reads them together.

## Overlap with the release

Read on 2026-12-22: the issues #1790 and #1792 to #1796, and the frames of #1792, #1793 and #1795 as their local branches held them. #1790 and #1794 had no frame that day. The build waits for none of them.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1792 | `agents/crafter.md`, `skills/implement/SKILL.md`, `skills/implement/framing.md`, `skills/code-review/SKILL.md` and `skills/agent-contract/SKILL.md` of the bundle. It rewrites sentences on a memo row's opening, in step 7 of the crafter and in *4. The closing memo — only what the diff cannot show* | #1792 | Its frame orders it so, and it was built further. The order costs no merge by hand (F12): this work leaves step 7 alone and cites the memo's section by its heading, which #1792 keeps. Where this work is cleared first it merges first, at the same cost |
| #1793 | `skills/implement/SKILL.md`, `skills/verify/SKILL.md` and `skills/code-review/SKILL.md`, a sentence of each on who reads a memo row. Its second phase rewrites more of the inspector's texts, which this work leaves alone | #1793 for its first phase, and either for its second | No conflict stood with its first phase (F12) |
| #1790 | `skills/code-review/SKILL.md`, where it says which finding is a `must` and what a round runs again, beside the paragraph on seams of H6 | either | The two change different rules. The later one reads H6's sentence that a round runs no break against its own rule on the build's cases |
| #1794 | `skills/code-review/SKILL.md`. It also resumes a role's session, whose context then holds the parts the session opened earlier | either | It names the proofer and the inspector, and this work changes the crafter's launch |
| #1795 | Its phase 5: `agents/crafter.md`, `skills/implement/SKILL.md`, `skills/verify/SKILL.md` and `skills/agent-contract/SKILL.md` | #1791 | Its frame waits for this work. It changes one sentence of each on who runs the broad gate |
| #1796 | `agents/crafter.md` step 7, `skills/verify/SKILL.md` *Scope: cheap and often, broad and once* and `skills/implement/fix-pass.md` | #1791 | It adds a run to steps whose text this work settles |

## Operational impact

The work adds no migration, no environment variable and no dependency. A crafter's session started by the new build carries fewer documents and reads parts of them in the bundle's folder, which its launch already lets it read. A repository's own workflow keeps the documents its file names. This pull request carries no version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-22 | Which prefix the pull request's title takes: `perf:`, since a crafter's launch carried two skills whole on every turn, and each step of its definition now opens the parts it needs. No saving is claimed: the measurement showed none beyond the spread of its runs. | The issue's title; `frame/questions.md` Q1 | the titles merged into the release branch |
