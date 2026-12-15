# Review round 1: 1797234243-a-new-work-item-waits-for-its-setup-though-a-ready-worktree-could-be-taken

```iadd
target: 5add3b0c3 against origin/release/v0.8.0
```

The round read the branch's own change against its merge base with `origin/release/v0.8.0`, `729cf386f`, as `git diff 729cf386f 5add3b0c3` gives it. The base has since taken #73 and #917, and this round reads no merge of them. This is the first round, so no fact is carried from an earlier one. The phase records' `seen red` and mutation claims were read as claims. The round ran the breaks and probes of `## Probes` itself, in a `git clone --no-local` of the worktree at `5add3b0c3` with its own `pnpm install`, called `<clone>` below. `<scratch>` is the round's scratch folder, `<Electron>` is the Electron binary that install holds, and `<Resources>` is that binary's `Contents/Resources` folder, which holds Electron's `default_app.asar`.

## Findings

### 1. Each start of the daemon remakes the ready worktree of a repository whose included paths hold an `.asar` file, and a change to such a file is never seen

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ready-made-from.ts:45`, `apps/desktop/src/daemon/ready-made-from.ts:52`
evidence: executed `ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar.mjs <Resources> <Resources>/default_app.asar` twice and `node <clone>/test_tmp_asar.mjs <Resources> <Resources>/default_app.asar` twice; `ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar_twice.mjs <Resources>`; `ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar_utimes.mjs <Resources>/default_app.asar` and the same under `node`; read `apps/desktop/src/main/daemon-client.ts:108`, `apps/desktop/src/daemon/ready-worktree.ts:362-376`
```

Why it matters: the daemon runs in Electron's Node, started with `ELECTRON_RUN_AS_NODE=1` (`apps/desktop/src/main/daemon-client.ts:108`). In that runtime, `node:fs` reads an `.asar` file as a folder of the archive's entries. `walkDigest` reads each entry with `lstat` and `readdir` of `node:fs/promises` (`ready-made-from.ts:45`, `:52`), so it walks into the archive. The probes show what that gives. Two processes of the app's Electron 45.3.3 gave two digests of Electron's own `Resources` folder: `a3073c29…` and `ee760ed5…`. Each read `default_app.asar` as a folder whose modification time was that process's own time (`1797334831188` and `1797334831251` ms). Two runs under Node.js gave the same digest twice, with the archive read as a file of modification time `315532800000`. Within one Electron process the digest did not change (`same: true`).

The keeper compares that digest at each refresh (`ready-worktree.ts:368-373`) and at the daemon's start (`ready-worktree.ts:318`). So the first refresh of each new daemon finds the paths changed, removes the ready worktree and makes it again. That costs one whole ready setup at each start of the daemon, and a press in that time takes no ready worktree. Electron's `default_app.asar` stands under `node_modules` of every repository that installs Electron. This repository is one of them once `.worktreeinclude` names `node_modules`, as #1199 asks and as H6's kind B and the measured "take with the include file" do. The defect has a second face. Under Electron, a change of the archive's own modification time leaves the digest as it was (`changed: false`), where Node.js reads the change (`changed: true`). So a real change to an `.asar` file under an included path never remakes the ready worktree, and a take then gives a worktree whose copy differs from the main checkout's. The frame's row *What the ready worktree was made from* of `frame/plan.md` *Alternatives considered* chose to read each entry's kind, size and modification time without following a link. That choice assumed the runtime reads each file as Node.js does, which Electron's `fs` does not.

The claim of `gaps.md` *Not done* and `trail/phases/phase-5.md` that each start remakes such a ready worktree holds. The same defect makes `changelog.md` and `README.md` wrong for such a repository, where they say that a daemon of this build, started again, keeps the ready worktree where keeping is still on. Both become true with the fix, so the fix owes no sentence there.

The fix reads the walk through Electron's `original-fs`, which reads an archive as the file it is. A probe ran `createRequire(process.execPath)("original-fs")` under the app's Electron: its `lstat` read `default_app.asar` as a file of modification time `315532800000`. The same call under Node.js threw `MODULE_NOT_FOUND`, so the walk keeps `node:fs/promises` there. The daemon's bundle is CommonJS (`apps/desktop/build.mjs:91`). `createRequire` resolves a built-in module from any path, so esbuild never resolves `original-fs` itself.

