# Design: an Owl Chain pane asks the route (#220)

## Grounding

The tree as read at `e09974ab`, the tip of `release/v0.3.0` this branch was cut from, with the routing commit `325f815d` on it. This work stands on #372's build, which `e09974ab` does not hold, so each coordinate of the code, the bundle and `docs/` below is a claim about `cd4d93e5`, the tip of `origin/feat/372-the-window-offers-a-route-for-each-work-item` read on 2026-11-29 with `git show cd4d93e5:<path>`, unless a row names `e09974ab`.

| Policy clause | What it fixes for this work |
|---|---|
| `gh issue view 220 --json body,comments` (executed) | *Re-triaged on 2026-11-28* holds over the text above it. The pane puts the route question before its first edit, with the routes #372 writes and their meanings, and offers the same list as the window. The frame decides whether the bundle's text or the chain command gives the session the list, holds it equal to #372's, and writes its grounds. No other question is put at the start: the `Automation` row comes from the route, and the branch from the worktree. Under the route left to the orchestrator the row is `yes`. Whether a pane keeps a later question in its records and goes on is #363's. Done when 5, the reading of the AgenticSeal plugin, stays a condition for closing the issue. The issue has no comment. |
| `routing.md` of this work item (read) | `Planning` `framer`, `Implementation` `crafter`, `Review` `through the review chain`, `Destination` `open the pull request` into `release/v0.3.0`, `Automation` `yes`. *Why this way* quotes the owner's words, and says the build starts once #372 merges. |
| The orchestrator's message to this framer, 2026-11-29 (nobody's finding of this frame; its coordinates opened: #222's `frame/design.md` at `e8d02158` in `/Users/yc/Documents/GitHub/owlery-wt-222`, read) | #222 draws the approval line from `WorkItem.route`, and its *Scope*, *Out* leaves to #220 how a pane's route reaches that field. A pane's answer, "Direct, no records" among them, has to be stored as the work item's route, `StoredWorkItem.route`, as the form's is. Only the person's answer in the form grants a delegated merge. The merge order is #372, #50, #222, #220. |
| `gh issue view 372 --json body` (executed), its last two sections | A route has a destination asked with it. A merge is delegated by the person alone. The owner's answer of 2026-11-29 makes the branches the person merges a setting of patterns. #220 offers the list #372 writes and states none that differs from it. |
| #372's `frame/design.md` and `trail/phases/phase-1.md` to `phase-4.md` at `cd4d93e5` (read) | `docs/iadd.md` *A work item's route* holds the one list of routes and destinations. The form stores the answer as `StoredWorkItem.route`, and each Claude Code pane of the work item gets it in `OWLERY_ROUTE`. `start` reads `OWLERY_ROUTE`, writes the route's rows, and refuses the direct route. Phase 2 item 7: `start` compares no stored routing with the variable. Phase 3 item 7: a pane of a direct work item carries the direct head alone. Phase 4 item 4: the watch owes a merge where the stored route's destination is the merge (`daemon.ts#owesMerge`, read). |
| `docs/iadd.md` *A work item's route* at `cd4d93e5` (read) | "The person chooses both in the "New work item" form, once, when the work item is made". The review alone and the direct route are the person's alone. "Merge into the base" is offered "by the person alone". *Scope* item 5 adds the pane to the first sentence. |
| `docs/product.md` *Foundation*, the paragraph opening **The "New work item" form takes the work item's route** at `cd4d93e5` (read) | "Such an edit can take the merge away and never grants it, since any session on the branch can write `routing.md`: Owlery merges a pull request only where the person chose "Merge into <base>" in the form." A pane's answer reaches Owlery through the pane's session, as an edit of `routing.md` does, and no code can tell the person's answer there from the session's. So a pane keeps no merge, and what it keeps grants nothing a session on the branch could not already do (*Alternatives considered* row 7). |
| `docs/product.md` *What we promise* at `e09974ab` (read) | Owlery is first a development tool, the Owl Chain is its default workflow, and it is not forced. A pane whose work item has a route asks nothing, and a conversation that edits nothing is asked nothing (*Alternatives considered* rows 8 and 9). |
| `docs/architecture.md`, the paragraph opening **A Claude Code pane carries the Owl Chain** at `cd4d93e5` (read) | "The head says three things and no rule". The pane's environment holds `OWLERY_CHAIN`, `OWLERY_BASE` and `OWLERY_ROUTE`. *Scope* item 6 gives the head a fourth thing. |
| `docs/architecture.md`, the paragraphs opening **In a pane the session runs each stage** and **Under `Automation` `yes` a pane's session does not stop its run with a question** at `cd4d93e5` (read) | `start` makes the directory "where no directory names the branch", with the rows of `OWLERY_ROUTE`. `ask` "lets every call through where no directory names the branch or two do". *Scope* items 3 and 4 change both. |
| `apps/desktop/src/daemon/chain-command.ts#here` and `#NO_BRANCH_HERE` at `cd4d93e5` (read) | Every subcommand but `ask` and `run` refuses where the worktree's HEAD names no branch. A work item made with "No branch yet" stands detached until its first commit. `start` also refuses "a branch that holds no commit after its base". So `routing.md` cannot be written before the first edit, and a route answered then needs another home (*Alternatives considered* row 4). |
| `apps/desktop/src/daemon/turn-socket.ts#TurnServer` at `cd4d93e5` (read) | `accept` reads one first line and hands it to the turn giver or, as a `stage` line, to `told`. `main.ts` wires it with `daemon.stageTold`. A route line is a third kind of that first line (*Alternatives considered* row 12). |
| `apps/desktop/src/daemon/repositories.ts#StoredWorkItem.route` at `cd4d93e5` (read) | "Nothing changes it after the creation." `addWorkItem` alone sets it. |
| `apps/desktop/src/renderer/view.ts#ROUTE_OPTIONS` and `apps/desktop/src/daemon/chain.ts#ROUTES`, `#DESTINATIONS` at `cd4d93e5` (read) | The window's route labels and hints stand in the renderer, and `chain.ts` holds the same labels again as `words`, with the destination labels a second time beside the renderer's inline ones. *Scope* item 1 leaves one copy. |
| `git grep --no-color --no-line-number -P '"(Whole Owl Chain\|Leave it to the orchestrator\|Inspection only\|Review only\|Direct, no records)"' cd4d93e5 -- apps/desktop/src apps/desktop/role-bundle ':!agentory/threads/1795920314-an-owl-chain-pane-asks-the-route'` (executed) | Nine lines: `chain.ts` lines 672 to 675, which *Removes* row 1 names, and `view.ts` lines 3540 to 3544, which *Removes* row 2 names and which move to `shared/protocol.ts` as the lines of `frame/keep-1.txt`. The role bundle holds no label. Against `keep-1.txt` the search prints 14 lines, so it can fail. |
| `strings` over the Claude Code 2.1.332 binary at `~/.local/share/claude/versions/2.1.332` (executed) | `AskUserQuestion`'s schema says of `options`: "Must have 2-4 options. … There should be no 'Other' option, that will be provided automatically." The five routes do not fit one question (*Data & interfaces* *The pane's question*). |
| `~/.claude/settings.json` of this machine and the plugin's `lib/optin.py#MARKER` (executed: `grep`) | `enabledPlugins` holds `agentic@agenticseal`, and the plugin's marker is `# What IADD keeps in agentory/`, the first line of an Owlery records root. A pane of a repository on the Owl Chain on this machine loads the plugin beside the bundle (`apps/desktop/test/pane-chain.test.ts`, "gives the chain in a folder on the owl chain whatever plugins the person's Claude Code enables there"). *Scope*, *Out* names the second route question that can follow. |
| The plugin's `skills/implement/routing-question.md` *Question 1, the mode*, *Question 2, the boxes* and *What each answer writes*, and `skills/implement/orchestration.md` *Orchestrator: how the work is routed* (read, 0.41.0) | A source weighed, not copied. Its Question 1 spends its four options, and its exit stands last. It asks `Automation` only as box 1 of Question 2 under `manual`. `complete` writes `Automation` `yes`, and `agentic` leaves the row to the orchestrator. Its paragraph opening **Which branch the pull request lands on is decided with the routing question** names no party in that sentence, and its later sentences give the choice to the orchestrator. *Done when 5* below holds the reading. |
| `docs/roadmap.md` *Releases and the tracker*, "A defect of the review chain is filed in both repositories, and each fixes it with its own means." at `e09974ab` (read) | Filing is the orchestrator's act. This frame states the finding. |
| `CLAUDE.md` *Framing and research* (read) | This frame holds *What the daemon could do beyond the issue*, and the flow is thought through against the tools of every day (*The flow, against the tools of every day*). |
| `docs/testing.md` *The layers*, *The runs of a work item*, *A document the suite reads* at `e09974ab` (read) | Each planned case goes into a file of the lightest layer its cases need. No case reads `docs/iadd.md`. A phase runs the files it changed and the files that read what it changed. |
| `scripts/documents-check.mjs` (read) | Each `docs/*.md` keeps its Korean twin with as many lines opening with `#` and with `\|`. Every document change lands in both editions. |
| `agentory/follow-up.md` (executed: `ls agentory`) | No such file stands, so no follow-up item falls in this scope. |

