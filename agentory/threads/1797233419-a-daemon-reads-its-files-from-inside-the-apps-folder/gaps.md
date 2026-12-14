# Closing memo: 1797233419-a-daemon-reads-its-files-from-inside-the-apps-folder

## Not verified

| Item | Who must answer |
|---|---|
| The issue's second *Done when* line in an installed app through two builds: a session at work opens a pane and runs its chain command after the app's folder is replaced, with the app's binary the daemon runs on. Phase 1's case of S3 (`apps/desktop/test/daemon-files-app.test.ts`) holds it on a stand-in app folder, with the suite's Electron outside that folder, so the binary's part stands outside every run of the build's machine. | the owner, in the run Q1 of `frame/questions.md` names |

## Not done

- The list of the modules a copy holds beside the two scripts, `OUTSIDE_MODULES` of `apps/desktop/src/main/daemon-files.ts`, is written in the module, and is not derived from the `external` lists of `apps/desktop/build.mjs`. The main process's bundle cannot import `build.mjs`, which builds the app when it is loaded, and the package holds no `build.mjs`. A constant the build defines for the main process would also have to be defined for the suite, which runs the sources. Each of the two places now cites the other, and the case of S3 runs the built daemon from a copy that holds the listed modules alone, so a module the built daemon loads and the list leaves out fails that case.
