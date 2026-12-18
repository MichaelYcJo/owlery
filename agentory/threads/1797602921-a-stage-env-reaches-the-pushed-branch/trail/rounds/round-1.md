# Review round 1: 1797602921-a-stage-env-reaches-the-pushed-branch

```aicd
target: 7c6b8167b against origin/release/v0.10.4
```

This is the first round, so no fact was carried from an earlier one. Every verdict below was reached at `7c6b8167b` in a clone of the round's own, with the dependencies copied from the worktree.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4` named no file: it printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines since the merge base. So no file of this change owes a one-subject line.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4` printed one line, `unreached export apps/desktop/test/chain-run.ts:472 BuildOptions`. The candidate stands as it is. `BuildOptions` was exported at the base too, and the change only adds the field `keys`. The interface is a type that `standing`, `standingWorld` and `stageWorld` of the same file use, and it is no case, so it holds no fact a case could fail on.

One gap in a test helper, which no case meets today: `standing` at `apps/desktop/test/chain-run.ts:415-417` accepts `keys` through its `BuildOptions` type, but it builds its world from `{ root, gate, apart, linked, branchless, bound }` alone. So a later case that passes `keys` to `standing` gets a world whose `config.json` lacks them, and the key goes on to the daemon's options instead. The cases of this change call `standingWorld` directly (`apps/desktop/test/chain-handover.test.ts:45`), so none of them is affected.

## Findings

### 1. The frame's `## Removes` and the route's judgment say no existing test moved or narrowed, while the diff moves four cases and narrows a fifth

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/design.md:139-140`, `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/plan.md:74`
evidence: executed `git diff 180d4abe6..7c6b8167b -- apps/desktop/test/commit-reads.test.ts apps/desktop/test/stage-outcome.test.ts` and `git grep -n -F 'removes, moves or narrows' -- agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch`; read `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/trail/phases/phase-1.md:19`, `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/trail/phases/phase-2.md:19`, the plugin's `skills/implement/orchestration.md` *Under agentic*, the paragraph opening **A route is raised when the work outgrows it**
```

Why it matters: the orchestrator decided on 2026-12-19 to keep this work item at one review. The grounds of that row (`frame/plan.md:74`) are that `## Removes` reads `nothing` and that "the work removes, moves or narrows no existing test". The plugin's rule that row cites says the opposite should happen here: an item given one review takes the default of three where its diff turns out to refactor wiring or to remove, move or narrow an existing test. `agentic pr-body` also copies `## Removes` into the pull request's body, so a person reading the pull request is told that nothing was removed.

The target contradicts both sentences:

- The four cases of the group "the ignored paths a push of a branch sends (#55, Scope item 12)" left `apps/desktop/test/commit-reads.test.ts` (at the base from line 505) and now stand in `apps/desktop/test/env-files.test.ts:212`. They call `unsentPaths` in place of `ignoredSent`. `trail/phases/phase-1.md:19` says so itself: "Its four cases moved".
- The case of `apps/desktop/test/stage-outcome.test.ts:26` was narrowed. At the base (line 25) it held the order of the paths and the hash comparison through `envDecision(before, after, ...)`, and it held a null read on either side. It now takes a list already judged and holds "the order given". The order and the hash comparison moved to `apps/desktop/test/env-files.test.ts`, through `stageEnvEdits`.
- The units `commit-reads.ts#ignoredSent` and `commit-reads.ts#ignoredEnvFiles` left the tree. The first was split into `sentPaths` and `env-files.ts#unsentPaths`, and the second was renamed `envFileHashes` and widened (`trail/phases/phase-1.md:19`, `trail/phases/phase-2.md:19`). The calls in `hand-push.ts:68` and `pull-request-send.ts:111` were rewired to the new unit. The sentence at `frame/design.md:140`, "The work removes no file, unit, case or rule sentence", is false on each of these.

The search `git grep -n -F 'removes, moves or narrows'` over the work item's directory printed only `frame/plan.md:74`. It is a sample of the statements of this fact, since another sentence could state it in other words. A read of `routing.md`, `changelog.md` and `gaps.md` found no other sentence that says nothing moved.

The cases themselves are sound: the breaks of `## Probes` show that the moved and narrowed facts are still held. This finding is about what the records tell the reader who sets the number of rounds and the reader of the pull request body.

