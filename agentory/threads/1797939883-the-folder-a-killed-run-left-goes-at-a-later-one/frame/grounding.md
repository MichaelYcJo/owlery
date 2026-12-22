# Grounding: 1797939883-the-folder-a-killed-run-left-goes-at-a-later-one

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md`, *The runs of a work item*, the paragraph on the launcher's folder | Where the launcher makes its folder, and that one inside a handed folder is named by that folder. The work keeps both and looks under `/tmp` alone. |
| `docs/architecture.md`, *Code runs the order, the orchestrator judges*, the paragraphs of the broad gate and of heavy commands | A check's run's folder is removed by its maker's id at the daemon's start and at the next run's folder. The work extends that to the runner's folder. |
| `docs/architecture.md`, *Overall layout* | A new subject stands in a module of its own. |
| `CLAUDE.md`, *Framing and research* | What produces the folders is named before their removal is framed. |

## Facts

**Which folders stand.** `executed` on 2026-12-22 by a probe that lists, reads and measures, and removes nothing.

- `/tmp` held 25 folders `owlery-suite-`, none `owlery-heavy-` and none `owlery-gate-`. 20 of them were older than every launcher that ran, so their makers had ended. The oldest was 24 hours old, about as old as the change that gave each run its folder.
- 18 of the 20 took 12 KB each and held no app and no file of a case. One took 36 MB, with its app and its cases' files. One took 0.7 MB and held nothing but the data folder of a built app, which is what a removal at the run's end leaves where an app still writes. What left it was not shown, and H2's last content is for such a folder. No process named one of the 20 in its arguments, or in an environment that `/bin/ps` shows.
- The person's temporary folder held 1,047 entries `owlery-`, 31 MB together: 695 `owlery-work-items-`, 200 `owlery-suite-git-`, 75 `owlery-world-`, and 13 other kinds. All but one were made before 2026-12-21 19:37, when each run took a folder of its own. The one was the failures folder of a gate that ran. Processes that suite runs left days before, three built apps and four waiting scripts, still named some of the entries.

**What produces them.**

- The sender of the `SIGKILL` is, where it was shown, the bound of AgenticSeal's `agentic red` and `agentic mutate`. Both start the cases in a group of their own and send that group `SIGKILL` at `--timeout`. `executed`: a folder made at 20:45:54 belonged to a launcher under `agentic red --timeout 90`, whose output held only the lines of its wait for slots. At 20:47:35 the launcher was gone and the folder stood. A folder made at 20:06:39 matches an `agentic mutate` begun at 20:06:38, whose kept output says that it timed out after 300 s and holds the same lines.
- The 18 empty folders fit that cause: a launcher makes its folder before it waits for its slots. Who ended each of them was not shown one by one.
- So the sender stands outside the repository. What a run of the repository adds is the wait, up to the length of a whole run of the suite beside it. The wait decides when such a bound passes, and not whether a killed run leaves its folder: one of the 20 was ended while its cases ran.
- Owlery sends `SIGKILL` to the group of a gate that does not end at a stop (`apps/desktop/src/daemon/gate.ts`). A launcher in that group has its folder inside the gate's, which the daemon removes. No path of Owlery that ends a runner by `SIGKILL` was found in a search of `apps/desktop/src` for the signal's name.

**A command outlives its maker.**

- `executed`: a probe started `/bin/sh` as the runner does, with its input and output inherited and `TMPDIR` in the run's folder, and ended the parent by `SIGKILL`. The command ran on. Once the folder was removed, its next write into `TMPDIR` failed.
- `apps/desktop/test/suite-turn.test.ts` holds the same of the launcher: its vitest still runs after a `SIGKILL`. Vitest's reporter then writes its failures into the clone's git folder, so a folder removed under it would record failures no code caused.
- The runner's command is `/bin/sh`, whose environment macOS does not show (#1760's work item, `frame/grounding.md` *Facts*), so a reading of processes cannot tell that it uses the folder.

**What the plan stands on in the tree.**

- `apps/desktop/src/daemon/gate-folders-left.ts` removes a check's run's folder whose maker no process holds. It renames it first, and leaves the process's own. The daemon's start, the daemon's chain and a pane's `gate` begin it, and nothing waits for it.
- #1760's branch moves the reading of a maker to `apps/desktop/src/daemon/run-makers.ts`. Its H1 calls a run of this process ended once its command has, which is before the process has read the folder's notes and what the run left. So the removal goes on leaving a folder of its own process, and does not take that state for a removal.
- A runner's folder of release 0.16.0 or 0.17.0 names its maker already, and holds only `tmp`.
- `apps/desktop/scripts` imports nothing of `apps/desktop/src` (`executed`: `git grep` for such an import printed nothing), and the product imports no script of the repository.
- `apps/desktop/test/launcher-tree.ts` copies each module the launcher imports, through `PATH_READERS` of `scripts/suite-reads.mjs`, and throws for one that is not named there.
- The cases that start a launcher and expect an empty error output hand it a folder of their own, so none of them begins a removal. Two files hand one `/tmp` or the person's temporary folder and do not read that output.
- A removal by `rm` of `node:fs/promises` takes a link and leaves what it leads to. The launcher's folder holds links to git's own folders. `executed` by a probe with a link to a folder and one to a file. A removal of a 36 MB app folder took 19 ms.
- No file the work grows stands near the limit of 1000 lines of `scripts/file-sizes.mjs`. The longest is `apps/desktop/test/heavy-run-command.test.ts`, at 330.

**Limits outside the repository.** macOS gives process ids of at most five digits, so H1 lengthens the launcher's path by at most six characters. A socket's path under it stays within macOS's 103 bytes: the one `apps/desktop/test/suite-folder-runs.test.ts` measures comes to 73. macOS runs a cleaner of temporary files each midnight, whose rule was not read, and nothing here stands on it. An id is told on one machine alone, so a `/tmp` shared with a container is not covered, as it is not today.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Change what the repository adds: the launcher makes its folder only once it holds its slots | A run that cannot make its folder would hold slots first, which a case forbids today. A run killed after vitest started still leaves its folder. | It would spare 12 KB that the next run removes, and does not end the symptom. The issue asks for the removal itself. |
| Remove a folder by its maker's id alone, as a check's run's folder goes | A person's install goes on after its runner was killed. The next heavy command deletes its temporary files under it. | The probe shows the write fail. |
| Keep a folder while any process names it in its arguments or environment | A waiting script of the suite names its folder and runs only while the folder stands, so each keeps the other for ever. macOS shows no environment of `/bin/sh`, so a running heavy command is missed. | It keeps what should go and removes what should stay. |
| Keep a folder while the command's process group lives | The scripts a run left stand in that group, with the same result. | The run has ended once its command has, and its folder goes with leftovers inside at a normal end too. |
| Remove folders with no id once they are old | A folder a session keeps for days, or one of a heavy command that runs for days, goes. | Age shows no maker that ended. |
| One removal in the product for all three prefixes | A person who works on this repository with no Owlery keeps every folder, and the next launcher removes none, which the issue's case asks. | The product would also hold a name of one repository's script. |
| One module both sides load | The launcher runs before anything is built and imports no source of the product, and a packaged Owlery holds no script of the repository. | The rule stands in H1 to H3 and in both documents, and each side's cases hold it. |
| The launcher looks into the folder it was handed too | A scratch folder a person or a session named on purpose is changed by a run. | Such a folder goes with its owner. |
| Add the removal to `apps/desktop/scripts/suite-folder.mjs` | One module makes a run's folder and deletes other runs' folders. | The removal is an effect of its own, so it takes a module of its own. |
