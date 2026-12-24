# Phase 1: 1798111404-a-branchs-new-name-reaches-its-records

## What this phase found

For a person, the phase changed this, which `changelog.md` takes in the last phase:

- A rename of a work item's branch is refused, and the branch, the name and the lists stay as they were, where the work item's `routing.md` cannot take the new name: the worktree's folder is gone, the worktree stands on another branch or lacks the records, two directories name the branch, or the file cannot be written. The rename dialog says each of these before the press, except a file the disk refuses to write, which only the press meets. A rename of the name alone is not refused.
- Where the row could not be written once git had renamed the branch, the window says which file still names the old branch, why, and which row to write.
- A rename of the branch while a changed route is being committed is no longer undone in `routing.md` when that commit fails.

Gaps of the frame, each filled as said here:

- The first row of *Alternatives considered* that names the refusal's rule ("the worktree gives no single one to write") and scenario N4 ("a worktree that stands on another branch") differ where the other branch's checkout holds the directory too. The build follows N4: such a rename is refused where the head of the work item's branch holds a directory that names it. The row written there would sit in the other branch's checkout. The proofer reads it in `apps/desktop/src/daemon/renamed-routing.ts#routingFound`. A worktree whose `HEAD` is detached is not on another branch, and is judged by its files alone, as before.
- W2 has the pass try a change again over a file that still holds it, and the writer of a route's rows adds its "Changed" line at every write, so the committed routing would have said one change twice. `apps/desktop/src/daemon/route-change.ts#commitPlan` leaves such a file's text as it is where it holds the route and the line already. The proofer reads it.
- A `routing.md` that is a link names no branch for the daemon, so a rename would have found no records and gone on. The rename reads such a link too, as the pull request's check does, and N2's refusal holds for it.
- N7 says the row's write "fails". Where the file is gone by then, as where a declaration was taken back during the rename, or already names another branch, there is nothing to write, and the answer says nothing of it.

Choices taken from the rows `left to the build`:

- The directory a declaration made is found by comparing the directories under `threads/` before the declaration with those that name the old branch or the branch the store holds after the failure. A directory that named the new branch before the declaration stays.
- N7's case stands in `apps/desktop/test/daemon-branch-name.test.ts`, in place of the removed one. N1, N3, N4 and N6 stand in `apps/desktop/test/daemon-branch-rename.test.ts`, W1 and W3 in `apps/desktop/test/daemon-route-commit.test.ts`, W2 in `apps/desktop/test/route-change.test.ts`, and the module's in `apps/desktop/test/renamed-routing.test.ts`.
- The check of a record's path was cut out of the record writer as `apps/desktop/src/daemon/record-writer.ts#recordPathRefused`, so the plan of a rename can ask it with nothing written. The writer still makes no folder for a worktree that is gone.
- The sentences of the refusals and of N7 stand in `apps/desktop/src/daemon/renamed-routing.ts`.

For phase 2: `apps/desktop/src/daemon/daemon-word.ts` was not touched. The log line that a rename could not write the row is gone, since the answer carries it.

The mutation runs broke each unit the phase added and each seam it moved. Each ran in `apps/desktop`. The first broke `apps/desktop/src/daemon/renamed-routing.ts#routingFound`, `#routingTried` and `#routingRenamed`:

```
agentic mutate src/daemon/renamed-routing.ts \
 --replace 'if (here.length > 1) return' 'if (here.length > 9) return' \
 --replace 'const elsewhere = on !== null && on !== branch;' 'const elsewhere = false;' \
 --replace 'if (names.length > 1) return' 'if (names.length > 9) return' \
 --replace 'if (!stands) return {' 'if (false) return {' \
 --replace 'if (name !== undefined) {' 'if (name === "") {' \
 --replace '.filter((directory) => linksTo(directory, branch))' '.filter(() => false)' \
 --replace 'if (path !== null) return refused(path);' '' \
 --replace '    writeRecordFile(worktree, file, repositoryFileText(file) ?? "");' '' \
 --replace 'const file = files[0] ?? checked;' 'const file = files[0] ?? null;' \
 --replace '|| declaredBranch(text) !== from) return' ') return' \
 --replace '.replace(/^Command failed: [^\n]*\n(?=.*\S)/su, "")' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/renamed-routing.test.ts"
agentic mutate: 11 mutants, 11 red, 0 SURVIVED, 0 with no verdict (648.1s)
```

The second broke the calls of those three in `apps/desktop/src/daemon/daemon-work-items.ts#WorkItemsSubject.planRename` and `#WorkItemsSubject.renameWorkItem`:

```
agentic mutate src/daemon/daemon-work-items.ts \
 --replace 'if ("refused" in found) planned.blocked = found.refused;' '' \
 --replace 'if ("refused" in found) throw new Error(found.refused);' 'if ("refused" in found) return;' \
 --replace 'if (refused !== null) throw new Error(refused);' '' \
 --replace 'if (row.said !== null) said.push(row.said);' '' \
 --replace 'routed = row.written;' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/daemon-branch-rename.test.ts test/daemon-branch-name.test.ts"
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (455.6s)
```

The third broke the write-back and the removal of a declared directory in `apps/desktop/src/daemon/daemon-route.ts#RouteSubject.routeCommitted`:

```
agentic mutate src/daemon/daemon-route.ts \
 --replace 'if (back !== null) writeRecordFile(worktree, plan.file, back);' 'if (plan.before !== null) writeRecordFile(worktree, plan.file, plan.before);' \
 --replace 'const renamed = now === branch ? [] :' 'const renamed: string[] = true ? [] :' \
 --replace '.filter((directory) => !stood.has(directory))' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/daemon-route-commit.test.ts"
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (92.8s)
```

The fourth broke `apps/desktop/src/daemon/route-change.ts#takenBack` and `#commitPlan`. An earlier run found one line of `takenBack` that no case watched and that changed no result, so the line was removed:

```
agentic mutate src/daemon/route-change.ts \
 --replace 'withBranch(written, branch) === now ?' 'true ?' \
 --replace '? withBranch(before, branch) : null' '? before : null' \
 --replace 'text = held;' 'void held;' \
 --replace ' && held.split(/\r?\n/u).includes(viewSaid(choice, change.grounds, dayOf(change.at)))' '' \
 --tests "node scripts/test-in-electron.mjs test/route-change.test.ts"
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (21.6s)
```

The last two broke `apps/desktop/src/daemon/record-writer.ts#writeRecordFile`. The first ran at `36ac1efba`'s parent, before the loop over the folders took the path's own parts, and the second at `5ccfadee9`:

```
agentic mutate src/daemon/record-writer.ts \
 --replace 'if (refused !== null) throw' 'if (false) throw' \
 --replace 'if (folder !== worktree && standing(folder) === null) mkdirSync(folder);' '' \
 --timeout 1500 --tests "node scripts/test-in-electron.mjs test/record-writer.test.ts"
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (792.9s)
```

```
agentic mutate src/daemon/record-writer.ts --replace 'mkdirSync(folder);' 'mkdirSync(folder, { recursive: true });' --timeout 900 --tests "node scripts/test-in-electron.mjs test/record-writer.test.ts"
red: the cases failed against the mutation (exit 1) (24.1s)
```