```ts
// apps/desktop/src/daemon/ready-made-from.ts
import { createHash } from "node:crypto";
import { type Stats } from "node:fs";
import * as nodeFs from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";

/**
 * The reads of the walk. Electron's own `fs`, which the daemon runs on, reads
 * an `.asar` file as a folder whose entries carry the time of the process that
 * reads them, so a walk there would differ in each process and miss a change
 * of the archive. Under Electron the walk reads through `original-fs`, which
 * reads the archive as the file it is, as Node.js does. Precondition:
 * `original-fs` is a module of Electron alone, so outside Electron the walk
 * reads through `node:fs/promises`, which is the same there.
 */
const walkFs: Pick<typeof nodeFs, "lstat" | "readdir"> = process.versions.electron === undefined ? nodeFs : (createRequire(process.execPath)("original-fs") as typeof import("node:fs")).promises;

// in walkDigest:
      stats = await walkFs.lstat(entry);
// …
    const names = (await walkFs.readdir(entry).catch(() => [] as string[])).sort();
```

The case belongs in `apps/desktop/test/ready-worktree-decisions.test.ts`, which runs in Electron's Node like every layer. It writes a copy of an `.asar` file into a folder through `original-fs`, since Electron's `fs` refuses to copy an archive it reads as a folder (`EISDIR`, seen in the probe). It sets the copy's time with `original-fs`'s `utimesSync`, takes `walkDigest` of the folder, sets another time, and expects the second digest to differ. The probe `test_tmp_asar_utimes.mjs` is that case, and it gave `changed: false` at `5add3b0c3`.

### 2. On a machine whose limit is more than one, a ready setup that gives its turn up to another ask starts again at once beside it, and that command's turn counts nothing beside it

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/machine-turns.ts:220-223`, `apps/desktop/src/daemon/ready-setup-run.ts:209`, `apps/desktop/test/machine-turns.test.ts:305-312`
evidence: executed `esbuild test/test_tmp_ready_beside.ts --bundle --platform=node --format=cjs --external:node-pty --outfile=test/test_tmp_ready_beside.cjs` then `ELECTRON_RUN_AS_NODE=1 <Electron> test/test_tmp_ready_beside.cjs` in `<clone>/apps/desktop`; read `apps/desktop/src/daemon/machine-turns.ts:118-131`, `apps/desktop/src/shared/machine.ts`, `frame/design.md` H4 and the row *Low priority*
```

Why it matters: H4 has the ready setup end at any other ask, and keeps its turn out of every other turn's count of turns held beside it, "so no check reads the machine as over its load for it". The chosen row *Low priority* of `frame/plan.md` *Alternatives considered* gives the reason. Where the limit is more than one, an ask at `gate` is given its turn beside the setup, and the setup must not make a load that the gate's reading does not count. The build ends the setup, and `runReadySetup` asks again at once (`ready-setup-run.ts:209`). `MachineTurns.give` gives a `ready` ask its turn wherever a turn is free and nobody waits (`machine-turns.ts:220-223`). An ask that was given its turn beside the setup is not waiting, so the setup's next ask takes the free turn at once and starts its command again from the beginning, beside that command.

The probe ran `runReadySetup` with a start that runs no process, against `MachineTurns({ limit: 2 })` through `turnGiver`, and then asked at `gate`. It printed `{"gateWaited":false,"startsBefore":1,"startsAfter":2,"queue":["running gate","running ready"],"gateBeside":0}`. So the gate ran beside a ready setup that had just started again, and the gate's `beside()` read 0. On such a machine, every heavy command restarts the person's install from its start and then runs beside it, which wastes the part already run. A check that fails under the load the install makes is not run again alone, which is what G7's reading of the load was for. That reading is the one #147 builds on (`frame/plan.md` *Overlap with the release*). `apps/desktop/src/shared/machine.ts#heavyProposal` proposes two turns for a machine of 16 cores and 32 GiB, and a person can set a higher limit in the Machine dialog. The frame held this for G8's machine, which runs one heavy command at a time, so it did not decide what happens past that.

The fix gives a `ready` ask its turn only where no turn at another place is held. Turns at `ready` hold none at another place, so a setup then never runs beside another heavy command, and leaving its turn out of the count stays true.

