# Review round 1: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

```iadd
target: 62bd4a2af against origin/release/v0.8.0
```

This is the work item's first round, so no earlier round's coordinate was carried. In this record `<scratch>` is the round's scratch folder outside the repository, and `<clone>` a `git clone --no-local` of the branch at the target inside it, with the worktree's dependency folders copied in.

## Findings

### 1. A package whose `daemon.js` matches an earlier package's runs the earlier package's chain command, role bundle and node-pty

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/daemon-files.ts:100`, `apps/desktop/src/main/daemon-files.ts:102`, `apps/desktop/src/main/daemon-files.ts:46`, `apps/desktop/src/package/package.ts:330`, `apps/desktop/test/daemon-files.test.ts`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/plan.md:29`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:128`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:137`
evidence: executed `node <scratch>/test_tmp_same_script_other_files.cjs` on `daemon-files.ts` bundled with esbuild from the target; executed `git show --stat bbfde5b1e`; executed `git grep -n -F -e 'builds/<build>' -e "name of the daemon's build" -e "join(builds, build)" -e "join(builds, packageBuild)" -e "the build's name" -- .`; read `apps/desktop/build.mjs:74`, `apps/desktop/src/main/daemon-files.ts:94-130`
```

Why it matters: `wholeCopy` names the copy by the SHA-256 of `dist/daemon.js` alone (`daemon-files.ts:100`), and it returns a copy that stands under that name as soon as the copy's `daemon.js` has those bytes (`daemon-files.ts:102`, `mayRun` at `:46`). Nothing compares the copy's `chain.js`, `bundle/` or `node_modules/` with the app's. The role bundle is not bundled into `daemon.js`: `build.mjs:74` copies `role-bundle/` into `dist/bundle` as files. So two packages whose `daemon.js` agree share one copy, and the second package's daemon runs the first package's chain command, role bundle and node-pty.

The probe made that state. It used two stand-in packages whose `daemon.js` agreed and whose chain command, role bundle and `pty.node` differed. After the first package's start, the second package's start ran from the same copy and read `chain A`, `crafter A` and `pty A`.

Such packages are not hypothetical. The version is the only part of `daemon.js` that moves with each package, and every package built from one release branch carries one version. #1188 (`bbfde5b1e`) changed the role bundle, its tests and records, and no file `daemon.js` is built from. A package built after such a commit therefore runs the role bundle of a package built before it, wherever that earlier copy still stands. The owner's runs on the release branch take exactly such packages: Q1 of `frame/questions.md` and #266's run. The owner then judges a role bundle or a chain command that is not the one under test, and nothing says so. Before this work a newly started daemon read the files of the app that started it.

The frame foresaw two builds sharing a name and chose it anyway (`frame/plan.md:29`). Its ground was that "the script is bundled from the same modules as the chain command, and S5 runs only a copy the app's own start made whole". That ground does not cover the role bundle, which no script holds, and S5 judges the script alone. The fix needs a correction row of that `chosen` row, of H1 (`frame/design.md:128`, "where `<build>` is the build of the app's own `dist/daemon.js`") and of the `to` of the first two operations of `## Rule changes` (`frame/design.md:137`, "under the name of the daemon's build", and its Korean twin). `daemon.json`'s `build` stays the SHA-256 of the script, so the load's comparison of builds (#133) does not change.

The `git grep` above lists the other statements of the name: the comments at `daemon-files.ts:6`, `:84`, `:87` and `:116`, `package.ts:330`, the title at `daemon-files.test.ts:130`, `changelog.md:5` and `frame/plan.md:23`, `:33` and `:94`. A search on these words is a sample, so the fix pass also reads the module's and the cases' other mentions of "the build's name". One way to make the fix is below. It reads the app's members, about 5.4 MB, once at each start where no daemon answers, and not at a load that finds one. The frame's rejected row read the 5 MB twice at every start.

