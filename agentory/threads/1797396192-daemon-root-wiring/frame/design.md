# Design: the daemon root's wiring, cut where its subjects group (#1345)

## Grounding

The tree as read at `3ed0c3483`. The work item's branch adds only its `routing.md` to it (executed: `git diff --stat 3ed0c3483 HEAD`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Overall layout*, the rule opening **Each subject of the code stands in a module of its own** | The root wires and does no subject's work, and a subject's module reaches into no field of the root. The cut keeps both, and `## Rule changes` adds where a subject's wiring stands (*Scope* item 5). The builders and the record are new subjects, so each takes a module of its own (*Scope* items 1 and 2). |
| `docs/architecture.md` *Overall layout*, the rule opening **No file under `apps/desktop/src` or `apps/desktop/test` holds more than 1,000 lines** | The bound the root stands at (G2), and the bound each new module stands under (row *Sizes* of *User scenarios & acceptance*). |
| `docs/testing.md` *The runs of a work item* | The runs of the phase's *Verified by* cell: the files the listing prints, the built-app files since the change touches what the built app bundles, and the typecheck once. |
| `CLAUDE.md` *Work items across sessions and machines*, the rule opening **A unit of work stays small enough to finish, check and merge before what it stands on moves** | One phase, which one crafter spawn closes, and an order that lets the release's other items merge against the cut with the least conflict (`frame/plan.md` *Overlap with the release*). |

**G1, what makes the root grow with each subject.** read: `apps/desktop/src/daemon/daemon.ts` at `3ed0c3483`, 995 lines. It stands in the repository, and it is what the issue asks to change. The root holds four things, and three of them grow with every subject:
- an import of each part's module, at the file's top;
- a private field for each part, most with a one-line comment that says what the part answers for;
- the constructor, which builds every part and hands each one the uses of the others, one arrow or value per use, in an object written out at each construction;
- the class's own surface: `DaemonOptions`, the shared state, and the methods `main.ts` and the cases call, most of them one line that calls a part. This part grows only where a subject adds an option or a method of the root.

The uses the constructor writes out again at each construction are mostly the same few. executed, at `3ed0c3483` over the constructor's lines: `store: this.store` stands 31 times, `send:` 23 times, `broadcastInbox:` 21, `isClosed:` 21, `queueChange:` 12, `commitBounds:` 8, `broadcast:` 6 and `checkIdle:` 5. 93 lines of the constructor hold one of those eight uses and nothing else. So one file holds the wiring of every subject, and no subject's change can tell how close that file stands to its limit.

The parts, enumerated: executed `grep` over the constructor's lines at `3ed0c3483` for each assignment of a field and each `new`. It printed the 43 parts H2 names, in H3's order, the pane records built inside the resume's construction, and `workflowOf`, the one reader of a work item's workflow that five constructions share. H2 and H3 hold each part, and `frame/plan.md` *Alternatives considered* leaves where the reader and the pane records stand.

**G2, the sizes and the bound.** executed: `wc -l`, and `git show <ref>:apps/desktop/src/daemon/daemon.ts | wc -l` for each branch, read on 2026-12-16. The root stood at 995 lines at `3ed0c3483`. It stood at 1,000 on #74's branch and on #1107's, at 995 on #71's, and at 998 on #1098's, which has not merged the release branch since `a8777687a`. read: `scripts/file-sizes.mjs` sets the guide at 800 lines and the limit at 1,000 for the files under `apps/desktop/src` and `apps/desktop/test`, and `apps/desktop/test/file-sizes.test.ts` fails a file past the limit that the list of exceptions does not name.

**G3, a construction can act on what an earlier one left, so the order of the constructions is behaviour.** read at `3ed0c3483`:
- `apps/desktop/src/daemon/daemon-accounts.ts`, the constructor of `AccountsSubject`, clears in the store each repository's and work item's account that the daemon keeps no account for.
- `apps/desktop/src/daemon/daemon-chain-start.ts`, the constructor of `ChainStartSubject`, gives a request of its own to each work item whose chain is stored `stopped` outside its batch, and writes it to the store.
- `apps/desktop/src/daemon/daemon.ts`: the comment above the clients' connection says the connection reads, as it is built, what the store did with a file it could not read at its load.
- Some constructions take an earlier part as a value, not through an arrow: the merge's press takes `this.pullRequest.mergeTurns`, and the panes', the role sessions' and the work items' constructions take `this.machine` and `this.accountsSubject`.

So a builder that built its group's parts in another order could move a write of the store before or after another construction's read, or hand a part that does not stand yet. H3 keeps the base's order.

