# Review round 2: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

```aicd
target: 398bcce93, fixes 00f053954..398bcce93
```

The round reads the work since `00f053954`: the fixes of round 1 and phase 2, against the tree as the merge `748dfa195` left it. The merge changed nothing by its own resolution. The round found no path on which a folder goes that should stay, and no path on which a removal hides a leftover process from the ending #1760 brought. One promise of the frame holds in the code and in no case.

## Findings

### 1. Nothing fails where a failed removal gives the folder its name back before it writes `none`

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/scripts/suite-folder.mjs:170`, `apps/desktop/src/daemon/gate-folder.ts:146`, `apps/desktop/test/suite-folders-left.test.ts`, `apps/desktop/test/heavy-run-killed.test.ts`, `apps/desktop/test/cut-runner.ts`
evidence: executed `node scripts/test-in-electron.mjs test/suite-folder.test.ts test/gate-folder.test.ts test/gate-folders-left.test.ts test/suite-folders-left.test.ts -t '#1759|S9|S10'` over the order turned round (the first row of *Probes*)
regression: round-1#1
recurs: round-1#1
```

The unit is `remove()` of `suiteFolder`, which `11d0a9c3c` rewrote for finding 1 of round 1, and `removal()` of `gate-folder.ts`, which phase 2 built after it. H2 of `frame/design.md` says that `none` is "written before the folder has its first name back, so a kill between the two leaves a folder a later removal takes". The fix wrote the two steps in that order and gave them no case, which its close says of itself, and phase 2 took the order over the same way.

Why it matters: the order is the one thing that keeps this window shut. Turned round, a process killed between the two leaves the first name with no file `command`, which no later removal takes: the defect of round 1's finding 1 again. With the order turned round in both makers' removals, and in the later removal of `gate-folders-left.ts`, all 23 cases that ran passed. The next edit of either unit can lose the promise with nothing to say so. The window opens only after a removal has failed, so the finding is no `must`.

The case for the launcher, beside "takes the folder of a launcher killed inside its own removal" of `suite-folders-left.test.ts`, was not run here:

```ts
  it("takes the folder of a launcher killed as its failed removal gave the folder its name back (S10, H2)", async () => {
    const parent = folder();
    const maker = join(folder(), "maker.mjs");
    // The removal deletes the file `command` and fails, and the process ends itself directly after the folder has its first name again.
    writeFileSync(
      maker,
      [
        'import fs from "node:fs";',
        'import { syncBuiltinESMExports } from "node:module";',
        'import { join } from "node:path";',
        "const { renameSync, rmSync } = fs;",
        'fs.rmSync = (path) => { rmSync(join(path, "command")); throw new Error("held"); };',
        "let renames = 0;",
        'fs.renameSync = (from, to) => { renameSync(from, to); if (++renames === 2) process.kill(process.pid, "SIGKILL"); };',
        "syncBuiltinESMExports();",
        `const { suiteFolder } = await import(${JSON.stringify(pathToFileURL(ownPath("apps/desktop/scripts/suite-folder.mjs", __filename)).href)});`,
        `const run = suiteFolder({ handed: undefined, shared: true, parent: ${JSON.stringify(parent)} });`,
        "run.starting();",
        "run.remove();",
        "",
      ].join("\n"),
    );
    const { pid, signal } = spawnSync(process.execPath, [maker], { stdio: "ignore" });
    const [name = ""] = readdirSync(parent);
    expect([signal, name.startsWith(`owlery-suite-${String(pid)}-`), name.includes("-removing-")]).toEqual(["SIGKILL", true, false]);
    expect(await removal(parent)).toEqual([removedLine(join(parent, name), pid)]);
  });
```

The runner owes the same case in `heavy-run-killed.test.ts`, through a further variable of `cut-runner.ts` that has `promises.rm` delete `command` and throw, and the second `promises.rename` end the process. The later removals keep the same order at `apps/desktop/scripts/suite-folders-left.mjs:129` and `apps/desktop/src/daemon/gate-folders-left.ts:131`, and no case holds it there either.