```ts
// apps/desktop/src/main/daemon-files.ts
import { createHash } from "node:crypto";
import { readFileSync, readdirSync, statSync } from "node:fs";

/**
 * The name of the copy of the app's daemon files: the SHA-256 over the path and
 * the bytes of each file a copy holds, read from the app's folder, so two
 * packages whose `daemon.js` agree and whose chain command, role bundle or
 * modules differ take two names. Symbolic links are followed, as `copyTree`
 * follows them. Gives nothing where a member of `DIST_MEMBERS` cannot be read.
 */
export function copyName(appDir: string): string | undefined {
  const hash = createHash("sha256");
  const add = (from: string, as: string): void => {
    if (statSync(from).isDirectory()) {
      for (const name of readdirSync(from).sort()) add(join(from, name), `${as}/${name}`);
      return;
    }
    hash.update(`${as}\0`).update(readFileSync(from)).update("\0");
  };
  try {
    for (const name of DIST_MEMBERS) add(join(appDir, "dist", name), name);
    for (const name of OUTSIDE_MODULES) {
      const from = join(appDir, "node_modules", name);
      if (existsSync(from)) add(from, `node_modules/${name}`);
    }
  } catch {
    return undefined;
  }
  return hash.digest("hex");
}

// in wholeCopy, in place of `const copy = join(builds, build);`; `mayRun(copy, build)` still judges the script
const name = copyName(appDir);
if (name === undefined) throw new Error(copyRefusal(builds, `a file of ${join(appDir, "dist")} cannot be read`));
const copy = join(builds, name);
```

`package.ts:330` then expects the copy under that name: it computes the name with `copyName(appFiles)`, which `package.ts` imports from `../main/daemon-files`, and plants its folder of the package's own name under it. A case of `daemon-files.test.ts` holds the fix with two stand-in app folders whose `daemon.js` agree and whose `bundle/` differ: the second start runs a copy whose `bundle/` has the second folder's bytes.

```iadd
verdict: fixed 9ef825d30
answer: Built to the fold's design (`frame/design.md` *Scope* item 9 and S14, `493c644c3`), not to the round's paste-ready fix, which the fold rejected in `frame/plan.md` *Alternatives considered* ("The copy is named by a hash of its files…"). `copyHash(dist, nodeModules)` of `apps/desktop/src/main/daemon-files.ts` hashes each folder's and file's path in the copy, in name order, with each file's length and bytes, for `chain.js`, `bundle/` and each folder of `OUTSIDE_MODULES` that stands, following symbolic links and leaving out `daemon.js`; `apps/desktop/build.mjs` now builds `daemon.js` last, after the two steps that write into the bundle, writes the hash at its head as a comment and takes its `external` list from `OUTSIDE_MODULES`, so `buildOf`, `wholeCopy`, `mayRun`, `otherBuild` and `package.ts` are unchanged. No mechanism was replaced: the copy is still named by the build of `daemon.js`. Choices from the three new `left to the build` rows: a banner comment, not a constant; no file mode in the hash; the daemon's `external` list from `OUTSIDE_MODULES` (the chain command's `["node-pty"]` and the main process's list stay as written). Cases: eight kinds of difference, no byte of `daemon.js` read, one hash for the same files at two places (`apps/desktop/test/daemon-files.test.ts` *copyHash*), and the built `dist/daemon.js` holding `copyHash` of the `apps/desktop` it was built in (`apps/desktop/test/daemon-files-app.test.ts` *the built daemon's script*). Seen red: `agentic mutate src/main/daemon-files.ts --timeout 1800` with six mutants (reads `daemon.js`; reads no bytes; reads no path; skips `ws`; reads `ws` alone; reads `chain.js` alone) and `--tests "node scripts/test-in-electron.mjs test/daemon-files.test.ts -t copyHash"` printed `agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (42.9s)`; `agentic red --from 4f99d4dc1 --timeout 1200 --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts -t built" build.mjs` printed `agentic red: red (exit 1 with the paths as 4f99d4dc1 holds them, exit 0 at HEAD 1376cf841; …)`, its failing line the `toContain` of the hash. The finding's `git grep` run again at `1376cf841` still prints `daemon-files.ts:6`, `:117`, `:120`, `:133`, `:149`, `package.ts:330`, `daemon-files.test.ts:131`, `changelog.md:5`, `frame/design.md` and `frame/plan.md` lines and this record: each stands, since the fold keeps the copy's name as the build of `daemon.js`, whose bytes now change with every member. Real path at `1376cf841`: `pnpm --filter @owlery/desktop run package` then `package:verify`, every check `ok`, the daemon's `script` under `builds/27714ccb…/`, and the package's `daemon.js` opens with the hash comment. The hash is read from the build machine's `node_modules`, and the package's copy is the packager's copy of those folders, so a change of the packager alone that changes the files it copies would not change the hash (read, not probed). Phase records left as their commits hold them: `trail/phases/phase-1.md` *Decisions settled while writing the code* says `OUTSIDE_MODULES` follows the `external` lists of `build.mjs`, where HEAD's `build.mjs` takes the daemon's list from it; `trail/phases/phase-2.md` *The frame, judged before the build* says the README names 0.7.0, where HEAD names 0.8.0 (round 1's nit, written in `1376cf841`, with the `gaps.md` *Not done* item removed).
location: `apps/desktop/build.mjs`
```

### 2. A daemon a window is attached to loses its copy where two apps of different builds start daemons on one run folder at once

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/main/daemon-files.ts:184-200`, `apps/desktop/src/main/daemon-files.ts:141-155`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/plan.md:39`
evidence: read `apps/desktop/src/main/daemon-files.ts:184-200`, `apps/desktop/src/main/daemon-client.ts:97-131`, `apps/desktop/src/daemon/main.ts:122-123`, `apps/desktop/src/renderer/renderer.ts:753-756`; executed `git grep -n "requestSingleInstanceLock" -- src` in `apps/desktop`, which printed nothing
```

