# Questions for the planner: a base merge keeps the inspection

The judgments the ticket left open that the tree answered, each with its grounds where it stands:

- Which paths a merge keeps and which it lapses: `frame/design.md` *Data & interfaces* D1, grounds G5 to G8.
- Whether a kept inspection needs the merged tree gated: yes, `frame/design.md` D2 and G9, G10; `frame/plan.md` A4.
- Whether the daemon's reading changes with the check: yes, `frame/design.md` G11, G12; `frame/plan.md` A9.
- Whether to read the merge's resolution with `--remerge-diff`: no, `frame/plan.md` A2 and `frame/design.md` G8.
- Whether to keep only merges that bring documents, or that touch no path of the work: no, as a rule of the check, `frame/plan.md` A5 and A6; the documents' reading goes to the gate, `frame/design.md` *Scope* item 8.
- Whether a merge that takes the base's side of a file the branch and the base both changed lapses: no, `frame/plan.md` A7, and the cost in `frame/design.md` D5.
- Whether a path the head took back to the base's content, where the base never changed it, lapses: yes, `frame/design.md` D1 and G2.
- Where the plugin's copy differs, and that this work changes none of it: `frame/design.md` G18.
- Whether this work moves the check's pin: no, `frame/design.md` G16 and `frame/plan.md` A10.

| # | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|
| Q1 | Where `standingOf`'s `against` names a local branch that lags its remote, the daemon reads a base commit merged from the remote as the branch's own and owes the round and the inspection a merge owes today. Does the daemon read the base through the name `against` gives, or through the ref `worktrees.ts#baseRef` resolves for it? The tree cannot say which ref a person's worktree keeps fresh, and no probe here runs the daemon on a person's machine | the work | `against` as it stands: one name with round 1's record, errs toward owing. The resolved ref: fewer owed steps after a merge from the remote, and a second name of the base to keep in step with the check's `--baseline` | `against` (`frame/design.md` D3); phase 1 records in its phase record what it read | answered 2026-11-29 by the work, phase 1: the default `against` holds (`trail/phases/phase-1.md`) |
| Q2 | How `scripts/gate.mjs` finds the work item and its newest run: the `routing.md` whose `Branch` row names HEAD's branch, read in the one spelling `templates/records/sdd-routing.md` gives, and the one `run:` line of `trail/gate.md`'s last `iadd` block. Whether the script reads those forms itself or shares a reader with the daemon is a choice of code the frame cannot make without building it | the work | Its own exact reading of the two lines: a third reader of each form, held by `repository-gate.test.ts`. A shared reader: none stands in plain JavaScript that `scripts/` can load without the app's build | its own exact reading, refusing nothing it cannot read and deciding as today there (`frame/design.md` D4) | answered 2026-11-29 by the work, phase 2: the default holds, `gate.mjs` reads both forms itself (`trail/phases/phase-2.md` *Q2 takes its default*) |
