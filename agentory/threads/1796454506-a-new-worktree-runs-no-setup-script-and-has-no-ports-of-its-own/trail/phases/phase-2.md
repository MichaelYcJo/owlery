# Phase 2: 1796454506-a-new-worktree-runs-no-setup-script-and-has-no-ports-of-its-own

## What this phase found

The phase was built on `c7b0cea1`, in the commit `cc705a7b`. The frame held. *Scope* items 4 and 6 and the check's case of S11 could each be built as written, and no rule of `docs/` the build read contradicts them. The session that ran the phase restarted after `cc705a7b` was committed. Every run whose result had not been read before the restart was taken again after it, and the results below are from those runs.

### Choices taken from the rows `left to the build`

- **The words of the view's line that names the block, and where it stands.** The view's right column gains the fact "Ports", after "Worktree", whose value is the first and the last port joined by "to", as "41000 to 41009" (`apps/desktop/src/renderer/view/facts.ts#portsFact`). It stands last, so the sentence of `docs/design.md` that places "Route" "after "Base" and before "Worktree"" stays true. A work item that holds no block, and one a daemon of an earlier build sends without `ports`, shows no such fact, as "Route" and "Models" stand only where they hold something. The fact names the ports and not the variables: the README names those (*Scope* item 6). Judged against `frame/design.md` S12 and the form of the column's other facts in `docs/design.md` *Components and their states*.
- **How the run on the real path drives the app.** Through the protocol the window speaks, for the creations, and through the window itself for what the person sees: the app was started with `--remote-debugging-port`, and the script read the view's facts, the inbox line and the setup section from the window's page, and pressed "Run setup again" there. It is described under *The run on the real path* below.

### Gaps of the frame the build filled

- **`docs/design.md` holds no row for the fact "Ports".** Its table *Components and their states* has a row for each fact of the view that stands only where the work item holds it, "Route" and "Models" among them, and `## Rule changes` adds no row for "Ports" to `docs/design.md` or `docs/design.ko.md`. The build took the form of the column's other facts and the place after "Worktree", as stated above. The framer reads this gap, and decides whether `## Rule changes` adds the row.
- **The README case's place.** S14 names "a case that reads both files in the tree" and no file. The case stands in `apps/desktop/test/worktree-ports.test.ts`, beside the case of `PORT_VARIABLES`, since it checks the README against the names that module exports. A case opens a document of the repository only through `apps/desktop/test/own-repository.ts#ownFile`, which throws for a reader `SUITE_READERS` of `scripts/suite-reads.mjs` does not name. So the commit adds `worktree-ports.test.ts` to the readers of `README.md` and `README.ko.md` there, and a change of either README alone now lists the case (`docs/testing.md` *The runs of a work item*). The proofer reads this choice.
- **The README's section.** It stands after "Run it", under the heading "A work item's worktree: its setup and its ports", with the three variables in a table. `scripts/documents-check.mjs` counts the lines opening with `#` and with `|` in both editions, and it passed: "The documents' leg passed: 8 documents, each with its Korean twin.", exit 0.

### What each new case showed red before it passed

- The case of S12 in `view-facts.test.ts` and the case of S14 in `worktree-ports.test.ts` ran before the code and before the READMEs changed. The READMEs were held at `c7b0cea1`'s content for that run. The command was `node scripts/test-in-electron.mjs test/view-facts.test.ts test/worktree-ports.test.ts`, and it exited 1 with 2 of 69 cases failed. S12 failed because the last two facts were "Base" and "Worktree", with no "Ports". S14 failed on "README.md names .worktreeinclude". After the code, the same command passed 69 of 69.
- The case of S11 in `gate.test.ts` asserts that a check's environment holds none of the pane's ports, and the tree already held that (`hooks.ts#withoutPaneVariables`, phase 1). So it was shown red with its one guard removed, as contract rule 15 asks. The mutant `const kept = withoutPorts(env);` to `const kept = { ...env };` in `hooks.ts` failed it, and the failing line was the assertion on `PORT: "41000"`: the environment received held `OWLERY_PORT`, `OWLERY_PORT_COUNT` and `PORT`.

### Mutation runs

Each run is `agentic mutate <file> --tests "node scripts/test-in-electron.mjs <files>"` in `apps/desktop`, at `cc705a7b`.

| File | Cases | Mutants | Red | Survived |
|---|---|---|---|---|
| `src/renderer/view/facts.ts` | `test/view-facts.test.ts` | 3: the fact removed, the last port one past the block, and the fact drawn where the work item holds no block | 3 | none |
| `src/daemon/hooks.ts` | `test/gate.test.ts -t S11` | 1: the ports guard removed, as above | 1 | none |

A control mutant of `facts.ts` that changed only a comment survived, so the command ran the cases and read their result.

### The runs of the phase boundary