**G4, a subject reads from its uses only the members its own interface names.** executed: over each `export interface <Name>Uses` of `apps/desktop/src/daemon/daemon-*.ts` and `apps/desktop/src/daemon/ready-worktree.ts` at `3ed0c3483`, a scan for a member declared with `?:` printed nothing, so no subject's uses holds an optional member. read: the constructors of `GateSubject` and `ArchiveSubject` copy each named member of their uses into a field. A subject handed more members than its interface names reads none of the others. So how a builder spells the uses it hands changes nothing a subject reads, while it hands every member the subject's interface names with the value the root handed at `3ed0c3483`.

**G5, who reads the root from outside.** read: `apps/desktop/src/daemon/main.ts` builds one `Daemon` and calls `listen`, `close`, `stopCounts`, `turnGiver`, `stageTold`, `routeAsked` and `routeKept`, and hands the daemon to `apps/desktop/src/daemon/hooks.ts#eventsTo`, which calls `agentEvent`. executed: `git grep` over `apps/desktop/test` at `3ed0c3483` for a cast of the daemon. Four files reach members the class keeps private, by name:
- `apps/desktop/test/chain-handover.test.ts` reaches `startRequest`;
- `apps/desktop/test/chain-route-change.test.ts` reaches `changing` and `branchReads`;
- `apps/desktop/test/daemon-role-sessions.test.ts` and `apps/desktop/test/daemon-role-sessions-end.test.ts` reach `headless`.
- `apps/desktop/test/daemon-inbox-reads.test.ts` reaches `clients` and `readingCommits` by a bracket.

executed: `git grep -oE "daemon\.ts#Daemon\.[a-zA-Z]+"` over the tree at `3ed0c3483`. The comments cite `agentEvent`, `changing`, `close`, `commitBounds`, `decided`, `listen`, `queueChange`, `routeAsked`, `routeKept`, `stageTold`, `startChain`, `startRoleSession` and `turnGiver`. No comment cites a field that holds a part.

**G6, the sentences that say the root builds a subject hold after the cut.** executed: `git grep -n -e "The root" -e "the root"` over `apps/desktop/src/daemon` at `3ed0c3483`, with the lines on a records root, a repository's root or a worktree's root set aside. Two kinds of sentence state what this work moves:
- the head of each subject's module, as "The root (`daemon.ts#Daemon`) builds it once, and passes it by name the state it reads that other subjects share and the acts of other subjects it calls";
- the comment on a uses interface's member, as "The acts of other subjects the gate calls, by the name the root holds each subject under", and the comments of `apps/desktop/src/daemon/daemon-handlers.ts` that say the root built the subjects and builds the connection after the table.

Each holds as it stands after the cut. The root still builds every part, through the builder of its group, which only the root calls. It holds each part under the name it held at `3ed0c3483` (H2), and it still calls `resumeCuts` and `restore` once every part is built. So *Scope* changes none of these sentences.

**G7, the files the release's other items edit around the root.** executed: `git diff --stat <merge base> <branch>` for each of the four branches, read on 2026-12-16. `apps/desktop/src/daemon/daemon-handlers.ts` is edited on #74's, #71's and #1098's branches, and `apps/desktop/src/daemon/daemon-clients.ts` on #74's, #1107's and #1098's. Each subject's own module is edited on the branch that changes that subject. So this work changes neither of the two files and no subject's module (*Scope* item 4).

**G8, the policy root and the section this work changes.** executed: `ls docs` lists no `README.md`, so the policy root holds no index. Each `file:` of `## Rule changes` is the document that states the rule now, and each operation carries one on its `.ko.md` edition. executed: `git diff -U0 <merge base> <branch> -- docs/architecture.md` for each of the four branches. None of them changes a line of *Overall layout*.

## Scope

In:

1. **The record of the parts and what every builder is handed: `apps/desktop/src/daemon/daemon-parts.ts`, a module of its own.** It holds the type of the record in which the root holds every part it builds, each part under its name (H2) with the one-line description its field carries at `3ed0c3483`, once. It also holds the type of what the root hands each builder of its own: the shared state, and the root's own uses `isClosed`, `queueChange` and `commitBounds`.
2. **One builder for each group of parts, each a module of its own: the eight modules H3 names.** Each builds its group's parts, in the order H3 gives, with the uses and values the root handed each one at `3ed0c3483` (G4), and puts each part into the record under its name. The comment that stood above a construction in the root moves with that construction. A part that a construction reaches after it is built, through an arrow, is reached through the record, as the root's arrows reached it through the root's fields.
3. **The root, `apps/desktop/src/daemon/daemon.ts`, keeps its surface and its state, and calls the builders.** It keeps `DaemonOptions` as it stands, the class's surface H1 states, the shared state, and its methods, each of which reaches a part through the record. Its constructor makes the record, calls the eight builders in H3's order, then calls `resumeCuts` and `restore` as at `3ed0c3483`. It holds no construction of a part and no use handed to one (row *The root holds no wiring*).
4. **Nothing else of the code changes.** Each subject's module, its uses interface and its constructor stay as they are, and so do `apps/desktop/src/daemon/daemon-handlers.ts` and `apps/desktop/src/daemon/daemon-clients.ts` (G7). The sentences G6 names stay as they read. No test file changes and no case is added (row *Every part built as before*).
5. **The rule of where a subject's wiring stands**, written into `docs/architecture.md` *Overall layout* and `docs/architecture.ko.md` *전체 구성*, as `## Rule changes` states.
6. **#74's wiring, where the release branch holds #74's merge when the phase starts.** The phase merges the release branch first, and #74's hold on the usage limit then stands in the chain's builder as H3 places it.

Out:

