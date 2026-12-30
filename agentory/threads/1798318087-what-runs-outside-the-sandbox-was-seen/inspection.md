# Inspection: 1798318087-what-runs-outside-the-sandbox-was-seen

## Claims re-run

The rows are of the second pull request, which holds phase 3 alone. The tables of the first pull request's inspection (#2184) stand in this file as commit `63038ab54` holds it, and its verdict blocks stand below. `<scratch>` is the inspector's scratch directory, and each run stood in a clone there of `bc89471b7`, with the installed packages copied. The row on the case that holds the fix of `round-10#1` was taken at `9d19dbb2b`. Between the two, `89da99a0d` changed that case and `docs/architecture.md:624` with its Korean twin, and the rest are records.

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases on the ready line and on the sentence of the changed paths notice each of five breaks | `trail/phases/phase-3.md`, "The last breaks the ready line in four places" | the call of `agentic mutate src/daemon/chain/prompts.ts` as the record gives it, with `--bail 1` | holds: 5 mutants, 5 red |
| The case on the prompt's block is red on the code before the change | `trail/phases/phase-3.md`, "Seen red and broken" | `agentic red --from 43a972a84 --tests 'node scripts/test-in-electron.mjs test/chain-prompts.test.ts -t "#314"'` over the ten files of `apps/desktop/src` the phase changed | holds: red on the base's code at the sentence on the command, and it passes at HEAD |
| The cases on the role bundle's texts are red on the texts before the change | `trail/phases/phase-3.md`, the second block of "Seen red and broken" | `agentic red --from 43a972a84 --tests 'node scripts/test-in-electron.mjs test/role-bundle-texts.test.ts'` over the three files | holds: two cases fail, at the sentence of `fix-pass.md` and at the one of `crafter.md` |
| Building a crafter's prompt starts no command that the head's `config.json` names, and one that is started is seen by the mark it leaves (S13, S15) | `trail/phases/phase-3.md`, the block that has `heavyRunsOf` start the command | a probe, `test_tmp_starts.mts`, that calls `build-stages.ts#heavyRunsOf` over a branch whose `config.json` names a command that leaves a mark under `Tests reading paths`, `Fast checks`, `Heavy commands` and `Broad gate`; then the same with the record's break. The record's own two calls over the cases of the layers `process` and `daemon` waited over half an hour for the machine's turn, and were stopped with no verdict | holds: no mark at HEAD, and the mark stands under the break |
| The ready line lists what the command by hand lists, and ends with another code than 0 where the command fails | `trail/rounds/round-10.md`, `## Probes` | the line of `prompts.ts#listingLine` since `43a972a84` run by `sh`, compared with `node apps/desktop/scripts/tests-reading.mjs` over the same paths; and the line with a command that does not stand | holds: code 0, 591 files, no difference; code 1 for the missing command |
| The refused terminal of a role's session is reached only with an input of its own (`2c6b7bbbe`, which no round read) | `gaps.md`, unverified 4 | a probe, `test_tmp_script.py`: `script -q /dev/null true` with a socket as the shell's input, with and without `< /dev/null`, outside a sandbox and under one that refuses a terminal | holds: without it `script` ends at "Operation not supported on socket" before it opens a terminal; with it the terminal opens, and the sandbox refuses it with the "Operation not permitted" that `role-session.test.ts:890` asserts. The change is of the stand-in command alone and of no format another program reads |
| The fix of `round-10#1`: a listed file is left out only where a run of the session has run it since the last commit that changed a path it reads, an entry of `Heavy commands` for the whole suite takes no file off, and a later commit has the files of its paths run again | `trail/rounds/round-10.md:40` | `6231035b0` read against the finding | holds as text, at `apps/desktop/role-bundle/skills/verify/SKILL.md:264` to `:270`. It alters no format another program reads |
| A case holds that rule, and the sentence on a file the branch changed | `trail/rounds/round-11.md`, `## Confirmations`, and `89da99a0d` | in a clone of `9d19dbb2b`: `agentic red --from d1306ad50` over `apps/desktop/role-bundle/skills/verify/SKILL.md` with `test/role-bundle-texts.test.ts`; then `agentic mutate` on the same file with four breaks, one in each of the sentences that `89da99a0d` pins | holds: 1 case fails and 32 pass on the text before the fix, at the sentence the fix changed, and all pass at HEAD; 4 mutants, 4 red |
| Nothing of what `## Removes` names stands | `frame/design.md`, `## Removes`, and `trail/phases/phase-3.md`, "Removed beside" | `git grep` for `runListing`, `LISTING_LIMIT`, `listsHere`, `Lists`, `isFileIn` and `NO_LISTING`, and for each statement on the listing of test files in the documents, the source, the scripts and the role bundle, which is a sample | holds: no unit is left, and no sentence found says that Owlery runs the command |
| No program that a stage's commit can name runs outside a sandbox for a prompt | `trail/rounds/round-10.md`, `## Confirmations` | `git grep` for each start of a process in `apps/desktop/src`, and the callers of `gate.ts#startGate` read | holds: a command of the repository is started at `daemon-gate.ts:432` and `chain-command-stages.ts:736`, both a check. What git's configuration names stays open in `gaps.md` and `changelog.md` |

No run left a path in a clone that git lists.

