# Design: a release's settle starts when its work has merged (#239)

## Grounding

The tree as read at `8c1f2f6f`, this work item's routing commit on `5467eda3` of `release/v0.3.0`. This work stands on three works that had not merged when it was read, each read with `git show` and none checked out, after `git fetch --all --prune` at 2026-11-29T04:20Z: #52 at `d10501be` (`origin/feat/52-a-role-session-frames-the-work`), #54 at `8018372a` and #55 at `9db7925f`, each its frame alone. A coordinate that names a unit those works add is that work's frame at that commit, and says whose. #372 merged as `5467eda3` (PR #423), so its units are this tree's. Every other coordinate is `8c1f2f6f`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 239 --json title,body,comments` (executed, 04:15Z) | The issue has no comments. Its last section, *The owner's decision on 2026-11-29: the settle's merge*, holds over the re-triage's "a person merges it": the setting holds whether the settle's pull request merges by itself, by #372's destination, and a settle's pull request into `main` is always the person's merge. The re-triage of 2026-11-28 holds over the first text: the settle the frame chooses, the record of what it takes in place of asking, and "Owlery opens a pull request only at a cleared head". *Done when*: a setting the person edits names the target branch and turns the settle on or off, and with it off nothing changes; with it on, a merge into the target starts a settle, its pull request opens, and its work item's line shows it; a case covers the trigger firing once and only once per release, and not firing with the setting off |
| The spawn prompt (read): "The settle is the plugin's `agentic settle`" | The settle this work starts is the AgenticSeal plugin's, run as `skills/settle/SKILL.md` of the plugin states it. Owlery's own settle that removes directories stays #139's (milestone 5), as the issue's re-triage says |
| `gh issue view 55 --json body` (executed), *The owner's decision on 2026-11-29: no decision stops the work* | No decision stops the work past the batch at the outset. A decision costly to undo is taken as the choice easiest to undo and marked heavy at the top of the pull request body. An action that leaves the machine is left to the person as a step. So the settle's two questions are answered without a person, and what answers them is a heavy decision where it promotes a document into the policy root |
| Plugin 0.41.0 `skills/settle/SKILL.md` (read), *The settling session's procedure* and *Directories a person names* | The settle puts at most two questions, both before its first edit: which directories besides `agentory/` hold decisions, and, where those hold documents, which the settle promotes. "A session that cannot put it takes the answer none", and the second's answers include "as proposed". Step 9 is `agentic settle --apply`, step 10 the broad gate, step 11 the pull request. *A settle is not a work item*: it opens no directory under `agentory/threads/`. *When it runs*: "It is invoked, never triggered" |
| Plugin 0.41.0 `skills/settle/named-directories.md` (read) | The session writes one proposal row per document of a named directory, `promote` or `skip`, with its place and grounds, and "the mark is the person's". A named directory is read and never written |
| `git log --oneline --grep settle origin/main` (executed) | This repository's settles are `docs: settle release <version>, …` commits, #113 to #414. `gh pr view 373` and `gh pr view 414` (executed): each pull request merged into its release branch (`release/v0.2.1`, `release/v0.2.2`) before the release merged into `main`; each opened no work item and its commits carry `IADD-Routing: no work item`; each took "none" for the directories; #414 ran `--released-at origin/release/v0.2.2` |
| `docs/roadmap.md` *Releases and the tracker* (read) | "A release of this repository is settled with the AgenticSeal plugin's `agentic settle --apply`, run directly", and "The settle removes the work items' records with their fragments, and its pull request merges into the release branch before the release merges into `main`, so the note is built from the fragments as they stood at the commit before the settle removed them". So for this repository the target is the release branch, `release/*`, and the settle runs before any tag |
| `docs/iadd.md` *What holds for every workflow* 7 (read) | Owlery opens a pull request only at a cleared head, and merges one only where the person chose the merge destination, into a base that is none of the branches the person merges, while the inspection is cleared at the head and every check passed. So a settle whose pull request Owlery opens and may merge is a work item whose inspection clears first (*Plan* Alternatives row 1) |
| `docs/iadd.md` *A work item's route* (read) | The inspection alone is `Review` `straight to the PR` and `Inspection` `the inspector`. The merge destination writes `Merge` `Owlery`, and "Owlery merges a pull request only where the person chose "Merge into <base>" in the form", a sentence this work changes (*Rule changes*). The branches the person merges are a setting of each repository, `~DEFAULT_BRANCH` alone until changed, read by `shared/protocol.ts#matchesBranch` and `#mergesInto` |
| `docs/iadd.md` *A work item's directory* (read) | `pr.md` is "a text Owlery copies into no body", a sentence this work changes for a settle (*Rule changes*). `decisions.md` holds each decision made without asking with its `grounds:`, and `github.ts#pullRequestBody` lists them under *Decided without asking* |
| `docs/iadd.md` *What Owlery takes from each principle*, row 11 (read) | "the settle. Owlery's own command lists what a settle keeps and removes nothing yet (#139), and this repository settles with the plugin". This work adds the settle the daemon starts, and with the setting off the row's text holds as it stands |
| `docs/architecture.md` *Role sessions run detached from the user's environment* (read) | A role session gets none of the person's plugins: `--setting-sources ""`, `--plugin-dir` of the bundle alone. So the settler session loads no plugin and reads the plugin's files by the path the daemon names (*Plan* Alternatives row 4) |
| `docs/architecture.md`, the paragraph opening **After a cleared inspection the daemon pushes** (read) | The pull request stage pushes the inspected commit and opens the pull request through the person's `gh`. The watch reads a work item that owes a merge whether or not a client is connected, and merges where `chain.ts#mergeOwed` owes it. `mergeOwed` reads the person's choice from the stored route, `item.route?.destination === "merge"` (`daemon.ts#mergeRead`) |
| `docs/architecture.md`, the paragraph opening **The daemon runs a work item's review rounds and fix passes one stage at a time** (read) | The daemon keeps no position of its own and reads where a work item stands from its committed records. So the settle's place in the order is read from the records, and what the daemon stores is the work item's kind, as #55 stores `handedOver` |
| `apps/desktop/src/daemon/stage-records.ts#recordVerdict`'s docstring (read) | The sessions that built the work are `the session` where `Implementation` reads so, then each id the trailer `IADD-Built-By:` names. So a settle's `routing.md` writes no `Implementation` and no `Planning` row, and the settle commit's trailer names the settler's session |
| `apps/desktop/src/daemon/settle.ts#readSettle` (read) | Owlery's own reader names each directory a settle keeps while its `decisions.md` holds a `reversed` decision, an `open` question or a block the reader refuses. The plugin's `--apply` reads no `decisions.md`. So Owlery's record of the settle keeps those directories after `--apply` (*Scope* item 8) |
| `pr-check/skills/code-review/scripts/chain_check.py#settled` (read) | The check reads every directory a pull request removes whole, where it stood at the merge base, as a settle (`retired`), whether or not the pull request declares a work item. So a settle that is a work item passes the check's declaration arm for the directories it removes, and is judged on its own directory |
| `git diff --stat origin/release/v0.3.0...origin/feat/55-…` and its frame (executed, read) | #55 adds `decisions.md`'s kind `chosen` and the line `heavy:`, the `step:` block a stage's `leaves:` block becomes, *Read before merging* at the top of the body, and `mergeOwed`'s hold while a heavy decision is unread or a step is left (`heavyUnreadSays`). This work's settle uses each: a promoted document is a heavy decision, and an issue a settle would file is a step |
| #52 and #54's frames (read) | A role session is a pair of `ROLE_STAGES`, a stage kind of `CHAIN_STAGE_KINDS`, a grant of `role-grants.ts#GRANTS`, a stage of `workflows/owl-chain.json` and `workflow.ts#WORKFLOW_PAIRS`, a definition under `role-bundle/agents/`, a prompt of `chain.ts`, a reader and committer of `stage-records.ts`, and a step of `stepOwed`. #52 states that no command of a role session reaches a host but the loopback, so `gh` and a fetch fail there. The settler follows the same shape |
| `claude plugin list --json` (executed, 04:21Z) | It lists `agentic@agenticseal`, version `0.41.1`, `enabled: true`, with its `installPath`, which holds `bin/agentic` and `skills/settle/scripts/settle.py`. So the daemon finds the plugin through the person's CLI, by one read-only call |
| `bin/agentic settle --released-at 5467eda3` in a `git clone --no-local` at `5467eda3` under the scratch folder (executed, exit 0) | The dry run takes a commit for `--released-at` and reads 3 released work items, 4 groups and 28 open rows there. So the settle can be pinned to the commit the trigger read |
| `git ls-remote --heads origin` (executed, 04:25Z) | 0.44 s for 29 heads, `release/v0.3.0` at `5467eda3` and `release/v0.2.2` at `62d7602b` among them. So one call per repository reads every target's tip |
| `gh pr list --base release/v0.3.0 --state open` (executed, 04:25Z) | No pull request into `release/v0.3.0` was open, while this work and its siblings were framed and unbuilt. So "no open pull request" alone would have fired the settle at that moment, too early (*Scope* item 3, the third condition) |
| `test_tmp_unmerged.sh` in the scratch folder: each local or remote-tracking branch whose head's `routing.md` names that branch in its `Branch` row and whose directory `git log --full-history` of `origin/release/v0.3.0` never names (executed, 04:30Z) | It listed 15 branches, among them #50 to #56, #129, #220, #222, #239, #393, #397 and #425. So the third condition held the settle back at that moment. Without `--full-history`, git's simplification dropped `docs/353-owlerys-iadd-follows-the-specification`'s directory, which release 0.2.1's settle removed, and the probe named that branch as unmerged; with it, the branch is held (executed) |
| `python3 --version` (executed) | 3.12.11, the plugin's settle's floor |

