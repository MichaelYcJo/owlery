# Review round 1: 1797902740-a-crafter-opens-the-section-each-step-names

```aicd
target: b951ba85c against release/next
```

## Findings

### 1. The stated wait on a long run never sees the run end where the scratch folder's path holds a space, as a role session's does in the shipped app

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/role-bundle/skills/verify/SKILL.md:231`, `apps/desktop/role-bundle/skills/verify/SKILL.md:239`, `apps/desktop/test/role-bundle-wait.test.ts:53`, `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/frame/design.md:213`
evidence: executed `python3 test_tmp_wait.py <scratch>`, executed `git grep -n -F '<scratch>/<run>'`, read `apps/desktop/src/main/main.ts:59`, `apps/desktop/src/daemon/daemon-role-sessions.ts:415`
```

Why it matters: the two commands of *Scope: cheap and often, broad and once* write `<scratch>/<run>.pid`, `.txt` and `.exit` with no quotes. The daemon makes a role session's scratch folder under `scratch/` of its run folder, and the app sets the run folder to `run` of Electron's user data folder. On macOS that is `~/Library/Application Support/Owlery/run/scratch/`, whose path holds a space. A crafter of the chain that puts its scratch folder in place of the placeholder, as the text says, types a redirect that ends at the space.

The probe took both commands from the file at the target and ran them under bash and zsh, with a run of 2 s.

- In a folder with no space, the wait ended after the run, with the run's exit code in its file.
- In a folder named `with space`, no PID file and no exit-code file stood in the folder. The start wrote a stray file named `with` beside it and printed nothing. The rest of the path went to the run's command as an argument, so the command failed at once, and a test runner would take that argument for a file to run. The wait was still going when the probe cut it at 20 s. Neither of its first two conditions can hold there, so it goes on to its bound of 540 s.

The text then gives the crafter no way out. It names what to do where the PID still stands and where the PID is gone, and here no PID file exists. So S8 of `frame/design.md` does not hold in the sessions the text is written for, and neither does the first half of the issue's third *Done when* item. In a role session the sandbox may refuse the stray write instead. That was not run, and it leaves the wait the same. A crafter that adds quotes by itself escapes the defect, and the text does not ask for them. Contract rule 23, which this work also writes, does quote its form: `cmd >"<scratch>/out.txt"`.

The cases of `role-bundle-wait.test.ts` miss it because their folder's path holds no space.

The fix below was probed for the two commands: under sh, bash and zsh, in a folder with a space, the wait ended with the run and ended at once where the run was killed. The change of the test file was not run. It makes every case of the file run in a folder with a space, and is seen red against the commands as they stand.

The search on `<scratch>/<run>` printed the two lines of the verify skill, the same two commands in H4 of `frame/design.md`, and a quoted command in `trail/phases/phase-1.md`. The fix covers the first two places. The phase record states what its phase ran and stays. The search is a sample. The two commands of contract rule 22 that write `GIT_INDEX_FILE=<scratch>/<file>` hold the same gap in other words. This diff did not write them, and they fail loudly, so this finding leaves them to the fix pass's own judgment of the class.

```diff
--- apps/desktop/role-bundle/skills/verify/SKILL.md, and the same two lines of H4 in frame/design.md
-sh -c 'echo $$ > <scratch>/<run>.pid; <command> > <scratch>/<run>.txt 2>&1; echo $? > <scratch>/<run>.exit'
+sh -c 'echo $$ > "<scratch>/<run>.pid"; <command> > "<scratch>/<run>.txt" 2>&1; echo $? > "<scratch>/<run>.exit"'
-i=0; until [ -f <scratch>/<run>.exit ] || kill -0 "$(cat <scratch>/<run>.pid)" 2>&1 | grep -qi 'no such process' || [ "$i" -ge 540 ]; do sleep 5; i=$((i+5)); done
+i=0; until [ -f "<scratch>/<run>.exit" ] || kill -0 "$(cat "<scratch>/<run>.pid")" 2>&1 | grep -qi 'no such process' || [ "$i" -ge 540 ]; do sleep 5; i=$((i+5)); done
--- apps/desktop/test/role-bundle-wait.test.ts, in world()
-    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-wait-")));
+    // The path holds a space, as a role session's scratch folder does under `Application Support`.
+    folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery wait-")));
-      fill: (command) => command.replaceAll("<scratch>", folder).replaceAll("<run>", "run").replace("<command>", job),
+      fill: (command) => command.replaceAll("<scratch>", folder).replaceAll("<run>", "run").replace("<command>", `"${job}"`),
```

