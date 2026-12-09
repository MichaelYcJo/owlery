# Changelog: the suite's limits stay, and each run names the files and cases that ran slower than usual

Issue #1142, part 3 of issue #1026. The suite's limits were numbers that looked right: a case limit of 60 s, a bound of 30 s for a state, and Vitest's own 10 s for a hook. The hosted runs failed by a hang and by a ratio of the machine's speed, not by a limit. The measured runs show each limit above the longest time taken under it. So the owner kept the limits, and asked that a run slower than usual by more than a share be named instead.

- **Each run names each test file and each case that ran slower than its usual time by more than its machine's share, and fails nothing.**
  - A member's usual time is its median over the earlier runs of the same machine in which its file failed nothing.
  - A member is compared only where three or more such runs hold it and its usual time is a second or more.
  - The share is read from the machine's measured runs: each case's and file's time in one run against its median in the other runs gives a ratio, and the share is the ratio ninety-nine in a hundred of them do not pass, less one. So no one slowdown sets it, and the spread alone names about one member in a hundred. `node apps/desktop/scripts/slowdowns.mjs --share` prints it.
  - Each line names the file, the case, its time, its usual time, the count of earlier runs and how far past it ran.
- **On GitHub, the new job `slowdowns` of `check` writes the list to its summary.** It reads this run's records and those of up to eight earlier runs of `check`, one download for each run. It reads them for two minutes at most: each call of `gh` gets a minute, or the time left where less is left, so the summary is written within the step's three minutes. Where the two minutes or a call's minute ends the reading, it lists against the runs it read and the summary says why. It runs whatever `unit` and `app` gave, installs nothing, and fails nothing, and the job `check` does not wait for it.
- **On the owner's Mac, the broad gate keeps the records of its newest eight runs of every test file and prints the list after its run.** The records stand in the folder `owlery-run-times` of the clone's shared git folder, and the list compares the run against them. A gate that runs only the files that read a change is listed against those runs and kept as none, since a run of a few files runs fewer files at once and reads its cases about a quarter faster at the median. Until three runs of every file are kept, the list names nothing and says against how many runs it compared. Where that folder cannot be made, the gate says so and runs as before.
- **The shares.**
  - The Mac's share is 28 %, from three whole runs of this work. Against those runs and four earlier ones, it names 3 to 5 cases in each run.
  - The hosted runner's share is 116 %, from 48 records: the release's 44 earlier hosted records and the 4 of one attempt of this work. Against the 44, that attempt's records name 2 cases.
- **`node apps/desktop/scripts/derive-limits.mjs` reads records of measured runs.** For each machine it gives the room, the longest time under each limit, and each failure read as a hang or a slow run. A hook is read under the limit the call that registers it names, whether the test file makes the call or a helper module under `test/` does, as it loads or in a function the file calls. A hook the command cannot place is printed as `unplaced` and counted under no limit. In the Mac's runs the longest case under the 60 s limit took 21.3 s, the longest hook that names no limit 2.0 s of Vitest's 10 s, and the longest wait for a state 13.4 s of its 30 s.
- **`node apps/desktop/scripts/limits.mjs` also lists each option of time a case hands the app's code**, such as `commitPollMs` and `readyWaitMs`, through variables, spreads and helpers.
- **Each case that bounds a time it read of a clock records the reading** in the run's record of times. Issue #1166 sets those cases from both machines' readings.
- **No limit, bound or timeout of the suite changed.**
- **The policy documents change at the settle.** `frame/design.md` `## Rule changes` states, in `docs/testing.md` and its Korean edition:
  - what a limit detects and why the limits stay;
  - the list of what ran slower than usual;
  - how a run that measures the spread is taken.
