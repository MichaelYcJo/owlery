// Where a check's command ran, in the words its record and its failure carry:
// the paragraph above the run block of a run that passed
// (`inspection-records.ts#gateText`) and what opens the sentence of a command
// that failed (`gate-outcome.ts#gateOutcome`). The daemon's gate and a pane's
// chain command run each check in the work item's worktree, whether or not a
// setup runs in the repository's new worktrees, so the command loads what
// stands there where git ignores it, which stands in no diff and no round
// reads. The words hold no path, no count and no judgment of the run
// (docs/architecture.md, "Code runs the order, the orchestrator judges").

/** The paragraph of a passed run, one line in one fixed form, which a reader of `trail/gate.md` knows it by. It stands above each run, so it is no note of a run (`inspection-records.ts#holdsNotes`). */
export const RAN_IN_WORKTREE = "This check ran in the work item's worktree, so any file it loaded at a path git ignores was loaded as it stood there, and no review is shown such a file.";

/** What opens the failure of a command that ran and failed, before the sentence of how it ended. */
export const FAILED_IN_WORKTREE = "in the work item's worktree, with the files there that git ignores, ";