```aicd
verdict: fixed 77f1e9a6d
answer: Cases alone were added, and no source changed. The order: a launcher killed directly after its failed removal gave the name back (`suite-folders-left.test.ts`), the runner killed there (`heavy-run-killed.test.ts`, through `OWLERY_CUT_NAMED` of `cut-runner.ts`, whose second rename ends the process itself, so no wait holds it there), and one case each in `suite-folders-left.test.ts` and `gate-folders-left.test.ts` that reads the file `command` as a later removal gives the name back. Seen red: with the two steps turned round in one unit at a time, the case of that unit failed in each of the four. The class is each path through `remove()` of `suiteFolder` and `removal()` of `gate-folder.ts`, held in `suite-folder.test.ts` and `gate-folder.test.ts` where no other file is named. Folder gone: "is removed with all it holds ... and a second removal". Rename fails and the removal succeeds: "is removed under its own name where it cannot be renamed". Rename fails and the removal fails: new, "where it can be neither renamed nor removed". Rename and removal succeed: "is removed with all it holds". Removal fails and the name comes back: the cases that end "goes at a later removal that can", and for a check's run "logs a removal that failed". The write of `none` fails: new, "has its name back where its removal fails and its file `command` cannot be written". The rename back fails: new, "keeps the name its removal gave it". Two calls at once: "once either of two calls of its removal at once has ended" in `gate-folder.test.ts`; the launcher's removal is synchronous, so two calls of it cannot overlap. Killed while the folder has the second form, before, inside or after the deletion or after the write of `none`: the cases "killed inside its own removal" of `suite-folders-left.test.ts` and `heavy-run-killed.test.ts`, whose second form a later removal takes without reading `command`. Killed after the name came back: the new cases above. The new cases of the three failing paths were seen red too: with the write of `none` dropped, with a failed write let end the removal, and with the line naming the first name after a failed rename back.
location: `apps/desktop/test/suite-folder.test.ts`, `apps/desktop/test/gate-folder.test.ts`, `apps/desktop/test/gate-folders-left.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `remove()` renames the folder to the form a removal gives before it deletes anything (`apps/desktop/scripts/suite-folder.mjs:154` to `:178`), so what a kill inside it leaves goes at the next launcher. The case "takes the folder of a launcher killed inside its own removal" stops a real process there with `command` gone, sees a removal leave the folder while that process runs, kills it, and sees the next removal take it. The four inputs the replaced lines handled stand, each with a case, and so does a rename that fails. The order the fix added is finding 1. A run that measures begins no removal (`apps/desktop/scripts/test-in-electron.mjs:243`), with a case for each side.

```aicd
confirms: round-1#2
```
What holds: the line reads `that was removing it` for a name of the second form and `that made it` for the first, in the launcher's module and in the product's (`apps/desktop/src/daemon/gate-folders-left.ts:52`), and the cases expect each word.

What matched: whether the change does what the issue asks. The daemon's start and each making of a run's folder remove the runner's folder whose maker has ended, and each folder is named in one line. `apps/desktop/test/heavy-run-killed.test.ts` kills real runners and `suite-folder-runs.test.ts` real launchers.

What matched: whether a folder that should stay does stay, read in `apps/desktop/src/daemon/gate-folders-left.ts`, `gate-folder.ts` and `chain-command-own-ends.ts#run`:

- **A live run.** Its maker's id is held, so the entry is passed over before anything of it is read. A process's own folders are among those.
- **A heavy command that goes on after its runner was killed.** `starting()` empties `command` with no `await` between it and the spawn, and `started()` writes the shell's id directly after it. A kill at any point leaves an empty file or the id of a process that runs, and the folder stays on both. The id is the shell's: a process the command put in the background and outlived does not keep the folder, as it does not at a normal end.
- **An id the system gave again.** Where the maker's id or the shell's is held by another process, the folder stays until that process ends. Neither direction deletes.
- **Another person's folder, a link, a file, a like name.** Each is refused by its own check, on `lstat` and on the whole name, for both prefixes and both forms.
- **A cut removal.** The second form is given by a maker only where its command was not started or has ended, and by a later removal only after it read `command`, so a name of that form is never a running command's.
- **Two removals at once.** The rename decides, and a second removal of one process passes the first one's names over, since they hold its own id.

What matched: whether a removal can hide a leftover from #1760's ending. `gate-leftovers.ts` and `leftover-ends.ts` find a run's folder as text in a process's arguments and environment. `run-makers.ts#runState` answers `ended` from a maker that no process holds before it asks whether the folder stands, so a folder that went early leaves the answer as it was. While a removal is under way, the name of the second form makes `runningMakers` count the removing process as a maker, which spares what descends from it and signals nothing more. A process that waits only while its folder stands ends by itself once the folder goes, as `frame/design.md` says under its scenarios.

What matched: whether what worked before still works. A check's run's folder goes by its maker's id alone, as before, now with the whole name and the owner. That one can still be the folder of a pane's `gate` that was killed while its check runs on, which stood before this work and which *Scope* of `frame/design.md` leaves out.

What matched: whether the tests protect the change, but for finding 1. The seams of phase 2 are the runner's calls of `starting`, `started` and `removeLeftFolders`, and `trail/phases/phase-2.md` names a red case for a break of each.

The departures from the frame that `trail/phases/phase-2.md` names, each judged on the code:

- **Two calls of a maker's own removal at once share one removal.** The build is right. A second call would find no folder under the first name and end at once, and the signal's end would then raise the signal in the middle of the first. The case "no longer stands, under any name" holds it. The frame says nothing of it and nothing outside the module reads it, so it is the builder's choice.
- **The further sentence of both editions of `docs/architecture.md`**, on the renaming that comes first, holds against the code, and without it the sentence before it would be false of a folder a cut removal left. The two editions say the same.
- **The `check:` line** rightly names `heavy-run-killed.test.ts`, whose cases hold what the rule says of a killed runner.
- **`## Removes`** is behind the build, and so are the texts of `## Rule changes`: they are rows of *Nits*.

