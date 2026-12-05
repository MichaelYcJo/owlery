# Review round 1: 1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own

```iadd
target: 6c91471a against origin/release/v0.5.0
```

The round reviews `3d6b5be9..6c91471a`, the branch against the release branch at the commit it was cut from. No earlier round exists, so the round carries no fact from one and re-derives every verdict here. It read `routing.md`, `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/phases/phase-2.md` whole at the target, and the diff of every source, test, script and README file. The runs stand under `## Probes`, each in a `git clone --no-local` of the branch at the target, under the round's scratch directory.

## Findings

### 1. The probe's four S3 cases fail on a machine where another program holds a port of 41010 to 41019, the block Owlery gives a person's second work item

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/worktree-ports.test.ts:70-76`
evidence: executed `node test_tmp_hold_port.mjs` (a server on 41010 with no host) beside `node scripts/test-in-electron.mjs test/worktree-ports.test.ts` in the clone: 4 of 15 failed, each with "expected { first: 41020, count: 10 } to deeply equal { first: 41010, count: 10 }"; executed `git grep -n "chooseBlock(\[\])\|portRefused(\|listenRefused(" -- test` in `apps/desktop`
```

Why it matters: each S3 case holds a server on the fixed port 41003, then asks the real probe for a block of the real pool and expects 41010 (`apps/desktop/test/worktree-ports.test.ts:72-74`). Two states of the machine fail it, and this work makes both likely on the machine that runs Owlery's own suite.

- After this work merges, the person's own Owlery daemon gives the first work item of each repository the block from 41000 and the second the block from 41010. A dev server that reads `PORT`, which is what *Scope* item 3 sets out to serve, then listens on 41000 or 41010. With a server on 41010 the probe skips that block too, and `chooseBlock([])` answers 41020. The probe above held 41010 with no host, as `server.listen(process.env.PORT)` does, and all four cases failed. A server on 41003 itself makes `listening(41003, host)` reject with `EADDRINUSE` before the assertions.
- `worktree-ports.test.ts` names the layer `logic`, and a run whose files are of the layers `logic` and `process` alone takes no turn on the machine (`docs/testing.md` *The runs of a work item*, the rule on the turn). Two worktrees on this Mac that run the file at the same time each hold 41003 at the same four addresses, and the second listen fails. Since phase 2 added the file to the readers of both READMEs in `scripts/suite-reads.mjs`, a change of a README alone lists this file too.

A failure of this kind fails a phase's run or the broad gate for work that never touched the ports, and the gate's rerun alone fails again while the person's server still runs. The cases' fact is that the real probe refuses a block where a port of it is held at one of the four addresses, and that the choice then moves on. Neither part needs the fixed pool. The class was listed by the second command on the `evidence:` line, every call of the real probe and of the real choice in `apps/desktop/test/`; it printed these cases' lines and the case of `listenRefused` at `192.0.2.1`, which fails with `EADDRNOTAVAIL` whatever the port and is no instance. The daemons of the cases run on `daemon-run.ts#PORTS_FREE`, and the cases that construct `Daemon` with the real probe (`daemon-creation.test.ts:404`, `daemon-inbox.test.ts:477`) assert no block's value, so neither is an instance. The screenshot scene takes its blocks from the real probe too and asserts nothing; its shots name whichever block was free at the run.

The fix holds a port the system gives the case, and narrows the pool to that port's block and the next, with the real probe on the held block alone:

```ts
import { createServer, type AddressInfo, type Server } from "node:net";

  for (const host of ["127.0.0.1", "::1", "0.0.0.0", "::"]) {
    it(`skips the block of a port another program listens on at ${host}, and takes the next (S3)`, async () => {
      // A port the system gives this listen, so no work item's server of this machine and no other run of this file holds it.
      const port = ((await listening(0, host)).address() as AddressInfo).port;
      const first = port - (port % BLOCK_SIZE);
      expect(await portRefused(port)).toBe(true);
      // The real probe reads the block that holds the port; the next block's ports are the machine's, and no fact of this case.
      const refused = (probed: number): Promise<boolean> => (probed < first + BLOCK_SIZE ? portRefused(probed) : Promise.resolve(false));
      expect(await chooseBlock([], { pool: { first, last: first + BLOCK_SIZE }, refused })).toEqual({ first: first + BLOCK_SIZE, count: BLOCK_SIZE });
    });
  }
```