- **`DaemonOptions` moving out of the root.** It is the root's interface to `main.ts` and to the cases, and #1107's branch edits its `extends` and the doc of its `runDir` (`frame/plan.md` *Overlap with the release*).
- **A change of the handler table's shape or of the clients' connection's uses.** Three branches edit each of the two files (G7), and the table's call is one line wherever it stands (`frame/plan.md` *Alternatives considered*, the row on the handler table).
- **A change of any subject's module, its uses or its order of construction.** That is a behaviour change by G3, or an edit of a file a branch edits by G7.
- **The wiring of #1107's, #71's and #1098's subjects.** Each is that item's own change. `frame/plan.md` *Overlap with the release* names where each lands after this work merges, and H2 and H3 are what its build reads.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| Every part built as before | Given the cut, when the daemon starts, serves a client, runs a chain and closes, then every part is built with the same uses, in the same order, and each case of the suite gives the result it gave at `3ed0c3483`, with no test file changed. | The test files `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths, the built-app files among them, and `pnpm run typecheck` in `apps/desktop`; the round reads each builder against the constructor at `3ed0c3483`. |
| The root holds no wiring | Given the cut, when a later work item adds a subject that the root's own methods do not call, then its change adds no line to `apps/desktop/src/daemon/daemon.ts`: its construction goes into its group's builder, and its name and description into the record's type. | The round reads the diff of `apps/desktop/src/daemon/daemon.ts` for any construction of a part or use handed to one. |
| Sizes | Given the cut, `apps/desktop/src/daemon/daemon.ts` stands under the guide `scripts/file-sizes.mjs` sets, and so does each module of *Scope* items 1 and 2. | `wc -l` of each file, and `apps/desktop/test/file-sizes.test.ts`, which reads the tree. |
| The order of construction | Given the cut, when the root is built, then the parts are built in the order of `3ed0c3483`, so each store's settlement at load, and each read of an earlier part's value, happens where it happened (G3). | The round reads H3's order in the root and in each builder; the cases of the suite, the start of the built app among them. |
| The surface the app and the cases read | Given the cut, `main.ts`, `hooks.ts#eventsTo` and the cases build and call the daemon as at `3ed0c3483`, the four test files of G5 among them, and each comment that cites a member of `daemon.ts#Daemon` still names a member the class declares. | H1; `apps/desktop/test/citations.test.ts`, which the listing names for the changed paths; the unchanged test files. |
| An earlier build | Given an app or a run folder of an earlier build, when it meets a daemon of this build, then nothing differs: the protocol, the stored files and the daemon's options are untouched. | The diff holds no path under `apps/desktop/src/shared/` and no store's module. |
| The rule in both editions | Given the cut, `docs/architecture.md` *Overall layout* and `docs/architecture.ko.md` *전체 구성* say where a new subject's wiring stands. | `node scripts/documents-check.mjs`; the round reads the two `to` values against each other. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The root's surface stays as at `3ed0c3483`. `DaemonOptions` keeps every member with its type and doc. `Daemon` keeps its constructor `new Daemon(options)` and its methods `listen`, `address`, `agentEvent`, `decided`, `close`, `stopCounts`, `turnGiver`, `stageTold`, `routeAsked`, `routeKept`, `startRoleSession` and `startChain`, each with its signature, its doc and its behaviour. On the instance, under these names, stand the members five test files reach by a cast or a bracket (G5): `headless`, the map of the headless sessions; `changing`, the tail of the queue `queueChange` runs; `branchReads`, the set of a branch's reads under way; `startRequest(request)`; and `clients` and `readingCommits`. The private methods `queueChange` and `commitBounds`, and the member `changing`, stay members of `Daemon`, since comments cite them as `daemon.ts#Daemon.queueChange`, `daemon.ts#Daemon.commitBounds` and `daemon.ts#Daemon.changing`. | `apps/desktop/src/daemon/main.ts`; `apps/desktop/src/daemon/hooks.ts#eventsTo`; the test files that build a daemon, the four of G5 among them; `apps/desktop/test/citations.test.ts`. |
| H2 | Each part stands in the record under the name of the root's field that held it at `3ed0c3483`: `store`, `accounts`, `accountsSubject`, `ledger`, `outcomes`, `chainStart`, `lastLook`, `fetches`, `stageModels`, `stageRanges`, `comments`, `machine`, `ready`, `times`, `turns`, `panes`, `resume`, `conversations`, `roleSessions`, `record`, `route`, `word`, `workItems`, `archive`, `drafts`, `repositories`, `adoptions`, `sharedGitHub`, `creation`, `releases`, `reads`, `diffs`, `lineComments`, `handGit`, `pullRequest`, `mergePullRequest`, `openPullRequest`, `chainStage`, `gate`, `prerequisites`, `chainRun`, `handlers` and `clientsSubject`. #74's hold on the usage limit, where the release branch holds #74's merge, stands under `usageHold`, the name #74's root gives it. A line of another branch that reads `this.<name>` of the root reads the record's `<name>` after the cut. | The builds of #1107, #71 and #1098, and of #74 if it merges after this work, at their merge of the release branch; the root's methods. |
| H3 | The builders, each a module of `apps/desktop/src/daemon/`, called by the root in this order, each building its parts in the order listed, which is the order of `3ed0c3483`. 1. `daemon-wiring-load.ts`, what the daemon loads from its run folder, and the parts that settle the store as they are built: `store`, `accounts`, `accountsSubject`, `ledger`, `outcomes`, `chainStart`, `lastLook`, `fetches`, `stageModels`, `stageRanges`, `comments`. 2. `daemon-wiring-sessions.ts`, the machine and the sessions: `machine`, `ready`, `times`, `turns`, `panes`, `resume` with the pane records it is built with, `conversations`, `roleSessions`. 3. `daemon-wiring-word.ts`, the record and the person's word: `record`, `route`, `word`. 4. `daemon-wiring-work-items.ts`, the work items and the repositories: `workItems`, `archive`, `drafts`, `repositories`, `adoptions`, `sharedGitHub`, `creation`, `releases`, `reads`. 5. `daemon-wiring-changes.ts`, the Changes tab: `diffs`, `lineComments`, `handGit`. 6. `daemon-wiring-pull-request.ts`, the pull request: `pullRequest`, `mergePullRequest`, `openPullRequest`. 7. `daemon-wiring-chain.ts`, the chain: `chainStage`, `gate`, `prerequisites`, `chainRun`, and `usageHold` after `chainRun`, where #74 builds it, where the release branch holds #74's merge. 8. `daemon-wiring-clients.ts`, the clients: `handlers`, then `clientsSubject`. A new part goes into the builder of its group, at the place its construction must take in this order. | The builds of #1107, #71, #1098 and #74, as `frame/plan.md` *Overlap with the release* places each one's part; each later frame that places a subject's wiring, by the rule of `## Rule changes`. |

## Rule changes

