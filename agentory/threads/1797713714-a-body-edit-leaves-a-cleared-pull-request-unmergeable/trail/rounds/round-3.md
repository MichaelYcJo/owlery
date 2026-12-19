# Review round 3: 1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable

```aicd
target: 8de2c8566, fixes 7306aa77b..8de2c8566
```

This is a verifying round. It reviews the range `7306aa77b..8de2c8566`: round 2's record with the corrections of A4 and H3, the correction row and the two operations of `## Rule changes` (`27a3997f8`), the fix pass (`8a1d167fa`), its close block (`33163c7b7`), and the prefix row with the closed row of `gaps.md` (`8de2c8566`). The range holds no merge, and `git diff --stat 7306aa77b..8de2c8566 -- apps pr-check scripts .github` prints nothing, so no code changed. The round carried from round 2 only coordinates: where the head's statuses are read (`apps/desktop/src/daemon/github.ts#viewPullRequestUpdated`) and where the two merges hold (`chain/pull-request.ts#mergeOwed`, `release-close.ts#closeMergeOwed`). It read each of them again at the target for the sentences the range wrote. The round ran no suite and no break, since the range touches no seam (`## Confirmations`). `<scratch>` below is this round's scratch directory.

## Findings

## Confirmations

```aicd
confirms: round-2#1
```
What holds: the sentences that said a status `inspection` never reads "Passed" now say what a failed read shows, and each agrees with the code at the target. `docs/architecture.md:462` keeps "never "Passed"" for a check that concluded neutral and adds, after "(#1375, #1383).", that where Owlery could not read the description of a status `inspection` that GitHub lists as `success`, the row says "Passed" and Owlery's merge and the close of a release hold until a later read gives it. `docs/architecture.ko.md:462` says the same after "돌리지 않았기 때문입니다(#1375, #1383).". Both texts equal the `to` of the two new operations of `## Rule changes` (`frame/design.md:161-170`), each found once by `git grep -c -F` on the whole `to`, and the Korean `from` stood once at `7306aa77b`. `changelog.md:7` adds ", and the status's row says "Passed", as GitHub lists it". Row A4 (`frame/design.md:70`) adds the failed read, the row "Passed" and the holds of both merges, and the correction row at `frame/plan.md:73` opens with "Which frame statement this corrects:". The code these sentences describe is unchanged: `github.ts:466` asks the statuses only for a status `inspection` in `SUCCESS`; lines 470 and 473 leave `described` false where the read lists no such status or throws; line 478 makes the head not inspected; `chain/pull-request.ts:154` and `release-close.ts:224` hold with the sentence that Owlery could not read from GitHub whether the check `inspection` judged the work. The class of sentences that state the row never reads "Passed": `git grep -n -F '"Neutral"'` over the work item, the READMEs and `docs`, and `git grep -n -F '"Passed"'` over `docs`, the READMEs, `pr-check` and `apps/desktop/role-bundle`, print only the lines the close names and both editions of line 462. A case-insensitive search for "neutral" over `docs`, `README.md` and `pr-check/README.md` prints sentences that say how the check posts a neutral result and that Owlery reads it as neutral by its title, each true where the read works; none of them says the row never reads "Passed". These searches are a sample, since a sentence that says the same in other words escapes them.

What matched: whether the change does what the issue asks. Read `gh issue view 1640`: the range changes no code, so the answer of round 2 stands at the code, and the records the range wrote state what the code does.

What matched: whether what worked before still works. No path under `apps`, `pr-check`, `scripts` or `.github` changed in the range (`git diff --stat`, executed). The policy sentence and A4 name "Owlery's merge" and "the delegated merge", which is the merge `mergeOwed` owes. A person's press of "Merge" reads the pull request through `daemon-merge-pull-request.ts:171`, which drops `inspected`, and neither sentence says that press holds.

What matched: the seams. The range touches no seam: it changes two policy sentences, the work item's records and no code. So the round ran no break. The case the policy sentence's close of a release rests on, `release-close.test.ts:169`, is named by a `check:` line of the same section *Code runs the order, the orchestrator judges* (`docs/architecture.md:526`). The row's case, `pull-request.test.ts:168`, and the merge's case, `pull-request-owed.test.ts:170`, are named by the `check:` line under line 462.

What matched: H3 as corrected. It reads the description only "where the rollup holds the status in the state `SUCCESS`, the only state a neutral title takes", which is `github.ts:466`, and H1 posts every neutral result as `success` (`frame/design.md:85`). This answers round 2's nit.

What matched: the closed row of `gaps.md:8`. It names round 2's question of a head with a failed check run `inspection` beside a status `inspection` `success`, and re-homes it to #1662. Read `gh issue view 1662`: it is open, holds that question with `pull-request-checks.ts#newestRuns` as Owlery's side, and its *Done when* asks for the measurement on a branch the release ruleset's pattern takes. `agentic unverified` reads the memo as "0 open · 2 closed". Row A7 states only Owlery's reading of such a head, which the row does not touch.

What matched: the prefix row at `frame/plan.md:74`. `fix:` agrees with the issue's title and with its *Done when*, which asks that a defect no longer happens.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` printed no line, so no case of the change is a candidate to judge.

One subject: `apps/desktop/src/daemon/github.ts` still holds Owlery's calls of the person's `gh` for a pull request: push, list, open, edit, view and merge, with the body they send, and the read of the head's statuses is one more `gh` call inside the view of the pull request; the range did not change the file.

## Nits

| What differs | Location |
|---|---|
| The prefix row names `docs/roadmap.md` *Releases and the tracker* in its *Judged against* cell, and that section holds no sentence on the prefix of a pull request's title. The prefix `fix:` is right on the issue's grounds, so no reader acts wrongly on the cell. | `agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable/frame/plan.md:74` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the full suite, the repository-wide lint and the typecheck. This round ran no suite; the suite is `unverified` here. | `apps/desktop/src/daemon/github.ts` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git diff --stat 7306aa77b..HEAD -- apps pr-check scripts .github` at `<root>` | exit 0; printed nothing |
| `git grep -c -F` on each whole `to` of the two new operations of `## Rule changes`, in `docs/architecture.md` and `docs/architecture.ko.md` at `<root>`, and on the Korean `from` at `7306aa77b` | 1 match each |
| `git grep -n -F '"Neutral"' -- agentory/threads/1797713714-a-body-edit-leaves-a-cleared-pull-request-unmergeable README.md README.ko.md docs`, `git grep -n -F 'neutral in Owlery' -- README.md docs` and `git grep -n -F '"Passed"' -- docs README.md README.ko.md pr-check apps/desktop/role-bundle` at `<root>` | the lines the close of round 2's finding names, `README.md:83-85`, and both editions of `architecture.md:462` |
| `node scripts/documents-check.mjs` at `<root>` | exit 0; "The documents' leg passed: 8 documents, each with its Korean twin." |
| `agentic unverified` at `<root>` | exit 0; this work item's `gaps.md` "0 open · 2 closed" |
| `gh issue view 1662` | open, milestone `backlog: later`, holds the question of a head with a failed check run and a passed status named `inspection` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.13.0` at `<root>` | exit 0; "apps/desktop/src/daemon/github.ts: 836 lines, past the guide of 800, and 816 at the merge base with origin/release/v0.13.0.", judged under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.13.0` at `<root>` | exit 0; printed nothing |
