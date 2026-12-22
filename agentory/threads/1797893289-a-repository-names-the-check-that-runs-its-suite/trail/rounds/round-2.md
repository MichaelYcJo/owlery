# Review round 2: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: 78b7b1f77, fixes a346f40ba..72a250cfb
```

This is the verifying round after round 1. Its range holds the fix pass, the close of round 1 (`94dbe2dc1`), a merge of the base (`aafe02d23`) and the orchestrator's correction of the frame (`78b7b1f77`). Of the merge it read the resolution alone. `<clone>` is the round's clone at the target, in the round's scratch folder; the probe files named here stood there and nowhere else.

Carried from round 1: why each file past the guide that the fix pass did not touch holds one subject, and the judgment of the two lines of `case-candidates.mjs`. Every other verdict was reached at `78b7b1f77`.

## Findings

### 1. The rewrite of `## Rule changes` removed the six rules that phase 5 is still told to write from it

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/plan.md:38`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:34`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md:123`
evidence: executed `git show 94dbe2dc1:agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md`, its section *Rule changes*, beside the section at the target; executed `git grep -n -e "What is the Owl Chain's alone" -e "What an inspection guarantees" -e "After the rounds settle" -- <the work item's frame/design.md and frame/plan.md>`, which prints nothing
```

Why it matters: `frame/plan.md:38` hands phase 5 "each row of `frame/design.md` *Rule changes* that phases 2 and 3 did not write", and *Scope* item 11 names the policy documents only "as `## Rule changes` lists them". Until `94dbe2dc1` that section was a table that held those rows. `78b7b1f77` replaced it with items generated from the documents' diff, so it now holds only what phases 1 to 3 wrote. A crafter of phase 5 who follows the plan finds no row left to write. After phase 4 takes the local run away, the policy documents would then still say that every inspection stands on one.

The items themselves are right (*Confirmations* below), and a rule not yet written cannot stand as an item, since an item quotes its document. So the six rules belong in the plan, beside the phase that writes them. The fix is three edits.

In `frame/plan.md`, phase 5's row, in place of "with each row of `frame/design.md` *Rule changes* that phases 2 and 3 did not write, phase 3 having written the row that opens "Under a name the pull request check asks for no gate record"":

```markdown
with each rule of *The rules phase 5 writes* below
```

In `frame/plan.md`, before the paragraph that opens **Where the work is cut.**:

```markdown
### The rules phase 5 writes

Each row names both editions of its document, and the build writes both. `frame/design.md` *Rule changes* holds the rules phases 1 to 3 wrote, as items that quote their documents, and gains an item for each row here once its document holds it.

| Rule | Document |
|---|---|
| The declared checks hold at the inspected commit, except the broad gate where the base names a check, whose pass at the pull request's head is held before a merge Owlery makes | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What holds for every workflow*, item 5 |
| An inspection under any inspector module holds the broad gate's pass only where the base names no check; where it names one, the merge holds it | `docs/aicd.md` and `docs/aicd.ko.md`, the heading *What is the Owl Chain's alone* |
| After the rounds settle the daemon takes no local run of the broad gate where the base names a check, and the inspection's prompt says so | `docs/architecture.md` and `docs/architecture.ko.md`, the heading *Code runs the order, the orchestrator judges*, the rule that opens "After the rounds settle" |
| The inspection's record shows the named check in the place of the commit the broad gate passed on, where the base names one | `docs/product.md` and `docs/product.ko.md`, the headings *The inspection* and *The inspection belongs to the product and looks the same everywhere* |
| Where the base names a check, an inspection guarantees nothing of the suite, and the named check's pass before a merge Owlery makes does | `docs/product.md` and `docs/product.ko.md`, the heading *What an inspection guarantees and what it doesn't* |
| This repository names no check in `Test runner`, because no check of a pull request into a release branch runs the suite | `docs/testing.md` and `docs/testing.ko.md`, the heading *`check` on GitHub* |
```

In `frame/design.md` *Scope*, item 11:

```markdown
11. **The policy documents**, as `## Rule changes` lists them for phases 1 to 3 and `frame/plan.md` *The rules phase 5 writes* for phase 5.
```

```aicd
verdict: fixed e76cc170b
answer: The three edits stand as the round gives them. The rows went into the plan beside phase 5, and the plan names the cut into two pull requests in the same paragraph. The round's two nits are corrected too.
location: `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/plan.md`, `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/design.md`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/test-runner-check.ts:38-41` replaces a workflow run as a whole, by when the first of its jobs of the name began. Round 1's case A, run again, reads `failed` with the older run beside the newer one, where it read `passed`. The answer drops round 1's comparison `other.run !== one.run` and says it decides nothing. That is so: one run has one beginning, and the entries whose address names no run share one value and so replace none of each other. The probe `test_tmp_logic.test.ts` read those entries, commit statuses among them, and a newer run with jobs still queued, and each gave the state H2 says.

```aicd
confirms: round-1#2
```
What holds: `apps/desktop/src/daemon/test-runner.ts:104-122` reads the stored base and the base the pull request merges into, and the press, the watch and the look each ask it with the base of the one `gh pr view` that gave the head. Round 1's case B, with the key fetched as `origin/main`, is refused with `suite` named and no call of `gh pr merge`, where it merged.

The crafter's three own choices hold:

- The inspection sheet reads the check at the chain's base (`apps/desktop/src/daemon/daemon-reads.ts:470`), as the body does, so a person reads one name in both. H1 says so.
- A pull request into another base is held while the clone lacks that branch, where no key stands as well. Owlery cannot know that no key stands there without reading it, the sentence says which branch to fetch, and row 1 says it. A pull request into its stored base gains no hold.
- `viewPullRequestUpdated` asks which check to read with its own answer's base (`apps/desktop/src/daemon/github.ts:501`), so the base, the head and the state cannot come from two reads. A base moved after that is caught by the read of the base before the merge, which stood before this work (`apps/desktop/src/daemon/daemon-merge-pull-request.ts:214`).

Observed and not raised: a sending stores the state of the check the chain's base names. Where a pull request already merges into another base, "Merge" can stand disabled on that check until the watch reads again. The hold is the stricter side, and that next read replaces it.

```aicd
confirms: round-1#3
```
What holds: `apps/desktop/src/daemon/chain-command-stages.ts:709-710` names no check where the base is the head's stand-in. Round 1's case D, run again, finds the branch's own check named nowhere in the body.

```aicd
confirms: round-1#4
```
What holds: the case "merges where the base stopped naming the check since the watch stored its state" of `apps/desktop/test/test-runner-press.test.ts` turns round 1's surviving mutant of `afterRead` red.

```aicd
confirms: round-1#5
```
What holds: `docs/product.md:121` and `docs/product.ko.md:121` name the check of `Test runner` beside `inspection` as what protects a base, and say the ruleset has to require it too.

What matched: each of the 42 items of `frame/design.md` *Rule changes* quotes its document. A script found each `to:` once in the target's document under the section the item names and each `from:` once in the base's, and the base's eight documents with the changes applied differ from the target's only by the two added paragraphs, which are items 3 and 9. Read by hand, the two editions say the same of each rule the fix pass changed.

What matched: H1, H2, rows 1 and 20, the two rows added to *Alternatives considered*, and `user-flow.md` state what the target does (`read`). Round 1's two nits are corrected.

What matched: the merge `aafe02d23` resolves its one conflict by keeping the import lines of both sides in `apps/desktop/src/daemon/chain-command-stages.ts` (`read`). The base's hold on an open row of the closing memo acts before the gate and the inspection, and this work acts at the body and the merge, so neither changes what the other reads.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` the stored pull request of a work item, its stage, its watch and its look; the fix pass changed only which base each hands on, and the reading stands in `test-runner.ts`.

One subject: `apps/desktop/src/daemon/github.ts` the daemon's calls of the person's `gh` and what each answer means; which check a base names is asked of the caller.

One subject: `apps/desktop/test/pr-check-records.test.ts` the pull request check's reading of a work item's records, as round 1 judged it; the fix pass did not touch it.

One subject: `apps/desktop/test/view-line.test.ts` the lines of a work item's view, as round 1 judged it; the fix pass did not touch it.

`case-candidates.mjs` prints no line about a case the fix pass added or changed. Its two lines, the exports `VIEWS` of `apps/desktop/test/screenshots.ts:12` and `RunnerInput` of `apps/desktop/test/test-runner-cases.ts:11`, are those round 1 judged to stand. Each of the fix pass's cases holds a fact its group did not: the press, the watch with the look, the writers of the body and the sheet, and the reader of the two bases.

## Nits

| What differs | Location |
|---|---|
| *The commit the press reads the base's answer at* says the press and the sheet read the stored base alone, and the bullet on a base git cannot read says the press refuses before it calls `gh`. The press now also reads the base the pull request merges into, after that call, and the sheet reads the chain's base. Round 1's second close says so too | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/trail/phases/phase-2.md:17` |
| "so both are rows of `## Rule changes`" of items 5 and 7 of `docs/aicd.md` holds for item 7 alone since the rewrite | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/grounding.md:8` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's whole suite, the built-app files, the lint and the typecheck pass at the target. The 43 files, the typecheck and the documents check reported after the merge were not run again | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |
| The reader's nine readings of five real pull requests at `72a250cfb`, which the memo's closed row records and this round did not repeat | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the orchestrator, who took them |
| The daemon's merge under a real named check on GitHub, from a cleared head to the merge | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/frame/questions.md` Q1 | the owner, after the release |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round1.test.ts` in `<clone>/apps/desktop`, round 1's file with one line more, which pushes `main` so that the clone holds the key as `origin/main` | Exit 0, 4 passed. A: `failed` both times. B: refused with `suite` failed, no merge. C: merged. D: the body does not name the branch's own check |
| `node scripts/test-in-electron.mjs test/test_tmp_logic.test.ts` in `<clone>/apps/desktop` | Exit 0. A newer run part queued: `failed` where its begun job failed, `pending` where it passed. A newer run wholly queued, and two such runs: `pending`. A failed entry that names no run, a commit status among them, beside a later pass: `failed` |
| `agentic mutate apps/desktop/src/daemon/daemon-merge-pull-request.ts --replace 'inspectionCheck: ___, testRunner: ____, ...rest' 'inspectionCheck: ___, ...rest' --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/test-runner-press.test.ts'"` | Red: the case "merges where the base stopped naming the check since the watch stored its state" failed, the press answering `error` in place of `pullRequestMerged`, and the other five cases of the file passed |
| A script over the 42 items of *Rule changes* and the eight documents at the base and at the target | Each item quotes its document, as *Confirmations* says |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Exit 0, four files, each a `One subject:` line above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | Exit 0, two lines, `VIEWS` and `RunnerInput` |