Why it matters: the removal of the other copies (`findOrStart`, `daemon-files.ts:186`) keeps only the folder of the script the answering daemon's `daemon.json` names. Two apps of different builds can run on one user data folder, since the app takes no single-instance lock (the `git grep` above). Each daemon writes `daemon.json` at its start whatever stands there (`daemon/main.ts:123`). Each app's `ensureDaemon` accepts the file only while it names that app's own child, polled every 100 ms (`daemon-client.ts:118-119`).

The course that reaches it:

1. App Y, of the newer build, loads while app X runs, and stops X's daemon, which runs nothing.
2. X's window loses its connection and reloads one second later (`renderer.ts:753-756`).
3. Where Y's daemon has not written `daemon.json` by then, X starts a daemon of its own from its copy, so two daemons start at once.
4. Y's daemon writes `daemon.json` first. Y's poll sees it, returns it, and Y's `findOrStart` removes `builds/<X>`.
5. X's daemon writes `daemon.json` next. X's poll sees it, returns it, and X's `findOrStart` removes `builds/<Y>`.

Each window is now attached to a daemon whose copy is gone. Each daemon opens no new pane, because node-pty starts `spawn-helper` from the removed folder, and launches no role session with its `bundle/`. That is the defect the issue removes, and nothing in the window says so. Before this work the same race left two daemons with their files in place.

Claimed: the frame's chosen row (`frame/plan.md:39`) and `trail/phases/phase-2.md` *Two apps of different builds starting on one run folder at once* accept the loss because the daemon that loses its files is one that "no window is attached to" or "no window waits for". Found: at step 5 X's `ensureDaemon` accepts its own daemon after Y's removal, so X's window waits for that daemon and attaches to it. Y's window stays attached to its daemon after X's removal. The phase record also puts the window at "the second a start takes". Step 2 sets it to the start of Y's daemon against X's reload one second later, which a loaded machine stretches.

The fix keeps a copy while a process started from it lives, as `beingWritten` already keeps a half copy while its writer lives. That replaces the reading of which copy to keep, so it keeps what the removal handles today. A copy the answering daemon's `daemon.json` names stays. A half copy whose writer lives stays, and one whose writer ended goes. A folder of a build no living process runs from goes, a `daemon.json` with no `script` among the cases. It also covers the daemon of the frame's accepted case, which outlived its app's wait.