The precondition at the OS boundary: a listen on port 0 at a host gets a port of the system's ephemeral range at that host, free there at that moment; the snippet assumes nothing of the other nine ports of the block, since a held one only makes the probe skip the block it skips anyway. The file's header comment says the probe's cases "listen on the loopback and wildcard addresses of this machine"; it stays true. The snippet was not run.

### 2. No case holds that an archive keeps a work item's block, nor that a repository's removal frees its work items' blocks

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/daemon-work-items-archive.test.ts:278-291`
evidence: executed `git grep -n -i "ports\|BLOCK" -- test | grep -i "archiv\|removeRepository\|hidden"` in `apps/desktop`, which printed no case of a block with an archive or a removal; read `apps/desktop/src/daemon/daemon-creation.ts:395-398`, `apps/desktop/src/daemon/repositories.ts:441-444` at the target
```

Why it matters: *Scope* item 2 promises that a work item frees its block "when it leaves the store", "with its repository's removal" among the ways it leaves, and that "an archive frees nothing". The code keeps both: `CreationSubject.portsFor` reads the held blocks from `RepositoryStore.workItems()`, whose docstring and body include the archived work items and drop a removed repository's. No case holds either clause. The S6 case holds the delete alone, and the S10 assertions of `daemon-creation-issues.test.ts` the undo. A later change that reads the held blocks from the work items the inbox lists, which leave out the archived ones, gives an archived work item's block to a new one while the archived worktree's server may still run, and no case fails. This is the *Regression test* row of `skills/code-review/SKILL.md`: the round does not write the case, and the fix pass adds it beside the S6 case:

```ts
  it("keeps the block of an archived work item, which no creation takes, and frees the blocks of a removed repository's work items, the archived among them, for the next creation (Scope item 2)", async () => {
    const made = repository();
    const { c, workItem, session } = await withWorkItem(made);
    expect(workItem.ports).toEqual(FIRST_BLOCK);
    c.send({ type: "archiveWorkItem", requestId: 1, id: workItem.id, running: { panes: [session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 1);
    c.send({ type: "createWorkItem", requestId: 2, repo: made.repo, title: "Second", kind: "shell", cols: 80, rows: 24 });
    const second = await c.message("workItemCreated", (m) => m.requestId === 2);
    expect(second.workItem.ports).toEqual(SECOND_BLOCK);
    c.send({ type: "removeRepository", requestId: 3, id: second.workItem.repoId, workItems: [workItem.id, second.workItem.id], running: { panes: [second.session.id], headless: [] } });
    await c.message("done", (m) => m.requestId === 3);
    c.send({ type: "createWorkItem", requestId: 4, repo: made.repo, title: "Third", kind: "shell", cols: 80, rows: 24 });
    expect((await c.message("workItemCreated", (m) => m.requestId === 4)).workItem.ports).toEqual(FIRST_BLOCK);
  });
```

The names are the tree's: `withWorkItem` of `daemon-work-items-cases.ts`, the messages `archiveWorkItem` and `removeRepository` as `daemon-work-items-archive.test.ts:40` and `daemon-record-reads.test.ts:309` send them. The snippet was not run, so whether `removeRepository` wants the archived work item in `workItems` is read from `daemon-record-reads.test.ts:309`, which names one. The case is shown red by `portsFor` reading `this.store.workItems().filter(({ item }) => item.archivedAt === null)`.

### 3. The docstring of `DaemonOptions.gateEnv` still lists what a gate's environment drops without the pane's ports

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:128`
evidence: executed `git grep -n -F "hooks.ts#PANE_VARIABLES" -- apps docs scripts` and `git grep -n -i "variables of the pane\|pane variables\|the pane's variables" -- docs README.md apps/desktop/src`, each at the target
```

Why it matters: phase 1 made `gate.ts#gateEnvironment` drop the pane's ports through `hooks.ts#withoutPaneVariables`, and corrected the docstring of `gateEnvironment`, which named only `PANE_VARIABLES` (`trail/phases/phase-1.md`, the gap "A check's command drops a pane's ports too", and `439ceee6`). The same fact stands in the docstring of `gateEnv`: a gate's environment, when the option is absent, "is a pane's without the variables that say a terminal stands and without the variables of the pane the daemon was started from (`hooks.ts#PANE_VARIABLES`)". A reader of the option takes that list as whole, and finds no word that `OWLERY_PORT`, `OWLERY_PORT_COUNT` and a `PORT` equal to it are dropped too. The first search printed this line alone; the second printed it and `hooks.ts:176`, which phase 1 corrected. Both searches are a sample of the fact's statements, since a sentence that says it in other words escapes them. The fix:

```ts
  /** The environment a broad gate's command runs with. When absent, it is a pane's without the variables that say a terminal stands and without the variables and the ports of the pane the daemon was started from (`hooks.ts#withoutPaneVariables`), with the `PATH` the person's interactive login shell prints, which the daemon asks that shell for once (`gate.ts#gateEnvironment`). */
```

## Confirmations

What matched: *Scope* item 1 and H2, read and executed. `worktree-ports.ts#chooseBlock` takes the lowest block of `PORT_POOL` (41000 to 47990, each first port a multiple of `BLOCK_SIZE` 10) whose ports no held block covers and the probe refuses none of, and probes no held block (`apps/desktop/src/daemon/worktree-ports.ts:64-74`). `listenRefused` reads `EADDRINUSE` alone as held (`:43-49`), as the folded *Scope* item 1 and the `chosen` row on `EADDRINUSE` state, and no `EACCES` branch is left, as the rejected row states. `portRefused` tries the four addresses one after another. The stored and sent `ports` is `{ first, count }` or null, read as null where a stored work item has none (`repositories.ts:390`) and where a client gets none (`facts.ts:172-174`). The look keeps none, as H2 states, and `daemon-creation.test.ts:104` and `daemon-inbox.test.ts:400` hold that. `test/worktree-ports.test.ts`, `test/hooks.test.ts`, `test/repositories.test.ts` and `test/view-facts.test.ts` passed 133 of 133 in the clone.

What matched: *Scope* item 2 and S1, S2, S6, S7, S9 and S10, read and executed. A creation chooses its block inside the queue of changes, before `createWorktree`, and hands it to the store only with the work item (`daemon-creation.ts:239-248`, the queue at `:279`); a creation from issues chooses each block apart from the blocks the request chose already (`:488-492`). `Daemon.listen` awaits `CreationSubject.portsAtStart` before it makes the WebSocket server (`daemon.ts:620-623`), and `portsAtStart` stops probing after the first work item for which no block is free, logs `noBlockSaid` for each, and keeps a block the store failed to write in memory, since `RepositoryStore.setWorkItem` assigns before it writes (`repositories.ts:558-559`). The cases S1, S3, S4, S6, S7, S9, S10, S11 and S12 of `daemon-creation-ports.test.ts`, `gate.test.ts`, `daemon-panes-setup.test.ts` and `daemon-work-items-archive.test.ts` passed, 8 cases, in the clone. Finding 2 names the two clauses of item 2 no case holds.

What matched: *Scope* item 3 and H1, read. `hooks.ts#paneCommands` sets `portsEnv(start.ports)` for a `shell` and a `claude` pane, on the owl chain and off it, and `setupPaneCommand` sets it for a setup pane; `PanesSubject.paneStart` and the setup's start read the block from the store at each start, a run again and a change of a pane's account among them (`daemon-panes.ts:494`, `:411`, `:622-625`). A sign-in pane starts with `inherit` false and its own command's environment, which holds no block (`daemon-panes.ts:545`). The variables are set in the pane process's environment, before the login shell its command starts, so a profile's value wins. `withoutPorts` drops `OWLERY_PORT`, `OWLERY_PORT_COUNT` and a `PORT` equal to that `OWLERY_PORT`, and keeps a `PORT` of another value; `spawnPane` and `gateEnvironment` both reach it through `withoutPaneVariables`.

What matched: *Scope* item 4 and S12, read and executed. `facts.ts#portsFact` reads "41000 to 41009" and `viewFacts` places "Ports" last, after "Worktree", only where the work item holds a block, as the row the fold added to `## Rule changes` for `docs/design.md` and `docs/design.ko.md` states. That row holds the seven cells of the table's header (`docs/design.md:450`). The committed shot `screenshots/night-watch-light-view.png` shows "Ports 41030 to 41039" under "Worktree".

What matched: *Scope* items 5 and 6, and S14, read and executed. No code of the diff writes a file for the ports. Both READMEs name `.worktreeinclude`, `.worktreesetup` and the three variables, and their Korean twin says the same facts in the same headings and table; the S14 case passed in the clone.

What matched: the records a later step acts on, read against the target. `changelog.md`, `gaps.md` `## Not verified`, the rows of `frame/questions.md`, `frame/plan.md` *Phases*, *Overlap with the release*, *Operational impact* and *Judgments of the run*, and `## Rule changes` and `## Removes` of `frame/design.md` each state what the code does at the target. The phase 2 row of `## Not verified` on *Scope* item 7 names the settle and the settling session, as the phase's *Verified by* cell gives the act and its party. The repository has no contribution guide and no pull request template, so `## Removes` and *Operational impact* owe nothing to either.

