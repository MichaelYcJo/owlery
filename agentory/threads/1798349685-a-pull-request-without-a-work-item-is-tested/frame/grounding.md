# Grounding: a pull request without a work item is tested, and the built app's stop leaves nothing that writes (#1651, #1318)

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits*, "A case removes a folder once every process that writes in it has ended, and makes the removal once" | *Scope* items 1 to 3: the harness's stop is held to the rule the cases are held to, and a second removal is barred |
| `CLAUDE.md` *Framing and research*, on what produces a symptom | #1318 is framed as the change of what writes, and a retry and a longer wait are dropped |
| `docs/testing.md` *The runs of a work item*, on what `Tests reading paths` prints | Which files "read" a changed path, in #1651's *Done when* |
| `docs/testing.md` *`check` on GitHub*, the owner's decision of 2026-12-16 (#1334) | A work item's pull request into a release branch still asks for no macOS runner, and the rest asks for one job and not five |
| `docs/roadmap.md` *Releases and the tracker*, "Where one work item merges in more than one pull request" | The order of the two pull requests |
| `CLAUDE.md` *Framing and research*, on a number set from runs | The job's limit names the limits outside the repository beside it |
| `docs/roadmap.md` *Releases and the tracker*, "A settle runs the `Broad gate` after the version moves, and not before" | It stands: that gate runs before the settle's pull request, and the job of this work holds each pull request whose gate no work item's record holds |

## Facts

**F1, what writes there (read).** A running app starts a daemon whenever its window asks and none answers. `apps/desktop/src/renderer/renderer.ts` loads the page again 1 s after its connection to the daemon closes, and the new page asks the main process, which starts a new daemon, detached (`apps/desktop/src/main/daemon-client.ts`). The main process refuses that ask only once "Quit Owlery Completely…" was chosen (`apps/desktop/src/main/daemon-control.ts`), and not while it quits on a signal. `apps/desktop/test/built-app.ts` lists the main process's children once, asks the main process and the daemon to end at the same moment, and waits for those alone. So two daemons escape it: one that a page still loading asks for after the list was read, and one that a page asks for in place of the daemon just ended, while the main process is slow to end. That new daemon makes the run folder and writes its files into the folder the harness removes. F2 shows the second path in runs. The first was not met in a run: in each probe the daemon stood among the children when the harness read them.

**F2, the second path (executed).** A probe in a clone at `ca4edf28f`, whose `BuiltApp` notes the processes of the folder just before the removal, held the main process's quit back. Held 3 s, all 4 stops left a new daemon, a child of `launchd`, running. Held 1.0 to 1.9 s in steps of 0.15 s, with the harness's own removal, 4 of 7 stops left one, and after one of them the run folder stood again at the removed path with 10 files, `daemon.json` among them. `ENOTEMPTY` itself was not met: it is what a removal gives where the same files come while it runs, which is read and not shown. Command: `node scripts/test-in-electron.mjs test/<probe>` in `apps/desktop` of the clone.