```ts
// apps/desktop/src/main/daemon-files.ts: a marker beside each copy names a process started from it
/** A marker beside a copy, `.runs-<pid>-<copy name>`, that names a process started from the copy. */
const RUNS_NAME = /^\.runs-(\d+)-(.+)$/u;

// in startFromFiles, around the start: the app's own id marks the copy until the start returns, and the daemon's id after it
// `writeFile` from node:fs/promises; `builds/` stands, since `wholeCopy` made it
const copyFolder = basename(dirname(script));
const starting = join(buildsFolder(acts.runDir), `.runs-${process.pid}-${copyFolder}`);
await writeFile(starting, "");
try {
  const found = await acts.start(script);
  if (found.pid !== undefined) await writeFile(join(buildsFolder(acts.runDir), `.runs-${found.pid}-${copyFolder}`), "");
  return found;
} catch (error) {
  if (error instanceof DaemonEnded) await rm(dirname(script), { recursive: true, force: true }).catch(() => undefined);
  throw error;
} finally {
  await rm(starting, { force: true });
}

// in removeOtherCopies: a copy a living marker names stays, and a marker whose process ended goes
const living = new Set(names.flatMap((name) => {
  const marker = RUNS_NAME.exec(name);
  return marker && exists(Number(marker[1])) ? [marker[2]] : [];
}));
for (const name of names) {
  if (name === kept || beingWritten(name) || living.has(name)) continue;
  const marker = RUNS_NAME.exec(name);
  if (marker && exists(Number(marker[1]))) continue;
  await rm(join(builds, name), { recursive: true, force: true }).catch(() => undefined);
}
```

`DaemonStartActs`' `Found` then reads `{ script?: string; pid?: number }`, which `Discovery` already is. The markers stand beside the copy and not in it, so the case of S2 (`daemon-files.test.ts`, "writes no file under it or beside it") is read again: it now holds that a later start writes no file under the copy. A case holds the fix with two acts on one run folder. The first start's stand-in daemon is a living process, and the second start's answering daemon names another copy: the first copy stays while that process lives and goes once it has ended. The fix needs a correction row of the `chosen` row at `frame/plan.md:39`.

```iadd
verdict: deferred #1271
answer: The fold at `493c644c3` rejected the marker fix for this work and moved two daemons on one run folder out of *Scope* (`frame/design.md` *Scope*, out, "Two daemons on one run folder at once"; `frame/plan.md` *Alternatives considered*, the two rows after "The app removes every folder…"), and the orchestrator's row of `frame/plan.md` *Judgments of the run* (`7c704adac`) names #1271, filed on 2026-12-15, as its home. No code changed for it in this pass.
```

### 3. The `check:` line `## Rule changes` writes for *What a session survives* names no file that holds a replaced app folder under a running daemon

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:147`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:152`
evidence: read `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:137`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:147`, `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:152`, `apps/desktop/test/daemon-files-app.test.ts:182-205`, `apps/desktop/test/daemon-files-starts.test.ts:75-115`
```

Why it matters: the settle writes the `to` of these two operations into `docs/architecture.md` and its Korean edition as the `check:` line of the rule. That `to` adds `apps/desktop/test/daemon-files.test.ts` alone. The frame left the choice of test files to the build, and the build put the case that holds the rule's first claim, "an update or a person may replace the app under a working daemon" (`design.md:137`), in `apps/desktop/test/daemon-files-app.test.ts`. That case starts the built daemon from a copy and replaces the stand-in app folder under it. The build also put the case of a copy whose daemon ended in `apps/desktop/test/daemon-files-starts.test.ts`. A later change to the rule runs the files its `check:` line names, and would not run the one case that replaces the folder. The settle would write a `check:` line that leaves out the case of the rule's central claim.

```
  to: check: apps/desktop/test/daemon-client.test.ts apps/desktop/test/daemon-restart.test.ts apps/desktop/test/daemon.test.ts apps/desktop/test/discovery.test.ts apps/desktop/test/stop-record.test.ts apps/desktop/test/view-connection.test.ts apps/desktop/test/view-removal.test.ts apps/desktop/test/daemon-panes-alive.test.ts apps/desktop/test/daemon-client-reads.test.ts apps/desktop/test/daemon-files.test.ts apps/desktop/test/daemon-files-starts.test.ts apps/desktop/test/daemon-files-app.test.ts
```

