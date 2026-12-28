# Implementation Plan: 1798364828-a-pull-request-says-what-moves-it

## Alternatives considered

Each alternative dropped is a row of `frame/grounding.md` *Alternatives dropped*.

| Approach | Failure scenario | Verdict |
|---|---|---|
| Owlery pushes the mark's commit by itself, on the person's choice of the merge as its consent | A person who expected no push before the merge sees one | chosen: that choice has Owlery push the branch, open the pull request, bring it up to its base and merge it already, and the mark says "go on". Where the merge is the person's, nothing of this was given and nothing is pushed |
| The bound is read from bytes, commit by commit: marks of steps taken alone, over GitHub's head | A mark the person wrote and committed by hand is pushed too | chosen: `docs/aicd.md` counts such a mark as one made with "Mark taken", and it says the same thing. Whatever else parts the heads is not pushed (`frame/grounding.md` F4) |
| Each read of the pull request judges the send anew, and the commit of a mark makes that read due | A send waits for a read that fails | chosen: the next read asks again after a daemon's end, a pane's chain or a chain that stopped, which a start asked once does not (`frame/grounding.md` F1) |
| The send waits until nothing Owlery judges itself holds the merge | The checks of the new head start later than they could | chosen: several marks go in one push, and the checks run once |
| Marks not sent are passed over in the judgment, so the next hold is named | none | chosen: a person who marked one of two steps is told of the other, and not of two commits (`frame/grounding.md` F5) |
| The second failed send at one commit, five minutes after the first or later, calls the person, and the tries go on | An outage of GitHub's longer than that calls them once for each such work item | chosen: a refused push lasts and a lost network passes, and Owlery cannot tell the two by git's words. The five minutes are the watch's own rest wait. GitHub's outages and a Mac's time without a network bound it from outside |
| A route without an inspection gets true sentences and no press | The person or the pane's agent runs `gh` | chosen: `frame/grounding.md` F6, F7 and F9, and the rule of `docs/aicd.md` that a press would break. It takes in the judged direct route and the review alone, since one cause words all three |
| A merge given on such a route has a value of its own, `route` | One more value of `personHold` | chosen: #2016 leaves the case to this work, a build that waits for such work would else wait in silence, and no other value's words are true there |
| A field says that Owlery owes the push of marks | One optional field in the lists | chosen: without it the view asks the person to push a commit Owlery pushes, which can last as long as another hold does |
| Which lines leave `apps/desktop/src/daemon/daemon-pull-request.ts` so that it stays within the limit | none | left to the build: no reader stands on which lines move, and `scripts/file-sizes.mjs` holds the limit |
| Where the count of failed sends is kept | none | left to the build: nothing outside the daemon's process reads it, and H2 says what a daemon that starts again keeps |
| The text of each sentence under the pull request | none | left to the build: no program reads it, S11 to S17 say what each holds, and H3 gives the line's words |
| A further place that states a fact of `frame/design.md` *Statements of a rewritten fact* and that the searches there did not print | none | left to the build: the proofer of the phase's round reads which places the build rewrote, in `trail/phases/phase-N.md` under `## What this phase found` |

## Phases

The narrow runs of a phase are `pnpm --filter @owlery/desktop run typecheck`, `node scripts/documents-check.mjs`, and `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, the files being those `node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints. The suites those files belong to are `pnpm --filter @owlery/desktop run test:unit` and `pnpm --filter @owlery/desktop run test:app`. Each phase is one crafter's spawn.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | On a route that takes no inspection, the pull request section says so and says how the pull request opens, in place of an inspection that never comes. *Scope* item 4, S12 to S17, and S19 for the button's press. The second row of `## Rule changes`. R2. | The narrow runs. On the real path: the built app over its own daemon and a real clone, with a work item made on "Direct, no records", whose section is read before a commit of the branch and after it, and whose old press the daemon refuses with the new sentence. The closed pull request and the two other routes are cases from values, since only GitHub closes a pull request | e68e5b5d7 |
| 2 | nothing of this work. It stands on `personHold`'s values `head` and `step` of #2016 and on `heldForPerson` of #2017, both in the base | After "Mark taken", the merge the person gave Owlery goes on by itself. Where something else is not pushed, or the route takes no inspection, the person is told. *Scope* items 1 to 3 and 5, H1 to H3, S1 to S11, S18, and S19 for the field and the value, `user-flow.md`. The first row of `## Rule changes`. R1, R3. | The narrow runs. On the real path: a daemon over a real clone and a bare remote, with real commits and pushes, for S1, S2, S5, S7 and S8, the mark given by the window's own message, and `gh` alone a stand-in; then `pr-check/skills/code-review/scripts/chain_check.py` run over the head that arrived at the remote, for S6. S1's case is shown red at the base first | a153da163 |

