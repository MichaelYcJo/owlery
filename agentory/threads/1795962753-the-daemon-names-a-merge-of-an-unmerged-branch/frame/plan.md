# Implementation Plan: the daemon names a merge of an unmerged branch

## Technical context

The tree as read at `c565955c`.

The work builds on these coordinates, each read there:

- `apps/desktop/src/daemon/worktrees.ts:1540-1557#trailerValues` reads trailers on `to`'s first-parent line with the base left out, and `stage-records.ts:600` uses it for `IADD-Built-By:`. The new `takenWork` stands beside it and leaves it as it is. It is one `git log -z --date-order --reverse --format=%H%x1f%P%x1f%ae%x1f%ce%x1f%(trailers:key=IADD-Routing,key=Seal-Routing,valueonly,separator=%x1e) <to> ^<outside>…`, read under `BRANCH_OUTPUT_BYTES` as its neighbours are. The first-parent line is walked from `to` through each listed commit's first parent, and the commit that took a merged commit is the oldest commit of that line whose listed ancestry holds it. `design.md` G6 ran that reading against both real cases and three clean branches.
- `apps/desktop/src/daemon/daemon.ts:647`, the branches' map, and `:5470-5520#readBranch`, whose `Promise.all` reads the commits, the changes, the inspection and the route at a new head. `:3462-3487#workItemOf` sends them. `#inspectionOf` and `#routeOf` show how a failed read is logged and kept as null.
- `apps/desktop/src/daemon/daemon.ts:4071-4108#whyNoChain` and `apps/desktop/src/daemon/chain-command.ts:214-240#baseHere`, which both call `chain.ts:466#whyNoBase`. The new refusal follows it in both.
- `apps/desktop/src/daemon/chain.ts:1038-1052#fixPassPrompt` and `:1250-1276#framePrompt`, with their cases at `apps/desktop/test/chain.test.ts:489` and `:1540`.
- `apps/desktop/src/renderer/view.ts:273-286#inboxLine`, `:301-320#lineSince` and `:2054-2073#lineText`.
- `apps/desktop/src/renderer/shared.ts:403#detail`, read at `bee44bf5` for round 1's finding 1. It draws the preview and the view's right column alike, and draws the sentence of a word of the person's that no commit holds as a part of its own, as `docs/design.md` *A row of a list of records* states.
- `apps/desktop/role-bundle/skills/inspection/SKILL.md:91-95`, the paragraph on the base, and `apps/desktop/test/role-bundle.test.ts:159-190`, which pins sentences of that skill.
- `CLAUDE.md:19`, the sentence `design.md` *Scope* item 5 rewrites.
- The screenshot scene, `apps/desktop/test/screenshots.ts` and its run in `apps/desktop/test/screenshots.test.ts`, as `docs/design.md` *A pull request that changes the window carries its screenshots* states it.

**Failure scenario of the chosen approach, six months on.** Three ways it breaks:

1. **A local base that trails its remote.** A repository merges its pull requests into the base with merge commits, the work item's base is a local branch that trails its remote, and the session merges the remote base. The remote's merged session commits carry their own work items' trailers, and the stored base does not hold them yet, so the line names them until the local base moves. The counts of `aheadOfBase` read the base the same way, as the clone holds it. This repository squashes into its release branch (`docs/roadmap.md` *Releases and the tracker*), and a squash commit's committer is not its author, so here the reader names none of them.
2. **The line's order is rewritten.** #56 replaces the order of `inboxLine` and `lineText` with one rule (*Overlap with the release*), and a `took` that rule leaves out stops showing. `view.test.ts`'s case of `design.md` scenario 9 is what fails then.
3. **A routing that names an old branch.** After a branch is renamed, its `routing.md` can name the old name until the daemon commits the new one (`daemon-word.test.ts:146` holds that commit), and in between `own` is null and the branch's own trailers are named as another work item's. The check refuses that branch too (`chain_check.py#declared_for_this_branch`), so the line names a real fault, in a sentence that calls the work item another.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A. The daemon reads each new head with one `git log` of what the base does not hold (`takenWork`), the line says it, and both chains refuse to start on it | The three scenarios of *Technical context* | Chosen. It reads git's own trailer parser and parents and guesses nothing from words, runs once at each head (`design.md` G8), and named both real cases (G6) |
| B. A `PreToolUse` hook on `Bash` that refuses a `git merge <branch>` before it runs | It reads a command's text. `git pull`, an alias, a script, or `git merge` of a commit's id take the same merge, and a role session runs with every hook off (G12), so the crafter's fix pass and #54's build pass it. A guess from words is what `skills/core/SKILL.md` *The first value* keeps scripts from | Rejected |
| C. A git hook in the repository (`pre-merge-commit` or `reference-transaction`) | Owlery installs nothing into a person's repository or settings (`docs/architecture.md` *A Claude Code pane carries the Owl Chain…*: "Owlery installs nothing"). `pre-merge-commit` does not run at a fast-forward, which *Scope* scenario 4 names | Rejected |
| D. Run the pull request check (`chain_check.py`) in the worktree at each new head | Before the taken work squash-merges, the check judges that work item's `routing.md` as one of the pull request's own declarations and refuses no trailer (G4), so it says nothing of the merge until the other work lands. It also needs Python and runs every arm at each head | Rejected |
| E. Replace the check's refusal of an undeclared trailer with the daemon's reading (replacing the structure) | A pull request no daemon watched, pushed from another machine or by a person, would merge another work item's commits unrefused. The premise that keeps the check: it runs on GitHub without the app (`pr-check/README.md`, first paragraph), checked | Kept. The daemon moves the catch earlier and the check stays the last line |
| F. Extend `worktrees.ts#trailerValues` with a mode that walks merged sides too (keeping one structure) | `trailerValues` answers "the fix passes on this branch's own line" for `IADD-Built-By:` (`stage-records.ts:600`), where `--first-parent` is the premise, checked. A mode that walks every parent gives one function two readings for two questions | Rejected; a reader of its own |
| G. Take `own` from the trailers of the branch's first-parent line, with no read of the routing | A branch with no commit of its own that fast-forwards onto another work item's branch makes that work item's trailers its own, so nothing is named (`design.md` scenario 4) | Rejected; `own` is the directory `workItemDirectory` finds (G9) |
| H. Refuse at the chain's start alone, with no reading at each head | Both real cases were built in a session outside the daemon's chain (G3), so nothing would name the merge until a chain started | Rejected |
| I. Store the sentence as a stopped chain, so the line needs no change | A work item with no chain gains one, and the next start of the chain clears what the reading still holds at the head | Rejected |
| J. Give the line's text a `title` holding the whole sentence, as the count of the decisions gives its whole words to a pointer (`trail/rounds/round-1.md` finding 1's proposal) | Only a pointer that rests on the line reads it. A person who moves through the inbox with J and K, or reads the preview, never does, and the phone of a later release has no pointer. The sentence's second half is the act the person owes, so it needs a place they read without hovering | Rejected; the sentence stands whole in `shared.ts#detail` (`design.md` *Scope* item 4) |
| K. Put the sentence at the view's foot beside the chain's sentence (`view.ts#chainSays`), which round 1 also names | The foot is the inspection's and the chain's place. Only the work item's view draws it, not the preview, so the inbox would show the sentence nowhere whole. A work item whose chain stopped would also hold two sentences in one place | Rejected; `detail` draws the preview and the view alike |

## Phases

| Phase | Delivers | Verified by | Status |
|---|---|---|---|
| 1 | The daemon and the prompts: *Scope* items 1, 2, 3, 5, 6 and 7, with the cases of scenarios 1 to 8 (*Scope* item 9) and the `TakenWork` type and `WorkItem.took` of *Data & interfaces* | In `apps/desktop`: `node scripts/test-in-electron.mjs test/worktrees.test.ts test/chain.test.ts test/chain-command.test.ts test/daemon-inbox.test.ts`, the files the phase changes in the layers before the built app; `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/role-bundle.test.ts` for the skill's case; then `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the built app is built from the daemon and the bundle. From the repository's top, the two searches of `design.md` G20 print nothing. Each new case is shown red with its guard removed | `e3bd01d9` |
| 2 | The window: *Scope* items 4, 8 and 10, with the cases of scenarios 9 and 10 (*Scope* item 9) | In `apps/desktop`: `node scripts/test-in-electron.mjs test/view.test.ts`; `pnpm run screenshots`, whose shots of the inbox and of the view `took` are committed; then `OWLERY_BACKGROUND=1 pnpm run test:app` once at the phase's end, since the renderer changed. From the repository's top: `node scripts/documents-check.mjs` for `docs/design.md` and its edition. Each new case is shown red with its guard removed | `84afd414` |

The whole suite, the typecheck and the broad gate `node scripts/gate.mjs` are the orchestrator's, once the rounds settle (contract rule 2). `test:app` is a heavy command of `agentory/config.json` and takes its turn on the machine.

## Overlap with the release

