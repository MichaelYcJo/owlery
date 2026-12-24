# Inspection: 1798075786-a-pull-request-merged-by-hand-is-followed-by-a-second

`<probe>` below is a case added once to a copy of the named test file, in a clone of the audited commit that is gone since.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| S1's two cases and S2's are red against the code before the change | `trail/phases/phase-1.md` *Suites* | `agentic red --from 3b664fcfd` with `test/chain-merged-by-hand.test.ts -t "\(S[12]\)"`, over `apps/desktop/src/daemon` and `apps/desktop/src/shared/protocol-github.ts` | holds: S1's two ran out their wait for the list of merged ones, S2's press gave `pullRequestOpened`; green at HEAD |
| Each mark of the branch's own merged work is held by a case | `trail/phases/phase-1.md`, the first `agentic mutate`; `trail/rounds/round-2.md` *Probes* for the time | `agentic mutate apps/desktop/src/daemon/merged-of-branch.ts` with the fork, the time, the start and the merge commit removed in turn, and `test/merged-of-branch.test.ts` | holds: 4 of 4 red |
| The look takes the branch's own name only where that branch holds the records | `trail/rounds/round-3.md` *Probes* | `agentic mutate apps/desktop/src/daemon/pull-request-find.ts --replace '(await holds(own))' 'true'`, with `test/pull-request-send-head.test.ts` | holds: the case of round 2's finding 1 fails |
| The sending asks for both names | `trail/phases/phase-1.md`, the fourth `agentic mutate` | `agentic mutate apps/desktop/src/daemon/pull-request-send.ts --replace 'renames ? [sentTo, upstream] : [sentTo]' '[sentTo]'`, with `test/pull-request-send-head.test.ts` | holds: the case of S5 and S6 fails |
| A branch pushed under another name is asked for under both names while its upstream names the other one | `changelog.md:8`, `pr.md:9` | `<probe>` in a copy of `test/pull-request-send-head.test.ts`: the branch pushed as `person-named`, its upstream; `person-named` deleted on the remote, then `git fetch --prune`; the names given to `beforeCreate` | does not hold: `["feat/greet","person-named"]` before the prune, `["feat/greet"]` after it, with the upstream still `refs/heads/person-named` |
| A branch that holds the merge of the earlier pull request goes on from it and opens its own | `changelog.md:6` | `<probe>` in a copy of `test/chain-merged-by-hand.test.ts`: S2's press, then the base with the merge taken into the branch and a commit after it, a chain start and a second press | does not hold where Owlery met the merge first: the start gave "The work item's pull request #7 merged, so no step of its route is left to run.", and the press "The pull request does not open: pull request #7 of work item 1 is merged." |
| At `f27a03b92`: the other name is asked for while the clone still holds the remote's branch of it, and is not after a prune | `changelog.md:8` and `changelog.md:17`, `gaps.md:18`, `pr.md:9` | `<probe>` in a copy of `test/pull-request-send-head.test.ts`: the names given to `beforeCreate` after the other branch was deleted and pruned | holds: `["feat/greet"]` |
| At `f27a03b92`: a pull request costs two more calls of `gh` where the branch's upstream names another branch | `changelog.md:10` | `<probe>` as above, and with an upstream that names the work item's base, `refs/heads/main` | does not hold: one name is asked for in both, so one more call |
| At `f90a67e72`: a pull request costs one more call of `gh`, or two more where it is asked for under both names | `changelog.md:10`, `pr.md:11` | read against `merged-of-branch.ts#mergedOfBranch`, one list for each name, and `pull-request-send.ts#sendHead`, which gives the names; the probes at `f27a03b92`, whose code HEAD holds unchanged, gave one name for each of the two upstreams | holds |
| At `f90a67e72`: every sentence of `changelog.md` | `changelog.md:1`-`changelog.md:19` | read in full against HEAD's code, the cases of S1 to S9 and the issue | holds |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The stage opens no pull request for a branch whose pull request merged during the run, and a case holds it | `apps/desktop/src/daemon/pull-request-send.ts` `sendHead`, `apps/desktop/src/daemon/merged-meanwhile.ts` `beforeCreate`, the case of S1 in `apps/desktop/test/chain-merged-by-hand.test.ts` | holds for the branch's own name; for another name it holds while the clone keeps that name's remote-tracking branch, which is reason 1 of the verdict |
| A work merged in parts can still open its next pull request | `apps/desktop/src/daemon/merged-of-branch.ts` `ownMerged`, the cases of S3 in `apps/desktop/test/merged-of-branch.test.ts` after a squash, a merge commit and a rebase | holds for a branch cut from the base after the merge, one that took the base in or was joined to the merge before Owlery met it, and a work item made after the merge |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `pr.md:9`, "as long as its upstream names the other one" | The same fact as reason 1. It takes the same wording |
| `pr.md:3`, "and the work item shows it as merged" | The same fact as reason 3, and an archived or deleted work item too |
| `gaps.md` *Not done*, the row on a push from the Changes tab | It names one way the other name is lost. The deleted and pruned branch of reason 1 is a second, which no row holds |
| At `f27a03b92`: `pr.md:11`, "or two where the names differ" | The same fact as the reason of the second verdict. It takes the same wording |
| At `f27a03b92`: `gaps.md` *Not verified*, the closed row on the screenshot run, "No path the entry selects has changed since" | The merge of the base brought changes of `apps/desktop/src/renderer/`, which passed their own inspection. The work item's own change touches no such path since `06530364c`, and it commits no shot |

```aicd
target: 4c10c35d496d30f5c755a8517ff0913db745ea26 against 0bdc58a6a739afbdb0e6476c6653f15f227a37d1
Verdict: withheld reason: three sentences of `changelog.md` do not hold at HEAD: (1) line 8, "That holds where the branch's upstream still names the other one": once that branch is deleted on GitHub and pruned from the clone, `pull-request-find.ts#branchRefs` finds no `routing.md` on it, so the upstream still names it, the other name is not asked for, and a second pull request can open; (2) line 6, "A branch that holds the merge of the earlier pull request goes on from it": where Owlery met that merge before the branch took it in, the work item stores it as merged and neither a chain start nor a press opens another; (3) line 5, "A work item that was neither archived nor deleted meanwhile shows it as merged": `merged-meanwhile.ts#readFound` also stores nothing where the work item stores another pull request by then
```

```aicd
target: f27a03b9295a336b79b77e68764fe504f8458bac against 6e85f4bf4cc51e7e859688099ec783952e05b050
Verdict: withheld reason: the three sentences of the block above are mended and hold, and one sentence of `changelog.md` that the block above missed does not: line 10, "or two more where the branch's upstream names another branch": where that upstream is the work item's base, or a branch pruned from the clone, `pull-request-find.ts#pushedTo` takes no other name, so one name is asked for and the cost is one more call
```

```aicd
target: f90a67e72cd3e8cc356dbc15472d22ebc7a6d7a6 against 6e85f4bf4cc51e7e859688099ec783952e05b050
Verdict: cleared
```