### What each route runs in a pane, where it differs from the daemon's chain

The daemon's chain starts no stage of a branch a person drives, so a pane runs its work item's whole chain (`docs/architecture.md`, the paragraph opening **The daemon runs a work item's review rounds**, at `cd4d93e5`). In a pane the session builds first and runs the chain on what it committed.

| Route | In a pane |
|---|---|
| The whole Owl Chain | The session starts the proofer, the crafter and the inspector as subagents, the chain command runs the gate, and at `cleared` the session opens the pull request with `body` and `gh pr create`, where the daemon's chain opens it in its own stage. |
| Left to the orchestrator | After `start`, `owed` owes the step `route` before any other step but a park, and the orchestrator's subagent judges the route there (#51). The run then takes the route judged, the whole Owl Chain or the inspection alone. `Automation` is `yes` from the answer on: the bundle's hook refuses a question from the moment the route is kept, before `start` writes the row (*Scope* item 4). The daemon's chain hands a question to its orchestrator agent. |
| The inspection alone | The gate and the inspection, with no round, as in the daemon's chain. |
| The review alone | The rounds, then `reviewed`, where the session opens no pull request unless the person asks for one in this run. |
| The direct route | The session that answered makes the change with no records, with the trailer the direct head names, and runs nothing of the chain. A pane started after the answer carries the direct head and no bundle (#372 phase 3 item 7). |

The merge into the base is the form's alone in every route (*Alternatives considered* row 7).

### The flow, against the tools of every day

A developer opens a Claude Code pane in a work item and types what they want, often an issue number, as the owner did on 2026-11-25. Where the work item stores a route, the form took it, and the pane asks nothing: the session runs `choose-route`, reads the route that stands, and starts. Where the work item stores none, as for every work item made before #372 and every one made where the form showed no route, the session runs `choose-route` before its first edit and puts one `AskUserQuestion` call: "Route" and "Done" as two tabs of Claude Code's own question form, answered with the arrow keys and Enter. A developer who picks "Review only, or direct" gets one more question with the two. A developer who presses Escape is asked nothing more, and the work goes the whole Owl Chain, as before routes were offered. The daemon then sends the answer with the work item as `WorkItem.route`, and every later pane of the work item starts with it, so a `/clear`, a new session or a restart of the app asks nothing again. A conversation that edits nothing, such as "explain this module", is asked nothing. Nobody is asked whether the run stops for questions, which branch to work on or which base to read against: the route decides the first, the worktree holds the second, and `OWLERY_BASE` names the third.

### Done when 5: the AgenticSeal plugin, read

- **`Automation`: the plugin does not lead a session to ask it on its own.** Its Question 2 asks it as box 1, and only under `manual`. `complete` writes `yes`, and `agentic` leaves the row to the orchestrator.
- **The branch: the plugin can lead a session to put it beside the routing question.** *Orchestrator: how the work is routed* opens a paragraph with "Which branch the pull request lands on is decided with the routing question." The sentence names no party that decides, so a session that reads it alone can put the base as a question at the start. The paragraph's later sentences give the choice to the orchestrator ("The release branch is the default. The orchestrator takes `main` when …"). This is the class #220 holds: a question at the start whose answer the route or the tree already gives. The orchestrator files it in AgenticSeal by `docs/roadmap.md` *Releases and the tracker*, and the Owlery side changes nothing because of it.

## Scope

### In

1. **One list of the route's words in the code.** `shared/protocol.ts` takes `ROUTE_OPTIONS`, moved from `renderer/view.ts` unchanged, and `DESTINATION_LABELS` for "Open the pull request" and "Stop at the branch" (*Data & interfaces*). `renderer/view.ts#routeFields`, every other reader of `ROUTE_OPTIONS` in the renderer, and `chain.ts#ROUTES`, `#DESTINATIONS` read their labels from there. The merge's label, built with the base, stays in `view.ts` and in `chain.ts` as it is.
2. **The chain command's `choose-route`.** A new subcommand, `chain-command.ts#chooseRoute`, before `start` in `SUBCOMMANDS` and `USAGE`, apart from #51's `route <answer-file>`, which records the orchestrator's judgment of a route left to it. With no option it prints the route that stands, read from a `routing.md` that names the branch, then from `OWLERY_ROUTE`, then from the daemon's answer on the turn socket, or, where none stands, the pane's question in `AskUserQuestion`'s input shape, built by `chain.ts#routeQuestions` from `ROUTE_OPTIONS` and `DESTINATION_LABELS` (*Data & interfaces*). With `--answer <label>`, given once for each label the person chose, it reads the labels the person chose, tells the daemon to keep the route, and prints the route kept, with the direct head's sentence (`pane-chain.ts#directHead`) where the route is direct. It refuses where no daemon answers, before it prints any question, and passes on the daemon's refusals unchanged. It runs in a worktree whose HEAD names no branch, since it writes no record.
3. **The daemon stores a pane's answer as the work item's route, as it stores the form's.** `turn-socket.ts` reads two more first lines, `route` and `keep-route`, and answers each with one line (*Data & interfaces*). `TurnServer.listen` takes a handler of them beside `told`, and `main.ts` passes `Daemon#routeAsked` and `Daemon#routeKept`. `routeAsked` gives the stored route of the work item whose worktree is the folder. `routeKept` stores the answer in `StoredWorkItem.route` through `RepositoryStore#answerRoute`, with the daemon's clock and `in: "pane"`, for every route, the direct one among them, and sends the inbox to every client, so `WorkItem.route` carries it before any routing stands (#222 reads it there). It refuses, with the sentences of *Data & interfaces*, a folder that is no work item's worktree, a work item that already stores a route, a choice `isRouteChoice` refuses, and the merge destination. `answerRoute` refuses the merge destination as well, so no caller of the store keeps a merge from a pane. `StoredRoute` gains `in`, and `Daemon#paneRoute` passes it, so `OWLERY_ROUTE` names it (`hooks.ts#paneCommands`), and a pane started later carries the route, or the direct head for the direct route.
4. **`start` and `ask` read the route the daemon stores.** `start` reads `OWLERY_ROUTE`, and where that names none, the daemon's stored route, through one reader with `choose-route` (`chain-command.ts#routeStanding`). It refuses the direct route from either, and with neither it writes today's text. `RouteAnswer` gains `in`, which `routeAnswerOf` reads from the variable's optional field, and `routingText` writes the pane's line and *Why this way* for it (*Data & interfaces*). `ask` reads the route through the same reader where no directory or more than one names the branch, and where HEAD names no branch: under a route left to the orchestrator it refuses as under `Automation` `yes`, with the sentence of *Data & interfaces* that says where the question's row goes before `start`. It lets the route question itself through, since no route stands while it is put.
5. **The documents (both editions).** `docs/iadd.md` *A work item's route*: the first paragraph says the person chooses the route in the form when the work item is made, or, for a work item that stores none, in its Claude Code pane before the pane's first edit, once, with the same routes and no merge, and that Owlery stores that answer as it stores the form's. The merge's row says "by the person alone, in the form". Its last `check:` line names `apps/desktop/test/role-bundle.test.ts` beside the files it names. `docs/architecture.md`: the pane's paragraph gives the head's fourth thing; the chain command's paragraph names `choose-route`, the daemon's answer `start` reads, and the route lines of the turn socket; the paragraph of `Automation` `yes` says what `ask` reads where no directory names the branch. `docs/product.md` *Foundation*, the route's paragraph, adds the pane's question in one sentence. Each new sentence avoids every sentence *Removes* names.
6. **The session is told.** `pane-chain.ts#paneHead` gains one paragraph after the one that names the bundle's document (*Data & interfaces* *The head's fourth paragraph*). `role-bundle/skills/inspection/SKILL.md` gains the section *The route, before the first edit* after its opening, and its description names that use; the row `start` of *The loop* and the paragraph opening "`start` writes that row" of *A run under `Automation` `yes`* change as *Removes* rows 3 and 4 say. The bundle states no route, label or hint: `choose-route` prints them.
7. **Cases hold each route in a pane**, as *User scenarios & acceptance* lists, each shown red as contract rule 15 asks.
8. **Done when 5 is the orchestrator's to close.** The orchestrator files the branch finding of *Done when 5: the AgenticSeal plugin, read* in AgenticSeal. No phase of this work builds it.

### Out, and why

- **"Merge into <base>" in a pane.** `docs/product.md` (#372) grants the merge only from the form, since any session on the branch can relay what a pane keeps. The pane's question says so in its words.
- **The orchestrator's judgment of a route left to it (#51), the batch (#53), the approval line's places (#222), a control that changes a route (#393) and a direct work item that outgrew a small change (#392).** Each reads `StoredWorkItem.route` or `WorkItem.route`, which a pane's answer now fills as the form's does, and holds its own build.
- **A later question under the routes the person chose (#363).** Under the whole Owl Chain, the inspection alone and the review alone, a pane's session still asks the person in the pane, as the re-triage leaves it.
- **Starting the current pane again on the direct head.** The session that answered is told the direct sentence by `choose-route`, and the next start carries the head (*What the daemon could do beyond the issue*).
- **The AgenticSeal plugin's own route question in the same pane.** Where the person enables the plugin, a session in a repository on the Owl Chain loads both, so the plugin's routing question can stand beside this one. Owlery reads none of the person's plugins (#322's changelog: "The chain choice is gone"), so this work changes nothing for it. `frame/questions.md` Q2 holds it for the person.
- **The `Planning` and `Implementation` rows.** They stay `the session`, as #372 writes them, since the bundle holds no framer and no crafter stage.

### Kept lines

| Kind | Where | Why it stays |
|---|---|---|
| The route's labels and hints, in their one home | `apps/desktop/src/shared/protocol.ts#ROUTE_OPTIONS`, the five lines `frame/keep-1.txt` holds | The renderer, `chain.ts` and `routeQuestions` read the list there, so each label stands once in the code. Four of the lines are `view.ts`'s at `cd4d93e5`, moved unchanged. The line of `left` holds the hint #51 rewrote (`cad8c3c3`), "The orchestrator chooses the whole chain or the inspection only from the issue, the change and this repository's earlier work, and writes why.", in place of `view.ts`'s at `cd4d93e5`, and came into this branch with #51's merge (`1f0b1117`). |

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. The words stand once | Given the source tree, when the search of phase 1 runs, then it prints the five lines of `shared/protocol.ts` alone. The form offers the same labels and hints as before, and `chain.ts` writes the same words in *Why this way*. | phase 1's search with `frame/keep-1.txt`; `apps/desktop/test/view.test.ts`; `apps/desktop/test/work-item-form.test.ts` (built app) |
| 2. A pane with no route is asked it from that list | Given a worktree with no routing, no `OWLERY_ROUTE` and a daemon that stores no route, when the session runs `choose-route`, then it prints `"step":"choose-route"`, `stands: null`, the `ask` call with "Route" and "Done", and the `apart` call, each label one of `ROUTE_OPTIONS`' or `DESTINATION_LABELS`', with no merge. Given the same in a worktree whose HEAD names no branch, the same. | `apps/desktop/test/chain-command.test.ts`, with a `TurnServer` that answers for the daemon; `apps/desktop/test/chain.test.ts` for `routeQuestions` |
| 3. A pane whose route stands is asked nothing | Given a routing that names the branch, or an `OWLERY_ROUTE`, or a route the daemon stores, when the session runs `choose-route`, then it prints the route with its `from` and no question. | `apps/desktop/test/chain-command.test.ts` |
| 4. A pane's answer is stored as the work item's route | Given no route, when the session runs `choose-route --answer "Inspection only" --answer "Stop at the branch"`, then the daemon stores `{ route: "inspection", destination: "stop", in: "pane" }` in `StoredWorkItem.route` with its clock, the inbox sends the work item with `WorkItem.route` naming that route, and a pane started later holds `OWLERY_ROUTE` with `"in":"pane"`. Given `--answer "Direct, no records"`, the store holds the direct route, the inbox sends `WorkItem.route` `{ route: "direct", destination: null }` with no routing on the branch, the route printed holds the direct head's sentence, and a pane started later carries the direct head and no bundle. Given `--answer "Review only"` alone, the destination stored is `stop`. Given the group's label with no label of `apart`, an unknown label, two route labels, or no daemon, `choose-route` refuses with its sentence and nothing is stored. Given the group's label beside a label of `apart`, `choose-route` reads it as no label. | `apps/desktop/test/chain-command.test.ts`; `apps/desktop/test/daemon-work-items.test.ts` for `routeAsked`, `routeKept` and the inbox; `apps/desktop/test/repositories.test.ts` for `answerRoute` and the store's `in`; `apps/desktop/test/hooks.test.ts` for the variable |
| 5. The daemon refuses what a pane may not store | Given a folder of no work item, a work item that stores a route, a choice `isRouteChoice` refuses, or the merge destination, when `routeKept` is asked, then it refuses with the sentence of *Data & interfaces* and stores nothing; `answerRoute` given the merge destination keeps nothing either, so `owesMerge` reads no merge from a pane. | `apps/desktop/test/daemon-work-items.test.ts`; `apps/desktop/test/repositories.test.ts` |
| 6. `start` writes the pane's route | Given a route the daemon stores from a pane and no `OWLERY_ROUTE`, when the session runs `start` after the build, then `routing.md` holds the route's rows, `Answered <date> by the person, in a Claude Code pane of Owlery.` and the pane's *Why this way*. Given a route left to the orchestrator from a pane, `Automation` `yes` and its own line. Given the direct route stored, `start` refuses with #372's sentence. Given no daemon and no variable, `start` writes today's text. | `apps/desktop/test/chain-command.test.ts`; `apps/desktop/test/chain.test.ts` for `routingText` and `routeAnswerOf` |
| 7. Each route runs in a pane | Given each of the four routes that make records, answered in a pane, when the session runs `start` and then `owed` through the stages, then `owed` follows the route as #372's cases hold it for a form's answer: the inspection alone owes the gate at round 0, and the review alone ends at `reviewed`. | `apps/desktop/test/chain-command.test.ts`, one case per route on the pane's answer |
| 8. No question holds a run left to the orchestrator | Given a route left to the orchestrator stored from a pane, no routing yet and a worktree whose HEAD names no branch, when an `AskUserQuestion` call reaches `ask`, then it exits 2 with the sentence that says the row goes into `frame/questions.md` once `start` has made the directory, and lets through a call one of whose questions opens `No default can be taken: `. Given no route stored, the call goes through. | `apps/desktop/test/chain-command.test.ts` |
| 9. The session is told to ask the route and nothing else | Given the pane's head and the bundle's `skills/inspection/SKILL.md`, when they are read, then the head holds the fourth paragraph of *Data & interfaces*, and the skill's section *The route, before the first edit* says to run `choose-route` before the first edit, to put the printed calls unchanged, to pass the labels the person chose and no other, to ask nothing where a route stands, and to ask no `Automation`, branch or base; and the skill holds none of the sentences *Removes* rows 3 and 4 name. | `apps/desktop/test/pane-chain.test.ts`; `apps/desktop/test/role-bundle.test.ts` (built app) |
| 10. A real pane asks the route before its first edit | Given the built app and a work item that stores no route, when a person hands the pane's session work, then the session puts the route question before its first edit and no other question at the start. | unverified: `frame/questions.md` Q3, answered by the orchestrator in the built app or by #57 |
| 11. The documents hold | Given the changed documents, when the documents' leg runs, then every twin holds as many `#` and `\|` lines. | `node scripts/documents-check.mjs` from the repository's top |

## Data & interfaces

### The words, in `shared/protocol.ts`

```ts
// Moved unchanged from renderer/view.ts; the five lines of frame/keep-1.txt, whose line of `left` holds #51's hint (*Kept lines*).
export const ROUTE_OPTIONS: readonly { value: RouteName; label: string; hint: string }[];
// The labels of the two destinations whose words take no base.
export const DESTINATION_LABELS: Readonly<Record<"pull-request" | "stop", string>> = { "pull-request": "Open the pull request", stop: "Stop at the branch" };
```

### The pane's question (`chain.ts#routeQuestions`)

`AskUserQuestion` takes two to four options a question, so the five routes stand in two calls. The first call holds two questions. The second is put only where the person chose the group's option. Each option's `label` and `description` come from `ROUTE_OPTIONS` and `DESTINATION_LABELS`, except the group's option and the two destination descriptions, which are the pane's own.

| Call | `header` | `question` | Options, in order |
|---|---|---|---|
| `ask`, first | `Route` | Which route does this work take? | "Whole Owl Chain", "Leave it to the orchestrator", "Inspection only", each with its hint; "Review only, or direct", described "A route outside IADD, which you alone choose: review rounds with no inspection, or one agent with no records. The next question chooses one." |
| `ask`, second | `Done` | Where does the run end? Owlery merges a pull request only where the "New work item" form chose it, so this pane offers no merge. The answer is not read under "Review only", which stops at the branch, or under "Direct, no records". | "Open the pull request", described "This session opens the pull request once the inspection is cleared."; "Stop at the branch", described "The branch stays where the chain leaves it." |
| `apart` | `Route` | Which route outside IADD does this work take? | "Review only" and "Direct, no records", each with its hint |

Every question has `multiSelect: false`. The group's words are `frame/questions.md` Q1's default.

### What `choose-route` prints

```ts
type Stands = { route: RouteName; destination: DestinationChoice | null; from: "routing" | "form" | "pane" };
// choose-route, nothing stands:   {"step":"choose-route","stands":null,"ask":{"questions":[…]},"apart":{"questions":[…]}}
// choose-route, a route stands:   {"step":"choose-route","stands":Stands}
// choose-route --answer …:        {"step":"choose-route","stands":Stands,"direct"?:string}   // `direct`: directHead()'s sentence, `pane-chain.ts#DIRECT_SAYS`, for the direct route alone
```

A routing that names the branch gives `from: "routing"`, read through `decision-record.ts#routeRows`, and holds over the rest; where its `route` block leaves the route to the orchestrator and holds no judgment yet, the route is `left`. `--answer` takes a route's label once and a destination's label at most once, in either order. The group's label "Review only, or direct" passed beside a label of `apart` is read as no label, and passed without one it is refused. "Review only" takes no destination, and the store holds `stop`. "Direct, no records" takes none, and the store holds `null`. A route of the first three with no destination's label takes "Open the pull request", the form's default. `choose-route --answer` refuses where a route stands.

### The turn socket's route lines

```ts
type RouteLine = { is: "route"; folder: string } | { is: "keep-route"; folder: string; route: unknown; destination: unknown }; // the socket passes the values unread, and `routeKept` refuses a choice that does not read
type RouteReply = { is: "route"; stands: (RouteChoice & { answered: string; in: "form" | "pane" }) | null } | { is: "refused"; why: string };
// TurnServer.listen(socketPath, giver, told, routes?: RouteKeeper), where RouteKeeper is { asked(folder: string): RouteReply; kept(line: Extract<RouteLine, { is: "keep-route" }>): RouteReply }
```

A server given no `routes` answers each route line with `{ is: "refused", why }` naming that no daemon keeps routes there. The chain command reads a socket that does not answer as no daemon.

### The store and the variable

```ts
// StoredRoute: RouteChoice & { answeredAt: number; in?: "pane" }   // absent: the form's, and every store an earlier build wrote
// RepositoryStore#answerRoute(id: number, choice: RouteChoice, at: "pane"): boolean   // false where the work item stores a route, or where the choice is the merge
// RouteAnswer gains: in?: "pane", absent for the form's answer, as StoredRoute has it
// OWLERY_ROUTE: {"route":"inspection","destination":"stop","answered":"2026-11-29","in":"pane"}   // "in" absent reads as "form"
```

`WorkItem.route` keeps #372's reading: the routing at the head where a directory names the branch, and the stored route before it, which a pane's answer now fills. The store writes `in` only where it is `pane`, so a store an earlier build reads keeps its shape.

### The sentences

| Where | Sentence |
|---|---|
| `routingText`, the answered line of a pane's answer | `Answered <date> by the person, in a Claude Code pane of Owlery.` |
| the same, a route left to the orchestrator in a pane | `Answered <date> by the person, who left the route to the orchestrator in a Claude Code pane of Owlery.` |
| `routingText`, *Why this way* of a pane's answer | `The person chose the route "<words>" and "<words>" in a Claude Code pane of Owlery, before its first edit. The person's own session plans and builds the work.`, with #372's sentence on `Automation` after it where one was given. A route left to the orchestrator keeps the sentences #51 writes for it (`cad8c3c3`), with "in a Claude Code pane of Owlery" after "left the route to the orchestrator". |
| `choose-route`, no daemon | `No daemon of Owlery answers on this pane's socket, so a route answered here would be kept nowhere. Ask the person nothing of the route: \`start\` then writes the whole Owl Chain, as for a work item made before routes were offered.` |
| `choose-route --answer`, the group's label with no label of `apart` | `"Review only, or direct" names two routes. Put the call \`apart\` names, and pass the label the person chose there.` |
| `choose-route --answer`, a label it did not print | `"<label>" is none of the labels \`choose-route\` printed: <each label it printed, in double quotes>. Pass the label the person chose, as it was printed.` |
| `routeKept`, no work item | `<folder> is the worktree of no work item Owlery keeps, so no route is kept for it.` |
| `routeKept`, a route stands | `The work item's route stands: "<words>". A later change is an edit of its routing.md, which the next step owed follows.` |
| `routeKept`, the merge | `Owlery merges a pull request only where the person chose it in the "New work item" form, so a pane keeps no merge.` |
| `routeKept`, a choice that does not read | `<the choice as JSON> names no route of a work item, so no route is kept.` |
| `ask`, a route left to the orchestrator before `start` | `The person left this work item's route to the orchestrator, so this run does not stop for a question. Go on with the question's default, and once \`start\` has made the work item's directory, write the question with that default as a row of its frame/questions.md. Where no default can be taken, ask again with the question opening \`No default can be taken: \` and the reason after those words.` |

### The head's fourth paragraph

"Before its first edit of the work a person hands it, this session runs `\"$OWLERY_CHAIN\" choose-route` and does what the section *The route, before the first edit* of that document says. It asks nothing else at the start: not whether the run stops for a question, which the route decides, not the branch, which is the worktree's, and not the base, which `OWLERY_BASE` names."

## Rule changes

- nothing
  why: this work item's subject includes the policy root's own text, as #372's did. `docs/iadd.md` *A work item's route*, the paragraphs of `docs/architecture.md` that open **A Claude Code pane carries the Owl Chain**, **In a pane the session runs each stage** and **Under `Automation` `yes` a pane's session does not stop its run with a question**, and the route's paragraph of `docs/product.md` *Foundation* each state what the pane, the chain command and the hook do, beside the `check:` lines of the cases that hold it, and #222, #51 and #53 read *A work item's route* as a section that stands. So this work writes each sentence it changes into both editions in its pull request, as *Scope* item 5 states, and leaves none to the settle.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The route labels as `words` of `ROUTES`, and the destination labels as `words` of `DESTINATIONS` but the merge's | `apps/desktop/src/daemon/chain.ts#ROUTES`, `#DESTINATIONS` | `shared/protocol.ts#ROUTE_OPTIONS` and `#DESTINATION_LABELS` (*Scope* item 1) |
| `ROUTE_OPTIONS`, and the inline labels "Open the pull request" and "Stop at the branch" | `apps/desktop/src/renderer/view.ts#ROUTE_OPTIONS`, `#routeFields` | the same constants, which `view.ts` imports (*Scope* item 1) |
| "*A run under `Automation` `yes`* below says when it takes `--automation`." | `apps/desktop/role-bundle/skills/inspection/SKILL.md` *The loop*, the row `start` | the row says that `start` writes the route that stands, with `Automation` from the route (*Scope* item 6) |
| "`start` writes that row. Pass `--automation yes` where the person said in this run that it goes on without stopping for questions, and `--automation no` where the person said that it stops for them. Pass neither where the person said nothing of it, and the routing then holds no such row." | `apps/desktop/role-bundle/skills/inspection/SKILL.md` *A run under `Automation` `yes`* | a paragraph that says the route writes the row, that the session asks no question of it, and that `--automation` stands only for what the person said in this run without being asked (*Scope* item 6). The three answers of the 2026-11-25 question match this sentence's three cases |
| "It says three things and no rule" | `apps/desktop/src/daemon/pane-chain.ts#paneHead`, its docstring; `docs/architecture.md`, the paragraph opening **A Claude Code pane carries the Owl Chain**, "The head says three things and no rule", both editions | four things: the head's fourth paragraph says when the route is asked and what is not asked (*Scope* items 5 and 6) |
| "Nothing changes it after the creation." | `apps/desktop/src/daemon/repositories.ts#StoredWorkItem.route`, its docstring | a pane's answer sets it once where the creation carried none, and nothing changes it after that (*Scope* item 3) |
| "lets every call through … where no directory or more than one names the branch" | `apps/desktop/src/daemon/chain-command.ts#ask`, its docstring; `docs/architecture.md`, the paragraph opening **Under `Automation` `yes`**, "It lets every call through where no directory names the branch or two do", both editions | the route stored for the work item decides there (*Scope* item 4) |
| "The person chooses both in the "New work item" form, once, when the work item is made" | `docs/iadd.md` *A work item's route*, both editions | the sentence of *Scope* item 5 |
| "says the three things a pane's session is told" | `apps/desktop/test/pane-chain.test.ts`, the first case of `paneHead` | the case names the fourth and pins its text |

This work adds a subcommand, two lines of the turn socket, a field of the stored route and a reading of `ask`. What it takes out in return: the label lists the window and `chain.ts` each held, and the bundle's sentence that offered `Automation` as three answers to collect. The subcommand gives the pane the list #372 kept in the window alone. The socket's lines ride the connection `start`, `gate` and `run` already open, and the store's field is the one #372 stores the form's answer in, so no second home of a route stands. No mark records a blocked step.

## What the daemon could do beyond the issue

- **Offer the route in the window to a work item that stores none.** The daemon knows each such work item, and the view could show the form's two fields until the pane or the window answers. An issue, beside #393.
- **Say on the line that a pane waits for the route.** The daemon reads each `route` ask, so the line could say "Waiting for your route in the pane" until the answer is stored. #56 holds the line's states: an issue.
- **Start the pane again on the direct head.** Where a pane stores the direct route, the daemon could offer to start its session again without the bundle. An issue.
- **Count the routes people choose, by where they chose them.** The store now says whether the form or a pane answered, which #51's judgment can weigh. An issue for #51.
- **Tell the person where two products ask the route in one pane.** The daemon cannot see a pane's plugins without reading the person's settings, which #322 removed. `frame/questions.md` Q2.

This work takes none of them: each is a screen, a state or a judgment beyond the pane's question.

Framed 2026-11-29 by framer, before the build.