The same `to` stands for both operations, the English at `design.md:147` and the Korean at `design.md:152`, as a correction row of `frame/plan.md` *Judgments of the run*.

```iadd
verdict: fixed 493c644c3
answer: The framer's fold rewrote the `to` of both `check:` operations of `frame/design.md` *Rule changes* (English and Korean) to add `apps/desktop/test/daemon-files-starts.test.ts` and `apps/desktop/test/daemon-files-app.test.ts`, as the finding's text gives it, and the `left to the build` row on test files now keeps a case of the rule's claims in a file its `check:` line names. This pass's new cases stand in `daemon-files.test.ts` and `daemon-files-app.test.ts`, both on that line.
```

## Confirmations

What matched: the packaged app starts its daemon from a copy outside the app's folder that holds the script, the chain command, the role bundle, node-pty and `ws`, and `daemon.json`'s `build` stays the SHA-256 of the script the daemon runs. Read `apps/desktop/src/main/main.ts:116-121` and `apps/desktop/src/main/daemon-files.ts:94-130`. Executed: the narrow run of `test/daemon-files.test.ts`, `test/daemon-files-starts.test.ts`, `test/discovery.test.ts`, `test/daemon-client-reads.test.ts` and `test/daemon-client.test.ts`, 58 cases passed. Finding 1 covers a second package whose `daemon.js` matches the first's.

What matched: a daemon started from a copy opens a pane, launches a role session with the copy's `bundle/` and runs the copy's `chain.js` once the stand-in app folder is removed, and again once a folder of another build stands at its path. Executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts` in `apps/desktop`, 2 cases passed. The case waits on the daemon's messages and on files the stand-ins write whole, through `until`, and reads no state on a span of time, so it is no case of the class `skills/code-review/when-a-case-acts.md` names.

What matched: a copy written half is never run. The copy is written under `.partial-<pid>-<hex>` and renamed whole, and `mayRun` runs a copy only where its script has the app's bytes. Read `apps/desktop/src/main/daemon-files.ts:94-130`. Executed: the cases of S4, S5 and S7 in the narrow run above.

What matched: the copies no daemon runs from are removed each time a daemon answers. Read `apps/desktop/src/main/daemon-files.ts:141-155` and `:184-188`. Finding 2 covers two apps of different builds at once.

What matched: what worked before still works. An app started from a checkout starts its daemon from `dist/daemon.js` and writes nothing under `builds/`. Read the case at `apps/desktop/test/daemon-restart.test.ts:110-115`, and phase 2's `packaged: true` mutant, which made it red. A `daemon.json` without `script` reads as before. The load's comparison of builds does not read `script`. Executed: `test/discovery.test.ts` and `test/daemon-client-reads.test.ts` in the narrow run.

What matched: the tests protect the seams the diff touches. Three breaks in `<clone>` each failed a case on the other side of the seam (`## Probes`). The wiring `packaged: app.isPackaged` toward `false` has no case of the suite, as the frame's row "The app started from a checkout" decides. Phase 2's `package:verify` against a package built from `978bdf728`'s `main.ts` and `daemon-client.ts` failed on "daemon.json's script" (`trail/phases/phase-2.md`, read as a claim), which is that break on the real path.

What matched: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines.

What matched: the case candidate `gated` at `apps/desktop/test/daemon-files-starts.test.ts:121`, `it.runIf(process.platform === "darwin")`, stands. The case reads and writes `com.apple.quarantine` with macOS's `xattr`, which exists on macOS alone, and the copy the attribute matters for is made on macOS alone.

What matched: the case candidate `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`, at 14 of 20 shared title words, stands. The first case reads back `daemon.json`'s `build`, and the second its `script`, with a non-text `script` read as none. Removing the reading of `script` failed the second case alone (`## Probes`), so the two cases hold two facts.

## Nits