### The flow, against the tools of every day

A maintainer who cuts releases on a branch merges each pull request into it, as a CI pipeline runs on each merge. When the last one lands, a colleague who owns the release would open the release's records, fold the decisions into the docs, close what is left open and send one pull request for the release branch, then tell the owner it is ready for `main`. Here the daemon notices the release branch has nothing left aimed at it, as a merge queue notices an empty queue, and starts that colleague's work in a role session. The person meets it the way they meet a bot's pull request, such as a dependency update: on the inbox line and on GitHub, with what was decided in place of asking at the top of the body. Where they delegated the merge, the release branch takes it once the inspection and checks pass. The merge into `main` and the tag stay theirs, as a release manager's button does.

## Scope

### In

1. **A repository's settle setting.** `StoredRepository` gains `settle: SettleSetting | null`, null where the person set none, which reads as off. `SettleSetting` holds `branches`, the patterns of the branches whose settle Owlery starts, in the syntax of the branches the person merges (`shared/protocol.ts#matchesBranch`), never empty; `merge`, whether Owlery merges the settle's pull request; and `from`, the folders besides `agentory/` that hold decisions to fold, relative to the repository's top, empty by default. `setRepository` takes it, refuses a pattern the branches the person merges refuse (`unreadPattern`) and a folder that is absolute, holds `..`, is the records root or lies under it, and stores it. The protocol's `Repository` carries it to the window. With `settle` null nothing of this work runs for the repository.
2. **The settings dialog shows the setting.** After "Branches you merge", a field "Settle the work merged into", holding the patterns with commas between them and empty where `settle` is null; a check box "Merge the settle's pull request"; and a field "Folders that hold decisions", each with its sentence (*The words*). Emptying the first field turns the settle off. `docs/design.md` and `docs/design.ko.md` *Components and their states* gain the row in this pull request (`docs/design.md` principle 8), and the screenshot run shoots the dialog with the setting filled.
3. **When a settle is owed: `settle-trigger.ts#settleOwed`, a function of values alone.** For a branch that a pattern of the setting matches, at the tip the daemon read, the settle is owed where each of these holds:
   - **The tip holds released work**: a directory under the records root's `threads/` whose `routing.md` declares a work item, whose `Branch` row does not open with `settle/`, and whose `routing.md` the branch's history added after the newest directory standing there whose `Branch` row opens with `settle/`, or any such directory where none stands. A directory an earlier settle kept, and the settle's own, are so not the release's work again.
   - **No pull request into the branch is open**, as one `gh pr list --base <branch> --state open` gives them.
   - **No work item of this daemon is unmerged on the branch**: none that is not archived, whose stored base names the branch, and whose stored pull request has not merged, a settle among them.
   - **No branch of the clone holds unmerged work**: no local or remote-tracking branch whose head holds a `routing.md` that names that branch in its `Branch` row, for a directory that `git log --full-history` of the target branch never names.
   Where one does not hold, `settleOwed` gives the first sentence of *The words* that says why, which the repository's row and its settings show. A setting that is null owes nothing and says nothing.
