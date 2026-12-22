# Changelog: a later run of the suite removes the folder a killed run left

Issue #1759: a launcher of the desktop suite that is ended by `SIGKILL` runs no code, so the folder it made under `/tmp` for its run stayed, and nothing removed it later.

- **The next launcher removes it.** A launcher that makes its own folder under `/tmp` also removes the folders there that ended launchers left, and writes one line on its error output for each, with the folder and the id of the launcher that made it, or of the one that was removing it when it ended. It starts vitest without waiting for that removal, and waits for it before it exits at vitest's end. A run that measures (`OWLERY_TEST_ALONE=1`) begins no such removal, so none runs beside what it measures.
- **A launcher killed while it removes its own folder leaves nothing that stays.** A launcher renames its folder before it removes it at the run's end, so the next launcher takes what a cut removal left.
- **In any doubt the folder stays.** A folder now holds its launcher's process id in its name, and a file `command` that says whether vitest was started and under which id. A folder goes where it is the person's own, its name is unchanged, no process holds its launcher's id, and the file says that vitest was never started or has ended. A vitest that goes on after its launcher was killed keeps its files.
- **What stays for a person.** A folder made by an earlier version of the launcher names no process, so no launcher removes it, and a person may delete it by hand once nothing uses it. A person who wants to keep a folder renames it.
