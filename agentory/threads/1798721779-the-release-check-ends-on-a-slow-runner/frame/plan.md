# Implementation Plan: a shard of the release's check ends on a slow runner

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The daemon keeps what a commit holds under `agentory/`, asked by its whole id | A read by a name that moves is answered from memory, and a chain runs the wrong stage | chosen: a whole id names one content for good, so its answer cannot age, and these reads are a third of git's time in a chain (`frame/grounding.md` *Facts*). Every other name goes to git as today. |
| The first read of a commit lists all its records with one git, and each text is read once by its object's id and shared by every commit that holds it | A commit with many records costs a long list | chosen: the longest list of 40 commits of this repository held 546 files, and one list also answers that a file does not stand there |
| A path that the list shows as a folder or a submodule, or that is no plain path below `agentory/`, is read by the command the reader runs today | A caller that relied on what git prints for a folder gets another answer | chosen: only files and links are answered from memory, so S2 holds with no caller read again |
| A failed read is never kept: a git that was ended is given as that end to those who asked together, and where the git of the memory fails by itself, each of them runs its own command of the base | One hung git answers for the rest of the daemon's life, or a repository that lost one work item's folder has the records of the others read as missing | chosen: S4 and S5 |
| A bound of 8 MB over lists and texts together, the one asked for longest ago leaving first | A daemon that stays for six hours grows with each work item | chosen: the 185 reads of a chain are of at most 83 answers, the longest single file in 40 commits held 388 KB, and *Memory design* wants an upper bound and no timer. The limit outside the repository is the memory of the person's Mac, where one agent's process alone takes 345 to 679 MB by the same section. |
| What is kept belongs to the folder the caller named and the commit's id | Two folders of one repository read the same commit twice | chosen: a commit that one repository holds is then never answered for another |
| A case ends its chain by the route its world holds | A case stops waiting while the chain runs on, and the daemon's close then cuts a stage that still commits | chosen: the chain rests by itself, the case's wait stays as it is, and the product's own route is what ends it |
| The lighter cases are the 28 files of phases 2 and 3 | A case elsewhere keeps running stages it reads nothing of | chosen: they hold about 85 % of that time |
| Each assertion taken out names the case that holds it, and one break of its unit shows that case red | A fact is lost and nobody sees it | chosen: H2. A list of stages that ends earlier takes out only the stages past the case's last, and each of those has a case of its own in `chain-start.test.ts`, `chain-gate.test.ts`, `chain-inspection.test.ts` or `chain-pull-request.test.ts` |
| One run on GitHub's runners, at the end, on a draft pull request into `main` | Two runs compare two runners and not two trees | chosen: the figure is read against the files this work does not touch, in the same run, so the runner's speed falls out (phase 4) |
| Which cases of a phase's files take which route, start from which world, or stay as they are | A case is made lighter past its fact | left to the build: read by the proofer and the inspector in H2, `trail/phases/phase-N.md` under `## What this phase found` |
| How `commit-files.ts` is called, how it counts bytes and drops what leaves | none a reader outside the module sees | left to the build: S1 to S6 hold on either way |
| Whether the stand-ins for git that match the old commands match the new ones, or their case starts from another read | A case waits for a command that no longer comes and fails | left to the build: no reader stands on the stand-in's words, and the case's own assertion stays |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The daemon reads each commit's records once, so a chain starts about a third fewer git processes. Scope item 1; R2; the rule in *Memory design*, in both editions; the count of one chain before and after in `apps/desktop/measurements/daemon-git.md`. | From `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs --project logic --project process --project daemon test/<file>` over the new cases of S1 to S6, the test files that call a reader of `commit-reads.ts`, and the files with a stand-in for git that `git grep -l -E "(heldGit\|gitThat\|standIn\|closedDuring)\(.*(ls-tree\|= show )" -- apps/desktop/test` prints; `--project app` over `test/decisions-and-questions.test.ts`. From the top: `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs`. S1's case is the run on the real path: a daemon, real git and a real repository. | a13110a87 |
| 2 | nothing | The slowest chain cases end where their facts end. Scope items 2 and 3 and H1 and H2 for `chain-judgments`, `chain-judgment-cut`, `chain-start`, `chain-resume`, `chain-start-stopped`, `chain-stage-questions`, `chain-build-cut`, `chain-merge-cut`, `chain-workflow` and `chain-handover`; R1, in both editions. | From `apps/desktop`: `pnpm run typecheck`; `node scripts/test-in-electron.mjs --project daemon test/<file>` over the ten files and every file whose world the change of `chain-run.ts` builds; `agentic mutate` for each row of H2 that took an assertion out (S7). From the top: `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs`. | |
| 3 | H1, H2 | The rest of the cases worth it end, or start, where their facts stand. Scope item 3 and H2 for `chain-gate`, `chain-pull-request-merge`, `chain-pull-request`, `daemon-prerequisites`, `chain-inspection`, `chain-gate-failures`, `chain-route-change`, `chain-handover-cut`, `chain-no-request`, `chain-session-away`, `chain-planted-gitlinks`, `chain-stage-cut`, `chain-branch-name`, `chain-stage-recorded`, `chain-role-signing`, `chain-usage-hold`, `test-runner-merge` and `chain-gate-leftovers`. | As phase 2, over the eighteen files (S7). | |
| 4 | nothing | The figures of a release's run after the work stand beside those before it. Scope item 4; R3, in both editions; the section in `apps/desktop/measurements/suite-times.md`. | The orchestrator takes the run once, on GitHub: a draft pull request from this branch into `main`, closed unmerged. It has to show S8: each of the four `unit` jobs' end and core count, and the sum of the files that this tree and runs 52478716764 and 52954191084 share, from the `test-times-unit-*` artifacts, with each shard's sum divided by how its `pr-check*` files, which this work does not touch, ran against run 52478716764. **Bound: 75 minutes.** Its stages are `changes` (about 1 minute), the wait for a runner (11 minutes seen, and GitHub gives up after about 15), the shards (at most 30) and the artifacts. The limits outside the repository are five macOS jobs at once for the plan, a runner of 3 or 5 cores by GitHub's choice, and speeds that differ by a third. A failed `records` job ends no shard, so the reading goes on to the shards' end or the bound. The crafter then writes the figures; from the top: `node scripts/documents-check.mjs`. | |