```ts
// apps/desktop/src/daemon/machine-turns.ts, MachineTurns.give
  private give(): void {
    while (this.running.length < this.limit && !this.running.some((entry) => entry.ask.alone === true)) {
      const [next] = this.ordered();
      if (next === undefined || (next.ask.alone === true && this.running.length > 0)) return;
      // A ready worktree's setup runs beside no other heavy command: it would load the machine for a command whose turn does not count it (`Turn.beside`). `ready` is the last place, so no ask after it waits behind this return.
      if (next.ask.place === "ready" && this.running.some((entry) => entry.ask.place !== "ready")) return;
```

The fix reaches these other statements of the fact. `git grep -n -F -e "only where no other ask waits" -e "after every other" -e "gives its turn up" -e "gives the turn up"` over `apps/desktop/src`, `apps/desktop/test`, `README.md`, `docs` and the frame printed them, and other words may state the fact too. The class comment of `MachineTurns` (`machine-turns.ts:118-131`) gains the sentence that a turn at `ready` is given only while no turn at another place is held. The case at `apps/desktop/test/machine-turns.test.ts:305-312` asks at `ready` while `build` holds a turn and awaits that turn, which the fix never gives. That case takes a later turn: `build` ends first, and its own `beside()` is read before then. The title of the case at `machine-turns.test.ts:262` says "only where no other ask waits", and it gains "or holds a turn at another place". A new case of `machine-turns.test.ts` holds the fix: on `keeper(2)`, a turn at `ready`, then an ask at `gate` that is given its turn; the setup's turn ends, its next ask at `ready` waits, and it gets its turn once the gate's turn ends. The frame's row *Low priority* and H4, and the `to:` of the `add` operation on *Code runs the order, the orchestrator judges*, say "gets a turn only where no other ask waits". The orchestrator corrects those by a correction row, since this round writes no frame text. `README.md:63`, "takes its turn after every other heavy command, and gives the turn up whenever another one asks", stays true.

### 3. A ready worktree whose read against the main checkout throws stays "Waiting to be set up" with no sentence of why, for as long as the cause stands

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/ready-worktree.ts:362-376`, `apps/desktop/src/daemon/ready-worktree.ts:329-335`
evidence: read `apps/desktop/src/daemon/ready-worktree.ts:184-201`, `:329-335`, `:362-376`, `apps/desktop/src/daemon/worktrees.ts:201-210`, `apps/desktop/src/daemon/worktree-setup.ts:37-48`; executed `grep -n "was not kept\|noBase\|no default base\|defaultBase" test/ready-worktree.test.ts test/daemon-ready-worktree.test.ts` in `apps/desktop`, which printed nothing
```

Why it matters: `setKeeping` enters the state `waiting` and then starts a refresh (`ready-worktree.ts:195-200`). `settle` reads the main checkout with no guard. These reads throw: `readSetup` where `.worktreesetup` cannot be read for any reason but a missing file (`worktree-setup.ts:42-45`); `madeFromNow`, through `defaultStart`, where the repository's chosen or default base names no ref the clone holds, as after a chosen remote branch was deleted and pruned; `filesNow` where git cannot list the included paths; and `listed` where git cannot list the worktrees, as where the main checkout moved. The throw reaches `step`, whose `catch` only logs (`ready-worktree.ts:332`). The state stays `waiting`, `why` stays null, and the settings row says "Waiting to be set up, for 3 h." for as long as the cause stands. The person reads a wait that no turn will end. H2 has `held` carry "the sentence of a failure or a hold, which the window shows as it is". No case of the keeper reads a refresh that throws, by the search above.

The fix holds the ready worktree with the error's sentence. A hold removes the ready worktree where one stands, and the next refresh, at a plan or after a fetch, reads again and makes it where the cause is gone.

```ts
// apps/desktop/src/daemon/ready-worktree.ts

/** The sentence of a ready worktree whose read against the main checkout failed, which a later refresh reads again. */
export function unreadSays(error: unknown): string {
  return `The main checkout could not be read for the ready worktree: ${error instanceof Error ? error.message : String(error)}`;
}

  private async settle(repo: string): Promise<void> {
    const keeping = this.keepings.get(repo);
    if (keeping === undefined) return;
    let named: Awaited<ReturnType<typeof readSetup>>;
    let now: MadeFrom;
    let stands: boolean;
    try {
      named = await readSetup(repo);
      if (!named.include && named.command === null) return this.hold(repo, keeping, NO_SETUP_NOW);
      if (named.command !== keeping.command) return this.hold(repo, keeping, COMMAND_CHANGED_READY);
      now = await madeFromNow(repo, this.uses.chosenBase);
      stands = keeping.worktree !== null && (await this.listed(repo, keeping.worktree.folder));
    } catch (error) {
      return this.hold(repo, keeping, unreadSays(error));
    }
    const limit = heldBy(this.uses.planDisk(repo), stands);
    if (limit !== null) return this.hold(repo, keeping, limit);
    const same = keeping.made !== null && sameMadeFrom(keeping.made, now);
    if (same && (stands || keeping.state === "failed")) return;
    await this.drop(repo, keeping);
    await this.make(repo, keeping, now);
  }
```