```aicd
verdict: fixed edd3dca18
answer: Both commands of the wait write `<scratch>/<run>.pid`, `.txt` and `.exit` in double quotes, in the verify skill and in H4 of `frame/design.md`, and the paragraph now says that a double quote in `<command>` stands as it is, that a script a single quote sends the command to is still named by `<command>`, and that each path, one `<command>` names among them, stands in double quotes. The wait test runs in a folder with a space, puts a double-quoted job path in `<command>` (a command holding a double quote) and now also reads `run.txt`, since with the output redirect alone unquoted no case failed (mutant 2 of the first mutation run survived, and is red with that assertion). Each of the five quotings of the two commands is red broken on its own. The class, each command changed: verify skill, the start and the wait, the two keep-file `diff -` operands `"<dir>/frame/keep-<N>.txt"` and `-paths.txt` (absolute where the records root is local), `out="<scratchpad>/<work-item-id>/run.txt"`, and `git -C "<worktree>" diff --quiet -- "<file>"`; agent contract rule 22, that `git -C` diff, `git -C "<worktree>" status`, and both `GIT_INDEX_FILE="<scratch>/<file>" git -C "<worktree>"` commands (`read-tree`, `restore`), and rule 24, the two `sed -n` forms' `"<file>"`; crafter definition, its two `git -C "<worktree>" diff` and `git -C "<worktree>" commit --no-edit`; inspection skill, the pane forms `route`, `round`, `fix-pass`, `comments` and `inspect` with `"<file>"`; the same `git -C` and `sed` lines where `frame/design.md` H2 and H5 state them. Not quoted in place: `-- <paths>`, `-- <pathspec>` and `uv run pytest <scope>` stand for several arguments, so quotes round the placeholder would make them one, and each path is quoted by itself where it holds a space; `xargs <runner> < list` and `<runner> $(cat list)` name a literal list file, and the second splits a listed path at its spaces; `git show <commit>:<path>` and `<branch>:<path>` name a path of the tree and not a person's folder; `git checkout -- <file>` is named as what not to run. A limit that stays: a scratch path holding a single quote still breaks the `sh -c` start, and one holding a double quote, `$` or a backtick breaks the double quotes. The class list is a sample: it was read from each fenced block and each inline span of the bundle's files that a script matched as a command, and a command stated in running words is not among them. `git grep -n -F '<scratch>/<run>'` still prints the two quoted commands of the verify skill and of H4, this record's own lines, and `trail/phases/phase-1.md`, whose `agentic mutate` line quotes the unquoted command its phase ran at its commit and no longer matches HEAD. The subject of 8b6554c35 says every command, which is wider than what it changed, and the changelog names the commands instead.
location: `apps/desktop/role-bundle/agents/crafter.md`, `apps/desktop/role-bundle/skills/agent-contract/SKILL.md`, `apps/desktop/role-bundle/skills/inspection/SKILL.md`, `apps/desktop/test/role-bundle-texts.test.ts`, `apps/desktop/test/role-bundle-shared-skills.test.ts`, `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/changelog.md`
```

## Confirmations

What matched: whether what worked before still works. Each part that steps 1, 2, 5, 6, 8 and 9 of `apps/desktop/role-bundle/agents/crafter.md` name stands in its file and holds what the step works from. The parts no step opens leave the crafter without a rule only where the contract or its definition states the rule: the three labels in contract rule 4, the records' language in rule 11. A fix pass still carries `skills/implement/fix-pass.md`, and the sections that file cites are ones steps 1 and 5 open. The `sed` forms of contract rule 24 print the named section on macOS, and its listing pattern lists the headings and bold openings of both skills.

