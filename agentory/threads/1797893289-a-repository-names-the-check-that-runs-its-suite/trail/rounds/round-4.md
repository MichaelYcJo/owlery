# Review round 4: 1797893289-a-repository-names-the-check-that-runs-its-suite

```aicd
target: d03c23b37, fixes 399793cd2..d03c23b37
```

This is the verifying round after round 3. Outside the round record its range holds `b7094c18c` alone, which changes sentences and one comment. No file under `apps/desktop` changed, so the judgments of the earlier rounds on file sizes and on cases are carried. This round found nothing new.

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: `README.md:93`, `README.ko.md:93` and the comment at `pr-check/skills/code-review/scripts/chain_check.py:2301` each limit the read to a merge of a work item's pull request at a cleared head, and the two editions say the same.

```aicd
confirms: round-3#2
```
What holds: `user-flow.md:17` ties the fetch to the branch the pull request merges into and to the clone lacking it, as `apps/desktop/src/daemon/test-runner.ts:104-122` does.

```aicd
confirms: round-3#3
```
What holds: `frame/plan.md:55` has the second pull request built on a branch of a new name, cut from the release branch once the first one and the three work items have merged. Its last clause differs from round 3's text and says the same: the routing record names that branch then.

What matched: the other sentences on the named check in the same paragraph of both READMEs hold. `inspection` reads the key at the commit it is judged against and asks for no gate record where a check is named there (`chain_check.py#runner_at` and its call). The app still runs `Broad gate`, so after a merge of the base `inspection` can pass while the app reads the inspection as lapsed, as `docs/architecture.md:398` says. `docs/aicd.md` *The inspection and its check* states what the key holds and what to confirm first. A workflow that fetches a check older than the key gets one that still refuses a work item with no gate record. The exception for a merge of the base in `README.md:71` and `README.ko.md:71` says the same as this paragraph.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the desktop app's suite, the lint and the typecheck pass at the target. The documents check reported there was not run again | `agentory/threads/1797893289-a-repository-names-the-check-that-runs-its-suite/gaps.md` | the broad run |

## Probes

None: the range changes no behaviour, and each answer above was read.