The case belongs in `apps/desktop/test/ready-worktree.test.ts`. A repository whose chosen base names a branch the clone does not hold, with keeping turned on, reads `held` with `unreadSays`'s sentence and holds no locked worktree. Once the chosen base is cleared, a refresh makes the ready worktree. The `settle` comment at `ready-worktree.ts:353-361` and H2's sentence on `held` gain "or where the main checkout could not be read".

### 4. The built app's case of the settings row reads git's listing before the daemon has made the ready worktree, and its last wait for the removal can pass before the worktree was ever made

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/menu-dialogs.test.ts:218`, `apps/desktop/test/menu-dialogs.test.ts:237`
evidence: read `apps/desktop/test/menu-dialogs.test.ts:195-238`, `apps/desktop/src/daemon/ready-worktree.ts:184-201`, `:448-463`, `apps/desktop/src/renderer/view/ready-worktree.ts:52-61`; `skills/code-review/when-a-case-acts.md`
```

Why it matters: the case drives the built app, whose daemon answers in its own time. At line 217 it waits until the settings say "Waiting to be set up" or "Being set up", and at line 218 it reads `git worktree list` once and expects the lock. The keeper enters `waiting` before it adds the worktree. `setKeeping` enters it and sends the lists before the refresh starts (`ready-worktree.ts:195-200`). `make` enters it again before its add waits for the queue of changes, chooses a block of ports and runs `git worktree add` (`ready-worktree.ts:449-459`). So the settings can say "Waiting to be set up" while git lists no ready worktree. On the owner's Mac, the steps between the Save and line 218 run ahead of the daemon's git, so the case passes. On a slower runner, or under the suite's load, the read lands before the add and the case fails for the daemon's speed. This is the third form of `skills/code-review/when-a-case-acts.md`: a state outside the program read before the program that changes it has answered the act. Phase 4's slowed run slows the window, not the daemon, so it puts the window further behind and cannot show this. At line 237 the case waits until git lists no lock. The turn-on from another window at line 228 was read only through the same `waiting` sentence at line 233, so that wait can pass before the worktree was made. The keeper then adds and removes it after the case has ended.

The fix waits for the listing with the harness's own wait, as lines 222 and 237 already wait for the removal. It also waits for the add before the last turn-off, so the last wait reads a removal.

```ts
// apps/desktop/test/menu-dialogs.test.ts
      await app.until(state(true), "the box ticked and the ready worktree's state again");
      await until(() => (git(second.repo, "worktree", "list", "--porcelain").includes("locked owlery ready worktree") ? true : undefined), "the ready worktree listed");
// …
      await app.until(state(true), "the dialog opened again ticked, with the ready worktree's state");
      await until(() => (git(second.repo, "worktree", "list", "--porcelain").includes("locked owlery ready worktree") ? true : undefined), "the ready worktree listed again");
      await app.click("#settings-ready");
```

### 5. No case reads that the daemon's close ends a ready setup under way: the root's call of the keeper's close was removed and every case still passed

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon.ts:863`, `apps/desktop/test/ready-setup-run-pty.test.ts`
evidence: executed, in `<clone>/apps/desktop`, an `Edit` of `src/daemon/daemon.ts:863` from `const readyEnded = this.ready.close();` to `const readyEnded = Promise.resolve();`, then `node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts test/ready-setup-run-pty.test.ts`, which printed `Test Files  2 passed (2)` and `Tests  12 passed (12)`, then the `Edit` restored; read `apps/desktop/src/daemon/ready-worktree.ts:321-326`, `:496-505`
```