## The change against the issue

The pull request is a part of #314 and closes no issue.

| Item of the issue | Read against | Result |
|---|---|---|
| The policy states what the daemon runs from a worktree outside the sandbox and why, or the daemon runs it bounded | `docs/architecture.md:159` and `:624`, with the Korean edition | holds for the listing: the daemon and the chain command run it no more, and the crafter's session does. `:624` gives the two ways of a command that fails as `verify/SKILL.md` does |
| Whatever is chosen is pinned by a case | `chain-build.test.ts` and `comment-stages.test.ts` for the daemon, `chain-command-stages.test.ts` for the chain command, `build-stages.test.ts` for the line | holds |
| No program a stage wrote runs outside the sandbox by a commit of the daemon's before a round, or the person, has read it | the diff of `apps/desktop/src`, which touches no commit | holds as the first pull request left it. The programs git's configuration names stay open, as `gaps.md` and `changelog.md:19` say |
| The hooks of a repository whose hooks the stage did not touch go on, or the documents and the release note say what changes | `changelog.md:1` to `:21`, against HEAD | holds: nothing merged since #2184 changed what its first part says, and its sentence on the checks names them alone |
| The release note of this part | `changelog.md:23` to `:33` | holds: the four stages, the pane, the sandbox's refusals and the search in place of a refused command are as HEAD has them |

The merge `2835257d8` kept both sides of the paragraphs it met in both editions of `docs/testing.md`.

## Notes

No note.

```aicd
target: 1f71e71e2e93218538ef8f38f93879db3fd7efcd against 2c3b17365d8c8d49b79a64664ee09c0bd9c8d23a
Verdict: withheld reason: (1) `apps/desktop/src/daemon/git-hooks.ts:232` keeps the names of the configured hooks by the linked worktree and the environment, and not by the repository the folder stands in. So a reading made in a submodule while the repository's configuration or the worktree's `HEAD` was written is kept as the worktree's own, and Owlery's next commit there runs a configured hook's script as the stage wrote it, against #314's *Done when* item "No program a stage wrote runs outside the sandbox by a commit of the daemon's", `docs/architecture.md:165` and `changelog.md:5`. (2) `docs/architecture.md:162` and `docs/architecture.ko.md:162` say that what a stage wrote in a hooks folder does not run before a round reads it unless the person commits or pushes from the window, and `changelog.md:6` lists a commit, a save and a push as the acts in the window that run hooks, but a deletion that is not forced runs it: `apps/desktop/src/daemon/worktree-loss.ts:253` starts `git worktree remove` in the main checkout with the hooks on, and the `git status` it runs in the worktree starts `post-index-change`
```

```aicd
target: 179ff8d5b5aa125bfeebe9f05eb8d40550d7a99a against 2be3e510097694919998ef542ad2549b9350a649
Verdict: withheld reason: `docs/architecture.md:165` says "A git in a main checkout runs the hooks, but for the removal of a linked worktree", with the making of a settle's worktree as its one further exception, `docs/architecture.ko.md:165` says the same, and `apps/desktop/src/daemon/git-hooks.ts:8` says "but for one". HEAD contradicts it: what Owlery takes back or puts back in a main checkout runs with the hooks off too, by `git-hooks.ts#withoutHooks` at `branch-making.ts:68`, `branch-rename.ts:84`, `daemon-creation.ts:79`, `worktrees.ts:282` and `:366`, as the docstring of `withoutHooks` and `docs/architecture.md:68` say. The two reasons of the block above are answered
```

```aicd
target: f6732ff142cccc048b4dfe8034af28219f5567db against eb8dcfedb33577633f1b2076fe8426c622cbf24f
Verdict: cleared
```

```aicd
target: fc0c336ff655c44f43261fc6743cff1b44800634 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: withheld reason: (1) `round-10#1`: no case holds what its fix `6231035b0` changed at `apps/desktop/role-bundle/skills/verify/SKILL.md:264` to `:270`, that a listed test file is left out only where a run of the session has run it since the last commit that changed a path it reads, that an entry of `Heavy commands` for the whole suite takes no file off the list, and that the files listed for a later commit's paths run once more. With the text before the fix, every case of `apps/desktop/test/role-bundle-texts.test.ts` passes, where that file's case on the same paragraph, at line 244, holds three other sentences of it. The fix itself is right. (2) `docs/architecture.md:624` says "Where the command fails, the crafter searches for the test files itself and says so in the closing memo", and `docs/architecture.ko.md:624` says the same. `apps/desktop/role-bundle/skills/verify/SKILL.md:274` to `:276` says otherwise where the command's words name a file the branch changed: the crafter changes that file, commits it and runs the line again, and searches only where they name anything else
```

```aicd
target: 9d19dbb2bc38ed2f006918f31df4f34bbaee9ee4 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: withheld reason: no broad run at HEAD: the newest run of `trail/gate.md` names `bc89471b7`, and `89da99a0d` after it changes `apps/desktop/test/role-bundle-texts.test.ts`, `docs/architecture.md` and `docs/architecture.ko.md`. The audit found no other reason, and the two of the block above are answered
```

```aicd
target: 17ee5a7d9b3659ba007e009735a3596b5c8d0689 against 43a972a84528d00a90061172cb003cfad3cba868
Verdict: cleared
```
