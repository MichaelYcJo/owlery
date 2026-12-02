# Phase 1: 1796125336-the-crafters-place-counts-the-records-commits-as-a-build

## What this phase found

### The frame holds for this phase

The build read the frame at `67a498e3`. Each coordinate the phase stands on is where the frame says. `WorkItem` stands in `apps/desktop/src/shared/protocol-work-item.ts`, with `newCommits` beside the optional fields `inspection` and `roles`, whose absence H1 copies. `apps/desktop/src/daemon/decision-record.ts#workItemDirectory` is the reader of the work item's directory that *Grounding* names. Judged against `frame/design.md` H1 and `frame/plan.md` *Phases*, row 1.

### What the field's sentence says, and where it stands

The field `buildCommits?: number | null` stands directly after `newCommits`, since it counts a part of the same commits. Its sentence states H1 and S4 as the design gives them: the rule for a commit of the records alone, a merge read against its first parent, a moved file read as two paths, the value where no directory names the branch, the null of S10, the absence of S6 and how a client reads it, and the lifetime of A8. It names `daemon/decision-record.ts#workItemDirectory` for the directory, the coordinate the sentence of `commitMarks` already uses for the same directory. No choice of a `left to the build` row was met, and no gap of the frame.

### The change adds no behaviour a case of the suite can see

The change is a type and its comment. `pnpm exec esbuild src/shared/protocol-work-item.ts --format=esm`, run in `apps/desktop` before the edit and after it, printed the same 140 bytes (`cmp` exit 0). So no test file that imports the module runs other code after the change. Of the 128 files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/src/shared/protocol-work-item.ts` printed at `6625d216`, the one the change can fail is `apps/desktop/test/file-sizes.test.ts`, which reads the file's length; the file held 247 lines at that commit. The other 127 read the module's code, which did not change, and were not run. Judged against `skills/verify/SKILL.md` *The narrow command still has to be able to fail*, the rows for a comment inside source and for logic, and the cell's own words "that the phase's change can fail". No unit adds behaviour, so the phase wrote no case and owes no `agentic mutate` run (`skills/implement/SKILL.md` *Mutation-test every unit that adds behaviour, one command each*).

### The typecheck reads the field: seen red

A probe, `apps/desktop/test/test_tmp_build_commits.ts`, assigned `{ buildCommits: 2 }`, `{ buildCommits: null }` and `{}` to `Pick<WorkItem, "buildCommits">`. Before the edit `pnpm run typecheck` exited 2 with `TS2344: Type '"buildCommits"' does not satisfy the constraint 'keyof WorkItem'` on each line. After the edit it exited 0 with the probe in place, which shows the field takes a number and null and may be absent. The probe was removed before the commit, and the typecheck exited 0 again without it.

### The screenshot run is owed by the work and taken by phase 4

The phase changes a path under `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` in `agentory/config.json` selects. The change draws nothing: the module's code is the same, and `git grep -n buildCommits 6625d216` printed no reader of the field, only its declaration. Phase 4's *Verified by* cell takes the screenshot run for the work item, after the view reads the field.