Why it matters: the diff wires the keeper's close into the daemon's close (`daemon.ts:863`, awaited at `:877`). That call ends each ready setup's command and waits for its process. It also sets the keeper's `closed`, which turns every later step of the keeper into nothing. Without it, a ready setup's command runs on after the daemon has closed. A process of the command that ignores the terminal's hangup outlives the daemon, as phase 1's mutant 15 showed of a job's second process. The run's end then takes a step that writes `ready-worktrees.json` after the close (`ready-worktree.ts:496-505`, `:513-529`), where a next daemon may already read that file. Phase 2's record lists the root's wiring of the fetches' listener and of the keeper's start among the seams it broke, and not the close. The break above passed both files that start a daemon with a ready worktree. `daemon-ready-worktree.test.ts` runs no command, and `ready-setup-run-pty.test.ts` runs the setup without the keeper.

The case belongs in `apps/desktop/test/ready-setup-run-pty.test.ts`, since only the layer `pty` can start the setup's terminal, and that file already starts a `Daemon` in its own process. A repository there keeps a worktree ready with a `.worktreesetup` of a command that does not end, such as `sleep 600`. The case waits until the lists say "setting up", then awaits the daemon's `close()`. It expects `readHeavyRuns(runDir)` to hold the ready run's line, named `READY_SETUP_NAME` with no exit code, by the time `close()` has settled, since the giver writes that line when the run ends its turn. With the break, `close()` settles while the command still runs, and the file holds no such line.

## Confirmations

What matched: the change does what issue #135 asks, apart from findings 1 and 2. A repository the person turns keeping on for keeps one ready worktree at the commit a creation from the form would start from, with the included paths copied and the command run (`ready-worktree.ts:448-480`). "New work item" with no branch picked takes it by `git worktree unlock` and `git worktree move` (`ready-worktree.ts:238-266`, `worktrees.ts:294-297`). It is refreshed at a plan, after each fetch of a base, after a take and at the daemon's start, at the machine's last place, and held under the cap on worktrees and the disk kept free (`ready-worktree.ts:75-82`, `:362-376`). The line of a work item that took it shows no setup, since `view/line.ts:18-21` gives words only for `running` and `failed`. The saving is measured through the built daemon and published in `apps/desktop/measurements/ready-worktree.md` *After the build*, whose medians and spreads the round recomputed from its tables. The issue's "renaming its branch" is answered by the chosen row *No branch* of `frame/plan.md`, read.

What matched: what worked before still works where keeping is off, read. `take` returns null before any read where the repository keeps nothing (`ready-worktree.ts:239-240`), and `createWorktree` asks it only where no branch is picked (`worktrees.ts:294-297`). `copyIncluded` reads the same listing through `includedPaths` as before (`worktree-setup.ts:260-268`). `setRepository` without `keepReady` reaches no `await` before its answer, so it answers as it did. There is no deadlock between a take and the keeper's chain, read. A take runs inside the creation's turn of the queue of changes and awaits only `filesNow` and git (`ready-worktree.ts:242-261`). Where git refuses the move, it removes the ready worktree with `removeWorktree` directly and not through the queue. `done` starts the next refresh with `void` (`ready-worktree.ts:250-254`), and so does the fetches' listener (`daemon.ts:341`). Every keeper step that queues a change (`removeReady`, `make`) is one no queued step awaits. A keeper step that drops the ready worktree empties `worktree` before it queues the removal, so a take that runs meanwhile takes none.

What matched: the Machine dialog's title of a ready setup, the last part of its folder (`.owlery-ready-` and a suffix), is what `docs/design.md` *Components and their states* states for every heavy command no work item runs. Neither the issue nor the frame asks for the repository's name there, so the repository's name is not owed by this work. With two repositories kept ready, a person cannot tell the two rows apart by their titles. `gaps.md` *Not done* already leaves that improvement to the orchestrator.

One subject: `apps/desktop/src/daemon/daemon.ts` the root still only builds and wires each subject, and the change adds the keeper's construction, its handles in the other subjects' uses and its start and close, with no decision of the keeper's.

One subject: `apps/desktop/src/renderer/index.html` the file is the window's one page of markup and styles, and the change adds the settings row's elements and their styles to it.

One subject: `apps/desktop/src/renderer/renderer.ts` the file is the renderer's entry that wires the window's modules and draws the lists, and the change adds one import and one redraw call.

One subject: `apps/desktop/test/menu-dialogs.test.ts` the file holds the built app's dialogs that the menus open, and the new case reads the repository's settings dialog that the menu opens.

## Nits

