# Implementation Plan: a pull request merged by hand is found by the look, and only a merge into the base counts

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The look lists the repository's merged pull requests too, once for all its work items, and reads the commits of those that bear a name it looks for | A merge past the 100 newest is missed until a create asks | chosen: it changes what produces #1943 at one point more for each look (`frame/grounding.md` G1, G5, G6). 100 is GitHub's own page, so it stays one request. |
| Pass over a pull request that merged into another branch than the base, at the look and before a create | A person merged into another branch on purpose, as the final place: Owlery opens one into the base, which the person closes. Where the base itself was deleted, `gh pr create` fails and the stage says so | chosen: the base is where the person said the work goes, and a stored `merged` tells a release and a waiting build that the work is there (`frame/grounding.md` G8). A pull request too many is seen and closed; a work item wrongly ended is not seen. |
| Name the branch in each sentence that refuses to open another | None | chosen: a pull request the look followed while open can have merged elsewhere and still ends the work item, so that person reads where it went. |
| Ask for a pruned upstream's name, and count a pull request of it by the work item's `routing.md` in its commits | A person merged a pull request of that name before the branch held its records: a second one opens, as today | chosen: the name stands in git after a prune, and without the mark a shared branch reads as the work item's (`frame/grounding.md` G2, G4). |
| A next part is told by today's marks alone, and a work item whose merge was stored is looked for no more | A person merges part one between two looks and goes on from the same branch without taking the merge in: the look stores part one, and part two is for a new work item | chosen: #1943 asks for the test of #1899, and the same happens today where the look meets part one while it is open. An open pull request comes first at each look. |
| Two phases, the test first | None | chosen: the look stands on the marks and the names, and each phase is one spawn. |
| The words of the sentences and of the log | None | left to the build: S5, S6 and S10 of `frame/design.md` say what each states, no program reads one, and cases pin them. |
| How a merged pull request's commits are read by its address, and which of the marks are asked before that read | None | left to the build: S8 bounds the calls, and only `merged-of-branch.ts` reads the answer. |
| How the stand-ins answer the look's new list, and each case of today whose count of calls it changes | A case that pins a call the phase did not find | left to the build: read by the proofer in `trail/phases/phase-2.md` under `## What this phase found`. `frame/grounding.md` G12 names the stand-ins the frame found. |
| Each further comment outside the policy root that states R1, R2 or R3 of `frame/design.md` | A stale statement | left to the build: read by the proofer in the phase record of the phase that rewrites it, under `## What this phase found`. |

## Phases

The suites are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. The narrow runs of each phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and, of the files that `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints, those that send a head, look for a pull request or count the calls of `gh`, each run in `apps/desktop` as `node scripts/test-in-electron.mjs test/<file>`. The rest is the broad gate's.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Before Owlery opens a pull request, it finds one that merged under a name the clone has pruned, and one that merged into another branch than the base no longer keeps it from opening. *Scope* items 1, 2, 3 and 6, H1, H2, S4, S6 but its look, S7, the sentence of S5, R2 and R3, and the items of `## Rule changes` on the upstream's name and on the base, in both editions. | The narrow runs, files of `test:unit`. For each half of #1953, a case of the stage on a running daemon with real git, a bare remote and a real `git fetch --prune`, with a stand-in for `gh` alone, shown red at the base; S7 shown red with the record's mark removed. On the real path, the test of H2 with the machine's own `gh`, which only reads, in a clone of this repository that holds the head of #1954: with the base `release/next` it gives #1954, with the base `main` it gives none, and under #1954's name as a pruned upstream of a branch of another name it gives #1954 by that work item's `routing.md`. | 23db69b4b |
| 2 | H1, H2 | A pull request a person opened and merged between two looks is found by the next look and stored as merged, and a next part is still looked for. *Scope* items 4, 5, 7 and 8, S1, S2, S3, the look of S5 and S6, S8 to S11, R1, and the items of `## Rule changes` on the look and on the `check:` line, in both editions. | The narrow runs, files of `test:unit`, and the screenshot run once, since a comment of `apps/desktop/src/shared/protocol-github.ts` changes; it commits no shot. For the first *Done when* item of #1943, the case of S1 on a running daemon, shown red at the base. For the second, the cases of S2, each shown red with the mark it rests on removed. On the real path, a daemon on a temporary clone of this repository that fetches from GitHub and pushes to a bare local remote, with the machine's own `gh` behind a wrapper that lets `pr list` and `pr view` through and refuses every other call: a work item made before the merge of a pull request among the 100 newest merged, on a branch of its name at its head, stores it as merged at the first look; the same work item with the base `main` stores none. No agent is spawned, so the crafter takes both runs. | 9909a5eb9 |

Either phase can merge on its own, phase 1 first: it settles #1953 for the read before a create, and phase 2 settles #1943.

## Overlap with the release

Read on 2026-12-24. The designs of #1959 and #1645 named their files as drafts, and the other items' frames named none yet, so their files are those their issues name.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1959 (with #1936) | Other paragraphs of `docs/architecture.md` and its Korean edition. Its draft changes the rename and the chain's turn, and none of this work's files. A rename leaves the upstream at the branch's old name, which *Scope* item 2 reads after a prune and #1959 does not change. | #1943 | It is the smaller change of the two, and no rule of one reads the other's. |
| #1940; #1941 (with #1942); #1938 (with #1948) | Other paragraphs of the section *Code runs the order, the orchestrator judges* of `docs/architecture.md` and its Korean edition at most. | whichever is cleared first | No source file and no rule is shared. |
| #1935 (with #269) | Perhaps `docs/architecture.md`, on the bound of a git command. This work starts no git command that runs a hook. | whichever is cleared first | As above. |
| #1952 (with #1961) | None found: the resume of a pane, and a case of `apps/desktop/test/daemon-creation-panes.test.ts`. | whichever is cleared first | No file is shared. |
| #1645 | The screenshot run reads the window it changes. This work draws nothing. | whichever is cleared first | No file is shared. |
| #1148 | None found: the check's scripts and the local gate. | whichever is cleared first | It reads the records of every work item and none of this work's code. |

Nothing merges into the release branch before `v0.19.5` is tagged (`routing.md`).

## Operational impact

No migration, no environment variable and no dependency. While a repository holds a pushed work item with no open pull request, each look, at most one in 5 minutes, makes one more call of the person's `gh`, and one for each merged pull request that bears such a work item's branch name. The work carries no version move.

Which prefix the pull request's title takes: `fix:`.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-24 | What the reading of the frame against the issue proposed: 0 proposals, 0 agreed, 0 agreed with a change, 0 rejected. | The frame as it stands in this work item's first commit, read against the issue | The plugin's `skills/implement/frame-reading.md` *The frame is read against the issue at the spawn* |
| 2026-12-24 | Round 1's finding 1, a `should` past the bound of a small fix, is fixed in this work and read by a verifying round, and is not put off. | The sentence this work wrote into `docs/architecture.md` promises that the look finds the merged pull request of an archived work item, and the code does not where its local branch is gone. A person deletes that branch after a merge as a matter of course, and then reads that the work was archived without a merged pull request. | `trail/rounds/round-1.md` finding 1; the plugin's `skills/code-review/orchestration.md`, which fixes a sentence of the change that the tree contradicts in the work's own pull request |
| 2026-12-24 | Which prefix the pull request's title takes: `fix:` | A merge made by hand that Owlery missed, or counted wrongly, is told right; no feature is added. | `docs/roadmap.md` *Releases and the tracker*; the AgenticSeal plugin's `skills/commit-pr-convention/SKILL.md` |
