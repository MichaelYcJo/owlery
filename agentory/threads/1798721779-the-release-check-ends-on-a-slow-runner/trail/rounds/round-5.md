# Review round 5: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 2a6957069, fixes 5d43fd4ac..2a6957069
```

The round reads 96a73ebd3, which rewords the paragraph at line 893 of both editions of `docs/architecture.md` and the title of one case. The range's two other commits change the work item's records alone. Round 4 closed no finding, so this round owes no `confirms:` line.

## Findings

None.

One Korean sentence reads two ways and is no finding, since the rest of its paragraph settles it. `docs/architecture.ko.md:893` says "체인 명령에서도 이 함수들이 도는 동안 똑같이 둡니다", which can be read as keeping the records only while one of the functions runs. The English edition and the code have them kept while the command runs. Where the line is touched again, "체인 명령에서도 이 함수들은 명령이 도는 동안 똑같이 둡니다" has the one reading.

## Confirmations

What matched, in both editions:

- The four readers. `fileAt`, `fileReadAt`, `blobAt` and `filesAt` of `apps/desktop/src/daemon/commit-reads.ts` are the only callers of `commit-files.ts#textAt` and `#namesAt`, and no other file under `apps/desktop/src` imports that module. Each hands over its own git command, which runs for a name that is no whole id. What is kept is keyed by the folder, so each folder's stands apart.
- The example. `small-change.ts#membersAt` starts `git show <head>:<config>` itself, and `cat-file -e` where that fails, and it keeps nothing. Both callers, `smallChangeAt` and `smallChangeBoundAt`, ask it anew at each call. `settle.ts`, `record-at-commit.ts` and `hotfix-prefix.ts` also start their own git for a commit's records, so "the daemon's code that asks git itself" names more than one place, as the sentence has it.
- The chain command. Its modules, `chain-command-here.ts` among them, import the same `commit-reads.ts`, so its process holds a memory of its own until it ends.
- The title of the case. Its assertions count the two commands the four readers' memory starts, and the comment above it names the small change's read as the other one, so the title now claims what the case holds.

The one line `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed, `paired`: the two A12 cases of `apps/desktop/test/daemon-ledger-export.test.ts` at 257 and 264. Both stand, because one closes the daemon while the read of a work item's head is under way and the other while the read of its records is. This range changes neither.

Cases that drive another program: none in `apps/desktop/test/daemon-commit-files.test.ts`: only the title of its case changed

## Nits

| What differs | Location |
|---|---|
| The row under *Rule changes* still gives the rule in its earlier words, "The daemon keeps in memory …", where the document now speaks for the readers of `commit-reads.ts` alone | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/design.md:75` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether every test file passes at this commit | `apps/desktop/test` | the broad run of the orchestrator |

## Probes

| Command | Result |
|---|---|
| `git grep -nE "textAt\|namesAt\|commit-files" -- apps/desktop/src` | the import and the four calls stand in `commit-reads.ts` alone; `cut-commit.ts` and `records-migration.ts` have functions of their own named `textAt` |
| `node scripts/documents-check.mjs`, in a clone at the target | passed: 8 documents, each with its Korean twin |
| `git grep -n "once in each folder it asks in"`, the case's earlier title | nothing |