Each branch was read on `origin` after `git fetch --all --prune` on 2026-11-29, at the commit the row names. The release branch's tip then was `76fef6bf`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #454 `fix/454-a-base-merge-keeps-the-inspection`, read at `8e65f75a`, its broad gate recorded | `apps/desktop/src/daemon/worktrees.ts` (it adds `pathsSinceCleared` and changes `pathsOfCommits`), `chain.ts` and `apps/desktop/test/worktrees.test.ts` | #454 | It is at its gate and likelier to clear first. This work adds a function beside its changes and edits none of them |
| #453 `feat/453-the-orchestrator-judges-every-route`, read at `09f67d4c`, built | `chain.ts`, `daemon.ts`, `chain-command.ts`, `shared/protocol.ts`, `renderer/view.ts`, `role-bundle/skills/inspection/SKILL.md`, `docs/design.md` | #453 | It is built and this work is framed. This work's edits are insertions after `whyNoBase`, in two prompts, after one paragraph of the skill and in `lineText`, and rebase onto it |
| #53 `feat/53-the-questions-of-a-work-item-have-a-screen`, read at `2e4e0f50`, built | `chain.ts`, `daemon.ts`, `chain-command.ts`, `shared/protocol.ts`, `renderer/view.ts`, `docs/design.md` | #53 | It is built. Its request batch takes the line's first place, and `took` goes after the batch's question and the stopped chain |
| #129 `feat/129-a-stage-has-a-default-model-and-routing-recommends-one`, read at `0eb166a4`, built | `chain.ts`, `daemon.ts`, `chain-command.ts`, `shared/protocol.ts`, `role-bundle/skills/inspection/SKILL.md`, `test/screenshots.test.ts`, `docs/design.md` | #129 | It is built. This work's scene adds a work item and touches none of its |
| #54 `feat/54-a-role-session-builds-what-the-design-says`, its frame at `8018372a` | `Daemon#whyNoChain`, which it lets through after a failed build stage; its new `chain.ts#buildPrompt`, a role session that commits | #457 | This work is smaller and nearer its build. #54's build then ends `buildPrompt` with `TAKES_NO_UNMERGED_WORK`, a decision its framer folds in, as the prompts of *Scope* item 6 do |
| #55 `feat/55-the-daemon-runs-design-and-implementation-before-review`, its frame at `529ead61` | `Daemon#whyNoChain` and its checks before each stage; `chain.ts#framePrompt`; `renderer/view.ts`; `shared/protocol.ts` | #457 | This work is smaller. Where #55 reads before each stage what `whyNoChain` reads at the start, the refusal of *Scope* item 3 is among what it reads |
| #56 `feat/56-the-inbox-tells-each-work-items-state-on-one-line`, its frame at `154871a4` | `renderer/view.ts#inboxLine`, `#lineText` and `#lineSince`, which its `shared/line-state.ts#lineStateOf` replaces; `docs/design.md` *A line of the inbox*; the screenshot scene | #457 | This work is smaller and changes three functions #56 rewrites into one rule. Merged first, `took` is one more moment for #56's order, `waiting` after `stopped`, which its fold adds. Merged after, this work would add that moment to a module it has not read |
| #239 `feat/239-a-releases-settle-starts-when-its-work-has-merged`, its frame at `fb04f900` | `docs/design.md`; rule changes in `docs/architecture.md` | #457 | Neither reads the other's code. The two `add` operations land in merge order at the settle |
| #393 `feat/393-the-view-changes-a-work-items-route`, its frame at `ef3a0ce7` | `daemon.ts`, `chain.ts`, `shared/protocol.ts` `WorkItem`, `test/screenshots.test.ts`, `docs/design.md`, `docs/product.md` | #457 | Each adds a field of its own to `WorkItem`. This work is smaller |
| #425 `feat/425-a-stage-on-the-approval-line-opens-its-record`, its frame at `8eee8843` | `daemon.ts`, `renderer/view.ts`, `shared/protocol.ts`, `docs/design.md`, `docs/product.md` | #457 | Its view changes the approval line and the sheet, not the inbox's line. This work is smaller |
| #455 `fix/455-a-pane-with-the-plugin-asks-the-route-once`, its routing alone at `8f585231` | `role-bundle/skills/inspection/SKILL.md`, which its issue's pane route reads | Whichever merges first; the later rebases | No frame of it stands, and its issue names the route question, not the base paragraph this work adds after |
| #456 `feat/456-the-daemon-reruns-only-what-a-change-touched`, its routing alone at `efd66f9f` | The prompts of `chain.ts`, which its issue says name only the runs owed, and `CLAUDE.md` *Work items across sessions and machines* | #457 | No frame of it stands. Its framer reads this work's prompt sentence on its branch |
| #460 `fix/460-a-crafter-writes-no-git-file`, its routing alone at `c85132e6` | None this work changes: its issue names the crafter's grant (`role-grants.ts`) | Either | No file of both |

#463 holds no branch on `origin` on 2026-11-29 (executed: `git ls-remote --heads origin`). Its issue names `role-bundle/agents/orchestrator.md`, which this work does not change.

## Operational impact

None. No migration, environment variable, dependency or compatibility break. A client of an earlier build reads no `took` and draws the line as before, and a daemon of an earlier build sends none, which a client of this build reads as null. This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-11-30 | The pull request's title takes `feat:`: the daemon names, at each head, the work a work item took from another work item's unmerged branch, its chains stop on it, and its line says how to take the work once it lands. | Issue #457 asks for a refusal and a line the daemon did not have; the pull request check's refusal at the end stands as it was. | `skills/commit-pr-convention/SKILL.md`; issue #457 *Done when* |
| 2026-11-30 | Round 1's three findings go to the framer's fold before the fix pass: finding 1 sets where the window shows the whole sentence of how to take the work, which the line cuts at its width; finding 2's fix needs *Scope* item 2 to say what the reader does where the stored base names no commit; finding 3 is located in the frame, where the orchestrator's narrowing `bbb465f5` reached one of three statements of `takenWork`'s parameters. The fix pass that follows is the crafter's that built phase 2, resumed. | `trail/rounds/round-1.md` findings 1 to 3 | `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*, the paragraphs opening **A decision made after the frame is committed is folded** and **One fold reaches every statement of the fact it changes** |
