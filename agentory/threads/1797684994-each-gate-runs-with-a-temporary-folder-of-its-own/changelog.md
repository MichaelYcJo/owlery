# Changelog: each gate runs with a temporary folder of its own

Issue #604: a check's command, the broad gate's or another, ran with the person's own temporary folder, so every file its programs made stood among every other program's files there, and a process a cut-short run left could be told apart only by its script's name.

- **A folder for each run.** Owlery makes one folder for each run of a check's command, in the daemon's chain and in a pane's chain command alike, under `/tmp` as `owlery-gate-` followed by characters the system picks, readable by the person alone. The second run of a gate that failed while the machine was over its load gets a folder of its own too.
- **What the command is handed.** `OWLERY_GATE_NOTES` names the file `notes.md` of that folder, and a command that writes its notes there as before is read as before. `TMPDIR` names the folder's empty folder `tmp` by its real path, so every program the command starts makes its temporary files there, and a process the run left names the run's folder in its arguments.
- **The folder goes when the run ends.** Owlery removes it with all it holds once the run has ended, whether the run passed, failed, was stopped or reached its time limit. A run the daemon's close ended removes its folder once its command has ended, and the close does not wait for that. A folder stays only where the daemon or the chain command was killed first.
- **A folder that cannot be made.** The stage fails before its command starts, with a sentence that says the run's folder was not made and why.
- **A path is no longer.** The real path of a run's `TMPDIR` is 36 bytes, shorter than the person's temporary folder on macOS, so a socket a program reaches by its full path stays within macOS's limit wherever it did before.
- **Not changed.** A tool that kept a cache in its temporary folder finds none at each run. The notes folders older builds left in the person's temporary folder stay until issue #615 removes them.
- **The documents say it.** `docs/architecture.md` *Code runs the order, the orchestrator judges* states the folder, with its Korean edition.
