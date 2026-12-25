# Changelog: one repository's change holds no other

Issue #1981: Owlery ran the changes of every repository one after another. A hook that did not end, or a large checkout, in one repository made a person wait minutes to create or delete a work item in another.

- **What you ask in one repository no longer waits for another.** A work item you create, rename with its branch, archive with its folder removed, restore or delete begins while another repository's hook or checkout still runs. So do the start of a work item's chain, the making of a ready worktree, and a release you open or continue or whose issues you hand over. In one repository these still run one after another, in the order you asked, since they share its branches and its folders.
- **Two repositories whose folders bear one name still wait for each other,** since Owlery keeps the worktrees of both in one folder. The case of the letters makes no difference.
- **A chain that waits for your usage limit, or for other work to merge, starts whatever another repository does.** Before, all such chains were let go together, one after another.
- **No two work items get the same block of ports, however many are made at once.** Owlery holds a block from the moment it picks one, and gives it back where the work item could not be made.

Several repositories can now check out files at the same time, so large checkouts asked for together can each take longer.
