# Phase 1: 1797573809-a-checks-wait-ends-at-a-job-no-runner-took

## What this phase found

The frame holds for this phase as built: G3 (one call per job, refused for the second), G9's list and the `chosen` rows of `frame/plan.md` *Alternatives considered* on the command were kept as stated, and no `chosen` row or handover was left unkept. Judged against `frame/design.md` *Scope* items 1 to 3 and `## Rule changes`, with the tree read at HEAD.

Choices the frame leaves, and what the build took:

- **The conclusions that count as a job the call runs again beside those owed** (the frame says "failed or was cancelled", S10). The build took `failure`, `cancelled` and `timed_out`, since GitHub's call that reruns a run's failed jobs also runs a job that timed out. Grounds: `gh run rerun --help` describes the call as "Rerun only failed jobs, including dependencies" (`frame/design.md` G4). Read by the proofer, in the unit `RERUN_BY_FAILED` of `.github/scripts/rerun-unstarted.mjs`.
- **The shape of the line for two or more jobs owed.** One line: `Asked GitHub once to rerun the failed jobs of run <run>, for <job>, <why>; <job>, <why>.`, then, where any, ` It runs again beside them <job> and <job>, which failed or was cancelled in attempt <n> of run <run> and is not owed a rerun.` The frame's S9 asks for a line naming each job owed and S10 for the job beside them. Read by the proofer, in the case that opens "is rerun beside a job no runner took in the same attempt by one call".
- **A job that GitHub cancelled with no runner and no step but with no annotation of the message** is not owed, and the call still runs it again where the attempt holds two or more jobs owed. The line names it beside the owed jobs, and the line that says it is not owed a rerun is still printed before. Read by the proofer, in the case that opens "is rerun by the call for the run's failed jobs with the job a newer push cancelled named beside it".

Gaps of the frame filled:

- **#1136's second *Done when* item** asks that, where GitHub refuses a job's rerun because the run already runs again, the command says so and does not fail its run. The frame holds no scenario for it, and its chosen approach avoids the refusal by making one call for an attempt, so the build kept the command's existing behaviour for a refused call: it ends at 1 with the call and what `gh` wrote, which a case now holds for the call of the run's failed jobs. What GitHub answers to that call when a person has rerun the same run at the same time was not read. The orchestrator reads it when it closes #1136 by this work's merge.
- **Where the call acts.** GitHub's call that reruns a run's failed jobs acts on the run's latest attempt, and the command reads the attempt the event names. A person's rerun between the two is not seen by the command, and no case holds it. The window is the seconds between the event and the command.

No statement HEAD contradicts was found in `routing.md` or in a frame line. The sentence of `docs/roadmap.md` *Releases and the tracker* that the workflow reruns "a job only where it was cancelled with no runner, no step and that annotation" is left as the frame's operations leave it: it says which jobs the workflow chooses, and the sentences the operations add say what its one call runs beside them.

Places that state what the command reruns, beyond G9's list (the row of *Alternatives considered* left to the build): the search of G9 was run again at HEAD and printed no place beyond those it accounts for. The header of `.github/workflows/rerun-unstarted.yml` is among them, and this phase rewrote it with the header of the command.

Census of the cases the phase did not write new: the existing cases of `apps/desktop/test/rerun-unstarted.test.ts` for one job owed (S11), the ceiling, a branch that moved, another repository's pull request and a refusal of the rerun stand unchanged and pass.

The case "is rerun beside a job no runner took in the same attempt", which asserted two calls that GitHub refuses the second of, is rewritten to the one call, and two cases follow it that hold two jobs no runner took and a refusal of the call. The cases were seen red against the command as it stood before the change:

```
agentic red --from be1b26b01 --timeout 900 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts'" .github/scripts/rerun-unstarted.mjs
agentic red: red (exit 1 with the paths as be1b26b01 holds them, exit 0 at HEAD 6d889cbb3; 0 of 1 paths did not stand at be1b26b01, and 0 files of HEAD's were taken out; 260.2s)
```

The units the change adds were broken one by one in one call, the seam between the command and `gh` among them, since the stand-in answers only the path a case names:

```
agentic mutate .github/scripts/rerun-unstarted.mjs --replace 'if (owed.length === 1) {' 'if (owed.length >= 1) {' --replace 'actions/runs/${run}/rerun-failed-jobs' 'actions/runs/${run}/rerun' --replace '"failure", "cancelled", "timed_out"' '"failure", "timed_out"' --replace 'RERUN_BY_FAILED.has(job.conclusion) && !owedIds.has(job.id)' 'RERUN_BY_FAILED.has(job.conclusion)' --replace 'beside.length === 0 ? "" :' 'false ? "" :' --replace 'owed.map(({ job, why }) => `${named(job)}, ${why}`).join("; ")' 'owed.slice(0, 1).map(({ job, why }) => `${named(job)}, ${why}`).join("; ")' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts'" --out "<scratch>/mutants-rerun"
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (57.2s)
```

Suites, from `apps/desktop`: `node scripts/test-in-electron.mjs test/rerun-unstarted.test.ts test/citations.test.ts test/file-sizes.test.ts` passed 50 tests in 3 files, the two further files being those `node scripts/tests-reading.mjs` printed for the paths the phase changed. At the top, `node scripts/documents-check.mjs` passed. `agentory/config.json` holds no `Fast checks` key, so no run over the tree followed. The broad gate is the orchestrator's.

The phase's Status cell in `frame/plan.md` is not written: the spawn prompt forbade an edit of `frame/`, so the cell stays for the orchestrator, with the commit that holds the phase's last code or test.
