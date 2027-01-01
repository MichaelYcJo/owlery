# Review round 20: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 6e539109fb28e801d203da96f675aeea112bb36c, fixes 1caae875e..6e539109f
```

The round answers round 19. Its probes were run again at the target, and one more went through each stage that waits for the machine. All four closes hold, and nothing is open. What round 19 established of phases 4 and 5 outside this diff is carried from there: the count, its calls, the cost and the pictures.

## Findings

None.

## Confirmations

```aicd
confirms: round-19#1
```
What holds: in each of the four scenes of round 19's table the path now says "#7" and opens nothing, as the line and the view's foot do. Where the daemon names one of two work items as able to end the wait, the path names that one. The daemon and the window judge a base by one function: `prerequisite-hold.ts#besideOn` and `path-live.ts#workOf` both call `protocol-release.ts#sameBase`, whose body did not change in the move.

The list the window holds and the daemon's word on the wait come in one message, so no title is read against another moment's wait. The daemon's word can be older than the list for as long as it takes to read the hold again. I read what each change does in that time and found no wrong title:

- The work item waited for was archived: its id is in no list, so the number stands.
- It was renamed: the title is the list's, so it is the new one.
- A second one was made from the issue: the first still stands alone, and its merge does end the wait.
- It stopped: it is still the one, and the list marks the wait as the person's.

```aicd
confirms: round-19#2
```
What holds: `docs/design.md:513` and `docs/design.ko.md:513` say "a note of a few words" and that a wide note breaks between its words. No sentence of the row allows only two.

```aicd
confirms: round-19#3
```
What holds: each of the 21 holds of a merge, a comment and a request for changes was given to the path. "GitHub" and "Owlery" keep their capitals, a login stands as its owner writes it, and every other sentence opens small. The case goes through a table of `PersonHold` that does not compile with a kind missing.

```aicd
confirms: round-19#4
```
What holds: the node's whole line and both editions of `docs/design.md` say "the same run". The changelog says that a new run counts from one, and that no number means no rerun Owlery knows of.

**The line of a stage that waits.** What matched: each of the ten kinds of stage, with and without a round, a check of the repository's own, a stage in a pane, and the time between two steps. The whole line reads "Building phase 2: waiting for the machine (2 ahead)." and claims of none that it runs. The list says "Waiting for the machine (2 ahead)" and the approval line the stage, as "Phase 2", at the same moment, so the three agree. It is also true of a stage that is already at work and whose command waits. `docs/design.md` gives the node's short form, "Building phase 2", and says nothing of the whole line, so no sentence there is made false.

**The seams of the fix.** What matched: five breaks of the changed lines each turned `path-live.test.ts` red: the waiting work item itself allowed, the base not compared, the first of several taken, a login lowered, and the wait left out of the stage's line.

**The diagram, node by node.** What matched: `user-flow.md` against `path-live.ts`, `view/path.ts`, `path-strip.ts`, `list.ts` and `new-inspection.ts`. Its words on the preview, on records that are missing or do not read, on the 12 steps, on the groups, on the sheet and "Hide the record", on what a press opens, on a title or a number, and on an archived work item are what the window does. Two places are looser than the window and stand under *Nits*. It leaves out the pull request's body, which another part of the work brings.

The nine lines of `case-candidates.mjs --new origin/release/next` are those round 19 judged, and each stands for the reason given there. The seven files of `file-sizes-notice.mjs --grew` are the same, at the same lengths.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts`, `apps/desktop/src/daemon/repositories.ts`, `apps/desktop/src/renderer/index.html`, `apps/desktop/src/renderer/renderer.ts`, `apps/desktop/test/fixtures/work-path/1798318086.json`, `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/screenshots-views.ts` did not change in this diff, and round 19 says of each why it holds one subject.

Cases that drive another program: none in `apps/desktop/test/path-live.test.ts`: calls in the case's own process.

## Nits

| What differs | Location |
|---|---|
| The node `every` says "Every step stands". A path of 12 steps or fewer that holds steps without a known order shows those as one closed group, "Order unknown", which a press opens. "Every step stands, and those whose order is not known as one group you can press" would say it | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md` *User flow: 1798642573-the-window-draws-the-path-of-each-work-item* |
| The arrow from `merged` to `archived` has no words, so it reads as if the merge archived the work item. "you archive it" on the arrow would say who does | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/user-flow.md` *User flow: 1798642573-the-window-draws-the-path-of-each-work-item* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop` | `gaps.md` rows 1, 2, 5 and 6 | the broad run |
| The end of the path on a chain with a real agent | `gaps.md` row 7 | the orchestrator, by its run on the real path |
| Where the path stands, and whether the four places stay above it (Q1) | `frame/questions.md` | the owner; the build took the default |
| The merge of phases 1 and 2 and of the base | the branch after the merge | the short round the orchestrator named for it |
| Whether GitHub draws the diagram of `user-flow.md` | `user-flow.md` | the orchestrator, by the look at the pull request; the round read its text and had no program that draws it |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_waits.test.ts`, round 19's scenes at the target | exit 0; "#7" in each of the four, and the second work item's title where the daemon names it alone |
| `node scripts/test-in-electron.mjs test/test_tmp_words.test.ts` | exit 0; no name misspelt in 23 sentences |
| `node scripts/test-in-electron.mjs test/test_tmp_turn.test.ts`, each stage with a wait for the machine and without | exit 0; the lines named above |
| `agentic mutate src/shared/path-live.ts` with five replacements, over `test/path-live.test.ts` | the cases pass at the target; 5 mutants, 5 red |
| `node scripts/documents-check.mjs`, `node scripts/file-sizes.mjs` | exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, nine lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, seven lines |
| `git merge-tree --write-tree --name-only HEAD origin/release/next` | the same five files conflict as in round 19 |
| The same with `origin/fix/2198-a-rename-waits-for-what-owlery-commits` | the same five |
