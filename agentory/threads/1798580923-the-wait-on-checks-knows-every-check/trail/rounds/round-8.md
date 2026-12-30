# Review round 8: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: ecbf1b839cf716750a665f20988b877ed2e4e8ee against origin/release/next
```

A finding round over phase 5 alone, #2180. The base holds phases 1 to 4. The two merges of the base in the branch have no resolution of their own, and #2204 changes neither `apps/desktop/src/daemon/daemon-word.ts` nor `apps/desktop/src/daemon/owed-reads.ts`. The round leaves nothing open.

## Findings

None.

## Confirmations

What matched: *Done when* 1 of #2180, the sentence counts the marks the merge waits for by the rule the merge reads. `mergeWords` (`apps/desktop/src/daemon/decision-record-text.ts:319`) is what `unreadBeforeMerge` counts by (`apps/desktop/src/daemon/pull-request-watch.ts:244`) and what `refusedOf` hands to the sentence (`apps/desktop/src/daemon/daemon-word.ts:526`). Over each kind of word the record holds, given by value, the two give one count.

What matched: *Done when* 2, a merge that no such mark holds keeps the background process. The lists then show no hold of the person's, which is what `apps/desktop/src/daemon/watch-waits.ts` reads. A29's case holds it over a running daemon, past the time an exit takes, and to the merge.

What matched: *Done when* 3, a case of a finding's step alone and one of it beside a step that holds: A29, in both kinds of finding, and A30.

What matched: no mark is left out that the merge waits for, and none is counted that it does not. A plain step, the step over a question nothing ruled on, the one over an inspector's question, a ruling's step and the step beside a returned decision count. A round's filing step, a finding outside the work and one kept in the list do not. A reversal counts whatever its decision weighs, and an answer does not, as at the base. The one count that differs from the base's is the step beside a decision whose reversal is in no commit either: the reversal holds the merge by itself, and its commit holds the step, so no merge goes out without that mark. Once the reversal is committed and the mark is not, the mark counts again.

What matched: #2037's states. They say why a commit waits or was refused, and not which words it holds, so each reaches the sentence as its reason. A change of the route that waits is judged before the words, as at the base.

What matched: `markWaits` and the refused commit of a branch's new name count every mark, a finding's among them. Both decide one thing, whether the sentence offers the merge on GitHub, and that merge would go out without the mark, which leaves the step `left` on the release branch. Owlery's own merge goes out without a finding's mark by design, and the sentence says nothing of that merge there.

What matched: the third part of `saidOf` does what its comment says. With a change of the route refused and an answer refused beside it, a step marked taken then takes "or merge the pull request on GitHub yourself" out of the lists. With that part left out, the lists went on offering it. No case holds it, and neither the frame nor the issue states it. It takes three refused commits, one of them of an answer, so the round asks for no case.

What matched: the refused start's sentence. `askedNoneSays("route")` tells of the last read, so it stays true past the commit, and the case of the bring-up reads it in the store.

What matched: the documents. The listing names 7 built-app files for a file under `role-bundle/` and none for `src/renderer/index.html` and for a file of `assets/`, as both editions of `docs/testing.md` say. `changelog.md` says of #2180 what the code does.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

Cases that drive another program:
- `apps/desktop/test/daemon-stay-answered.test.ts` "shows no hold of the person's and stays where only the mark of a finding's step waits", both rows: the signing at 120 and the read and the mark at 121 and 123 stand on a daemon whose lists show the hold while GitHub fails, shown reached by `held` at 119; the leaving at 127 stands on the refused commit and the lifted hold, shown reached at 124 and 125; the read of the waits at 130 stands on the end of the connection, shown reached at 127, and the span at 129 is one an exit must not come in; the read of the store at 133 stands on the exit, shown reached at 132
- the same file, "names the one mark the merge waits for where a finding's step was marked beside it": the mark at 142 stands on the first refusal, shown reached at 141; the leaving at 147 stands on the second one's sentence, shown reached at 144 and 145; the read of the store at 149 stands on the exit, shown reached at 148
- the same file, "names a reversal said again", both rows: the reversal at 162 stands on the refused mark, shown reached at 160, or on `held` at 156; GitHub's answers at 166 stand on the sentence, shown reached at 165; the reads at 171 and 172 stand on an answered read, shown reached at 169 and 170
- the same file, "ends where they reversed the heavy decision": the reversal is the helper's now, and its waits are as they were
- `apps/desktop/test/daemon-bring-up.test.ts` "starts no chain for the merge of the base while a change of the route waits": the read of the store at 567 stands on an answered `readLists`, shown reached at 565
- none in `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: functions called with values

One subject: `apps/desktop/src/daemon/daemon-word.ts` its added lines say what the lists tell of the person's owed words, which is the file's subject, and the count itself stands in the record's own module.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` the added lines read what the refused start of the merge of the base stores, in the case of that start.

## Nits

| What differs | Location |
|---|---|
| The third limit of phase 5 says that the lists put the route's sentence in the place of why nothing starts. Run, they do so only until the next read that GitHub answers: `waitShown` lets the hold of a gone folder go before it, which `apps/desktop/test/watch-merge-waits.test.ts` "is the folder's where that is gone while the change waits" holds. A wording: "Where the person removes the work item's folder by hand while a change of its route waits, the lists say that the merge waits for the route's commit, which Owlery does not try then, until the next read that GitHub answers, five minutes later at most where it answers. They then say that the folder is gone and that the merge is the person's. Nothing is lost. Run." | `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md`, *Not done*, "Of phase 5", the third line |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` `## Not verified` 9 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round8.test.ts -t ROUND8`, a change of the route whose commit was refused, then the folder moved away by hand | the lists say the route's refused commit for as long as no read is answered, with no try of the commit in 3 seconds, and through a read GitHub does not answer; at the first answered read the hold is `folder`, "The folder of the work item's worktree is gone", and stays so while GitHub fails again; with the folder back, the next read gives the route's commit again |
| the same run, the folder moved away during the first try of that commit | the lists say `ROUTE_WAIT_SAYS` until a read, and the folder's hold from it on |
| the same run, a refused route, a refused answer, then a step marked taken, with `markWaits` in `saidOf` and with it left out | with it the sentence ends "judges the merge once it stands." after the mark; left out it goes on ending ", or merge the pull request on GitHub yourself." |
| `pnpm exec vitest run test/test_tmp_kinds.test.ts`: `owedWords`, `mergeWords` and `unreadBeforeMerge` over eight kinds of step with a committed record and with none, and over a reversal, one said again, one after a mark, one whose mark is committed, one committed before the mark, and an answer | the counts of the two are equal in each; they differ from the base's in the two rows where the reversal said again and the mark of its step are both in no commit |
| `node apps/desktop/scripts/tests-reading.mjs <path>` for `role-bundle/agents/orchestrator.md`, `src/renderer/index.html` and `assets/icon/app-icon-small.svg` | exit 0 each; 7, 0 and 0 built-app files |
| `git show --remerge-diff` of `ea77df091` and `f1fb90ab4` | no resolution |
| `node scripts/documents-check.mjs`; `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; the two files of the `One subject:` lines |