- `node apps/desktop/scripts/tests-reading.mjs` over the 7 paths `git diff --name-only c7b0cea1 HEAD` names listed 112 test files: 83 of the layers `logic`, `process` and `pty`, and 29 of the layer `app`. `scripts/suite-reads.mjs` is among the paths, and `own-repository.ts` imports it, which is why the list is long. The 83 passed in one run of `node scripts/test-in-electron.mjs <files>` at `cc705a7b`: 83 files, 1419 cases. Its list holds `file-sizes.test.ts` and `citations.test.ts`, the tree-wide files.
- `pnpm run typecheck` exited 0 at the tree `cc705a7b` committed.
- `OWLERY_BACKGROUND=1 pnpm run test:app` passed 28 files and skipped 3, 286 cases passed and 11 skipped, at `cc705a7b`.
- The screenshot run, `OWLERY_SCREENSHOT_DIR=<scratch>/shots pnpm --filter @owlery/desktop run screenshots`, passed its one case at `cc705a7b` and wrote 92 files. The view's shot and the finished work item's shot each show the fact "Ports" after "Worktree": "41030 to 41039" and "41010 to 41019". The scene stores its work items before the app starts, so each takes a block at the daemon's start, from the real probe of the machine's ports. Which block a shot names therefore depends on which ports other programs held during the run. The work item commits those four shots, Night watch's dark and light of `view` and `finished`, under `screenshots/`. The fact is a row of the column's facts, which `docs/design.md` gives one form in every theme, so no other theme's shot is committed. Which other views of the run show the right column's facts was not read shot by shot.
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` names `apps/desktop/src/daemon/daemon.ts` alone, as in phase 1: 886 lines, 880 at the merge base. This phase did not change that file.

### The run on the real path

The app was built with `pnpm run build` at `cc705a7b`. The script `test_tmp_realpath.sh` in the phase's scratch directory started it as `OWLERY_BACKGROUND=1 OWLERY_WORKTREES=<scratch>/real-3/worktrees CLAUDE_CONFIG_DIR=<scratch>/real-3/claude ./node_modules/.bin/electron . --remote-debugging-port=39271 --user-data-dir=<scratch>/real-3/user-data`. The repository was a `git clone --no-local` of `/Users/yc/Documents/GitHub/owlery` at `3d6b5be`, whose `.worktreesetup` holds `pnpm install`, under the scratch directory. A script connected to the daemon as the window connects and created the work items with `createWorkItem`. Each request carried the file's content as `setupCommand`. The script read the window's page through the DevTools protocol.

Nothing was typed into any pane. Each setup command came from `.worktreesetup` through the protocol's `setupCommand`, and each work item's shell pane was opened and left untouched. So the person's login shell took no typed line. `~/.zsh_history` kept its size, 47740 bytes, and its time, 17:43, through the three runs, and the run's `find "$HOME" -maxdepth 2 -newer <marker> -not -path "$HOME/Library*"` did not list it.

The third run printed:

```
created Setup first: work item 1, ports {"first":41000,"count":10}, setup pane 1, setup state running
  Setup first: setup succeeded, exit code 0, failure null, node_modules in worktree: true, view's Ports fact: "41000 to 41009"
created Setup second: work item 2, ports {"first":41010,"count":10}, setup pane 3, setup state running
  Setup second: setup succeeded, exit code 0, failure null, node_modules in worktree: true, view's Ports fact: "41010 to 41019"
created Setup fails: work item 3, ports {"first":41020,"count":10}, setup pane 5, setup state running
  Setup fails: setup failed, exit code 3, failure null
  Setup fails: its inbox line's setup words: "Setup failed"
  Setup fails: the view's setup section: "SetupRun setup againThe command ended with code 3.Command: exit 3"
  Setup fails: "Run setup again" pressed: true
  Setup fails, run again from its view: setup pane 7 (first 5), failed, exit code 3
driver exit 0
app ended
daemon ended
```

The third work item's setup command was `exit 3`, written into the clone's `.worktreesetup` before its creation. So the run again from the view ran the same command in a new pane, 7, and failed again with code 3. The app and its daemon were sent `SIGTERM` and both ended. After the run no process named the run's folder, and no process ran from the worktree's `electron`. The `find` listed `~/.pyenv/shims`, `~/.cache`, `~/.cache/p10k-yc`, `~/.cache/p10k-dump-yc.zsh` and its compiled copy. Each is a file the person's own login shell writes as it starts, and the run's panes started login shells.

Two runs before it failed in the script and not in the app, each on a fresh clone and a fresh run folder of its own. The first, in `real/`, looked for the second work item's line in the inbox's list while the first work item's view stood in front, and found none within 30 s. The second, in `real-2/`, opened views from the sidebar's lines and read the setup's words from the sidebar's line. The sidebar's line held no `.setup.failed` within the script's 30 s wait. Up to the step that failed, each printed what the third printed. The first printed the first work item's block 41000, its setup `succeeded`, `node_modules` in its worktree and its view's "41000 to 41009", and the second work item's block 41010. The second printed both work items' lines as the third did, and the failed setup with code 3. The third run pressed "Inbox" before it read the line.