The fix is the orchestrator's, since a correction row and a raise of the route are its rows. Two rows go at the end of `frame/plan.md` *Judgments of the run*:

```markdown
| 2026-12-19 | Which frame statement this corrects: `frame/design.md` `## Removes`, which reads `nothing`. The work moves the four cases of "the ignored paths a push of a branch sends (#55, Scope item 12)" from `apps/desktop/test/commit-reads.test.ts` to `apps/desktop/test/env-files.test.ts`, where they call `env-files.ts#unsentPaths`. It narrows the case of `apps/desktop/test/stage-outcome.test.ts` that opens "owes a decision of the kind `local`" to a list already judged, and the order and the hash comparison it held move to `apps/desktop/test/env-files.test.ts` through `env-files.ts#stageEnvEdits`. It removes `commit-reads.ts#ignoredSent`, split into `commit-reads.ts#sentPaths` and `env-files.ts#unsentPaths`, and renames `commit-reads.ts#ignoredEnvFiles` to `commit-reads.ts#envFileHashes`, which now hashes every `.env` file. | `trail/phases/phase-1.md` and `trail/phases/phase-2.md` under `## What this phase found`, and the diff of `apps/desktop/test/commit-reads.test.ts` and `apps/desktop/test/stage-outcome.test.ts` against the base, read in `trail/rounds/round-1.md` finding 1. | The plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraph opening **A decision made after the frame is committed stands as a correction row** |
| 2026-12-19 | Is the route raised against `## Removes` as the correction row above states it? Raised to the default of three reviews. | The diff moves four existing cases, narrows a fifth, and rewires both pushes from `ignoredSent` to `unsentPaths`. The row of the same date above that kept one review read `## Removes` as `nothing`. | The paragraph of the plugin's `skills/implement/orchestration.md` *Under agentic* opening **A route is raised when the work outgrows it** |
```

```aicd
verdict: fixed 2c15254d5
answer: The finding holds. `frame/design.md` `## Removes` is rewritten in place as a table that names the four cases moved from `commit-reads.test.ts` to `env-files.test.ts`, the narrowed case of `stage-outcome.test.ts`, the split of `commit-reads.ts#ignoredSent` and the rename of `commit-reads.ts#ignoredEnvFiles`, each with where it lands. Two rows of `frame/plan.md` *Judgments of the run* dated 2026-12-19 follow the round's paste-ready text: a correction row over `## Removes` and over the earlier row that kept one review, and a row that raises the route to the default of three rounds. The search `grep -rn -i -e "removes, moves or narrows" -e "removes no file"` over the work item's directory, outside the rounds, prints only the earlier row, which the correction row answers.
location: `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/design.md:137-144`, `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/plan.md:75-76`
```

## Confirmations

What matched: the change does what #547 asks. `env-files.ts#unsentPaths` (`apps/desktop/src/daemon/env-files.ts:115-126`) refuses every `.env` file that a commit of the branch adds or changes. It refuses a file git ignores whether or not the key names it, and it refuses any other `.env` file unless the key at the base names it. `hand-push.ts:68-70` and `pull-request-send.ts:111-113` refuse before any push or `gh` call. `env-files.ts#stageEnvEdits` (`apps/desktop/src/daemon/env-files.ts:154-167`) marks tracked, untracked and ignored `.env` files and the stage's own commits, and `daemon-chain-stage.ts:231` and `:271` wire it with the work item's base branch. The key `Committed env files` is the way a repository says it commits a `.env` file on purpose. Cases hold a repository that ignores `.env` (`apps/desktop/test/env-files.test.ts:180-276`, `apps/desktop/test/hand-push.test.ts:111`) and one that does not (`apps/desktop/test/env-files.test.ts:90-178`, `apps/desktop/test/hand-push.test.ts:123`, `apps/desktop/test/daemon-hand-git.test.ts:200`, `apps/desktop/test/chain-handover.test.ts:461-497`). Read, and executed through the breaks of `## Probes`.

