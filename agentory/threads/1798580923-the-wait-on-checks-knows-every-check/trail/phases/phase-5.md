# Phase 5: 1798580923-the-wait-on-checks-knows-every-check

## What this phase found

**One function says which words of the person's a merge given to Owlery waits for**, `apps/desktop/src/daemon/decision-record-text.ts#mergeWords`. `pull-request-watch.ts#unreadBeforeMerge` counts by it, which is what the merge reads and what the store keeps. `owed-reads.ts#OwedReads.mergeWordsOf` keeps its answer beside what is owed, and `daemon-word.ts#WordSubject.refusedOf` hands that to `merge-waits.ts#wordsRefused`. So the sentence, the person's hold and what keeps the daemon (`watch-waits.ts#WatchWaits.mergeWait`) come from one answer. Judged against *Scope* item 6.

**The daemon now sends the lists again where a second word changes which words a refused commit holds.** This is a defect the case of A31 found, and the frame does not name it. The lists were sent again only where `wordOwed` changed. A second word whose commit git refused for the same reason leaves `wordOwed` as it was, so the lists went on naming the first word alone, until something else sent them. With the rule of this phase it would have cost more: after the refused mark of a finding's step, a mark that holds the merge would have shown no hold, while the daemon ended. `daemon-word.ts#WordSubject.saidOf` is what is compared now: what the commit waits for, which words the merge waits for, and whether a merge on GitHub would leave a word out. The last of the three is held by no case. It counts only where a change of the route waits too, and an answer whose commit was refused stood owed before the mark.

**`WordSubject.markWaits` goes on counting every mark, a finding's among them.** It answers whether a merge on GitHub would go out without a word of the person's, and not what Owlery's merge waits for. So does the sentence of a branch's new name whose commit was refused. A mark that a merge on GitHub leaves out stands as `left` on the release's branch, and the settle keeps the directory for it.

**The put-off finding of #2037 is taken**: the refusal of a start for the merge of the base reads `askedNoneSays("route")` (`daemon-chain-start.ts`), which stays true once the commit stands, since the pull request stores it until the watch's next read. `round-12.md` finding 1 of `1798318086-a-session-writes-no-ruling-in-owlerys-name` gives it.

**What of the frame the tree no longer holds.** `frame/plan.md` *Overlap with the release* says that the record's text moves into `owed-reads.ts` and that phase 5 may come first; #2037 merged first, and that file stands. Nothing else of the frame's claims on this phase was found moved. The waits #2037 added are judged beside the record, in `merge-holds.ts` and `merge-waits.ts#mergeWait`, and none of them counts marks.

**R5 and R6.** Each row is built as its table says. Beyond them the comment over `WordSubject.commitOwed`, which said when the lists are sent, was rewritten.

**The account of the search.** The facts are which marks a merge waits for, the sentence of the refused start, when the lists are sent, and which built-app files the listing names for a path the build copies.

```
git grep -nE "every mark and reversal|.marked. counts|counted neither left nor marked|person's words a merge waits for|how many of the steps counted are marked" -- docs apps/desktop/src
git grep -nE "neither left nor marked|(mark|marks|marked|reversals?) [^.]{0,80}(holds?|waits?) [^.]{0,30}merge|merge [^.]{0,60}(waits for|holds?) [^.]{0,60}(mark|marks|marked|reversals?)" -- docs apps/desktop/src apps/desktop/role-bundle CLAUDE.md
git grep -nE "ROUTE_WAIT_SAYS|waits for the commit of your change" -- docs apps/desktop CLAUDE.md
git grep -n "wordOwed. changed" -- docs apps/desktop CLAUDE.md
git grep -nE "gets no built-app file|빌드한 앱 파일을 꼽지|built-app file from the listing" -- docs scripts apps/desktop CLAUDE.md
```

- `apps/desktop/src/daemon/chain/says.ts`: it words the counts it is given, as R5 says.
- `docs/product.md`: it says that a delegated merge does not wait for a step that files an issue, which the build now holds in the sentence too.
- `apps/desktop/src/daemon/merge-waits.ts` and its two test files, for `ROUTE_WAIT_SAYS`: the lists say it only while the change waits, so the present stays true there.

**The listing on the paths of F25**, `node apps/desktop/scripts/tests-reading.mjs <path>`: for a file under `role-bundle/` 111 files, 7 of them built-app files (`adoptions-dialog`, `chain-command-real-signals`, `gate-line-view`, `role-bundle-app`, `screenshots`, `shared-github-dialog`, `workflow-edit`); for `src/renderer/index.html` and `themes.css` 5 each and no built-app file; for `assets/icon/app-icon-small.svg` none. The imports of each of the seven reach a reader that `scripts/suite-reads.mjs` names for the folder.

**Seen red.** From values, in a clone of the branch at `edd3ba3d1`, in `apps/desktop`, with `--tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts test/merge-waits.test.ts"`:

```
agentic mutate src/daemon/decision-record-text.ts --replace … (the finding's step counted; the step beside a reversal counted; both)
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (13.4s)
agentic mutate src/daemon/merge-waits.ts --replace … (the words owed in place of the words waited for; the first of the words owed named)
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (8.8s)
agentic mutate src/daemon/pull-request-watch.ts --replace "mergeWords(here.steps, owedWords(given.committed, given.text))" "owedWords(given.committed, given.text)" …
red: the cases failed against the mutation (exit 1) (6.8s)
```

Over the running daemon, each break in a clone of its own, with the cases as they stand at `5ad105ac7`:

| The break | The run in `apps/desktop` | Red |
|---|---|---|
| `refusedOf` hands `wordsRefused` every word owed, and the refused start stores `ROUTE_WAIT_SAYS` | `node scripts/test-in-electron.mjs test/daemon-stay-answered.test.ts test/daemon-bring-up.test.ts -t "#2180"`, and the case of A30 alone after its wait was changed | the two of A29, the two of A31 and the refused start: `Tests 5 failed \| 1 passed \| 43 skipped (49)`; then A30: `Tests 1 failed \| 9 skipped (10)` |
| `daemon-word.ts` without `saidOf` | `node scripts/test-in-electron.mjs test/daemon-stay-answered.test.ts -t "#2180"`, and A30 alone as above | A30 and the second row of A31: `Tests 2 failed \| 3 passed \| 5 skipped (10)`; then A30: `Tests 1 failed \| 9 skipped (10)` |

The one that passed under the first break was A30's: its wait could end on the lists of the first mark. At `5ad105ac7` it waits for the refused commit's first word.

**The runs**, in `apps/desktop`, each `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <files>`:

- 47 files at `edd3ba3d1`: 1047 passed and 3 failed, all in `daemon-stay-answered.test.ts`. Two named a step by the wrong id, and the third found the lists that were not sent again.
- 58 files at `fc2807100`: exit 0, 990 passed.
- `daemon-stay-answered.test.ts`, `citations.test.ts`, `file-sizes.test.ts` and `case-candidates-new.test.ts` at `5ad105ac7`: exit 0, 37 passed.
- The six cases of #2180 with each call of the stand-in for `gh` and the signing program 2 seconds late, and the same with `OWLERY_TEST_SLOW=1` beside that: exit 0, 6 passed each. A30's case as it stands now ran in the second way alone: 1 passed.
- `pnpm run typecheck` at `5ad105ac7`, and, at the top, `node scripts/documents-check.mjs`: exit 0.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, no line.

The files of the two large runs come from `git grep -lE` over `apps/desktop/test`. For the first: `refusedOf|unreadBeforeMerge|markWaits|wordsRefused|OwedReads|mergeWords|recordHold|commitRefusedSays|refusedCommit|withPersonsReversal|owedWords|wordOwed|holdShown|askedNoneSays|ROUTE_WAIT_SAYS`, but the built-app file among them, with the files of the watch's merge, the start's refusal, the role bundle's shared skills and the listing beside them. For the second: `daemon-word|wordOwed|markWaits|markStepTaken|reverseDecision`, those of the layers `logic`, `daemon`, `process` and `pty`. The listing prints 190 files of `logic`, 201 of `daemon`, 147 of `process`, 39 of `pty` and 101 of `app` for the phase's paths, since nearly every daemon case reaches them, and the rest of these is the broad gate's. The phase added and changed no built-app file and no view, and no git call was added.

Cases that drive another program:
- `apps/desktop/test/daemon-stay-answered.test.ts` "shows no hold of the person's and stays where only the mark of a finding's step waits", both rows: the signing set at 120 and the read and the mark at 121 to 123 stand on a daemon whose reads of GitHub fail and whose lists show the hold, shown by `held` at 52 and 55; the client's leaving at 127 stands on the refused commit and the lifted hold, shown at 124 and 125; the read of the waits at 130 stands on the daemon's end of the connection, shown at 60, and the span at 129 is one an exit must not come in; the read of the store at 133 stands on the exit, shown at 132
- the same file, "names the one mark the merge waits for where a finding's step was marked beside it": the second mark at 142 stands on the refused commit of the first, shown at 141; the read at 146 stands on the refused commit of the second and its sentence, shown at 144 and 145; the client's leaving stands on the same; the read of the store at 149 stands on the exit, shown at 148
- the same file, "names a reversal said again", both rows: the reversal at 162 stands on the refused commit of the mark beside it, shown at 160, or in the first row on `held`; GitHub's answers at 166 stand on the sentence, shown at 165; the reads at 171 and 172 stand on the store and the lists of a read GitHub answered, shown at 169 and 170
- `apps/desktop/test/daemon-bring-up.test.ts` "starts no chain for the merge of the base while a change of the route waits": the read of the store at 567 stands on the answered `readLists`, shown at 565
- none in `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`: functions called with values