What matched: the implementer's claims, each read against the code. Claimed in `trail/phases/phase-1.md` that a case that constructs `Daemon` itself keeps the real probe and reads no `ports`; `daemon-creation.test.ts:404` and `daemon-inbox.test.ts:477` construct it so and compare a work item only with itself across a restart, so the claim holds. Claimed that `daemon.ts` grew by the start's call alone; the diff adds an import, the `ports` option with its docstring, the changed `setupCommandFor` type and the start's three lines in `listen`. Claimed in `trail/phases/phase-2.md` that the S11 case of `gate.test.ts` was shown red by removing `withoutPorts` from `withoutPaneVariables`; the case's first assertion depends on that one call, so the claim reads true, and the round did not run the mutant.

What matched: the choices the builders took from the `left to the build` rows, judged as code. Choosing inside the queue of changes, with a creation from issues choosing apart from its own earlier choices, keeps two choices from one block without a reservation the store would have to keep in step. Probing the four addresses of a port one after another and the ten ports of a block at once, with no time limit, matches what a local listen answers. The start's loop stands in `CreationSubject.portsAtStart` and reads and writes the store, which `worktree-ports.ts` never touches; the choice and the probe stay in the module, so the loop is wiring of the subject placed apart, not its logic in another subject's file. The default `PORTS_FREE` of `daemon-run.ts#daemon` keeps every daemon case's block off the machine's ports, and finding 1 is the cases that still read them. The README's case in `worktree-ports.test.ts`, with the module's variable names as its list, needs the `SUITE_READERS` entry for both READMEs, since `own-repository.ts#ownFile` throws for a reader the map does not name; the entry is right, and its cost is that a README-only change lists the port-binding file, which finding 1's fix makes harmless. The runs on the real path drove the daemon through the protocol, and phase 2's through the window's page as well; each prints what *Verified by* asks for.

One subject: `apps/desktop/src/daemon/daemon.ts` it holds the daemon's options and the class that builds each subject and routes the protocol to it, and the six lines this work adds are one option and the start's call in `listen`, both wiring of that one subject.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the probe's listens at `0.0.0.0` and `::` make macOS's application firewall ask the person to let the daemon "accept incoming network connections" at each creation and start, on a Mac whose firewall is on. The frame does not weigh it, and this Mac's firewall is off (`/usr/libexec/ApplicationFirewall/socketfilterfw --getglobalstate`: "Firewall is disabled. (State = 0)"), so no run here can show it | `apps/desktop/src/daemon/worktree-ports.ts:43-55` | the owner, on a Mac with the firewall turned on, with a build of the branch |
| Whether a command an agent runs in a real Claude Code pane sees the three variables (`frame/questions.md` Q1), carried from the frame as open | `frame/questions.md` Q1 | the owner, as `gaps.md` names |
| The whole suite, the repository-wide lint and the typecheck, labelled `unverified` by the build | `gaps.md` `## Not verified` | the orchestrator, at the broad gate after the rounds |
| S8, a daemon of an earlier build reading a `repositories.json` this build wrote; read only, from the store's check at the merge base, which reads each field it names and drops the rest at its write | `apps/desktop/src/daemon/repositories.ts:130-154` | nobody can run an earlier build in a case; it stays `read` |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the clone | printed `apps/desktop/src/daemon/daemon.ts: 886 lines, past the guide of 800, and 880 at the merge base with origin/release/v0.5.0.`, exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/worktree-ports.test.ts test/hooks.test.ts test/repositories.test.ts test/view-facts.test.ts` in the clone's `apps/desktop` | 4 files, 133 of 133 passed, exit 0 |
| `caffeinate -s -i node scripts/test-in-electron.mjs test/daemon-creation-ports.test.ts test/gate.test.ts test/daemon-panes-setup.test.ts test/daemon-work-items-archive.test.ts -t "S1\|S3\|S4\|S6\|S7\|S9\|S10\|S11\|S12"` in the clone's `apps/desktop`, after its wait for the machine's turn | 4 files, 8 passed and 55 skipped, exit 0 |
| `node test_tmp_hold_port.mjs` (a server on 41010 with no host, started in the background and stopped by its PID) beside `node scripts/test-in-electron.mjs test/worktree-ports.test.ts` in the clone's `apps/desktop` | 4 of 15 failed, the four S3 cases, each with `expected { first: 41020, count: 10 } to deeply equal { first: 41010, count: 10 }`, exit 1; the holding process ended |