The suite's daemons that name no parent folder: most test files that start one name none, and neither does the helper `chain-run.ts`, so each such daemon removes from the machine's `/tmp` at its start. With the rule as it stands this harms no live run, since it is the rule the person's own daemon follows there. Two things remain. A branch whose rule is wrong, committed and not mutated, runs that rule over `/tmp` in its broad run and its daemon cases, and since this work that reaches the runner's folders of other sessions too. And a line that names a folder of the person's then goes to a test's output, not to the daemon's log. Both stood before this work for `owlery-gate-`, and the cure is in the suite's helpers and not in the removal, so it belongs in an issue of its own.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints eleven lines, all `paired`, each a case of the product's module beside one of the launcher's script. The two share no code, by a `chosen` row of `frame/plan.md`, so each case holds a fact its pair cannot:

- `gate-folder.test.ts:113` with `suite-folder.test.ts:140` stands: the fallback of each maker's own removal.
- `gate-folders-left.test.ts:254` with `suite-folders-left.test.ts:192` stands: the check for a link in each removal.
- `gate-folder.test.ts:73` with `suite-folder.test.ts:175` stands: the refusal of each maker, from before this work.
- `gate-folders-left.test.ts:188` with `suite-folders-left.test.ts:206` stands: the owner's check of each removal, the first over both prefixes.
- `gate-folder.test.ts:103` with `suite-folder.test.ts:130` stands: the write of `command` that fails, in each maker.
- `gate-folders-left.test.ts:231` with `suite-folders-left.test.ts:118` stands: the maker's check of each removal.
- `gate-folders-left.test.ts:200` with `suite-folders-left.test.ts:225` stands: the second form of the name in each removal.
- `gate-folders-left.test.ts:239` with `suite-folders-left.test.ts:143` stands: the reading of `command` in each removal.
- `gate-folders-left.test.ts:217` with `suite-folders-left.test.ts:87` stands: what each removal takes, and its line.
- `gate-folders-left.test.ts:266` with `suite-folders-left.test.ts:279` stands: the failure of each removal, the first also over a check's run's folder.
- `gate-folder.test.ts:160` with `suite-folder.test.ts:182` stands: a `tmp` that cannot be made, in each maker, from before this work.

## Nits

| What differs | Location |
|---|---|
| It says that the case that leaves an ended runner's folder stays. The build took that folder out of the case, and the heavy command's case of a `command` that is absent, empty or holds anything else holds it, in the same file. The pull request's body copies this section, so it is corrected before `agentic pr-body` runs. | `agentory/threads/1797939883-the-folder-a-killed-run-left-goes-at-a-later-one/frame/design.md` *Removes* |
| The `to` texts lack the sentences the documents hold on the renaming that comes first, in `docs/testing.md`, `docs/architecture.md` and their Korean editions, and on a run that measures, in `docs/testing.md` and its Korean edition. The `to` of the `check:` line of `docs/architecture.md` and its Korean edition lacks `apps/desktop/test/heavy-run-killed.test.ts`. | `agentory/threads/1797939883-the-folder-a-killed-run-left-goes-at-a-later-one/frame/design.md` *Rule changes* |
| H3 says that a folder in the second form "was judged by the removal that renamed it". A maker's own removal, which H1 now counts among them, reads no file and knows that its command was not started or has ended. | `agentory/threads/1797939883-the-folder-a-killed-run-left-goes-at-a-later-one/frame/design.md` *Data & interfaces* |
| *Scope* item 3 has the launcher begin the removal once it has made its folder under `/tmp`, with no word on a run that measures, which begins none by a row of `frame/plan.md` *Judgments of the run*. | `agentory/threads/1797939883-the-folder-a-killed-run-left-goes-at-a-later-one/frame/design.md` *Scope* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| An issue of its own for the suite's daemons that name no parent folder. A search of the open issues for `gateFolderParent` found none. | `apps/desktop/test/` | the orchestrator |
| An issue for the folder of a pane's `gate` that was killed while its check runs on, which *What the daemon could do beyond the issue* calls better filed. This work makes the loss come sooner, since each heavy command's run now begins the removal too. | `frame/design.md` | the orchestrator |
| The run of phase 2's *Verified by* cell over the machine's own `/tmp` | `gaps.md` *Not verified* | the orchestrator, before the preflight |
| The whole suite, the built app's files that phase 2's change of `apps/desktop/src/` owes, the repository-wide lint and the typecheck | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| In the round's clone, with the write of `none` moved after the rename back in `suite-folder.mjs`, `gate-folder.ts` and `gate-folders-left.ts`, all three at once, and `TMPDIR` naming a folder of the round's own: `node scripts/test-in-electron.mjs test/suite-folder.test.ts test/gate-folder.test.ts test/gate-folders-left.test.ts test/suite-folders-left.test.ts -t '#1759\|S9\|S10'` | No case failed: 23 passed and 28 were left out by the title, exit 0 |