**F3, a stop right after a start (executed).** The same clone, at 1-minute loads of 15 to 27: in 7 stops 0 to 400 ms after the start, no `daemon.json` stood, so the daemon was not asked to end, and the stop took 30.1 to 30.4 s and killed it. In stops 800 ms and more after the start the daemon was named, and the stop took under 2 s. The kept runs of the broad gate show the same 30 s in the stops of `running-case`, `slowed-page`, `page-scale` and `built-app-user-data`, in each of the latest four that ran the suite to its end (the `*-case-times.json` files of `owlery-run-times` in the clone's shared git folder).

**F4, the sightings (read).** Each names the app's folder and none names a writer: `running-case` on 2026-12-15 and in a kept failure of the owner's Mac, `slowed-page` on 2026-12-18, `update-app` twice on the hosted runner, the last in run 51762969430, attempt 10. The first two stop their app right after its start, the third after its cases. F1's two paths are what those stops share. Which of the two each sighting met is not shown, and one order closes both.

**F5, the order of the design (executed).** The probe of F2 with its delays of 1.0 to 1.9 s, whose stop asked the main process to end first and then each process whose environment names the folder's run folder: in 7 of 7 stops that found the one daemon, no daemon ran afterwards, nothing stood again at the path, nothing had to be killed, and the stop took 1.5 to 2.5 s. Of 4 stops at once or 200 ms after the start, 3 found no `daemon.json`, and each ended its daemon in 0.3 to 0.6 s with nothing killed, where the harness as it stands took 30 s (F3).

**F6, where the class stands (executed).** `git grep -n "process.execPath" -- 'apps/desktop/test/*.ts' 'apps/desktop/scripts/*'` read for each start of the app: `apps/desktop/test/built-app.ts` alone starts it. Every other start is of a daemon, a stand-in or a script, and none of those starts a daemon again. In that file three places stop an app and remove its folder, and the start that fails ends the main process alone.

**F7, the machine (executed).** The kept records of the six newest runs show 10 cores, 7 files at once before the built app and 5 built-app files, and the built-app layer took 296 to 769 s. A run takes one of the machine's slots, one for each core, for each file it runs at once (`docs/testing.md` *The runs of a work item*), so two runs of the built-app files run beside each other, and one of them and a whole run do not.

**F8, #1649 is caught by the listing (executed).** `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json` in the clone prints 126 test files, `records-place-workflow-text.test.ts` among them. For the two `Version files` together it prints 127. Most are built-app files, since the suite's copy of the app holds `package.json`. It took 44 s under load. The gate's own reading keeps a `package.json` whose version alone moved out of the harness.

**F9, who has no work item (executed).** `git log --first-parent origin/release/next`, read since 2026-12-16 for each merged pull request whose commit adds or changes no `routing.md`: those that change code are the settles and the version moves, two a release, and two fixes of one test file each. None of these squash commits carries the trailer `no work item`. What the commits of their branches carried was not read, so the trailer is no fact a run can stand on.

**F10, the hosted runner's times (executed).** The kept records of run 52039061129 (release 0.21.0's pull request, `gh run download`): the layers before the built app sum to 10,223 s of files at 2 at once, and the built-app files to 2,407 s at 3 at once. So every file in one job is about 85 and 14 minutes, about 105 with the install and the typecheck. The files of F8 are about 5 and 14 minutes, about 25 in all. The same built-app files spanned 790 and 830 s in two attempts, and on 2026-12-26 a shard dealt 3,099 s ran past 3,324 s where another ended a third sooner (`docs/testing.md` *`check` on GitHub*).

**F11, GitHub's limits.** Five macOS jobs run at once for the repository, and a macOS job no runner took is cancelled after about 15 minutes (read, `docs/testing.md` *`check` on GitHub* and `docs/roadmap.md` *Releases and the tracker*). GitHub ends a hosted job at 6 hours, and gives five macOS jobs at once to each plan below Enterprise (read on 2026-12-27, `https://docs.github.com/en/actions/reference/limits`). The repository is public (executed, `gh repo view --json visibility`), and whether its macOS minutes cost anything is not shown here.

**F12, what holds a pull request with a work item (read).** `scripts/gate-course.mjs` reads a branch's work item from the one `routing.md` whose one `Branch` row names it. The check of `pr-check/` asks a gate's record at the head of a pull request that declares a work item, and passes one that declares none as not judged.

**F13, the required checks (executed).** `gh api repos/<owner>/<repository>/rulesets/<id>`: the ruleset of `refs/heads/release/*` requires `inspection` alone, and that of the default branch requires none.

**F14, who reads the times (read).** `apps/desktop/scripts/artifact-runs.mjs` finds the newest run that kept an artifact `test-times-*`, and `apps/desktop/scripts/shards.mjs` deals by it. The job `slowdowns` reads `*-times-*` of its own run.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Remove the folder again, or with `rmSync`'s `maxRetries` | The daemon writes again after the last try, and runs on beside the next file | It answers the symptom, and `docs/testing.md` *Waits* bars a second try |
| Wait longer before the removal | F2's daemon runs until 60 s pass with no client | It answers the symptom |
| The start waits until the daemon has written `daemon.json` | An app slow to end still starts a new daemon after its first has ended | It closes the first path of F1 alone, and lengthens every start |
| The product refuses to start a daemon while the app quits | A daemon that a page asked for before the quit is still waited for by nobody | It closes the second path of F1 alone, and no person loses anything by that daemon |
| The jobs `unit` and `app` run for a pull request with no work item too | Each settle takes all five macOS jobs of the repository, and a case that fails now and then on the runner holds it | It is what the owner's decision of 2026-12-16 ended (#1334), to run every file where 127 read the change |
| The commits' trailer `no work item` starts the job | A pull request whose commits do not carry it runs nothing | F9: the merged commits of every such pull request show none, and a `routing.md` that names the branch is what the gate and the check already read |
| The job runs on `ubuntu-latest` | The built-app files and Electron's Node are macOS's here | `docs/testing.md` *`check` on GitHub*: macOS is the one platform the app is built for |
| The orchestrator runs the files on its own machine before it merges, and the documents say so | A session that forgets merges the break with `check` green, as #1649 did | #1651 asks that `check` cannot pass |
| Every version move rides in a work item | A settle, or a fix of one test file, still runs nothing | It holds one kind of pull request of F9's three |
| The version's move runs fewer files than the listing names | A second list of who reads the version, kept by hand | A new selection beside the one the repository has |