- change
  file: docs/architecture.md
  section: Overall layout
  from: **Each subject of the code stands in a module of its own: the daemon's root builds the parts and wires them and does no subject's work, and each kind of message a client sends reaches its handler through one table.** A handler or a subject's module receives the parts of the shared state it reads and writes, named in its signature, and reaches into no field of the root (`apps/desktop/src/daemon/daemon.ts`, `daemon-handlers.ts#handlerTable`).
  to: **Each subject of the code stands in a module of its own: the daemon's root builds the parts through one builder for each group of subjects and does no subject's work, and each kind of message a client sends reaches its handler through one table.** A handler or a subject's module receives the parts of the shared state it reads and writes, named in its signature, and reaches into no field of the root (`apps/desktop/src/daemon/daemon.ts`, `daemon-handlers.ts#handlerTable`). A subject's wiring, which is its construction and the uses of the other parts it is handed, stands in the builder of its group, a module of its own named `apps/desktop/src/daemon/daemon-wiring-<group>.ts`, and the root holds no construction of a part and no use handed to one. The root calls the builders in the order the parts are built, since a part's construction can read or write what an earlier one left, and it holds every part in one record whose type stands in `apps/desktop/src/daemon/daemon-parts.ts`. So a new subject changes its group's builder and that type, and changes the root only where the root's own methods call it. A subject that belongs to no group takes a builder of its own, called at the place its construction takes in that order. Until issue #1345 the root built every part and wrote out every use it handed one, and on 2026-12-16 three branches of release 0.9.0 each stood at the root's limit of 1,000 lines or within five lines of it.
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: **코드는 주제마다 자기 모듈에 둡니다. 데몬의 뿌리는 부품을 만들고 서로 이을 뿐 어느 주제의 일도 하지 않고, 클라이언트가 보내는 메시지는 종류마다 표 하나를 거쳐 자기 처리기에 닿습니다.** 처리기와 주제의 모듈은 함께 쓰는 상태 가운데 자기가 읽고 쓰는 부분을 시그니처에 이름 붙여 받고, 뿌리의 필드에는 손을 뻗지 않습니다(`apps/desktop/src/daemon/daemon.ts`, `daemon-handlers.ts#handlerTable`).
  to: **코드는 주제마다 자기 모듈에 둡니다. 데몬의 뿌리는 주제의 묶음마다 빌더 하나를 거쳐 부품을 만들 뿐 어느 주제의 일도 하지 않고, 클라이언트가 보내는 메시지는 종류마다 표 하나를 거쳐 자기 처리기에 닿습니다.** 처리기와 주제의 모듈은 함께 쓰는 상태 가운데 자기가 읽고 쓰는 부분을 시그니처에 이름 붙여 받고, 뿌리의 필드에는 손을 뻗지 않습니다(`apps/desktop/src/daemon/daemon.ts`, `daemon-handlers.ts#handlerTable`). 주제를 잇는 코드는 그 주제를 만드는 코드와, 그 주제에 건네는 다른 부품의 쓰임입니다. 이 코드는 그 주제가 속한 묶음의 빌더에 있고, 빌더는 `apps/desktop/src/daemon/daemon-wiring-<group>.ts`라는 이름의 자기 모듈입니다. 뿌리에는 부품을 만드는 코드도, 부품에 건네는 쓰임도 없습니다. 뿌리는 부품을 만드는 순서대로 빌더를 부릅니다. 부품을 만들 때 앞서 만든 부품이 남긴 것을 읽거나 쓸 수 있기 때문입니다. 그리고 모든 부품을 기록 하나에 담고, 그 기록의 타입은 `apps/desktop/src/daemon/daemon-parts.ts`에 있습니다. 그래서 새 주제는 자기 묶음의 빌더와 그 타입을 바꾸고, 뿌리는 뿌리의 메서드가 그 주제를 부를 때에만 바꿉니다. 어느 묶음에도 들지 않는 주제는 자기 빌더를 하나 갖고, 그 빌더는 그 주제를 만들 차례에 불립니다. 이슈 #1345 전까지는 뿌리가 모든 부품을 만들고 부품마다 건네는 쓰임을 하나하나 적었고, 2026-12-16에는 릴리스 0.9.0의 브랜치 셋이 저마다 뿌리의 한도 1,000줄에 닿았거나 다섯 줄 안에 서 있었습니다.

## Removes

- nothing
  why: The work moves the root's constructions into the builders and the root's fields into the record, and takes nothing out of the tree: no test, no check, no copy and no rule. The one sentence it rewrites is an operation of `## Rule changes`.

## What the daemon could do beyond the issue

- **Say before a merge that two open work items together pass a file's limit.** The daemon already reads every work item's branch (`apps/desktop/src/daemon/daemon-reads.ts`). For each file under the folders of `scripts/file-sizes.mjs`, it could add up what each open item of one base adds to the file, and say in the inbox which items together pass the limit, before the second of them merges. Here three branches stood at the root's limit at once, and each frame had left the count to its own build (G2).
- **Say which open work items will conflict when the later one merges the base.** A merge of two branches' tips with `git merge-tree`, run for the open items of one base, names the files where their changes meet. That is what each frame's *Overlap with the release* reads by hand, and it could feed the order in which the daemon merges cleared items.
- **Name the open items that add parts to the same builder.** Where a frame places a subject in a builder this work adds, the daemon could show which other open items add parts to that builder, so their frames name each other.

Framed 2026-12-16 by framer, before the build.
