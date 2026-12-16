# Phase 1: 1797363379-zip-takes-its-folders-permissions

## What this phase found

**The frame holds as written, and each handover was built as stated.** G1 to G3 of `frame/design.md` read true at HEAD: the version and the three lines of the workflow that name it moved, and `apps/desktop/test/records-place-workflow-text.test.ts` holds the workflow to `workflowText("0.9.0")`. `frame/plan.md` *Judgments of the run* holds no correction row. Judged against `frame/design.md` *Grounding* and H1.

**No case is new.** The phase moves a value and adds no behaviour, so it writes no case and owes no `agentic red` or `agentic mutate` run: the case of S1 already pins both files together and passes at the new version. The test files that read the two changed paths are the files `node apps/desktop/scripts/tests-reading.mjs apps/desktop/package.json .github/workflows/owlery-inspection.yml` prints, which are nearly every file of the suite (514 of them), and all ran.

**The version move and the changelog stand in one commit, and the Status cell and this record in the next.** `frame/plan.md` *Operational impact* has the commit that adds `changelog.md` carry the move, and the Status cell names a commit that already exists, so the cell cannot stand in the commit it names.

**A flaky file named, not chased.** In the run of all 514 files, `test/daemon-work-items-archive-panes.test.ts` failed once (`expected '\r\n[process exited with code 0]\r\n' to contain 'printed before the archive'`, layer `pty`) and passed alone in the next run, 8 of 8. It reads neither changed path, so it is a failing-in-one-run-of-two file for the orchestrator's broad gate to label.

**The `Fast checks` key.** `agentory/config.json` holds no `Fast checks` key, so no command ran over the tree for it.