What matched: where the merge `9043e0644` meets #1792. Step 1 has the crafter open *4. The closing memo* before the first row of `gaps.md` it writes or closes. That section holds the block, the five openings of an `answerer:` and the two of a `closure:`. A memo with no row takes its form from `templates/records/sdd-gaps.md`, which step 8 opens.

What matched: whether the tests protect the change. The diff splits no module. The behaviour it removes, the carry of the two skills by a build and a fix pass, is held by the cases of `apps/desktop/test/claude-roles.test.ts` and `apps/desktop/test/workflow.test.ts`, and phase 2's record holds a claim of that break with both mutants red. The round broke no seam again. Finding 1 names what the wait's cases do not reach.

What matched: the issue's first, second and fourth *Done when* items, read in the crafter's definition and in contract rules 23 and 24, which every role's rules file carries. No text of the bundle asks for a poll.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` it holds the cases that read what the bundle's texts tell the roles, less the parts its header sends to other files, and this change rewords expectations of cases that stood there and adds no case.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed is `paired`, for the case on S4 and S5 of `apps/desktop/test/role-bundle-opens.test.ts`. The case stands. It shares with the others the shape of a body with one expectation, and none of them reads contract rule 24. Its sentence, on a part the rules already hold and a part not found, is one the case on S6 does not assert.

The records state the measurement's outcome truly: no saving is shown, and `changelog.md` claims none. The decision to keep the cut was not reviewed.

## Nits

| What differs | Location |
|---|---|
| The answer says that the head's sums stand inside the spread. That holds for the dollars and for the mean of each tree's two runs. By run, cache reads and writes together were 801,841 and 823,483 tokens with the skills carried, and 766,428 and 871,106 with the parts opened, so the second run of the head stands above both runs of the carried tree. The sentence should say that it compares means | `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/frame/questions.md` *Questions for the planner: 1797902740-a-crafter-opens-the-section-each-step-names* |
| The row of phase 2 holds six cells under a head of five: its Status cell is empty and `b13ccf064` stands in a cell past it, which a rendered table drops | `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/frame/plan.md:28` |
| The row on the wait inside a role session names the orchestrator's reading of the run of phase 2's cell as its answerer, and the same row says that reading was made and that no crafter used the wait. It stays open with an act that is over | `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/gaps.md` *Not verified* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the wait holds inside a role session of the daemon, whose sandbox may refuse `kill -0` and the stray write of finding 1 in words of its own | `apps/desktop/role-bundle/skills/verify/SKILL.md:239` | the orchestrator, in a run on the real path |
| The token and dollar figures of the four runs, and what their sessions opened: the kept ledger entries and transcripts stand in no commit | `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/frame/questions.md` *Questions for the planner: 1797902740-a-crafter-opens-the-section-each-step-names* | the orchestrator, who holds the kept entries |
| The whole suite, the lint and the built-app files at the merged tree | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `python3 test_tmp_wait.py <scratch>`, which takes the two commands from the verify skill at the target and runs them under bash and zsh; `<scratch>` stands for the round's scratch directory | No space in the path: the wait ended 5 to 10 s after the start with the exit code 1 of the run in its file, for a list joined by `;` and one joined by `&&`. A space in the path: no exit-code file, a stray file beside the folder, no message, and the wait still going at 20 s, in both shells |
| `python3 test_tmp_quoted.py <scratch>`, the commands of finding 1's fix under sh, bash and zsh in a folder with a space | The wait ended at its next check after the run ended, with the three files in the folder, and at once where the run's group was killed, with no exit-code file |
| `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/role-bundle-wait.test.ts` in `apps/desktop` of the worktree. `docs/testing.md` *The runs of a work item* asks a phase that adds a `process` case for this run, and phase 1's record names none | 1 file and 8 cases passed in 6.6 s |
| The two `sed` forms of contract rule 24 over sections of the implement and verify skills, and `grep -nE '^(#{2,6} \|\*\*)'` over both files | Each form printed from the named heading to the next of its level or higher. The pattern listed the headings and the bold openings that start a line |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Named `apps/desktop/test/role-bundle-texts.test.ts`, 880 lines, and 871 at the merge base |