What matched: what worked before still works. The refusal of a path git ignores keeps its sentence in both pushes (`hand-push.ts:69`, `pull-request-send.ts:112` through `chain/says.ts#ignoredSentSays`). The four moved cases assert the old result plus an empty `env`. `hotfix-prefix.ts#basePrefix` (`apps/desktop/src/daemon/hotfix-prefix.ts:90-98`) catches the throw that `fileAtName` now gives where git fails, and reads `none` as it read the old null. The other caller of `fileAtName` is `env-files.ts#baseCommittedEnv` alone, found by `git grep -n "fileAtName("` over `apps/desktop/src`. The removed `path.endsWith("/")` test in `commit-reads.ts#envFileHashes` changes no result: an ignored folder named `.env/` passes `isEnvFile` but is skipped by the `lstat` check, which keeps only a file or a link. Read.

What matched: the tests protect the change at the seams the diff touches. The base branch that `daemon-chain-stage.ts:271`, `pull-request-send.ts:111` and `hand-push.ts:68` hand to the new unit, each set to `null`, turned the four cases that name `.env.example` under the key red. Each failing case reaches only the one module its break stood in. Executed, as `## Probes` lists. The other seams (the `.env` arm of each push, the read before the session, the edits handed to `envDecision`, the catch of `basePrefix`, and `fileAtName`'s throw) are held by the build's mutation claims in `trail/phases/phase-1.md` and `trail/phases/phase-2.md`. This round reads those claims as claims, and its own breaks of the three base-branch seams agree with them.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 3 places the stage's and the press's refusal sentence in `apps/desktop/src/daemon/chain/says.ts`. The build placed it in `apps/desktop/src/daemon/env-files.ts#envSentSays`, beside `ENV_KEY`, for the import reason `trail/phases/phase-1.md:7` gives. The words a person reads are the same in either file. | `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/design.md:54` |
| The *Verifiable how* cells of S3 and S8 name `apps/desktop/test/stage-outcome.test.ts` or `apps/desktop/test/chain-handover.test.ts` for the stage's side. The judgment of which files a stage marks reads git, so the build placed those cases in `apps/desktop/test/env-files.test.ts`, and S8 also in `apps/desktop/test/chain-handover.test.ts:461` (`trail/phases/phase-2.md:7`). | `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/frame/design.md:77` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the crafter's hand-backs labelled the whole suite `unverified`. The phase records list only the narrow runs and claim no whole-suite result, and the hand-backs are not in the records this round reads. | `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/trail/phases/phase-2.md:67-73` | the orchestrator |
| A writing stage's commands may write the repository's git folder (`apps/desktop/src/daemon/role-grants.ts:259`, where a grant whose commands write the worktree also writes the git folder). So a stage could move the local base branch, and through it the base's `Committed env files`, which H1 reads, and the merge base `changesFrom` reads. The second path already lets a moved base empty #55's refusal, and `Hotfix prefix` shares the first. Whether a stage that moves the base ref is in Owlery's threat model is outside this diff. | `apps/desktop/src/daemon/env-files.ts:78-87`, `apps/desktop/src/daemon/branch-since-base.ts:244-254` | the orchestrator |
| The run on the real path S17, which `gaps.md` gives to the orchestrator after the rounds. This round did not take it, as its spawn prompt asked. | `agentory/threads/1797602921-a-stage-env-reaches-the-pushed-branch/gaps.md:7` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.4`, at the clone's top | exit 0; it named no file past the guide of 800 lines |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.4`, at the clone's top | exit 0; one line, `unreached export apps/desktop/test/chain-run.ts:472 BuildOptions` |
| Three breaks through the `Edit` tool, in `apps/desktop`: `held.item.baseBranch` to `null` at `src/daemon/daemon-chain-stage.ts:271`, `sending.baseBranch` to `null` at `src/daemon/pull-request-send.ts:111`, `place.baseBranch` to `null` at `src/daemon/hand-push.ts:68`; then `node scripts/test-in-electron.mjs test/hand-push.test.ts test/pull-request-send-head.test.ts test/daemon-hand-git.test.ts test/chain-handover.test.ts`; then `git checkout` of the three files | exit 1; 4 cases failed and 53 passed. The failures were the `.env.example` cases of `hand-push.test.ts` (S7 and S8), `pull-request-send-head.test.ts` (S6 and S8), `daemon-hand-git.test.ts` (S7 and S8) and `chain-handover.test.ts` (S1, S4 and S8), each of which reaches one break alone. No other case failed. The clone's status was clean after the restore. |