4. **The daemon reads each target on a timer, whether or not a client is connected.** Every `PR_REST_POLL_MS`, for each repository whose setting is on and whose records root stands, `Daemon#readSettles` runs one `git ls-remote --heads <remote>` of the remote `github.ts#pushTarget` names for the main checkout with no base branch, the clone's one remote or `origin` among several, and for each branch a pattern matches whose tip differs from the tip the last reading of this daemon read, or whose last reading did not owe a settle, it fetches that branch (`worktrees.ts#askRemote`), reads the tip's directories, the open pull requests and the clone's branches, and asks `settleOwed`. The tips it read are held in memory and stored nowhere, so a daemon that starts reads every target once. The timer holds neither the daemon nor the Mac (`unref`), and a repository whose `gh` or remote cannot be read is logged and read again at the next turn.
5. **The daemon finds the plugin's settle through the person's CLI.** `adapters/claude.ts#settlePlugin` runs `claude plugin list --json` in the repository's command environment and gives the `installPath` and the version of the first entry whose id opens with `agentic@`, that is enabled, whose version is 0.40.0 or newer, and whose folder holds `bin/agentic` and `skills/settle/SKILL.md`. Where it gives none, no settle starts and the repository's settings say so (`settleNoPluginSays`).
6. **A settle is a work item the daemon makes.** Where a settle is owed, `Daemon#startSettle` makes a work item through the creation the "New work item" form uses: the title "Settle <branch>", the base `<remote>/<branch>` at the tip read, the branch `settle/<branch>/<the tip's first seven characters>`, a worktree, and the stored route `{ route: "inspection", destination }`, `merge` where the setting's `merge` holds and `mergesInto` lets a merge into the branch, `pull-request` otherwise. `StoredWorkItem.settles` keeps `{ branch, tip }`. The chain's first start writes `routing.md` through `chain.ts#routingText` with a settle's answer: `Review` `straight to the PR`, `Destination` `open the pull request`, `Inspection` `the inspector`, `Merge` `Owlery` or `the person`, `Automation` `yes`, `Branch`, and no `Planning` and no `Implementation` row; *Why this way* names the setting, the branch, the tip and each condition of *Scope* item 3 as it held. In the same commit Owlery writes `decisions.md` with one decision of the kind `default` that answers the settle's first question from the setting's `from` (*Data & interfaces*). The daemon then starts its chain. A creation that fails, such as a branch of that name that already stands, starts nothing and says why on the repository's row.
7. **The order owes the settle, and the settler runs it.** `Standing` gains `settle`, the work item's `settles` as the daemon stores it. `stepOwed`, after `parked` and before every other step, owes `{ is: "settle" }` where `settle` is not null and the branch holds no commit after its base that changes a path outside the work item's directory (#52's `built`). The pair `{ role: "settler", stage: "settle" }` joins `ROLE_STAGES`, `settle` joins `CHAIN_STAGE_KINDS`, the grant `settler at settle` is the crafter's at a build, `{ writes: "worktree", runs: true, commands: "worktree" }`, and `workflows/owl-chain.json` gains the stage `settle` with `agents/settler.md`. `Daemon#runSettle` runs it as a `runStage`, round 0, under the machine's caps as every stage is. Once it is recorded the order goes on as the inspection alone does: the broad gate, the inspection and the pull request stage.
8. **The settler's definition and prompt.** `role-bundle/agents/settler.md` is Owlery's own and takes the plugin's procedure for a role session. Its job is steps 2 to 8 of the plugin's *The settling session's procedure* in the worktree, with the plugin's `bin/agentic` named by its absolute path. The answer to the first question is the prompt's, and the second question is answered "as proposed": each proposal row it writes for a document of a named folder is its mark, and each `promote` is one `decision:` block of the kind `chosen` with a `heavy:` line in its answer. Each measurement it would re-home with `gh issue create` is a `leaves:` block in its answer, with the issue's title and body in `how:`, and the row is closed as re-homed to that step. It writes `pr.md` in the work item's directory as the plugin's step 11 lists the body. It asks nobody, and an ask in its answer goes to the orchestrator's ruling as a build's does (#54). It runs no `--apply`, no broad gate, no `gh`, no push and no commit, and writes nothing under a named folder. `chain.ts#settlePrompt` names the worktree, the work item's directory, the head, the base and the tip, the plugin's folder and its `skills/settle/SKILL.md`, the command `<plugin>/bin/agentic settle --released-at <tip>` with `--from <folder>` for each folder of the setting, and the scratch folder's paragraph (`daemon.ts#withScratch`).
9. **Owlery records the settle: `stage-records.ts#settleStage` and `#recordSettle`.** After the session, where its session named an id, the head is still the commit the prompt named, `pr.md` stands as a plain file, and no change touches the settle's own `routing.md`, `decisions.md`, `trail/` or `inspection.md`, nor a path under a folder of the setting, Owlery runs `<plugin>/bin/agentic settle --apply --released-at <tip>` in the worktree with the person's command environment. An exit of 2 fails the stage with what the command printed. On 0 or 1 Owlery puts back from the tip each released directory `settle.ts#readSettle` keeps, appends to `pr.md` a part headed `## What \`agentic settle --apply\` printed` holding the command's output and the directories it put back with their rows, appends the answer's `decision:` blocks and its `leaves:` blocks as `step:` blocks to `decisions.md` (#55's `withStep`), and commits the worktree's changes in one commit, `docs: settle the work merged into <branch>`, with `IADD-Routing:`, `IADD-Built-By:` with the session's id, and the rows of `trail/refusals.md` for the stage's refused calls. Where a check does not hold, nothing is committed and the stage fails with a sentence that names which, as `recordBuild` does.
10. **The settle's pull request carries its account.** `github.ts#BodyRecords` gains `settle`, the text of `pr.md` where the work item is a settle, and `pullRequestBody` puts it under `## The settle` after the back's section and before *What changed*, cut to its record's line as the other parts are where the body passes its limit. The inspection prompt of a settle names the plugin's `skills/settle/SKILL.md` and says the work item is the settle of the branch at the tip, in place of an issue's record.
11. **The merge follows the setting.** The stored route of *Scope* item 6 is what `mergeOwed` reads as the person's choice, so the watch merges a settle's pull request where the setting delegated the merge, the base is none of the branches the person merges, the inspection is cleared at the head, every check passed, and no heavy decision is unread and no step left (#55). A settle into the default branch, or into a branch the person merges, is never merged. With `merge` off, the pull request waits for the person as any other.
12. **The window names the stage and the settle.** `view.ts#STAGES.settle` reads "Settler, settle", its place at work notes "Settling", `inspection-sheet.ts#STAGE_NAMES.settle` reads "Settle", and `chain.ts#stageName("settle", 0)` reads "The settle". A settle work item's line is drawn as every work item's is. `docs/design.md` and `docs/design.ko.md` *Components and their states*, row *The approval line*, name "Settling" among the notes of a place at work.
13. **The bundle and its cases.** The bundle's `README.md` names the settler among the role sessions in *The two launches*, the stage `settle` in *The Owl Chain's two files*, and in *Where the files come from* that `agents/settler.md` takes its procedure from AgenticSeal 0.41.0's `skills/settle/SKILL.md` and `skills/settle/named-directories.md` (tag `v0.41.0`). `test/role-bundle.test.ts` pins the settler's role and tools, and `test/claude-adapter.test.ts` a launch of `settler at settle` with the grant's tools and no setting of the person's.
14. **A real settle.** `pnpm run role:run:settler` sets `OWLERY_ROLE_RUN=settler` and runs a real settler session through the daemon's chain on a `git clone --no-local` of Owlery's repository at a release branch's tip that holds released work items, with the plugin `settlePlugin` finds, up to the record of *Scope* item 9, and keeps the commit's diff, `pr.md`, `decisions.md` and the ledger's entry in the folder `OWLERY_ROLE_KEEP` names. The suite does not run it.
15. **The policy documents** change through `## Rule changes`, except `docs/design.md` and its Korean edition (*Scope* items 2 and 12).

### Out, and why

- **Owlery's own settle, which removes the directories with Owlery's code**: #139, milestone 5. This work runs the plugin's script, and the trigger, the work item and the merge stay when #139 replaces it.
- **A settle in a pane.** The chain command hands no settle stage: a pane's session runs the plugin's settle itself, as this repository does today.
- **A tag, a GitHub Release and the merge into `main`.** Each leaves the machine onto a branch or a page the person owns, by the owner's rule of 2026-11-29.
- **The release's `pnpm settle --list`** of the decisions the release made without asking, which the release's pull request into `main` carries: that pull request stays the person's (*What the daemon could do beyond the issue* item 2).
- **A race between two Macs whose daemons both start the settle of one tip.** Both name the branch `settle/<branch>/<tip>`, so the second push is refused as a push that is not a fast-forward, and its stage fails with that reason (*Plan* *Technical context*). A lease is item 5 of the part below.
- **A stage's default model per person**: #129.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The setting off owes nothing (Done when 1, 3) | Given a reading with released work and nothing open, when `settleOwed` reads it with a null setting, then it owes nothing and says nothing. Given a setting whose patterns match no branch, nothing is read | `apps/desktop/test/settle-trigger.test.ts` (logic), calls, each shown red with its arm removed |
| 2. The trigger fires once and only once per release (Done when 3) | Given a release branch whose tip holds two released directories and nothing open, `settleOwed` owes the settle. Given the same tip with a settle work item of this daemon that is not merged, it owes none. Given the tip after that settle merged, holding the settle's directory and a directory the settle kept, it owes none. Given a later tip that adds one more released directory, it owes the settle again for that directory alone | `settle-trigger.test.ts`, calls; `apps/desktop/test/chain-settle.test.ts` (pty), one case end to end: two turns of the timer at one tip start one settle work item |
| 3. Unmerged work holds the settle | Given an open pull request into the branch, a work item of this daemon based on it with no merged pull request, or a branch whose head declares a work item the branch's history never held, `settleOwed` owes none and gives the sentence that names it. Given a branch whose directory an earlier release's settle removed, it holds nothing | `settle-trigger.test.ts`, calls; the history read of `--full-history` in `chain-settle.test.ts` on a world whose earlier settle removed a directory |
| 4. A whole settle to its pull request (Done when 2) | Given a repository with the setting on, `merge` off, the plugin stand-in `settlePlugin` finds and the fake adapter answering the settler, when the release branch's last pull request merges, then a work item "Settle <branch>" is made on `settle/<branch>/<tip>`, its routing holds the rows of *Scope* item 6, `decisions.md` holds the first question's default, the settler runs, Owlery runs `--apply` and commits one commit with `pr.md`, the gate, the inspection and the pull request stage run, and the pull request's body holds `## The settle` | `chain-settle.test.ts`, one case end to end |
| 5. The setting's merge (Done when 2) | Given `merge` on and a target `release/*` that matches none of the branches the person merges, when the checks pass, then the watch merges the settle's pull request. Given a target the default branch, or `merge` off, the pull request waits with `mergeOwed`'s sentence. Given a promoted document, the merge holds with `heavyUnreadSays` until the person has read it | `chain-settle.test.ts`; `apps/desktop/test/pull-request.test.ts` (process), calls of `mergeOwed` with a settle's stored route |
| 6. The questions are answered without a person | Given a setting with no folder, `decisions.md` holds "The settle folds no folder besides `agentory/`." with its grounds. Given a folder, the prompt names `--from <folder>`, and each `promote` the settler returns is committed as a decision of the kind `chosen` with its `heavy:` line, read first on the line and at the top of the body | `chain-settle.test.ts`; `apps/desktop/test/chain.test.ts` (pty), calls of `settlePrompt` |
| 7. Owlery's record of the settle | Given a settle stage whose session changes `routing.md`, writes under a named folder, leaves no `pr.md`, names no id, or commits, then nothing is committed and the stage fails naming which. Given an `--apply` that exits 2, the stage fails with its output. Given a released directory whose `decisions.md` holds an open question, `--apply`'s removal of it is put back and `pr.md` names it | `stage-records.ts#recordSettle` called for each input in `chain-settle.test.ts`, with a stand-in `bin/agentic` the case writes |
| 8. The plugin is not listed | Given a `claude` stand-in whose `plugin list --json` lists no `agentic@` entry, one disabled, one of 0.39.0, and one whose folder lacks `bin/agentic`, then `settlePlugin` gives none, no settle starts, and the settings say `settleNoPluginSays` | `apps/desktop/test/claude-adapter.test.ts` (process), calls; `chain-settle.test.ts` for the sentence |
| 9. The settings dialog | Given the dialog, when the person fills "Settle the work merged into" with `release/*`, ticks the merge and leaves the folders empty, then the daemon stores the setting and the dialog shows it again. A pattern with `?`, a folder `agentory/threads` and a folder `../x` are refused with their sentences. Emptying the field stores null | `apps/desktop/test/daemon-work-items.test.ts` (pty) for `setRepository`; `apps/desktop/test/repositories.test.ts` (process) for the store's read of an earlier file; the screenshot of *Scope* item 2 (`pnpm run screenshots`, app) |
| 10. The stage on the line and the sheet | Given a settle work item whose settler works, then its line's place says "Settling", and the sheet names the stage "Settle" | `view.ts#approvalPlaces` called (`apps/desktop/test/view.test.ts`, logic); `composeBack` called (`apps/desktop/test/inspection-sheet.test.ts`, logic) |
| 11. The bundle holds the settler | Given the bundle, the workflow holds the stage `settle` of the settler, a workflow file without it is refused at `stages.settle`, and `agents/settler.md` names no `AskUserQuestion`, no `--apply` it runs and no `gh` | `apps/desktop/test/workflow.test.ts` (logic); `apps/desktop/test/role-bundle.test.ts` (app) |
| 12. A real settle (Done when 2) | Given a clone of Owlery's repository at a release branch's tip with released work items, when `pnpm run role:run:settler` runs, then one settler session writes the sections, closes the rows and writes `pr.md`, and Owlery's commit holds the removals | the orchestrator's run, a heavy command, with what it keeps copied under the work item's `settler-run/` beside the command, the date, the time and the cost, read by the inspection |

## Data & interfaces

### The protocol and the store

```ts
// shared/protocol.ts
interface SettleSetting {
  branches: string[];   // patterns in the syntax of matchesBranch; never empty
  merge: boolean;       // Owlery merges the settle's pull request where mergesInto lets it
  from: string[];       // folders besides the records root that hold decisions, relative to the top
}
// StoredRepository gains:  settle: SettleSetting | null       // null: off; a store of an earlier build holds none
// Repository gains:        settle?: SettleSetting | null; settleSays?: string | null   // why no settle starts, from the last reading; absent reads as null
// setRepository's fields gain settle
// StoredWorkItem gains:    settles: { branch: string; tip: string } | null           // a store of an earlier build holds none
// ROLE_STAGES gains { role: "settler", stage: "settle" }; CHAIN_STAGE_KINDS gains "settle"
```

A daemon of an earlier build sends none of the new fields, and a client reads their absence as null.

### The records

Shown indented, so that no line of this design reads as a block. The decision Owlery writes at the creation:

        decision: 1 default
        decided: The settle folds no folder besides `agentory/`.
        grounds: The repository's settings name no folder that holds decisions, and a settle Owlery starts asks nobody, so it takes the answer the plugin's settle takes where it cannot ask (`skills/settle/SKILL.md` *The settling session's procedure* step 1).
        by: owlery
        state: decided

Where the setting names folders, `decided:` reads "The settle folds the folders `<a>`, `<b>`, which the repository's settings name." A promote the settler returns, committed as #55 commits a `chosen` decision:

        decision: 2 chosen
        decided: `adr/0007-cache.md` is promoted into `docs/architecture.md` *Memory design*.
        grounds: The document's decision is the one the code holds at `src/cache.ts`; the settle takes its own proposal as the mark.
        heavy: A document of a folder becomes policy.
        by: settler
        state: decided

### Units

```ts
// settle-trigger.ts (new)
const SETTLE_PREFIX = "settle/";
function settleBranch(branch: string, tip: string): string;        // `settle/<branch>/<tip, 7 characters>`
interface SettleReading {
  branch: string; tip: string;
  released: string[];                 // the directories of Scope item 3's first condition
  openPullRequests: number[];
  unmergedWorkItems: { title: string; branch: string | null }[];
  unmergedBranches: string[];
}
function settleOwed(setting: SettleSetting | null, reading: SettleReading): { owed: true } | { owed: false; why: string | null };
// adapters/claude.ts
function settlePlugin(run: CommandRunner): Promise<{ folder: string; version: string } | null>;
// chain.ts
// Standing gains settle: { branch: string; tip: string } | null; Step gains { is: "settle" }
function settlePrompt(given: { worktree: string; directory: string; head: string; base: string; branch: string; tip: string; plugin: string; from: readonly string[] }): StagePrompt;
// routingText takes a settle's answer: { settle: { branch; tip; merge: boolean; held: string } }
// stage-records.ts
function settleStage(place: Place, standing: Standing): StagePrompt;
function recordSettle(place: Place, standing: Standing, given: { answer: string; builtBy: string | null; refused?: StageRefusals; plugin: string; tip: string }, inTurn: InTurn): Promise<{ asks: Ask[] }>;  // throws ChainStop
// daemon.ts: readSettles(): Promise<void>; startSettle(repository: StoredRepository, branch: string, tip: string): Promise<void>; runSettle(...)
// github.ts: BodyRecords gains settle: string | null
```

### The words

| Where | Words |
|---|---|
| The field, its placeholder and its sentence | "Settle the work merged into" · "None: no settle starts" · "Once nothing aimed at a branch these patterns match is open, Owlery runs AgenticSeal's settle on it and opens its pull request. Patterns are written as for the branches you merge." |
| The check box and its sentence | "Merge the settle's pull request" · "Owlery merges it once its inspection is cleared and every check has passed, and never into the default branch or a branch you merge." |
| The folders field and its sentence | "Folders that hold decisions" · "The settle reads each, promotes what it proposes, and marks each promotion for you to read before the merge." |
| `settleWaitsSays` | "The settle of <branch> waits for pull request #<n>." · "The settle of <branch> waits for the work item <title>." · "The settle of <branch> waits for the branch <name>, whose work item has not merged." |
| `settleNoPluginSays` | "No settle starts: this Mac's Claude Code lists no AgenticSeal plugin of 0.40.0 or newer with `agentic settle`." |
| A refused folder | "A folder that holds decisions is named from the repository's top, outside `agentory/`." |
| The work item's title | "Settle <branch>" |
| The stage | "Settler, settle"; at work, "Settling"; on the sheet, "Settle"; `stageName`, "The settle" |
| The body's part | `## The settle`, then `pr.md` |
| *Why this way* of a settle's routing | "Started <date> by Owlery's daemon: the repository's settings settle the work merged into `<patterns>`, and at `<tip>` the branch `<branch>` held released work and nothing aimed at it was open." |

## What the daemon could do beyond the issue

The daemon outlives the window and sees every work item, record, hook event, cost and check result on the machine. Taken into this work, being cheap and inside its scope:

- **The trigger reads every merge, whoever made it**, by one `git ls-remote` per repository on the timer (*Scope* item 4), not only the merges the daemon makes or watches.
- **The repository's row says why a settle waits** (*Scope* item 3), naming the pull request, the work item or the branch, from the reading it already makes.
- **A promoted document holds a delegated merge until the person has read it** (*Scope* item 11), since #55's look already counts the heavy decisions the person has seen.

Left for issues the orchestrator files:

1. **A notification when a release branch is settled and ready for `main`**, since the merge into `main` and the tag are the person's next acts and the daemon sees the settle's merge.
2. **The release's pull request into `main` prepared as a step**: its body with the release's decisions made without asking (`settle.ts#readSettle`'s list) and the changelog fragments, left for the person to open.
3. **A milestone-aware completeness**: hold the settle while an open issue of the GitHub milestone the released work items' issues belong to has no work item merged into the branch.
4. **The settle's cost on the inspection sheet beside what it closed**: the rows by kind and the sections written, so a person sees what a settle cost per release.
5. **A lease between Macs**: push the settle's branch before its session starts, so a second daemon's settle stops before it spends a session.

## Rule changes

- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **Where a repository's settings name the branches whose settle Owlery starts, the daemon starts a settle once the work merged into one of them is complete, and with the setting off it starts none.** The setting holds the patterns of those branches, in the syntax of the branches the person merges, whether Owlery merges the settle's pull request, and the folders besides `agentory/` that hold decisions. Every five minutes, whether or not a client is connected, the daemon reads each matching branch's tip with one `git ls-remote` of the repository. A settle is owed at a tip where four things hold: the tip holds a work item directory that the branch's history added after the newest settle's directory standing there, no pull request into the branch is open, no work item of the daemon based on the branch is unmerged, and no local or remote-tracking branch of the clone declares a work item that the branch's history never held. Where one does not hold, the repository's row says which. A settle's own directory, and a directory an earlier settle kept, are no release's work again, so a tip owes at most one settle. A settle that two Macs start at one tip names one branch, and the second push is refused.
    check: apps/desktop/test/settle-trigger.test.ts apps/desktop/test/chain-settle.test.ts
- add
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  to: **A settle the daemon starts is a work item of the inspection alone, and its settler session runs the AgenticSeal plugin's settle without asking.** Its branch is `settle/<branch>/<the tip's first seven characters>`, cut from the tip, and its `routing.md` holds no `Planning` and no `Implementation` row. Owlery writes the answer to the settle's first question into `decisions.md` from the setting, "none" where it names no folder. The settler reads the plugin's `skills/settle/SKILL.md` at the folder `claude plugin list --json` gives, loads no plugin, and runs its steps 2 to 8 with `--released-at` the tip. It takes its own proposals as the marks of the second question, and each promotion is a heavy decision. A measurement it would re-home with an issue is a step left for the person. It writes `pr.md` and asks, commits, pushes and runs `gh` for nothing. Owlery then runs `agentic settle --apply`, puts back each directory whose `decisions.md` Owlery's settle reader keeps, and commits the settle in one commit, and the broad gate, the inspection and the pull request follow. The pull request's body carries `pr.md` under *The settle*. Where no Claude Code plugin of AgenticSeal 0.40.0 or newer is listed, no settle starts, and the repository's settings say so. This settle departs from the plugin's in three ways, each so that Owlery opens and merges a pull request only at a cleared inspection: it is triggered, where the plugin's is invoked; it is a work item, where the plugin's opens none; and Owlery's code runs `--apply`.
    check: apps/desktop/test/chain-settle.test.ts apps/desktop/test/claude-adapter.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **저장소의 설정이 Owlery가 settle을 시작할 브랜치를 정해 두면, 데몬은 그중 한 브랜치에 머지된 작업이 다 끝났을 때 settle을 시작하고, 설정이 꺼져 있으면 시작하지 않습니다.** 설정은 그 브랜치들의 패턴을 사람이 머지하는 브랜치와 같은 문법으로 담고, Owlery가 settle의 PR을 머지할지, 그리고 `agentory/` 말고 결정을 담은 폴더가 어디인지를 담습니다. 데몬은 클라이언트가 붙어 있든 없든 5분마다 저장소에 `git ls-remote`를 한 번 돌려 맞는 브랜치마다 끝 커밋을 읽습니다. 한 끝 커밋에서 settle은 네 가지가 모두 성립할 때 시작합니다. 그 커밋에 브랜치의 이력이 거기 남은 가장 최근 settle의 디렉터리보다 나중에 더한 작업 디렉터리가 있고, 그 브랜치로 열린 PR이 없고, 그 브랜치에서 시작한 데몬의 작업 가운데 머지되지 않은 것이 없고, 클론의 로컬 브랜치나 원격 추적 브랜치 가운데 그 브랜치의 이력에 한 번도 없던 작업을 선언하는 것이 없어야 합니다. 하나라도 성립하지 않으면 저장소의 행이 무엇 때문인지 말합니다. settle 자신의 디렉터리와 앞선 settle이 남긴 디렉터리는 다시 릴리스의 작업이 되지 않으므로, 한 끝 커밋에는 settle이 많아야 하나 생깁니다. 두 Mac이 한 끝 커밋에서 settle을 시작하면 브랜치 이름이 같아서, 두 번째 push는 거절됩니다.
    check: apps/desktop/test/settle-trigger.test.ts apps/desktop/test/chain-settle.test.ts
- add
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  to: **데몬이 시작한 settle은 검수만 거치는 작업이고, 그 settler 세션은 묻지 않고 AgenticSeal 플러그인의 settle을 돌립니다.** 브랜치는 끝 커밋에서 자른 `settle/<브랜치>/<끝 커밋의 앞 일곱 글자>`이고, `routing.md`에는 `Planning` 행도 `Implementation` 행도 없습니다. Owlery는 settle의 첫 질문에 대한 답을 설정에서 읽어 `decisions.md`에 적습니다. 설정에 폴더가 없으면 답은 "없음"입니다. settler는 `claude plugin list --json`이 알려 주는 폴더에서 플러그인의 `skills/settle/SKILL.md`를 읽되 플러그인을 싣지는 않고, `--released-at`을 그 끝 커밋으로 두어 2단계부터 8단계까지 돌립니다. 두 번째 질문의 표시는 자기 제안을 그대로 쓰고, 승격 하나하나는 무거운 결정입니다. 이슈로 옮겨야 할 측정은 사람에게 남기는 단계가 됩니다. settler는 `pr.md`를 쓰고, 묻지도 커밋하지도 push하지도 않으며 `gh`도 돌리지 않습니다. 그다음 Owlery가 `agentic settle --apply`를 돌리고, Owlery의 settle 판독기가 남기는 `decisions.md`를 가진 디렉터리는 되돌려 놓고, settle을 커밋 하나로 남깁니다. 이어서 전체 검사, 검수, PR이 차례로 돕니다. PR 본문은 `pr.md`를 *The settle* 아래에 싣습니다. Claude Code가 AgenticSeal 0.40.0 이상의 플러그인을 하나도 보여 주지 않으면 settle은 시작하지 않고, 저장소의 설정이 그렇다고 말합니다. 이 settle은 플러그인의 settle과 세 가지가 다르고, 셋 다 Owlery가 PR을 검수가 통과된 곳에서만 열고 머지하게 하려는 것입니다. 사람이 부르는 대신 저절로 시작하고, 작업을 하나도 열지 않는 대신 작업이 되며, `--apply`는 Owlery의 코드가 돌립니다.
    check: apps/desktop/test/chain-settle.test.ts apps/desktop/test/claude-adapter.test.ts
- change
  file: docs/iadd.md
  section: What Owlery takes from each principle
  from: the settle. Owlery's own command lists what a settle keeps and removes nothing yet (#139), and this repository settles with the plugin
  to: the settle. Owlery's own command lists what a settle keeps and removes nothing yet (#139), and this repository settles with the plugin. Where a repository's settings turn it on, the daemon starts the plugin's settle as a work item once the work merged into a branch is complete ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges))
- change
  file: docs/iadd.ko.md
  section: Owlery가 원칙마다 가져오는 것
  from: settle. Owlery 자신의 명령은 settle이 남길 것을 보여 줄 뿐 아직 아무것도 지우지 않고(#139), 이 저장소는 플러그인으로 settle합니다
  to: settle. Owlery 자신의 명령은 settle이 남길 것을 보여 줄 뿐 아직 아무것도 지우지 않고(#139), 이 저장소는 플러그인으로 settle합니다. 저장소의 설정이 켜 두면, 데몬은 한 브랜치에 머지된 작업이 다 끝났을 때 플러그인의 settle을 작업으로 시작합니다([순서는 코드가, 판단은 orchestrator가](architecture.ko.md#순서는-코드가-판단은-orchestrator가))
- change
  file: docs/iadd.md
  section: A work item's route
  from: Owlery merges a pull request only where the person chose "Merge into <base>" in the form.
  to: Owlery merges a pull request only where the person chose "Merge into <base>" in the form, or, for a settle Owlery starts, ticked the settle's merge in the repository's settings.
- change
  file: docs/iadd.ko.md
  section: 작업의 경로
  from: Owlery가 머지하는 PR은 사람이 양식에서 "Merge into <base>"를 고른 작업의 것뿐입니다.
  to: Owlery가 머지하는 PR은 사람이 양식에서 "Merge into <base>"를 고른 작업의 것, 그리고 Owlery가 시작한 settle이라면 사람이 저장소의 설정에서 settle의 머지에 표시해 둔 작업의 것뿐입니다.
- change
  file: docs/iadd.md
  section: A work item's directory
  from: and a text Owlery copies into no body
  to: and a text Owlery copies into the body of a settle's pull request alone, under *The settle*
- change
  file: docs/iadd.ko.md
  section: 작업의 디렉터리
  from: 그리고 Owlery가 어느 본문에도 옮기지 않는 글
  to: 그리고 Owlery가 settle의 PR 본문에만 *The settle* 아래에 옮겨 싣는 글

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| "a text Owlery copies into no body" for `pr.md` | `docs/iadd.md` *A work item's directory*, both editions | the settle, from `## Rule changes`: a settle's `pr.md` is its pull request's account |
| "this repository settles with the plugin" as the whole of principle 11's settle | `docs/iadd.md` *What Owlery takes from each principle*, row 11, both editions | the settle, from `## Rule changes`, which keeps the sentence and adds the daemon's settle |

This work adds a setting, a trigger, a role and its stage, and no gate, check, hook, label or mark. The settle's two questions are answered by the setting and by the settler's proposals, recorded as decisions with #55's `heavy:` line, so no block of the settle is answered with a new mark. Nothing else can go in return: the plugin's settle run by hand stays for a repository whose setting is off, and with the setting off this work runs nothing.

Framed 2026-11-29 by framer, before the build.
