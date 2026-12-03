# IADD in Owlery

*English · [한국어](./iadd.ko.md)*

**Owlery is a tool that makes development convenient, and its default workflow, the Owl Chain, runs IADD, Independent AI-Driven Development, the method the [IADD specification](https://github.com/MichaelYcJo/iadd-workflows/blob/main/spec/iadd.md) defines.** Owlery does not force it: a person may also give a small change to one agent directly, knowing that it is not IADD work ([docs/product.md](product.md#what-we-promise)). The specification holds the method's principles. Owlery takes from it what serves Owlery, and a change to it is weighed like any other source, not followed by rule. This document states how Owlery runs IADD, what it takes from each principle, its own names and its own record forms, and the Owl Chain as data. Owlery started from the AgenticSeal plugin, another product built on IADD ([Where Owlery started](architecture.md#where-owlery-started)), and is defined by neither the plugin nor the specification.

## How Owlery runs IADD

| What | Owlery's choice |
|---|---|
| The harness | a desktop app's daemon, which starts each stage as a role session in its own sandbox, and the panes of its window, whose Claude Code session carries the Owl Chain |
| The parties | the orchestrator, the framer, the crafter, the proofer and the inspector. The role bundle holds no tracer. The orchestrator is the session that runs the work and also an agent of the role bundle, which rules on questions and `undecided` verdicts in the daemon's chain |
| How a run ends | where its route's destination puts it: at the branch, at a pull request, or at a merge into the work item's base ([A work item's route](#a-work-items-route)) |
| A question after the outset | the daemon decides it from the code and the policy, records the decision in `decisions.md`, and goes on, and the person reads what was asked and chosen in the inbox. Past the batch no question stops the work: the orchestrator takes each, as [Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges) states. The batch at the outset is asked on the app's question screen, for a work item handed over from an issue, and it holds every question of the work items one hand-over makes ([What changes because Owlery is not a plugin](architecture.md#what-changes-because-owlery-is-not-a-plugin)). A pane under `Automation` `yes` takes the question's default and writes it into `frame/questions.md`, and only a question that opens `No default can be taken: ` reaches the person (#363) |
| Who writes the records and keeps the order | Owlery's code, from the committed records ([What holds for every workflow](#what-holds-for-every-workflow)) |
| A merge of the base after the inspected commit | it keeps or lapses the inspection as [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) says, and owes the broad gate at the merged head where the merge changed a path of the gate's input |
| Who answers an `undecided` verdict first | the orchestrator agent, whose ruling is committed to `decisions.md`. It rules on the first two, and at the third the chain stops, as it stops at the ceiling of rounds |

## What Owlery takes from each principle

| Principle | What Owlery holds, and where |
|---|---|
| 1. A question never holds the work | past the batch at the outset, no decision stops a work item: the orchestrator takes each, a decision costly to undo as the choice easiest to undo with a `heavy:` line, and an action that leaves the machine is prepared and left as a `step:` for the person while the work goes on to its pull request. The row *Asking the person* of [What changes because Owlery is not a plugin](architecture.md#what-changes-because-owlery-is-not-a-plugin), and `decisions.md`, whose decisions a later answer reverses ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)) |
| 2. Whoever made it does not clear it | invariant 1 below |
| 3. Independent AIs talk through the thread's records | each role session starts without the person's settings, hooks or servers ([Role sessions run detached from the user's environment](architecture.md#role-sessions-run-detached-from-the-users-environment)), and the daemon writes each stage's prompt from the committed records |
| 4. An inspection belongs to one commit | invariant 2 below |
| 5. A script answers what is exact | Owlery's code runs the broad gate and reads its exit code. The labels `executed`, `read` and `unverified` stand in the role bundle's proofer and agent contract, and no code reads them yet (#367) |
| 6. A judgment stands on a source document | every decision, ruling and question of `decisions.md` holds its `grounds:`, and the role bundle's core states the rule |
| 7. A rule is guidance for a judgment | the role bundle's core. No document of the bundle restates the order, which code keeps ([Code runs the order, the orchestrator judges](architecture.md#code-runs-the-order-the-orchestrator-judges)) |
| 8. Some links no party skips | invariants 1 to 7 below, each held by code in the daemon's chain. In a pane the judging roles are bounded by the person's own settings (#286), and the check alone holds that a pull request opens only at a cleared inspection (#369) |
| 9. A mechanism is kept against its cost | the role bundle's core, and the inspection sheet, which shows a work item's cost beside what its rounds found ([State lives in three places](architecture.md#state-lives-in-three-places)) |
| 10. A document is cut by who opens it | each stage of the Owl Chain's two files names the documents its launch carries ([What each session loads](architecture.md#what-each-session-loads)) |
| 11. Records are temporary | the settle. Owlery's own command lists what a settle keeps and removes nothing yet (#139), and this repository settles with the plugin |
check: apps/desktop/test/claude-adapter.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/role-bundle.test.ts apps/desktop/test/settle.test.ts apps/desktop/test/gate.test.ts

## Names

The method's names are the specification's ([Names](https://github.com/MichaelYcJo/iadd-workflows/blob/main/spec/iadd.md#7-names)). These are Owlery's own.

| What | Name |
|---|---|
| Owlery's default workflow | the Owl Chain in prose, and `owl-chain` as the name of a workflow and of an inspector module |
| The records folder | `agentory/`, formed like *directory* and *repository*, the place where the agents' work is kept |
| The pull request check | `inspection` |
| The app | Owlery, a development tool whose default workflow runs IADD |

The app keeps the name Owlery, which the owner set on 2026-11-28 with the concept. IADD is the method and Owlery a development tool whose default workflow runs it, and "owl" alone collides with W3C's OWL, Odoo's OWL and Owl Carousel ([docs/name.md](name.md)).

## The records

**Owlery's records of a repository's work stand under `agentory/`, committed.** These are Owlery's own forms. The daemon writes them as stated here, and the daemon and the pull request check read them so, apart from what [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) names. Records in the form the AgenticSeal plugin wrote before its release 0.40.0, under `seal/`, are read by the migration alone, which moves them to `agentory/` in one commit the person reads first ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)).

### The root and its configuration

- **`agentory/README.md` opens with the line `# What IADD keeps in agentory/`.** That line is the marker, and a repository that keeps an `agentory/` of its own without it is refused at the setup. Connecting a repository writes the folder with its `README.md` and `config.json`. The root is committed, and Owlery keeps no root outside the tree.
- **`agentory/config.json`** holds one key per item. Owlery writes `Commit and pull request language`, `Record language` and `Broad gate`, and reads `Broad gate`, `Heavy commands`, the commands that take their turn on the machine, `Check inputs`, the paths each check reads, of which the daemon and the pull request check read the broad gate's and the daemon reads each heavy command's, and `Tests reading paths`, the command that lists the test files reading given paths. The pull request check also reads `Policy root`.
- `agentory/workflows/<name>.json` and `agentory/inspectors/<name>.json` will hold a repository's own workflows and inspector modules, and no code reads them yet ([What no code reads yet](#what-no-code-reads-yet)).
- **`agentory/parity.json`** declares a migration, and the pull request check alone reads it. Where it stands and a pull request changes a path outside `docs/` and `agentory/`, the check refuses each round block, and the newest verdict block of a work item that goes `straight to the PR`, that holds no `original:` line naming the file's `Baseline commit`. Owlery writes no `original:` line ([Records are committed to the repository](architecture.md#records-are-committed-to-the-repository)).

### A work item's route

**A work item's route says which stages of the Owl Chain run for it, and its destination says where the run ends.** The person chooses both in the "New work item" form when the work item is made, or, for a work item that stores none, in its Claude Code pane before the pane's first edit, with the same routes and no merge. Owlery stores the pane's answer as it stores the form's, and the rows of `routing.md` hold them. The person changes both later with "Route…" in the work item's menu, giving the grounds of the change. A change in the view is the person stepping in: Owlery keeps it as the person's answer, writes it with its grounds into `routing.md` and commits that file alone before the next step owed is read, never while a stage runs, so the order follows the new route from that step. A change made before the work item's directory stands declares the directory, except to the direct route, which makes none, and the direct route is refused once the directory stands. An edit of `routing.md` by hand or by any session on the branch is followed too, and it can take the merge away but never grants it: Owlery merges a pull request only where the person's own answer in Owlery's window, in the form or in the view, is "Merge into <base>", an answer Owlery keeps and no file of the branch changes.
check: apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-route-commit.test.ts apps/desktop/test/chain.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-route-change.test.ts apps/desktop/test/chain-pull-request.test.ts

| Route | The window's words | What runs | `routing.md` | Who may choose it |
|---|---|---|---|---|
| The whole Owl Chain | Whole Owl Chain | every stage of the Owl Chain's skeleton: review rounds with their fix passes, the broad gate, the inspection | `Review` `through the review chain`, `Inspection` `the inspector`; a routing with no `Inspection` row reads the same | the person, or the orchestrator where the route is left to it |
| The inspection alone | Inspection only | the broad gate and the inspection, with no review round | `Review` `straight to the PR`, `Inspection` `the inspector` | the person, or the orchestrator |
| The review alone | Review only | review rounds with their fix passes, and no broad gate and no inspection. The chain ends at the step `reviewed`, and a pull request of the branch fails the check, titled `Not cleared: the work item's route takes no inspection` | `Review` `through the review chain`, `Inspection` `none`, `Destination` `stop before the pull request` | the person, or the orchestrator, which keeps the person's destination |
| The direct route | Direct, no records | one agent in the person's pane, with no directory under `agentory/threads/`. Each commit ends with `IADD-Routing: no work item`, and the check passes the pull request as `Not judged: no work item is declared` | no `routing.md` | the person alone. The orchestrator can judge a route left to it direct with the records kept, as the paragraph below states |

A route **left to the orchestrator** ("Leave it to the orchestrator") is no route of its own: the orchestrator chooses the whole Owl Chain, the inspection alone, the review alone or direct, weighing who decides that the work is done, what a wrong result costs, and how large and how well specified the work is, and writes its grounds. Until it judges, the routing holds the whole Owl Chain's rows and a `route` block with no judgment. The judgment rewrites `Review` and `Inspection` to the route chosen, direct as `Review` `straight to the PR` with `Inspection` `none`, and fills the block with its day, the commit it read or `nothing built`, and its grounds. Every other row stays as it stood, the destination and the merge the person chose among them. A judged direct keeps the work item's directory and runs no review round, broad gate or inspection, and where the branch holds a build its judgment leaves the person's look as a step in `decisions.md`. A route with no inspection ends at the branch whatever the destination, since Owlery opens a pull request only at a cleared head and merges only an inspected one. A judgment of the inspection alone or of direct made before the build is made again on the built diff. The person steps in by an edit of the rows that removes the block, or by an answer to the route question of the batch that names another route than the judged one, which rewrites the rows and takes the block out; a routing with no block owes no judgment. An answer that takes the judged route keeps the block, and where that judgment is owed again on the built diff it is made there.
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-judgments-route.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/chain-command-stages.test.ts

| Destination | The window's words | `routing.md` | Where it is offered |
|---|---|---|---|
| Stop at the branch | Stop at the branch | `Destination` `stop before the pull request` | every route but the direct one, and the only one under the review alone |
| Open the pull request | Open the pull request | `Destination` `open the pull request`, `Merge` `the person`; a routing with no `Merge` row reads the same | the whole Owl Chain, the inspection alone and a route left to the orchestrator; the default |
| Merge into the base | Merge into `<base>` | `Destination` `open the pull request`, `Merge` `Owlery` | the same routes, where the work item's base matches none of the branches the person merges, by the person alone, in the form or in the work item's view |

**The branches the person merges are a setting of each repository, a list of patterns in the syntax of a GitHub ruleset's branch names, and the list is `~DEFAULT_BRANCH` alone until the person changes it.** In a pattern `*` matches within one part of a name, `**` matches across `/`, `**/` matches zero or more whole parts, so `qa/**/*` matches `qa/foo` as GitHub's reading does, and `~DEFAULT_BRANCH` names the repository's default branch, so `main`, `release/*` and `hotfix/**` can stand together. Owlery reads no other part of a ruleset's syntax: the settings refuse a pattern with `?`, a bracket class, a backslash, a `~` name other than `~DEFAULT_BRANCH`, such as `~ALL`, or the prefix `refs/heads/`, and a pattern of that kind that reaches the merge anyway matches every base, so it never lets a merge through. A base is read without a remote's name. The repository's default branch is always among the branches the person merges, whatever the list holds: a list without `~DEFAULT_BRANCH` adds branches to it and takes none away. The merge destination is offered only where the work item's base is not the default branch and matches none of the patterns, and Owlery merges into a base only where both hold ([What holds for every workflow](#what-holds-for-every-workflow) 7). Where Owlery does not know the default branch, any base may be it, so no merge is offered and none is made.
check: apps/desktop/test/protocol.test.ts apps/desktop/test/view-settings.test.ts apps/desktop/test/view-route.test.ts apps/desktop/test/daemon-route-work-item.test.ts apps/desktop/test/pull-request.test.ts

**`Inspection` answers `the inspector` or `none`, and `Merge` answers `the person` or `Owlery`.** Both rows are optional, as `Planning`, `Implementation` and `Automation` are: a row that is absent, written twice or holds another answer reads as `the inspector` and `the person`, so a routing written before the two rows reads as it did. A `Merge` row under `stop before the pull request` reads as `the person`, since a merge needs a pull request.

**The direct route keeps the window's work item and makes none in the records.** In the window a work item is the branch, the worktree and its line in the inbox. In the records it is a directory under `agentory/threads/`, which the direct route does not write. So the trailer `IADD-Routing: no work item` and the check's title `Not judged: no work item is declared` speak of the records' work item, and the window names the route "Direct, no records".
check: apps/desktop/test/pr-check.test.ts apps/desktop/test/decision-record.test.ts apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/role-bundle.test.ts

### A work item's directory

A work item's records stand in `agentory/threads/<seconds>-<slug>/`, where `<seconds>` is the time the directory was made, at the creation of a work item picked from an issue, at a change of route in the work item's view, or at the chain's first start, and `<slug>` the slug of the last part of the branch's name, or `work-item` where that gives none. The readers find the directory by the `Branch` row of its `routing.md`, not by its name:

| File | What it holds |
|---|---|
| `routing.md` | the rows `Review`, `Destination`, `Inspection`, `Merge`, `Planning`, `Implementation`, `Automation`, `Models` and `Branch`, and why. `Review` answers `through the review chain` or `straight to the PR`, and `Destination` answers `open the pull request` or `stop before the pull request`. A file without those two answers and a `Branch` declares no work item. `Inspection` answers `the inspector` or `none`, and `Merge` `the person` or `Owlery`, as [A work item's route](#a-work-items-route) reads them. A route left to the orchestrator adds a `route` block, which holds the orchestrator's judgment once it is made |
| `frame/design.md`, `frame/plan.md`, `frame/questions.md` | the design, the phases, and the questions with their answers or defaults |
| `decisions.md` | each decision made without asking, each ruling, each question of the batch asked at the outset, each question that parked the work item in an earlier build of Owlery, and each step left for the person, as blocks opened by `decision:`, `question:` or `step:`, each with its `grounds:` and its state, or the one block `batch: none` where the batch held no question |
| `trail/phases/phase-N.md` | what building one phase found |
| `trail/rounds/round-N.md` | one review round |
| `trail/gate.md` | each passing run of the broad gate |
| `trail/refusals.md` | one row for each tool call a role session's grant refused, under the columns `Stage`, `Role`, `Tool`, `What the call does` and `Rule` |
| `gaps.md`, `changelog.md`, `pr.md` | what was not verified; the entry in the next release's notes, which the pull request body carries whole under *What changed*; and a text Owlery copies into no body |
| `inspection.md` | the inspection |
| `issue.md` | the issue the work item was picked from, as `gh` gave it at the work item's creation: an `iadd` block opened by `issue: <number>` holding `url:`, `title:`, `state:` and `picked:`, then the issue's body and each comment GitHub does not hide that fits the most of a record the daemon reads, each in a fence of its own, and how many comments were left out |

**The closing records are `trail/gate.md`, `inspection.md` and `trail/refusals.md`.**

### The record blocks

- **A field a script reads stands inside an `iadd` block**, a fenced block opened by a line of three backticks and `iadd` alone, outside every other fence. Every line is a field written `name: value`, and the key of its first line names the block's kind.
- **A round** holds one block opened by `target: <commit> against <base>`, or `target: <commit>, fixes <a>..<b>` for a verifying round, and at most one `original:`. A finding stands in its own `### <n>. <symptom>` section under `## Findings`, with a block opened by `severity:` (`must` or `should`, though the readers take any word) holding `location:` and, where the claim names one, `evidence:`, and at most one of `regression:` and `reopens:`; `regression:` names `round-<N>#<n>` or `round-<N>`, and `reopens:` names `round-<N>#<n>`. The block may hold one `kind:`, which names the read that found the defect as `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` or `acted-on record`, and one `recurs: round-<N>#<n>`, which names the earlier finding whose unit the finding stands in and closes nothing. A block that holds neither reads as before. A close block opens with `verdict:` (`fixed <commit>`, `rejected` or `deferred <home>`) and may hold `answer:` and `location:`. A confirmation is a block `confirms: round-<N>#<n>`, or `confirms: none`.
- **The inspection** is one block per run of the inspector, appended and never edited: `target: <commit> against <base>`, at most one `original:`, and `Verdict:` written as `cleared`, `withheld reason: <…>` or `undecided question: <…>`. Owlery's code adds `built-by:` (each session that built the work), `inspected-by:`, `model:`, `rules:` (`owlery <version>`), `workflow:` and `inspector:`.
- **The gate record** holds one block per passing run, `run: <commit> against <base commit>`.
- **`routing.md`** of a route left to the orchestrator holds one block opened by `route: left to the orchestrator`, alone until the orchestrator judges, and then with `judged:` (the day, `YYYY-MM-DD`), `read:` (the whole commit whose diff it read, or `nothing built`), `by: orchestrator` and `grounds:`, the four together. The daemon and the chain command alone read it, and the pull request check reads the rows of a routing with the block as without it.
- **`decisions.md`** holds one block per decision, opened by `decision: <id> <kind>`, the kind `route`, `default`, `scope`, `answered`, `chosen`, `fold` or `local`. It holds `decided:`, `grounds:`, at most one `heavy:`, which says why the decision is costly to undo, at most one `by:`, `state:` (`decided`, `reversed`, `applied <commit>` or `carried <home>`), and, in every state but `decided`, `reversal:`. A question is a block opened by `question: <id>`, holding `asks:`, `grounds:`, at most one `by:`, any number of `option:` lines, at most one `default:`, `state:` (`open` or `answered`), and, once answered, `answer:`. A question asked in the batch at the outset also holds `asked: batch`, and one whose answer rewrites the work item's route holds `sets: route`, with each route it offers as an `option:`. A record whose batch held no question for the person holds one block opened by `batch: none`, with its `grounds:`. The daemon alone reads them.
- **A step left for the person** is a block of `decisions.md` opened by `step: <id>`, holding `does:`, `how:`, `grounds:`, at most one `by:`, and `state:` (`left` or `taken`). The orchestrator's judgment of direct on a built branch writes one, whose `how:` says what the person looks at. So does a stage's answer, for each action that leaves the machine, given as a block opened by `leaves:` with `how:` and `grounds:`, and so does the orchestrator's ruling `step`. The person's "Mark taken" in the work item's view writes `taken`.
- **A recommendation of a model** stands in the judged block of `routing.md` as a line `recommends: <stage> <model>: <grounds>`, any number of them, which the orchestrator's judgment writes for a work item handed over from an issue, before its batch is written. A question of the batch whose answer sets a stage's model holds `sets: model <stage>`, its options are the models a person can choose, and its answer writes the routing's `Models` row. The daemon and the chain command alone read either line.
check: apps/desktop/test/chain-routing.test.ts apps/desktop/test/chain-orchestrator.test.ts apps/desktop/test/decision-record-text.test.ts apps/desktop/test/routing-declaration.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/record-blocks.test.ts apps/desktop/test/pr-check.test.ts

### The three states, as Owlery reads them

| State | When |
|---|---|
| cleared | the newest verdict reads `cleared`; outside the closing records, no path the pull request still changes has content at the head that moved after its commit, or content on the base that moved after its commit forked from the base and that the head does not hold, and no path the pull request no longer changes has content at the head that moved after its commit where the base never changed it after that fork, as where a commit or a merge's own resolution took the pull request's change back; and the daemon's chain owes no step at the head |
| lapsed | the newest verdict reads `cleared`, and a commit of the branch's own after it changed more than the closing records, a merge after it left a path that the row *cleared* rules out, or the head no longer holds the cleared commit, or, in the daemon, the chain owes a step at the head or a record the head holds does not read |
| not cleared | the head holds no verdict block, or the newest one reads `withheld` or `undecided` |

Outside the work item's directory, every commit of the branch's own after the cleared one is walked, by the check's rounds arm and broad gate arm and by the daemon's rounds, and the commits of the base that a merge brought are not, since the base's own rounds read them. The inspection itself is read by tree at the paths the row *cleared* names, so a record changed and reverted after the inspection leaves it cleared (#365), and so does a merge of the base that brought only the base's own content.

The pull request check reads no `decisions.md`, so an open question or a reversed decision that lapses the inspection in the window leaves the check cleared. A record the check refuses fails the check as refused, not as lapsed ([pr-check/README.md](../pr-check/README.md)).

### The trailers

- `IADD-Routing: <work item>` stands on each commit that records a stage.
- `IADD-Built-By: <session>` names the session that built a phase or a fix pass, on the commit that records it.
- A commit written before the rename to IADD carries `Seal-Routing:` or `Seal-Built-By:`. The check reads `Seal-Routing:` beside `IADD-Routing:`, the daemon reads `Seal-Built-By:` beside `IADD-Built-By:`, and Owlery writes neither.

### The inspection and its check

**The check `inspection` shows the inspection's state on the pull request's head commit.** It runs on GitHub without the app and reads the same committed records. `README.md` *The inspection check on GitHub* gives each title the check posts.
check: apps/desktop/test/inspection-state.test.ts apps/desktop/test/pr-check-post.test.ts

## Workflows

**A workflow is put together like building blocks.** A person picks its skeleton, customizes what each stage holds (the prompt, the skills, the model and the provider of each role), and registers the inspector module the workflow ends in. The Owl Chain is Owlery's default IADD workflow and its system setting: the workflow a repository runs until a person picks or builds another. A person's own workflow is set beside it, not in place of Owlery's copy.

### A workflow as data

- **A workflow** is one JSON file that names a skeleton, the content of each stage, and an inspector module.
- **A skeleton** is the workflow's shape: which stage kinds run, in which order, what each hands the next and the condition to move on. It is code. Its name picks a function that reads the committed records and returns the step owed. A person picks a skeleton and does not write one. The Owl Chain's skeleton is `rounds-then-inspection`.
- **A stage** is the content of one stage kind: the role's name, the agent's definition, the documents its launch carries after the core and the agent contract, the provider, which is the adapter's name, and the model, where `null` is the CLI's own default. Each stage kind's grant of tools stays code, and no workflow file states or widens one.
- **An inspector module** is one JSON file that names the checks Owlery runs before the inspection, the inspector's own stage, and the template of the record the inspector answers with. A check is a command Owlery's code runs at the commit and reads by its exit code, and a run that passes is a block of `trail/gate.md`.

The Owl Chain's two files ship in the role bundle, `workflows/owl-chain.json` and `inspectors/owl-chain.json`, and `apps/desktop/role-bundle/README.md` *The Owl Chain's two files* describes them. Owlery's daemon and its chain command read each stage from them in both launches, and refuse a file that does not hold to the skeleton or to the form, naming the file and the key.
check: apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-roles.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts

**A stage runs on the first of these that names a model:** the work item's choice in its `routing.md`, the person's default for the stage, the `model` of the stage in its workflow or module file, then the CLI's own default. One function gives it to both launches, and a ledger entry names the model its stage was launched on. The Owl Chain's files name `opus` for every stage, so a person who sets nothing runs every stage on Opus. A person chooses among the aliases `fable`, `opus`, `sonnet` and `haiku`, the four Claude Code 2.1.332 reads and a pane's subagent tool takes. The verdict block's `model:` line names the model that inspected.
check: apps/desktop/test/stage-models.test.ts apps/desktop/test/workflow.test.ts apps/desktop/test/claude-launch.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/chain-command-stages.test.ts apps/desktop/test/chain-command-setup.test.ts apps/desktop/test/daemon-role-sessions.test.ts

### Where a workflow is stored, and how one is shared

The Owl Chain's two files ship in the app, and the app's version is their version. A repository's own files will stand under `agentory/workflows/<name>.json` and `agentory/inspectors/<name>.json`, committed, so a team shares them through the repository and the inspected commit holds the files as they were read. A person's default model for a stage is the daemon's state, in `stage-models.json` of its run folder, which the Settings dialog sets. A work item's own choice is the row `Models` of its `routing.md`, such as `round: sonnet, inspection: fable`: each stage that has a choice, as its stage name, a colon and a model, joined by commas. A row that does not read stops the stage's launch with a sentence that names it, so no stage runs on a model nobody chose. The pull request check reads no such row. The row is the person's answer: where the orchestrator judges the route of a work item handed over from an issue, it may recommend a model for a stage after the batch, and the batch asks each recommendation as a question whose answer writes the row; a pane's session recommends in the call that asks the route. The name `owl-chain` is the app's alone in both folders.

A shared workflow or inspector module is its files, in a repository. A person adopts one by committing a copy under their own `agentory/`, and the copy states where it came from. Owlery keeps no gate on which module is good: the person judges, and a module's worth shows in who adopts it.

**A reader knows what an inspection means from its block.** The block names the workflow and the inspector module. A reader opens the module's file at the inspected commit, or, for `owl-chain`, the role bundle of the Owlery version the `rules:` line names. The check's title names the Owl Chain where each verdict block it names holds `workflow: owl-chain`.

### What holds for every workflow

Owlery's code holds the seven invariants of the specification ([The invariants of every workflow](https://github.com/MichaelYcJo/iadd-workflows/blob/main/spec/iadd.md#5-the-invariants-of-every-workflow)) whatever a workflow file says, as follows.

1. **Whoever made it does not clear it.** The session that inspects built none of the work. Owlery writes no verdict where the inspecting session is one of the building sessions, and the check refuses such a block.
2. **One commit.** An inspection names one commit. It is cleared at a branch's head only where nothing but the closing records changed after that commit, a merge of the base that brought only the base's own content aside, and it lapses otherwise. The answer is read from the head's committed records alone. [The three states, as Owlery reads them](#the-three-states-as-owlery-reads-them) gives how Owlery reads it.
3. **The judging party does not change what it judges.** Owlery's code writes and commits each record, and a stage that reviews or inspects holds no tool that writes a file. In the daemon's chain a stage's session runs in the sandbox its grant names. In a pane a role is a subagent whose definition names its tools, and the person's own permission settings answer it, which issue #286 holds.
4. **The links no party skips are held by code.** The step owed comes from the committed records through the skeleton's function. No document and no agent starts, orders or skips a stage.
5. **The declared checks hold at the inspected commit.** The Owl Chain's inspector module names the repository's `Broad gate` command as its one check. Owlery's code runs it, and each passed run stands in `trail/gate.md`. A run holds at the inspected commit where it ran there, or where it ran at an earlier commit and no path of the gate's input, as `Check inputs` of `config.json` names it, differs between the two.
6. **The inspection names what produced it.** The verdict block names the workflow, the inspector module, each session that built, the session that inspected, its model and Owlery's version.
7. **No pull request without a cleared inspection, and the verdict is a check.** Owlery opens a pull request only at a cleared head, posts the check `inspection` and writes no review. It merges a pull request only where the person chose the merge destination for its work item, only into the base the person chose it into, only where that base is none of the branches the person merges, which are the repository's default branch, whatever its settings hold, and the branches the patterns its settings list match, and only while the inspection is cleared at the pull request's head and every check GitHub lists on that head has passed, the check `inspection` having concluded `SUCCESS`: an `inspection` concluded `NEUTRAL` or `SKIPPED` judged nothing and does not pass.
check: apps/desktop/test/chain.test.ts apps/desktop/test/chain-judgments.test.ts apps/desktop/test/chain-gate.test.ts apps/desktop/test/chain-inspection.test.ts apps/desktop/test/chain-pull-request.test.ts apps/desktop/test/pr-check.test.ts apps/desktop/test/pr-check-gate.test.ts apps/desktop/test/pr-check-post.test.ts apps/desktop/test/inspection-state.test.ts apps/desktop/test/claude-role-launch.test.ts apps/desktop/test/gate.test.ts apps/desktop/test/pull-request.test.ts

### What is the Owl Chain's alone

The review rounds and the fix passes, the judgment of whether the rounds converge, the ceiling of rounds, the role definitions under the role bundle's `agents/` and the inspection's two tables are the Owl Chain's. **The broad gate is the Owl Chain's inspector module's own check:** the module names the repository's `Broad gate` command as the one check before the inspection. Another workflow may hold none of these, and its inspection says which checks ran. So what an inspection of the Owl Chain guarantees, that the broad gate passed on a commit whose tree, at the gate's input, is the inspected commit's, is stated of the Owl Chain ([docs/product.md](product.md#what-an-inspection-guarantees-and-what-it-doesnt)).

### What no code reads yet

Owlery's daemon and chain command load the two built-in files and no other. They read no `agentory/workflows/`, no `agentory/inspectors/`, no workflow row of `routing.md` and no workflow key of `config.json`, and the loader names one workflow and one module, `owl-chain`. A person's own workflow and inspector module, other skeletons, the window's editor of a workflow, and publishing and adopting a shared one stand in the milestone `workflows: a person's own, and shared`, where issue #324 placed them.
