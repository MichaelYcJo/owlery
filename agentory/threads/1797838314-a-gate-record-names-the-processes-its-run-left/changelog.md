# Changelog: a gate's record names the processes its run left

Issue #602, a part of #1303: a check's run could leave processes running after its command had ended, such as a script a case started and never stopped. Nothing named them, so they spun for hours until a person found them by hand. Owlery now reads the machine's processes once after each run's command has ended and names what the run left. It ends none of them.

- **What counts as a run's leftover.** Once the command has ended, and before the run's folder is removed, Owlery reads every process of the machine once with `/bin/ps`. A process the run left is one that has not exited and either still stands in the process group the command's shell led, or names the run's folder in its arguments. A process that names a longer folder whose name begins with the run's folder is not the run's.
- **A run that passed names them in `trail/gate.md`.** A paragraph directly above the run block, below the notes the command left, reads `Once its command had ended, the run below left <n> process running: ...`. It names at most ten processes, each by its command line, its process id, how long it has run and the CPU time it used, and then the count of the rest. A command line has its backticks and control characters replaced and is cut at 200 characters, so the record's reader never refuses the paragraph. Where a gate ran again because the machine was over its load, the earlier run's paragraph stands below the sentence about that run. Where `/bin/ps` could not be read, the paragraph says so and why.
- **A run that failed names them in its failure.** The failure gets the clause `, and once its command had ended it left <n> process running: ...`. The stage, the chain's sentence of a stop and the sentence of two failed runs carry it, and so does a pass whose record the reader refused.
- **The daemon's chain and a pane's chain command do the same.** The chain command's `gate` names its runs' leftovers in the record it commits and in the refusal it prints.
- **The inspector records the paragraph and clears on it.** The inspector's definition and the inspection's prompt name the paragraph among the texts above a run block. It names no file the gate passed over, so the inspector gives it a row of its section's first table and no `withheld` reason.
- **The documents say it.** `docs/architecture.md` *Code runs the order, the orchestrator judges* states the reading, the paragraph and the clause, and `docs/aicd.md` *The inspection and its check* states how the inspector reads the paragraph, each with its Korean edition.

### Process changes

| Date | Change | Why | Source |
|---|---|---|---|
| 2026-12-21 | The inspector of the Owl Chain reads Owlery's paragraph of the processes a run left once its command had ended, which opens `Once its command had ended`, as a row of its section's first table and no `withheld` reason, whatever the diff reaches. | The paragraph names each process by its command line, and no command line tells which case of the diff started it, so withholding on it would cost a fix pass for a leak a case outside the diff made. | Issue #602, commit 621864d4f |
