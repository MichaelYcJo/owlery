# Changelog: the process and built-app cases move to the lightest layer that shows them

Part of issue #1011. Before this change, `tests-reading.test.ts` started its command over this repository once for each path a case asked about, and each start built vitest's import graph again. `launcher-list.test.ts` started the launcher for each list of words it read. Several built-app files held cases that open no window, so those cases waited for the app's build and ran three files at a time.

- **`tests-reading.test.ts` starts its command four times, where it started it eleven times.** One run holds the paths its first cases share. Each path's own readers are calls of `readersReached` in one process the file makes once, so a reader taken out of `scripts/suite-reads.mjs` still fails the case for its path. Alone, the file took 17.9 s where it took 36.2 s.
- **The launcher's reading of its words is called as a function, in the new `logic` file `launcher-words.test.ts`.** `launcher-list.test.ts` keeps one start of the launcher for words it refuses, one for words it takes, and the run in Electron. Alone, it took 2.1 s where it took 11.6 s.
- **The cases of the built-app files that open no window stand in files of a lighter layer.**
  - The functions of the launch measurement stand in `launch-measurement.test.ts`.
  - Those of the memory measurement stand in `memory-measurement.test.ts`, and its pane's printer in `memory-printer.test.ts`.
  - The Korean input's recording, replay and verdicts stand in `korean-pane.test.ts`, and its receiver and versions in `korean-receiver.test.ts`.
  - The setting of the slowed page stands in `slowed-page-setting.test.ts`.
  - The choice to keep the machine awake stands in `keep-awake-wants.test.ts`, and its hold in `keep-awake-hold.test.ts`.
  - The mark of the running case stands in `running-case-mark.test.ts` and `running-case-projects.test.ts`.
  - The end of processes at once stands in `built-app.test.ts`.
  - `launch.test.ts`, `memory.test.ts` and `korean-input.test.ts` keep the cases their variables run, so `measure:launch`, `measure:memory` and `korean:typed` run what they ran.