## Overlap with the release

Read on 2026-12-31 at each branch as fetched.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2073, `origin/ci/2073-the-deal-reads-a-cancelled-runs-times` | `docs/testing.md` and its `.ko.md` edition, the rule of the deal in *`check` on GitHub*, which phase 4 rewrites | that branch | It is built and merges before `v0.23.0`; this work states its figures after it. |
| #2221, `origin/test/2221-a-wait-for-a-chain-waits-for-each-step` | `chain-run.ts`, `chain-start`, `chain-judgment-cut`, `chain-resume`, `chain-gate`, `chain-stage-cut`, `daemon-prerequisites` and other files of phases 2 and 3; both editions of `docs/testing.md`, in *Waits* | #2221 | It is cleared, splits long cases of the same files and changes how they wait. Phases 2 and 3 start on its merge; phase 1 need not wait. |
| #2223, its two branches | both editions of `docs/testing.md`, in *The runs of a work item* | either | Different sections, and it changes the launcher's slots alone. |
| #724, `origin/feat/724-the-path-counts-the-runs-of-a-check` and its two sister branches | `chain-run.ts` and `chain-pull-request.test.ts`; both policy documents, in other sections. `record-at-commit.ts` changes there and is only read here | #724, for phase 3 | Its cases of the pull request stage are in the files phase 3 lightens, so phase 3 reads them as they merged. |
| #2198 and #2200, their branches, and #2218 | both editions of `docs/architecture.md`, in other sections; the daemon's acts, none of them a reader of a commit's records | either | Their diffs hold no file of phase 1 but the document. |

Phase 1 merges on its own as soon as `v0.23.0` is tagged, and phases 2 to 4 form a second part. That order gives the other work items the lighter chain early.

## Operational impact

No migration, no variable of the environment, no dependency and no file on disk. The daemon holds up to 8 MB more memory while chains run. The work moves no version: the release's settle does.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2027-01-01 | Where the memory's git fails by itself, listing what a commit holds under `agentory/` or reading a text, each reader that waited for it runs the command it ran at the base, and is given what that gives, which is not kept. Where that git was ended at its limit or by the daemon's close, each is given that end and no second git starts. S4 and S5 of `frame/design.md` and the row "A failed read is never kept" of *Alternatives considered* are corrected so. They had each asker given the failure of the shared git. | Finding 4 of `trail/rounds/round-1.md`: in a repository that lost another work item's folder, a record git can read was told as missing. A lost text was told in words that name an object's id, where the base's name the path. A second git after one that was ended would take the reader's time twice. | `frame/design.md` S2: each reader gives what it gives at the base |
