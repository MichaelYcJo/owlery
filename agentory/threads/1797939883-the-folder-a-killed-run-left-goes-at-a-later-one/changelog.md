# Changelog: a later run removes the folder a killed run left

Issue #1759: a process that is ended by `SIGKILL` runs no code, so the folder it made under `/tmp` for its run stayed, and nothing removed it later. That held of two makers: Owlery's runner of a heavy command, on any repository, and the launcher of this repository's desktop suite.

## The folder of a heavy command

- **The next run or the daemon's start removes it.** The daemon's start, and each making of a run's folder for a check or a heavy command, also removes the folders that ended runners left in the same place. One line names each folder and the id of the runner that made it, or of the process that was removing it when it ended: in the daemon's log, or on the error output of the command. A command starts without waiting for that removal.
- **A command that goes on keeps its files.** A heavy command goes on where its runner is killed. The run's folder now holds a file `command` that says whether the command was started and under which id, and the folder goes only where that file says that the command was never started or has ended.
- **A runner, a daemon or a chain command that ends while it removes its own folder leaves nothing that stays.** Each renames the folder before it removes anything in it, so the next removal takes what a cut one left.
- **Fewer folders of a check's run go.** The removal of those, which stood before, now leaves a folder whose name was changed in any character and a folder of another user.
- **What stays for a person.** A folder of a heavy command made by an earlier version holds no such file, so nothing removes it, and a person may delete it by hand once nothing uses it. A person who wants to keep a folder renames it.

## The folder of a run of the desktop suite

- **The next launcher removes it.** A launcher that makes its own folder under `/tmp` also removes the folders there that ended launchers left, and writes one line on its error output for each, with the folder and the id of the launcher that made it, or of the one that was removing it when it ended. It starts vitest without waiting for that removal, and waits for it before it exits at vitest's end. A run that measures (`OWLERY_TEST_ALONE=1`) begins no such removal, so none runs beside what it measures.
- **A launcher killed while it removes its own folder leaves nothing that stays.** A launcher renames its folder before it removes it at the run's end, so the next launcher takes what a cut removal left.
- **In any doubt the folder stays.** A folder now holds its launcher's process id in its name, and a file `command` that says whether vitest was started and under which id. A folder goes where it is the person's own, its name is unchanged, no process holds its launcher's id, and the file says that vitest was never started or has ended. A vitest that goes on after its launcher was killed keeps its files.
- **What stays for a person.** A folder made by an earlier version of the launcher names no process, so no launcher removes it, and a person may delete it by hand once nothing uses it. A person who wants to keep a folder renames it.
