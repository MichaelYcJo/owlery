# Questions for the planner: a ready worktree whose removal git refused or a stop cut stays on the disk unlocked, and no start removes it (#1327)

The judgments the issue left open that the tree and the probes answered, each where its grounds stand:

- Whether every removal is named in the file first or removed with no unlock: both, `plan.md` rows *List before every removal* and *Remove under git's lock*.
- What the daemon does with a worktree whose `.git` file is gone: `frame/design.md` G4, and `plan.md` row *Repair and try once more*.
- Where a worktree git refuses at every start is said to the person: `plan.md` row *Say it in the Machine dialog*.
- What happens to a ready worktree release 0.8.0 already left unlocked: `plan.md` row *Find the leftovers by their folder's name*.

| # | Summary | Question | Who can answer | Options & what each implies | Default until answered | Status |
|---|---|---|---|---|---|---|
| Q1 | A notification for a ready worktree not removed | Should a ready worktree the daemon could not remove also raise a notification of the system, beside its row in the Machine dialog? The tree cannot answer it: whether a leftover of about 435 MB is worth interrupting the person for is what the product should be, and no probe measures it. | a person | **The Machine dialog alone**: the person sees it when they open the dialog, as they see the free disk; nothing interrupts them. **A notification too**: the window raises one notification when such a worktree first appears, naming its folder, and a click opens the Machine dialog; the work adds a notification to `apps/desktop/src/renderer/view/notifications.ts`, a sentence to `docs/design.md`, and a case. | **The Machine dialog alone**, as the frame is written. | open |