No phase gives a run to the orchestrator, so no bound is stated. What stays unrun is a merge of Owlery's on GitHub itself, which needs a repository where one harms nobody, and none stands in reach of the run.

`pnpm --filter @owlery/desktop run screenshots` runs once in the work item, since its diff touches `apps/desktop/src/shared/` and `apps/desktop/src/renderer/`. The views of the scene's work items on "Direct, no records", on "Review only" and on the route judged direct lose a button or change a sentence, and their shots are the ones to open.

Phase 1 merges alone, as a pull request of its own that delivers #2064, where the work is cut. S18 then goes with phase 2.

## Overlap with the release

Read on 2026-12-27 from the other items' worktrees and branches.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #2017 (item 2) | `apps/desktop/src/daemon/chain/pull-request.ts`, `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/shared/protocol-github.ts` | #2017 | Phase 2 sets its `heldForPerson`. Its rounds had ended when this was read |
| #2016, #996 (item 1) | The same files with `apps/desktop/src/shared/merge-left.ts`, and the rule "After a cleared inspection the daemon pushes" of `docs/architecture.md` | #2016 | Phase 2 narrows its value `head`, reads its value `step` and adds one beside them. Built first, this work would bring `head` with its notification itself, and #2016 would rewrite it |
| #2054, #2055, #2050 (item 7) | `apps/desktop/src/daemon/daemon-pull-request.ts` and `docs/architecture.md`, in other units | either | Neither reads what the other changes |
| #1937 (item 12) | `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/src/daemon/daemon-word.ts` | either | It follows a renamed branch before the merge is judged, and the send then finds the branch by the name the store holds |
| #2037 (item 14) | `apps/desktop/src/daemon/daemon-word.ts` | either | It changes which marks Owlery commits as the person's, and this work sends what stands committed |
| #2049 (item 16) | `apps/desktop/src/daemon/daemon-pull-request.ts` | either | Its stay while checks run closes this work's second case left out |
| #2026, #2074 (item 21) | `apps/desktop/src/daemon/chain-restart.ts` and `apps/desktop/src/daemon/daemon-word.ts`, which this work reads | either | The restart after a mark stays in both |
| #590 (item 17), #2063 (item 19) | `built`, which the sentence before and after the build reads, and `apps/desktop/src/daemon/chain/pull-request.ts` | either | The first keeps what `built` means. The second changes what the merge's call carries, and not when it is made |

## Operational impact

No migration, no new dependency and no new environment variable. `PullRequest.marksUnsent` and the value `route` are optional in the lists and the store, and an earlier build reads past both. After the update, a merge that already waits for a mark's commit goes on at the first read, with a push the person has not asked for again. The version's move is the settle's.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
| 2026-12-27 | What did the reading of the frame against the issue propose? Proposals 0, agree 0, agree with a change 0, reject 0 | the frame of this commit, as the framer handed it back | `skills/implement/frame-reading.md`, *The frame is read against the issue at the spawn* |
| 2026-12-27 | Is each part of *What the daemon could do beyond the issue* taken? None is. They are lines of #2006, and opening a direct route's pull request at a press changes a rule the owner settled | none meets a condition of an issue | `docs/roadmap.md` *How a finding becomes an issue* |
| 2026-12-27 | Does phase 1 (#2064) merge as a pull request of its own? No, unless #2016 slips past the release: it waits on the branch for phase 2, and one review and one inspection read both | what the body copies from the frame, `user-flow.md` among it, is said of both phases, and no other work item waits for phase 1 | `CLAUDE.md` *Work items across sessions and machines* |
| 2026-12-28 | Which prefix the pull request's title takes: `fix:`. A merge the person gave Owlery stood still after they marked its last step taken, since nothing pushed the mark, and the view told a person on a route without an inspection to wait for one that never comes | `git diff --stat origin/release/next`: the send of the marks, the holds and the sentences that name them, their cases and the rules that state them | the plugin's `skills/commit-pr-convention/SKILL.md`, *Commit messages* |
