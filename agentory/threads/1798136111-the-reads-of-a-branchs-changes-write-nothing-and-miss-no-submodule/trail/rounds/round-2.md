# Review round 2: 1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule

```aicd
target: 77792d133, fixes 9b1d1f6c7..77792d133
```

The round read the range in a clone of the target. It holds the fixes of round 1's two findings and the fix pass after the first broad gate. The round leaves nothing open.

## Findings

## Confirmations

```aicd
confirms: round-1#1
```
What holds: the row of `## Removes` in `frame/design.md` says that `merge-drops.test.ts` stands unchanged, and that `pr-check-base-gained.test.ts` held no hidden pointer and gains a case.

```aicd
confirms: round-1#2
```
What holds: the item left *What the daemon could do beyond the issue*, *Scope* item 1 names `--submodule=short` with its two grounds, and the first row of `frame/plan.md` *Judgments of the run* points there.

What matched: the range leaves what the change does for #1204 and #783 as round 1 read it. Under `apps/desktop/src` and `pr-check/` it changes one comment and one docstring and no statement of code.

What matched: the comments on what undoes `ignore = all` say what git does. With git 2.54.0, `diff.ignoreSubmodules=none` left the pointer out, and `submodule.<name>.ignore=none` and the option named it. `apps/desktop/src/daemon/submodule-pointers.ts`, `pr-check/lib/gitcmd.py`, R3 of `frame/design.md` and F7 of `frame/grounding.md` agree.

What matched: the forced row of `apps/desktop/test/daemon-worktree-removal.test.ts` still holds the fact it is named for. The delete that waits at the `git status` of `worktree-loss.ts#readLoss` is refused with that command and the limit, the folder, the branch and the work item stand, the creation queued behind it runs, and the delete is carried out once the program is gone. The monitor is set after the first read of the loss, so the program hangs in the delete's own read. With the limit taken off that `git status`, the row failed while waiting for the refusal, and the other row passed. No hook could hold that read any more, since it writes no index. The row "not forced" keeps the hook, and the file's header says which program holds which git.

What matched: `apps/desktop/test/daemon-branch-facts.test.ts` compares the text of a `show` with the option H1 gives it, and passed.

What matched: `changelog.md` and `frame/plan.md` *Operational impact* say that a line of `.gitmodules` alone hides a pointer from an older check on GitHub. A person's git configuration does not reach that runner.

What matched: the fix diff touches no seam of the shipped code, so it owes no break. The one break the round ran is of the limit the changed case holds.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, so neither leaves a line to judge.

## Nits

| What differs | Location |
|---|---|
| The last row says that "the row above gives phase 2" the option of `diff.submodule`. The first row no longer names a phase. The row could open: "The option that has a pointer's hunk read the same under each value of `diff.submodule` stands in phase 1's `DIFF_OPTIONS`." | `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/frame/plan.md` *Judgments of the run* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The desktop suite, the lint and the typecheck of the whole tree, `unverified` | `agentory/threads/1798136111-the-reads-of-a-branchs-changes-write-nothing-and-miss-no-submodule/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/daemon-worktree-removal.test.ts test/daemon-branch-facts.test.ts test/submodule-pointers.test.ts -t 'is refused with\|folder is gone\|H1\|example'` in the clone, the control of the break below | 49 cases passed, 18 were skipped by the filter |
| `node scripts/test-in-electron.mjs test/daemon-worktree-removal.test.ts` with `worktree-git.ts#git` giving a `status` a limit of 600 s | the forced row failed: it timed out waiting for the message `error` of the delete; the other row passed |
| `git diff --name-only HEAD~1 HEAD` in a repository whose commit moved a pointer under `ignore = all`, with `-c diff.ignoreSubmodules=none`, with `-c submodule.s.ignore=none`, and with `--ignore-submodules=none` | nothing; the path; the path |