| What differs | Location |
|---|---|
| Phase 2 took phase 1's row of *Not verified* out once its run answered it (`trail/phases/phase-2.md`, "this phase removed it"), where a row is ended by marking it `closed`. The row was added and removed inside this range, so the range's diff shows no removal, and nobody acts on the missing row. | `gaps.md` *Not verified* |
| The chosen row *What the ready worktree was made from* says the walk reads 12,123 entries "in about 90 ms at each take". The built take with the include file took a median of 317 ms against 38 ms without it (`apps/desktop/measurements/ready-worktree.md` *After the build*), so the walk adds about 279 ms inside the daemon. | `frame/plan.md` *Alternatives considered* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether this pull request owes the operations of `## Rule changes` written into `docs/architecture.md`, `docs/architecture.ko.md`, `docs/product.md` and `docs/product.ko.md`. The plugin's `skills/implement/SKILL.md` *Document layout*, the row of `docs/`, has a work item whose subject is the code write each operation in its own pull request. The correction row on H4 of `frame/plan.md` *Judgments of the run* and each phase record leave them to the release's settle. The release's merged items before this branch's merge base wrote none either. Each operation's `from:` still stands once at `5add3b0c3`, by `git grep -n -F` and `git grep -c -F` over `docs`. | `frame/design.md` `## Rule changes` | the orchestrator |
| The suite of `apps/desktop`, its typecheck and the documents' leg over the whole tree. The round ran no run whose only question was whether the build's cases pass, and `gaps.md` *Not verified* labels the suite with the orchestrator as its answerer, which is honest. | `gaps.md` *Not verified* | the orchestrator, in the broad gate after the review rounds |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | Named `apps/desktop/src/daemon/daemon.ts` (995 lines, 991 at the merge base), `apps/desktop/src/renderer/index.html` (1826, 1815), `apps/desktop/src/renderer/renderer.ts` (854, 853) and `apps/desktop/test/menu-dialogs.test.ts` (808, 758), each past the guide of 800. Each holds one subject (`## Confirmations`). |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Printed no line and exited 0, so no case this change adds or changes is a candidate to judge. |
| `ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar.mjs <Resources> <Resources>/default_app.asar`, twice, then `node <clone>/test_tmp_asar.mjs <Resources> <Resources>/default_app.asar`, twice, the probe importing `walkDigest` from an esbuild bundle of `ready-made-from.ts` | Under Electron 45.3.3: digests `a3073c29…` and `ee760ed5…`, the archive read as a folder with modification times `1797334831188` and `1797334831251`. Under Node.js: one digest `94c102bc…` twice, the archive read as a file at `315532800000` (finding 1). |
| `ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar_twice.mjs <Resources>` | `{"electron":"45.3.3","same":true}`: two walks 1.5 s apart in one process gave one digest. |
| `ELECTRON_RUN_AS_NODE=1 <Electron> -e "…require('original-fs').lstatSync('<Resources>/default_app.asar')…"`, and the same through `createRequire(process.execPath)("original-fs")` under Electron and under `node` | Under Electron, `original-fs` read the archive as a file at `315532800000`. Under Node.js, `createRequire(process.execPath)("original-fs")` threw `MODULE_NOT_FOUND` (finding 1's fix). |
| `TMPDIR=<scratch>/tmp ELECTRON_RUN_AS_NODE=1 <Electron> <clone>/test_tmp_asar_utimes.mjs <Resources>/default_app.asar`, and the same under `node` | Under Electron, `{"changed":false}`: a new modification time of a copied archive left the digest as it was. Under Node.js, `{"changed":true}` (finding 1). |
| `esbuild test/test_tmp_ready_beside.ts --bundle --platform=node --format=cjs --external:node-pty --outfile=test/test_tmp_ready_beside.cjs`, then `ELECTRON_RUN_AS_NODE=1 <Electron> test/test_tmp_ready_beside.cjs`, in `<clone>/apps/desktop` | `{"gateWaited":false,"startsBefore":1,"startsAfter":2,"queue":["running gate","running ready"],"gateBeside":0}` (finding 2). |
| Break of `apps/desktop/src/daemon/daemon.ts:863`, `this.ready.close()` replaced with `Promise.resolve()` by `Edit` in `<clone>`, then `node scripts/test-in-electron.mjs test/daemon-ready-worktree.test.ts test/ready-setup-run-pty.test.ts` in `<clone>/apps/desktop`, then the `Edit` restored | `Test Files  2 passed (2)`, `Tests  12 passed (12)`: no case failed (finding 5). The launcher waited 274 s for another worktree's run to give the machine's slots back. |
