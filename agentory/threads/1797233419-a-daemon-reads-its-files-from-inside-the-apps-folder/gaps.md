# Closing memo: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

## Not verified

| Item | Who must answer |
|---|---|
| The issue's second *Done when* line in an installed app through two builds: a session at work opens a pane and runs its chain command after the app's folder is replaced, with the app's binary the daemon runs on. Phase 1's case of S3 (`apps/desktop/test/daemon-files-app.test.ts`) holds it on a stand-in app folder, with the suite's Electron outside that folder, so the binary's part stands outside every run of the build's machine. | the owner, in the run Q1 of `frame/questions.md` names |
| The issue's first, third, fourth and fifth *Done when* lines under a Developer ID signature: the packaged app starts its daemon from the copy, removes the other copies, and opens a pane through the copy's node-pty. The `verify` step of the `package` workflow applies these promises first, at the first tag whose run signs, through the checks of `apps/desktop/src/package/package.ts`. Phase 2's `package:verify` ran them on an ad hoc package alone (`trail/phases/phase-2.md`). | the `verify` step of the `package` workflow's run at the first tag whose run signs; the session that tags that release reads the run's summary |
| The issue's sixth and seventh *Done when* lines in the policy documents: `docs/architecture.md` *What a session survives* and its Korean edition say where a daemon's files stand, and what stays inside the app's folder with its consequence. The settle after the release that carries this work applies the operations of `frame/design.md` *Rule changes* first. Until then the round reads the operations. | the settle after the release that carries this work, taken by the settling session |

## Not done

- `README.md` *Install* and `README.ko.md` *설치* name the release from which a plain Quit is enough as "a later version" than 0.7.0, and not by its own number, as *Scope* item 8 of `frame/design.md` asks. The base did not hold the release's version move when phase 2 wrote the paragraph (`trail/phases/phase-2.md`, the first section). Once the base holds it, the sentence can name that version, and the first half, "0.7.0 or earlier", stays as it is.

- The list of the modules a copy holds beside the two scripts, `OUTSIDE_MODULES` of `apps/desktop/src/main/daemon-files.ts`, is written in the module, and is not derived from the `external` lists of `apps/desktop/build.mjs`. The main process's bundle cannot import `build.mjs`, which builds the app when it is loaded, and the package holds no `build.mjs`. A constant the build defines for the main process would also have to be defined for the suite, which runs the sources. Each of the two places now cites the other, and the case of S3 runs the built daemon from a copy that holds the listed modules alone, so a module the built daemon loads and the list leaves out fails that case.
