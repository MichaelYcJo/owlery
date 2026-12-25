# Phase 1: 1798157575-a-role-session-writes-no-file-another-program-runs

## What this phase found

**What the module hands over**, `apps/desktop/src/daemon/run-files.ts`:

- `runFilesOfCall(path, worktree)` gives the paths of the class a file tool's call names, from the worktree's top, and none for any other call. It judges no grant, so phase 3 asks it only of a call the daemon allows. A call whose text and whose real place are both of the class and are two files, as through a link of the class to another folder of the class, gives both.
- `readRunFiles(worktree, stood)` is the read of the class. The read after a session is given the paths of the read before it as `stood`: those are read even where git lists them no more, as where the stage made a folder above them a repository. Its value holds a `Map`, so phase 4 writes `[...files]` where it keeps the read before a session.
- `runFileEdits(worktree, before, after)` gives the edits, and `runFilesDecision(read, kind, round, by)` the decision, for the edits and for a read that failed.

**Choices taken from rows `left to the build`:**

- A link whose target stands outside the worktree is read by its text alone, as is one that leads into git's folder, to nothing, or to a folder that holds it. One read takes in 50,000 entries and 512 MB (`READ_BOUND`), and a worktree past either gives a read that fails, which is M5's.
- A file whose bytes the system refuses is held by its size and time, so one the stage closes to reading is changed and one that was closed before is not. An entry that is neither a file, a folder nor a link is held as that alone, so its making and its removal are named.

**Departures from the frame, written into it with this phase:**

- M2 compares the head's tree before the stage and after it, and does not name each path a commit of the range touched. The ground of the plan's row is that a merge carries the content to every checkout, and a merge carries the tree: a commit that a later one of the stage took back carries nothing, and naming it would name a file the stage left as it found it. For a pass on a merge of the base, the range also holds every commit of the base's side, whose files the stage did not write, so the tree is compared with the merge's other side too.
- H2 says what became of a file since the read before the stage, and not what the stage did. The two reads cannot tell the stage from the person or another program (M6), and the decision claims no more than they show.
- H2's sentence on where a file stands speaks of the commits made since the read before the stage. A file git tracks though a rule ignores it is not said to be ignored, since a commit of the branch may carry it.

**A gap of the frame filled:** the frame says nothing of a folder of the class that is a repository of its own, such as a checkout under `.claude/worktrees/`. The read holds the folder and none of its files, as it does for a submodule, and a folder that becomes one, or is one no more, is one edit of the folder. The proofer reads the result. A new repository of its own in a folder of another name is not read, as the frame has it for a submodule.

**A unit moved:** the fold of a path's part and the readings of a call's path left `verdictOn` for `role-grants.ts#foldedPart` and `role-grants.ts#placesOf`, so the grant and the class read a path in one way. The grant's answers did not change, and `apps/desktop/test/role-grants.test.ts` holds them.

The cases of `apps/desktop/test/run-files.test.ts` were seen red on a break of each unit they hold: the fold (N4), the bytes behind a link (N6), the walk of a folder git ignores whole (N8), and the other units of the module.

```
agentic mutate apps/desktop/src/daemon/run-files.ts <17 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/run-files.test.ts --bail 1"
agentic mutate: 17 mutants, 16 red, 1 SURVIVED, 0 with no verdict (42.9s)
```

The survivor took out the naming of a file a commit gives and the worktree does not hold. The case of M2 now holds such a file, and the same break is mutant 1 here, beside the stop at a repository and the standing git cannot give:

```
agentic mutate apps/desktop/src/daemon/run-files.ts <3 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/run-files.test.ts --bail 1"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (16.3s)
```

The seam in `apps/desktop/src/daemon/role-grants.ts`, `verdictOn`'s and `runFilesOfCall`'s calls of `placesOf` and `foldedPart`, was broken in four places:

```
agentic mutate apps/desktop/src/daemon/role-grants.ts <4 --replace pairs> --tests "pnpm --dir apps/desktop exec node scripts/test-in-electron.mjs test/role-grants.test.ts test/run-files.test.ts --bail 1"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.3s)
```
