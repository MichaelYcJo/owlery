# Design: the daemon holds every subject in one class (issue #532, the daemon root's part)

## Grounding

The tree as read at `39d33ea2`. The branch's own commit above it adds this work item's `routing.md` and no other path (executed: `git diff --stat 39d33ea2 HEAD`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers* | Each test file the split makes names its layer on its first line, the lightest its cases need (*Scope* item 7). |
| `docs/testing.md` *One world per file* | A file the split makes builds each world it starts from once, so a group that moves takes its world's build with it (*Scope* item 7). |
| `docs/testing.md` *The budget*, "No file is split to pass its budget" | The split is made for the files' size and promises no time. *Operational impact* of `frame/plan.md` states what it adds to the sum. |
| `docs/testing.md` *The runs of a work item* | What a phase runs: the files `Tests reading paths` lists for its change, the typecheck once, and the built-app files in one batch where it changed `apps/desktop/src/` (the *Verified by* cells of `frame/plan.md`). |
| The `check:` lines of `docs/architecture.md`, `docs/product.md`, `docs/iadd.md`, `docs/testing.md` and their Korean editions | They name the four test files this work splits, so the four paths stay files of the tree (`frame/plan.md` *Alternatives considered*, row A7), and their re-pointing is out of this work (*Scope*, out). |

Facts the scope, the decisions and the order of the phases stand on:

| # | Fact | Label and source |
|---|---|---|
| G1 | `apps/desktop/src/daemon/daemon.ts` holds 7,204 lines, of which one class, `Daemon`, holds lines 758 to 7199. Every message a client sends after its hello reaches one method of that class, which is one `switch` over the message's `type` with a `default` arm that answers a kind the daemon does not know with an `error` carrying `unknown: true`. | read: the file; executed: `wc -l`, and `awk` over the class for its `case` lines |
| G2 | The class's fields and methods fall into subjects whose crossings are narrow. Of the class's fields, most are read by the methods of one region of the file alone (the accounts' adds and refreshes, the word's tries and timers, the watch's due times, the gate's outputs, the machine's hold). The fields several regions read are the store, the panes' and the role sessions' maps, the clients, the chains under way, the branch reads, the signal of the daemon's end and the mark that it closed. The calls that cross regions most are the send to one client, the broadcast of the inbox, the reason nothing runs in a work item, and the queue of changes. | executed: `test_tmp_coupling.py` under this work item's scratch directory, which counts `this.<field>` and `this.<method>` by region of the file |
| G3 | The files that import from `apps/desktop/src/daemon/daemon.ts`: under `src`, `daemon/main.ts` (the class), and `daemon/hooks.ts` and `daemon/pane-chain.ts` (the types `PaneCommand` and `PaneStart`); under `test`, the four files of this work, the helpers `daemon-run.ts`, `chain-run.ts`, `cut-daemon.ts` and `interrupted-turn.ts`, and `accounts.test.ts`, `role-session.test.ts`, `chain-pull-request.test.ts` and `gate.test.ts`. Beside `Daemon` and `DaemonOptions`, a test file outside this work imports `REFRESH_PROMPT` (`accounts.test.ts`) and `HEADLESS_LIMIT_MS` (`role-session.test.ts`). | executed: `git grep -n -P 'from "(\.\./src/daemon\|\.)/daemon"' -- apps/desktop` |
| G4 | The members `Daemon` declares public are its constructor and `listen`, `address`, `agentEvent`, `decided`, `close`, `stopCounts`, `turnGiver`, `stageTold`, `routeAsked`, `routeKept`, `startRoleSession` and `startChain`. `daemon/main.ts` calls `listen`, `close`, `stopCounts`, `turnGiver`, `stageTold`, `routeAsked`, `routeKept` and `agentEvent`. G5 lists the private members that cases reach. | read: `apps/desktop/src/daemon/daemon.ts`, `apps/desktop/src/daemon/main.ts` |
| G5 | Cases reach members that `Daemon` declares private, each under its own name on the instance. Through a cast to an object type: `headless`, of whose entry cases read `named` and `info` (`apps/desktop/test/daemon.test.ts`); `startRequest`, which a case calls (`apps/desktop/test/chain-handover.test.ts`); and `changing` and `branchReads`, of which a case compares the first by identity with an earlier read of it and reads the second's `size` (`apps/desktop/test/chain.test.ts`). By a bracket, which the typecheck holds to a member the class declares: `clients`, whose `size` a case reads, and `readingCommits`, which it awaits (`apps/desktop/test/daemon-inbox.test.ts`). The suite's `spyOn` calls name no member of `Daemon`. | executed, at `39d33ea2` over `apps/desktop/test`: a `git grep -P` for a cast to an object type or a bracket that names a private member, with the members listed from the class's own declarations, and a `git grep` for `spyOn` and `Daemon.prototype` |
| G6 | The four test files each open with `// layer: pty`, and each starts a `Daemon` through `apps/desktop/test/daemon-run.ts` or `chain-run.ts` and speaks to it over its socket. Two top-level groups stand past 1,000 lines by themselves: "headless sessions" of `daemon.test.ts` and "the inbox" of `daemon-inbox.test.ts`. | executed: `head -1`, `grep -nE '^\s*describe'` over the four files |
| G7 | Nothing lists the daemon's source files or the suite's test files by name: `apps/desktop/build.mjs` bundles the daemon from the entry `src/daemon/main.ts`, `apps/desktop/tsconfig.json` includes the folders `src` and `test`, the suite's configuration places a test file by its layer line, and `scripts/suite-reads.mjs` names none of the four files. | read: those four files |
| G8 | Comments across `apps/desktop/src` and `apps/desktop/test` cite units of the class as `Daemon#<member>`, in files of this work and in files the other parts of #532 move (`chain.ts`, `chain-command.ts`, `stage-records.ts`, `shared/protocol.ts`, `renderer/view.ts`, `chain.test.ts`, `role-session.test.ts`, `view.test.ts`). Under `docs/`, `docs/architecture.md` and `docs/architecture.ko.md` cite `Daemon#judgeRoute` and `Daemon#startChain`, each in a paragraph of the section *Code runs the order, the orchestrator judges*, in the Korean edition *순서는 코드가, 판단은 orchestrator가*. The documents name a unit of the class in no other form: they hold no citation of `daemon.ts`, and `docs/testing.md` and its Korean edition name the class alone. | executed, at `39d33ea2`: `git grep -nE 'Daemon#[A-Za-z]+' 39d33ea2 -- . ':!agentory/threads'`, and over `docs` alone `git grep -nE 'daemon\.ts' 39d33ea2 -- docs` and ``git grep -noE '`Daemon[`.#][^ ]*' 39d33ea2 -- docs`` |
| G9 | The search of *Scope* item 4, `git grep --no-color --no-line-number -P 'from "\./daemon"' -- apps/desktop/src ':!apps/desktop/src/daemon/main.ts'`, run from the repository's top, prints the import lines of `hooks.ts` and `pane-chain.ts` and exits 0. Both lines are the ones item 4 changes, and the design keeps no line of it. | executed, at the branch's head over `39d33ea2` |
| G10 | The launcher passes a reporter's words through to vitest: `apps/desktop/package.json` runs it with `--reporter=default`, and `docs/testing.md` *The budget* says a run given `--reporter` replaces the suite's own reporter. | read: both files |
| G11 | On 2026-12-01 the branch of #558 held its frame at `f560cda6`, whose *Overlap with the release* has this work merge before it. The branch of each other part of #532 held its `routing.md` alone. | executed: `git ls-tree -r --name-only origin/<branch> -- agentory/threads` for each; read: `git show f560cda6:<its frame/plan.md>` |

## Scope

In:

1. **The root.** `apps/desktop/src/daemon/daemon.ts` holds `Daemon` and `DaemonOptions` and no other export. `Daemon` builds the stores and the subjects' parts, holds the state several subjects share, wires each part to what it needs, and keeps the members of H2, each of which hands its call to the subject that owns it, and the members of H4, each of which reads what its subject holds. It holds no subject's logic and stands at a few hundred lines.
2. **The table of handlers.** Each kind of message a client sends reaches its handler through one table (H1). The `switch` of G1 goes.
3. **The subject modules.** Each subject below stands in a module of its own, or in several where one would pass about 800 lines, with the handlers of its message kinds:
   - the clients' connection: the hello, the greeting and the lists it sends, the send to one client and to every client, and the idle exit;
   - the accounts: adding, naming and removing one, the default one, their sign-in, and the read of their usage;
   - the panes: a pane's start, its process, the change of a running pane's account, which ends that process and starts another, the setup of a new worktree, its session log, and the events and the state of its agent;
   - the role sessions: a session's start, its limit and its stop, its scratch folder and what it may write, the queue for a place, and the ledger's entries;
   - the machine: the caps, the measure of the agents' memory, the turns of the heavy commands, the reading of the machine, and keeping the Mac awake;
   - the record and the person's word: the decisions, the questions and the steps of a work item's record, the batch of a request's answers, and the commit of the person's words with its pass and its retries;
   - the route: the person's change of a work item's route and its commit, the models a routing names, and what the chain command asks and keeps of a route;
   - the repositories: adding, setting and removing one, its groups, and its records place;
   - the work items: a work item's creation, from issues and by hand-over among it, its rename, archive, restore and deletion, what a person sets on it, and what the lists say of it;
   - the reads from outside: the read of commits and of a branch;
   - the pull request: the stage that opens it, its watch, and the merge;
   - the chain's start: the start, the resume, a chain the daemon's end cut, the hold of a request's batch, and the write of a chain's state;
   - the chain's run: the loop over the steps the records owe, and each stage it runs;
   - the gate: the broad gate's stage, its stop, and its output.
   Within a subject, the sentences a person reads and the functions that read no state of the daemon stand apart from the module that acts on git, `gh`, processes and the store. A module receives the state it reads and writes and the other subjects' acts it calls by name (H3). No unit goes into a file another part of #532 moves.
4. **The two types `hooks.ts` and `pane-chain.ts` import** go to the panes' module, and no file under `apps/desktop/src` but `daemon/main.ts` imports from `./daemon` (G9).
5. **Every other name a file imports from `daemon.ts`** (G3) is imported from the module that holds it after the move, in whichever file holds the import at the head the phase builds on.
6. **A comment or a document that cites a unit of the class** (G8) cites the unit where it stands after the move, in the form `<file>#<unit>` the tree's other citations take. A citation of a member H2 keeps stays as it reads. A comment is rewritten by the phase that moves the unit. A document under `docs/` is re-pointed by an operation of `## Rule changes`, which the settle writes, and no phase of this work changes a file under `docs/` (`frame/plan.md` *Alternatives considered*, rows A19 to A21).
7. **The four test files** `apps/desktop/test/daemon.test.ts`, `daemon-work-items.test.ts`, `daemon-inbox.test.ts` and `daemon-word.test.ts` are split along the modules of item 3 their cases read. Each case keeps its body and its full name, the titles of the groups around it with its own. Each of the four paths stays a file, holding the cases of the subject its name says. A file the split makes is named for the module its cases read and opens with its layer line.

Out, with why:

- **Any change of behaviour**: a message, a sentence a person reads, a stored format, the order in which the daemon acts, a case's assertion. Scenario S1 holds it.
- **Taking judgment out of a method's body into a new pure function.** A method that mixes a judgment with an act moves whole, as an act. Rewriting its body is where a change of behaviour would hide, and the cases that reach it run the daemon end to end and were not written to hold each branch of it (`frame/plan.md` *Alternatives considered*, row A4).
- **The fields of `DaemonOptions`, `apps/desktop/src/shared/protocol.ts`, and the daemon's other modules**, beyond the import lines items 4 and 5 name. The other parts of #532 move them.
- **The test helpers** `daemon-run.ts`, `chain-run.ts`, `cut-daemon.ts` and `interrupted-turn.ts`, beyond their import lines and what item 7 moves into a helper. Each stood under 1,000 lines at `39d33ea2`.
- **The `check:` lines of the documents under `docs/`** that name the four test files. After the split a rule's case can stand in a file beside the one its line names. The other parts of #532 split test files that the same lines name beside these, so one hand re-points each line once, after those parts and this one have merged. This work keeps every such line naming a file (item 7) and changes none. A document's citation of a unit this work moves is not among them: it is item 6's.
- **The files under `apps/desktop/measurements/`** that name the four test files. Each names them in a dated measurement.
- **The case that fails a file past 1,000 lines, the notice past about 800, the policy section and the frame rule.** They are the part of #532 that finishes it.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1. Nothing a client or a person sees changes | Given the daemon before and after the work, when a client sends any message, a pane or a role session runs, a chain runs, the daemon closes or is cut, or a window of another build sends a kind this daemon does not know, then the daemon answers, stores and writes what it did before. | The suite's cases, unchanged in name and body (S2), pass: each phase's runs, and the broad gate. The case of `daemon.test.ts` that sends an unknown kind holds the `default` arm of G1. |
| S2. The suite holds the same cases | Given the four test files at the commit the first test phase starts from, when the split is done, then the full names vitest reports for the cases of the files that hold them are the same list, name for name, and every line of a case's body stands unchanged in one of those files. | The two lists of full names, taken with vitest's own JSON reporter (G10) before and after, compared as sorted text. The round reads the test phases' diff with `git diff --color-moved=dimmed-zebra`, where a line of a case's body that shows as added and not as moved is a finding. |
| S3. The root holds no subject's logic | Given `daemon.ts` after the work, then it holds what *Scope* item 1 names and nothing else, and stands at a few hundred lines. | The round reads the file. `wc -l apps/desktop/src/daemon/daemon.ts`. |
| S4. Each kind reaches its handler through one table | Given a kind `ClientMessage` names, when a client sends it, then the dispatch finds its handler in the table and no other path reaches a handler. A kind `ClientMessage` names that the table lacks fails the typecheck. | `pnpm run typecheck` in `apps/desktop`, shown red once with one entry of the table removed. The cases of the four files and the built-app files send their messages through the dispatch of a real daemon. |
| S5. A diff of one unit carries that unit's file | Given a module this work makes, when one line of one of its units changes, then the diff's function context is at most that module, and neither `daemon.ts`, nor a module of *Scope* item 3, nor a test file of item 7 stands past 1,000 lines. | `wc -l` over those files, read at the last phase's close; one run of `git diff --function-context` over a one-line edit that is not committed. |
| S6. No module reaches into `Daemon` | Given the modules of *Scope* item 3, then none imports the class, and none receives the daemon whole under any type. | The search of G9 prints no line and exits 1 at the close of the phase that delivers item 4. The round reads each module's signature against H3. |
| S7. A change of another work item lands in the moved code | Given a merge of the base that changes `daemon.ts` or one of the four test files after its content moved, when the build takes the merge, then the change stands in the module or the test file that holds the unit, and the cases the merge brought are among the list of S2. | The phase that takes the merge names in its record each hunk it ported and where. The typecheck fails on an import the merge left pointing at a name that moved. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The table of handlers.** One exported table maps each `type` of `ClientMessage` to one handler. A handler receives the client's socket and the message narrowed to its kind. The dispatch looks the message's `type` up, calls the handler inside the socket's message event, awaits nothing and catches nothing, and answers a `type` the table lacks as the `default` arm of G1 does. Until the phase that removes the `switch`, a kind whose subject has not moved falls from the table to the `switch`; from that phase on the table's type names every kind of `ClientMessage`, so a kind with no handler fails the typecheck. | each later phase, which adds its subject's handlers; the frame of a later work item that adds a kind; the part of #532 that writes the policy section |
| H2 | **`Daemon`'s members that code outside it calls**: its constructor with one `DaemonOptions`, and `listen`, `address`, `agentEvent`, `decided`, `close`, `stopCounts`, `turnGiver`, `stageTold`, `routeAsked`, `routeKept`, `startRoleSession` and `startChain`, each with the arguments and the result it has at `39d33ea2`. `close` ends the subjects' work in the order the class ends it at `39d33ea2`. | `apps/desktop/src/daemon/main.ts`; the suite's helpers and cases, in this work's files and the other parts' |
| H3 | **How a subject receives what it uses.** A subject's module declares, in its own file, the state it reads and writes and each act of another subject it calls, each by name. The root builds the subject and passes them. A module never receives the `Daemon` instance, nor one object that carries the daemon's state whole. State one subject alone uses stands in that subject's module, a store among it. A store that several subjects read is state they share: the root builds it and passes it by name, and no subject builds it. The account store is one, which the accounts, the panes and the role sessions read. What the root's constructor did for one subject at the daemon's start stands in that subject's constructor, and the root builds the subject at the place those lines stood, so the start keeps its order. The form the first phase gives this, a class or a function that closes over what it was given, is the form every later phase takes. | each later phase; the round, for S6 |
| H4 | **Each member of G5 stays readable on the `Daemon` instance under its name, whichever module holds what it names.** `headless` is a `Map` from a role session's id to an entry that holds `named` and `info`. `clients` is a collection whose `size` is the number of clients connected. `readingCommits` is the promise of the read of commits under way, or undefined. `changing` is the tail of the queue of changes, a promise of its own after each step queued. `branchReads` is the `Set` of the branch reads under way. `startRequest` is callable with a request's id and starts the request as it does at `39d33ea2`. A read gives the value of that moment, so a member whose value is replaced is read through its subject at each read and is not copied when a part is built. `clients` and `readingCommits` stay members the class declares, since the typecheck refuses a bracket that names none. The typecheck reads no cast, so the run of its case alone holds each of the other four. | the cases of G5, in `daemon.test.ts` and `daemon-inbox.test.ts` and in the files that hold the cases of `chain.test.ts` and `chain-handover.test.ts` once the chain's part of #532 has split those two; the phase that moves what a member names |

## What the daemon could do beyond the issue

- **Say which subject a change reads.** Once each subject is a module, the daemon can name in a stage's prompt the modules a work item's diff touches and the test files that read them, from the listing `Tests reading paths` already gives, so a role session opens one subject and not the daemon.
- **Time and count each kind of message.** The table is the one place every message passes, so a wrapper there could keep, per kind, how often it came and how long its handler took, and the machine's view could show a slow kind. It changes what the daemon stores, so it is not this work's.
- **Tell a window which kinds it knows.** The table's keys are the list of kinds this daemon answers. Sent with `ready`, the list would let a window of a later build hide what an older daemon cannot do, where today it learns of each kind by the refusal of G1.
- **Name a file that grew at the stage that grew it.** The daemon sees each stage's commit, so it could put on the approval line the files a stage took past about 800 lines, before the gate's notice.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: as a run of the chain that runs that one stage and rests (`Daemon#judgeRoute`)
  to: as a run of the chain that runs that one stage and rests (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`)
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 만든 직후 그 한 단계만 돌리고 쉬는 체인 실행으로 판단을 내립니다(`Daemon#judgeRoute`).
  to: 만든 직후 그 한 단계만 돌리고 쉬는 체인 실행으로 판단을 내립니다(`daemon-chain-start.ts#ChainStartSubject.judgeRoute`).

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The `switch` over a client message's `type` | `apps/desktop/src/daemon/daemon.ts#Daemon.handle` | The table of H1 holds each arm as a handler in its subject's module, and the dispatch keeps the `default` arm's answer. |
| The exports of `daemon.ts` other than `Daemon` and `DaemonOptions` | `apps/desktop/src/daemon/daemon.ts#DIRECT_NO_CHAIN`, `#BATCH_WAITS`, `#HEADLESS_LIMIT_MS`, `#REFRESH_LIMIT_MS`, `#REFRESH_PROMPT`, `#HEADLESS_KEPT`, `#COMMIT_CLOSE_WAIT_MS`, `#WORD_PASS_MS`, `#WORD_RETRY_MS`, `#WORD_RETRY_MAX_MS`, `#PaneCommand`, `#PaneStart` | Each stands in its subject's module, with the same name and value (*Scope* items 4 and 5). |

Framed 2026-12-01 by framer, before the build.
