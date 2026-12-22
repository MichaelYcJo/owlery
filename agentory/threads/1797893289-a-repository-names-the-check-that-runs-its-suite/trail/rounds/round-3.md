# Review round 3: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: 399793cd2, fixes 78b7b1f77..399793cd2
```

This is the verifying round after round 2. Its range holds four commits: the fix of round 2's finding (`e76cc170b`), the record of round 2 (`14d494d3f`), a correction of phase 2's record (`d2f571881`), and the repair of the inspector's three reasons (`399793cd2`). It holds no merge of the base, which `aafe02d23` made before round 2's target. No code and no case changed in it, only a docstring and a header under `apps/desktop/src`.

Carried from rounds 1 and 2: why each file past the guide holds one subject, the judgment of the two lines of `case-candidates.mjs`, and what the code does at the coordinates those rounds ran, since the range changes no code.

## Findings

### 1. The README says that the app reads how the named check ended before it merges, and it reads nothing of it before a release's or a settle's merge

```aicd
severity: should
kind: unforeseen defect
location: `README.md:93`, `README.ko.md:93`, `pr-check/skills/code-review/scripts/chain_check.py:2301`
evidence: read `README.md:93`, `README.ko.md:93`, `apps/desktop/src/daemon/release-merge.ts:51`, `apps/desktop/src/daemon/daemon-release-close.ts:368`, `apps/desktop/src/daemon/daemon-release-settle.ts:267`; executed `git grep -c testRunner -- apps/desktop/src/daemon/release-close.ts apps/desktop/src/daemon/release-settle.ts apps/desktop/src/daemon/release-merge.ts apps/desktop/src/daemon/daemon-release-close.ts apps/desktop/src/daemon/daemon-release-settle.ts`, which finds none
```

Why it matters: it is the inspector's first reason, in a document the repair did not reach. The README says "`inspection` does not read how the named check ended: the app does before it merges", with no limit on which merges, and the Korean edition says the same. The app also merges a release's and a settle's pull request, and a hotfix branch's without a cleared inspection, and reads no named check for any of them. A person who names a check on the README's word expects those to wait too. The comment over `RUNNER_NAMED` in `chain_check.py` says "Owlery's merge does" in the same way.

In `README.md:93`, in place of "the app does before it merges, and a merge":

```markdown
the app does before it merges a work item's pull request at a cleared head, and a merge
```

In `README.ko.md:93`, in place of "앱은 머지하기 전에 그것을 읽고,":

```markdown
앱은 합격한 head에서 작업의 PR을 머지하기 전에 그것을 읽고,
```

In `chain_check.py`, the comment's last two sentences:

```python
# record. This check does not read how the named check ended: Owlery's merge
# of a work item's pull request at a cleared head does, and the base's rules
# on GitHub do where they require it.
```

```aicd
verdict: fixed b7094c18c
answer: the sentence stands as the record gives it, in each place the finding names
```

### 2. The user flow says that a press refused over a base it cannot read names a branch to fetch, whichever base that is

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/user-flow.md:17`
evidence: read `apps/desktop/src/daemon/test-runner.ts:104-122`, `apps/desktop/src/daemon/test-runner.ts:134-150`, `apps/desktop/src/daemon/daemon-merge-pull-request.ts:180-181`
```

Why it matters: it is the inspector's third reason, in the one text the repair left. The box says "The press is refused with the sentence that a base could not be read, and which branch to fetch, or that the two bases name different checks". Where git cannot read the work item's stored base, the press answers with `testRunnerAt`'s sentence, which names no fetch. The text is one a person reads for what the change does, as `docs/aicd.md:186` and `changelog.md` are, and both were corrected.

```text
    unread["The press is refused with the sentence that a base could not be read, which also says to fetch the branch the pull request merges into where the clone lacks it, or that the two bases name different checks"]
```

```aicd
verdict: fixed b7094c18c
answer: the sentence stands as the record gives it, in each place the finding names
```

### 3. The plan has the second pull request come from the branch the first one merged from, which the repository's rule refuses

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/plan.md:55`
evidence: read `CLAUDE.md:17`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/plan.md:55`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/routing.md:11`
```

Why it matters: `e76cc170b` wrote that phases 4 and 5 merge as the second pull request "from the same branch once #1793, #1790 and #1791 have merged". `CLAUDE.md` *Work items across sessions and machines* says of the orchestrator: "It never pushes a local branch whose name matches a merged remote one." Once the first pull request has merged, that branch is one. The orchestrator who follows the plan then either breaks the rule or stops at the push. The orchestrator owns how the second part is routed, and the plan needs only to stop naming the merged branch. In place of "and phases 4 and 5 as the second, which closes it, from the same branch once #1793, #1790 and #1791 have merged.":

```markdown
and phases 4 and 5 as the second, which closes it. The second is built on a branch of a new name, cut from the release branch once the first pull request, #1793, #1790 and #1791 have merged, and the routing record the second part is built under names that branch.
```

```aicd
verdict: fixed b7094c18c
answer: the sentence stands as the record gives it, in each place the finding names
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `frame/plan.md` holds the six rules under *The rules phase 5 writes*, phase 5's row points there, and `frame/design.md:34` names both homes. The six rows are those `78b7b1f77` took out, word for word. Round 2's two nits are corrected, and `trail/phases/phase-2.md` now says that a press refuses before `gh` over the stored base and after its one `gh pr view` over the other, as `daemon-merge-pull-request.ts` does.

What matched: which merges wait. `changelog.md` limits it to a work item's pull request, names the press on a hotfix branch and the merges of a release and of a settle as reading no check, and gives four commits that the branch holds. The issue's *Merged in two pull requests* says the same limit. In both, "each merge" stands without the hotfix exception, which the changelog gives in its second item.

What matched: where the sheet and the body name the check. The sheet adds the row `Test runner` after the row `Gate` (`apps/desktop/src/shared/inspection-sheet.ts:456`), and the body adds its line after the verdict block, beside the stage "Broad gate" of the back's table. "Beside what they say of the gate" holds in `changelog.md` and in the header of `apps/desktop/src/shared/test-runner-says.ts`.

What matched: the hold over a base git cannot read. `docs/aicd.md:186` and `docs/aicd.ko.md:186` each tie the fetch to the branch the pull request merges into and to the clone lacking it, and say the same as each other. The docstring of `test-runner.ts#baseTestRunner` does too. Where the clone's remote cannot be told, the sentence gives that reason in place of the fetch. That is a clone Owlery cannot push from either, and it is not raised.

What matched: the 42 items of `frame/design.md` *Rule changes* still quote their documents after the repair, by round 2's script run again.

The search for other sentences read each sentence with the key, the named check or the suite's check in `docs/`, both READMEs, `pr-check/`, the comments of `apps/desktop/src` and the work item's records. It finds statements by their words, so it is a sample.

`file-sizes-notice.mjs` names the four files that round 2 judged, and `case-candidates.mjs` the two lines that round 1 judged. Neither names a new one.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's suite, the lint and the typecheck pass at the target. The typecheck and the documents check reported at `399793cd2` were not run again | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |

## Probes

| Command | Result |
|---|---|
| Round 2's script over the 42 items of *Rule changes* and the eight documents, at the base and at the target | Exit 0. Each item quotes its document, and the only lines left over are the two added paragraphs |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Four files, none new |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Two lines, `VIEWS` and `RunnerInput`, none new |
