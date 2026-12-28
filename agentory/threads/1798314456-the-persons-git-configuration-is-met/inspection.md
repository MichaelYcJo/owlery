# Inspection: 1798314456-the-persons-git-configuration-is-met

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| A1's case fails without the rule's options | `trail/phases/phase-1.md` *The cases shown able to fail* | at `d94f4a237`, in a clone: `agentic mutate apps/desktop/src/daemon/git-past-settings.ts --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/git-past-settings.test.ts --bail 1 -t 'under each setting'"`, four breaks: `--no-show-signature`, a list's `--no-renames`, a text's `--find-renames` and `--no-ext-diff` | holds: 4 mutants, 4 red |
| `settle.ts#git` without the rule fails A1's case | the same section | the same command at the same commit on `apps/desktop/src/daemon/settle.ts`, `--replace 'pastSettings(args)' 'args'` | holds: red |
| The check's command without `--no-renames` fails A11's case | the same section | at the same commit: `agentic mutate pr-check/lib/merge_resolution.py --cwd apps/desktop --timeout 900 --tests "node scripts/test-in-electron.mjs test/pr-check-moved-files.test.ts --bail 1"`, the option's line removed | holds: red at "owes the same round where a merge of the base moved it in its own commit" |
| The logs of `build-stages.ts#droppedBy` and `branch-rename.ts#renameBranch` are held by A1's case | the same section, the two runs on these logs | at `0c77adf70`: the first command, with `--no-show-signature` taken from the log of `%B` alone, and `--encoding=UTF-8` from the log of `%gs` alone | holds: both red, the first with git's check in the prompt's message, the second at the rename's answer |
| A1's case fails without `--encoding=UTF-8` on the log `renamed-branch.ts#pushedWhile` reads | `trail/rounds/round-2.md` finding 1, its `answer:` | at `0c77adf70`: the first command, with the option taken from the log of `refs/remotes/origin/보낸-가지` alone | holds: red |
| A1's case reads every log and show of the daemon | `apps/desktop/test/git-past-settings.test.ts`, the case's title | the file run at `0c77adf70` with `GIT_TRACE`, and the traced commands held against `git grep -nE '"(log\|show)"' -- apps/desktop/src/daemon` and each use of `renamed-branch.ts#READ` | holds: 5 passed, and each call was started |
| The two judged clauses of a small change hold for `105ab2737` | `trail/rounds/round-2.md` finding 1 | `git show 105ab2737`, read | holds: it changes one test file, whose case is the row on `pushedWhile` above, and no format |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Each `git log` and parsed `git show` passes `--no-show-signature` or reads a format the signature cannot reach, and the choice is stated once where the daemon runs git | `apps/desktop/src/daemon/git-past-settings.ts`, its five starts, and each other start of git under `apps/desktop/src`, those #2147 brought among them | holds: no log and no show starts outside the five |
| A case reads each parsed command over an ssh-signed commit with `log.showSignature` set | `apps/desktop/test/git-past-settings.test.ts`, `readings` and the case over it | holds |
| Merged from #1226: `takenWork` names a signed commit that carries another work item's trailer | the same case, the assertion on `before.takenWork` | holds |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `gaps.md` *Not verified*, `state: open` for the whole suite, the lint and the typecheck at the first broad gate | `trail/gate.md` records that gate passed at `0c77adf70`, with 18 test files it names skipped whole, so the item is still to be closed from that record |

```aicd
target: 563c23f428ec4dc91443e4496039860852454b28 against ed969c7d8f83a8df58954af40438c5300e33cdee
confirms: round-2#1
Verdict: cleared
```
