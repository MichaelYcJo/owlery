# Review round 2: 1797902740-a-crafter-opens-the-section-each-step-names

```aicd
target: e4391d1c5, fixes b951ba85c..e4391d1c5
```

## Findings

### 1. The row that gives the title its prefix says crafters polled their long runs, which no text asked and no run showed

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/frame/plan.md:54`
evidence: executed `git show origin/release/next:apps/desktop/role-bundle/skills/verify/SKILL.md`, executed `git grep -n -i 'poll' -- agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names`, read `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/gaps.md:7`
```

Why it matters: the row says that a crafter "carried two skills whole and polled its long runs, and now opens the section each step names and waits once". `agentic pr-body` quotes this row's `Judgment` cell in the pull request's body, so a reader of the pull request takes it as what the work changed.

- The verify skill of the base already bars it: "No call polls a run or reads its output before it ends". It had the party wait with one command. What this work adds to that wait is a bound and a sign that the run was killed.
- No record of the work item shows a crafter that polled. The row of `gaps.md` on the wait says that in the four sessions of the measurement no crafter started a run in the background, so no crafter was seen to wait under the new text either.
- `changelog.md` states the change of the wait truly and speaks of no polling.

The search on the word `poll` over the work item's directory printed no other statement that a crafter polled. It is a sample. The choice of `perf:` is not disputed here, and the sentence that claims no saving holds.

```markdown
| 2026-12-22 | Which prefix the pull request's title takes: `perf:`, since a crafter's launch carried two skills whole on every turn, and each step of its definition now opens the parts it needs. No saving is claimed: the measurement showed none beyond the spread of its runs. | The issue's title; `frame/questions.md` Q1 | the titles merged into the release branch |
```

```aicd
verdict: fixed 6ecc1afd0
answer: the row holds the text the record gives. The nit on the memo is fixed in the same commit: the row is closed, and `frame/questions.md` Q2 holds the question for a person
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: both commands of the wait quote each path, at `apps/desktop/role-bundle/skills/verify/SKILL.md:233` and `:241`, and H4 of `frame/design.md` holds the same two. Round 1's probe, run again on the text at this target, now ends its wait 5 s after the start in a folder with a space, with the run's exit code in its file, under bash and zsh. The cases of `apps/desktop/test/role-bundle-wait.test.ts` run in such a folder and read the run's output file, so each of the quoted redirects has a case that reads what it writes.

The class the close lists holds. A script of the round listed each inline command and each fenced command of the bundle's documents that holds a placeholder or a variable. Each that names a scratch folder, a worktree, a work item's directory or a single file of a person now quotes it. What it left bare is what the close names: `<paths>`, `<pathspec>` and `<scope>` stand for several words, `git show <commit>:<path>` names a path of the tree, and `git checkout -- <file>` is a command the text forbids. The pane's subcommands take their quoted argument as one word, as the shell gives it.

A path that holds a quote, a `$` or a backtick needs no sentence. The daemon's prompts hand the worktree's path already quoted for a POSIX shell (`apps/desktop/src/daemon/chain/prompts.ts:754`), so a role that types it holds a safe form. A role session's scratch folder stands under the app's own data folder, in a folder the daemon names by a number and characters of its own. Only a home folder or a run folder with such a character reaches the wait.

What matched: whether what worked before still works. The fix changes quotes, one sentence on `<command>`, and the expectations of the cases that quote those texts. The sentence agrees with the start command: a double quote inside `sh -c '…'` stands, and the test's quoted job path runs there.

What matched: whether the tests protect the fix. The fix diff splits no module and removes, moves or narrows no case, so it touches no seam.

What matched: the work item against the merged tree. The merge `7ece109ba` changed no file under `apps/desktop/role-bundle`, its resolution changed no line, and `scripts/suite-reads.mjs` holds this work item's two readers beside the base's new ones. The rule of `docs/architecture.md` that this work changed stands as round 1 read it.

The three nits of round 1 are corrected in `frame/questions.md` and `frame/plan.md`. The one in `gaps.md` is reworded and stands below in its new form.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` name the one file and the one case that round 1 judged, and nothing new. The fix adds one expectation to a case of that file, on the subject the file holds.

## Nits

| What differs | Location |
|---|---|
| The answerer of the open row on the wait reads `the owner, after the release`. It is none of the four openings the closing memo's form gives, so the records arm of the gate will refuse it. What a person answers stands in a row of `frame/questions.md` whose `Who can answer` cell reads `a person`, with no row in the memo beside it. The *Verified by* cell of phase 1 says another thing again: the orchestrator reads it, and where no crafter used the wait the item stays with the cases | `agentory/threads/1797902740-a-crafter-opens-the-section-each-step-names/gaps.md:7` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the wait holds inside a role session of the daemon | `apps/desktop/role-bundle/skills/verify/SKILL.md:241` | the party the corrected row of the nit above names |
| The whole suite, the lint and the built-app files at the merged tree | the target | the broad run |

## Probes

| Command | Result |
|---|---|
| `python3 test_tmp_wait.py <scratch>`, round 1's probe on the text at this target; `<scratch>` stands for the round's scratch directory | Bash and zsh: with a space in the path the wait ended at 5 s with the exit code 0 of the run in its file, and no stray file stood beside the folder. With no space, as in round 1 |
| A script that prints each inline and fenced command of the bundle's documents that holds a placeholder or a variable | The commands left without quotes are the ones the close names, and commands that name no path of a person's folder |
| `git grep -n -F '<scratch>/<run>'` | The two quoted commands of the verify skill and of H4, the lines of `trail/rounds/round-1.md`, and the command `trail/phases/phase-1.md` quotes as its phase ran it |