| What differs | Location |
|---|---|
| *Scope* item 8 and S13 name the release from which a plain Quit is enough "by the version `apps/desktop/package.json` holds once the base holds the release's version move", and the *Overlap with the release* row of #1228 has phase 2 merge that base first. The README names "0.7.0 or earlier" and "a later version" instead, since the base still read 0.7.0. A person reading the README does the same thing either way, and `gaps.md` *Not done* holds it. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/frame/design.md:84` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the crafters' hand-backs labelled the suite `unverified`. Neither phase record names the broad gate or labels the whole suite: each names only the narrow runs, and phase 2's batch of built-app files, which failed in two files before a rerun of those two passed. | `agentory/threads/1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder/trail/phases/phase-2.md` *The phase boundary's runs* | the orchestrator |
| The two built-app cases outside this diff that failed once in phase 2's batch, `test/diff-view.test.ts` scenario 12 and `test/files-view.test.ts` scenario 3. Phase 2 names their cause as a read between the stand-in editor's creation of its note and its write. This round did not open those files, and whether that cause holds and takes an issue is not judged here. | `apps/desktop/test/diff-view.test.ts`, `apps/desktop/test/files-view.test.ts` | the orchestrator |
| `package` and `package:verify` at the target. The round read phase 2's run of both at `1476bd9cd`, whose code is the target's, and did not run a package. | `apps/desktop/src/package/package.ts` | the orchestrator, in its runs on the real path |

## Probes

| Command | Result |
|---|---|
| `node_modules/.bin/esbuild src/main/daemon-files.ts --bundle --platform=node --format=cjs --outfile=<scratch>/daemon-files.cjs` in `apps/desktop`, then `node <scratch>/test_tmp_same_script_other_files.cjs` | Two stand-in packages whose `daemon.js` agree and whose `chain.js`, `bundle/` and `pty.node` differ. After the first package's start, the second package's start was handed the same copy, which read `chain A`, `crafter A` and `pty A`, exit 0 (finding 1). |
| `node scripts/test-in-electron.mjs test/daemon-files.test.ts test/daemon-files-starts.test.ts test/discovery.test.ts test/daemon-client-reads.test.ts test/daemon-client.test.ts` in `<root>/apps/desktop` | 5 files, 58 cases passed. |
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/daemon-files-app.test.ts` in `<root>/apps/desktop` | 1 file, 2 cases passed. |
| Break of the seam `daemonForLoad` to the act it is handed: `return attach();` replaced by `return ensureDaemon(runDir, daemonScript);` in `<clone>/apps/desktop/src/main/daemon-client.ts`, then `node scripts/test-in-electron.mjs test/daemon-client.test.ts` | Failed: "gives the daemon its attach act gives, which it calls once, …" of `daemonForLoad`, 1 of 20. Restored. |
| Break of the seam `ensureDaemon` to `findOrStart`'s removal: `throw new DaemonEnded(` replaced by `throw new Error(` in `<clone>/apps/desktop/src/main/daemon-client.ts`, then `node scripts/test-in-electron.mjs test/daemon-client.test.ts test/daemon-files-starts.test.ts` | Failed: "rejects at once … as a DaemonEnded" of `ensureDaemon`, and "rejects with the daemon's last line where the daemon started from a copy whose modules were emptied …" of `daemon-files-starts.test.ts`. Restored. |
| Break of the seam `readDiscovery` to the removal's kept copy: the reading of `script` removed in `<clone>/apps/desktop/src/daemon/discovery.ts`, then `node scripts/test-in-electron.mjs test/discovery.test.ts test/daemon-files-starts.test.ts test/daemon-files.test.ts` | Failed: "reads back the script a daemon named, …" of `discovery.test.ts`, and the case of S8 of `daemon-files-starts.test.ts`. Restored, and `git -C <clone> status --porcelain` printed nothing. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` at `<root>` | No file grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` at `<root>` | Two lines: `gated` at `apps/desktop/test/daemon-files-starts.test.ts:121`, and `paired` of `apps/desktop/test/discovery.test.ts:44` and `:57`. Each is judged under `## Confirmations`. |
