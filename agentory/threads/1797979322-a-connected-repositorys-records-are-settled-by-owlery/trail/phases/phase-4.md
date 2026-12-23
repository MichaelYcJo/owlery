# Phase 4: 1797979322-a-connected-repositorys-records-are-settled-by-owlery

## What this phase found

The frame holds, with one gap. The sentence stands in `apps/desktop/src/daemon/release-close.ts#closeSays`, `settleWaits`, and `CloseFacts` of that file gains `settles`, the repository's setting.

Gap of the frame filled, which the proofer reads in the diff and in the two policy documents:

- A12 names apart only a directory the reader cannot read. The close also waits for a directory whose `routing.md` declares the release's branch, and both settles keep that one as the branch's own work (`apps/desktop/src/daemon/settle-removal.ts#ownWork`). A12's sentence would send a person to a settle that never removes it. So it is named apart too, with the removal's own reason, through `apps/desktop/src/daemon/daemon-release-close.ts#withOwnWork`. The grounds are F10's, quoted in the rule's text: neither settle removes such a directory. One sentence after the frame's text in `docs/architecture.md` *Code runs the order, the orchestrator judges*, and in its Korean edition, states it. `frame/design.md` A12 and *Rule changes* do not hold it.

Choices taken from the `left to the build` row on the words, which the proofer reads:

- The sentence asks that the main checkout stands level with the remote before the settle. The release's work merges on GitHub, so a checkout nobody brought up to it settles an older tree, and the push of its commit is refused.
- Where only directories no settle removes stand, the sentence opens "Waits for the records of the release" and names no way to settle, since neither way would help.
- With the setting on, it says that Owlery's settle removes the directories and names no dialog either, since the person would settle beside Owlery. The close's own sentence shows then only at a read that finds the settle's pull request merged before the tip that merge made.

The check line of the changed rule gains `apps/desktop/test/release-close.test.ts`, in both editions, since that file holds A12 and A13. *Rule changes* does not name the line.

For the `left to the build` row on further places: a search of the tree outside `agentory/` for the old sentence's words found the test files *Scope* item 4 names and no other place. `apps/desktop/src/daemon/release-close.ts#closeMergeOwed` keeps its own sentence, that the head of the release's pull request holds a directory the settle removes. It shows only where that head is not the branch's tip the same read found settled.

No view of the screenshot run draws the sentence: no release its scene stores waits for a settle (`apps/desktop/test/screenshots-release.ts`, `RELEASE_ROWS`). So no such run was taken and no shot changed.

In the commands below, `<pairs>` stands for the `--replace` pairs of the breaks the sentence before the block names. Seen red were the sentence of directories no settle removes, the setting's part, the part that names them apart, the split of the two kinds, and the wait itself:

```
agentic mutate apps/desktop/src/daemon/release-close.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1" <pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (9.3s)
```

The case of A13 in that file was seen red by itself, with the setting ignored:

```
agentic mutate apps/desktop/src/daemon/release-close.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/release-close.test.ts --bail 1 -t A13" --replace "const waits = settles" "const waits = false"
red: the cases failed against the mutation (exit 1) (2.7s)
```

The seams in the daemon's read, each seen red, were the setting handed on as off and as on, the call of `withOwnWork`, and its comparison of the branch. The cases are the three of `apps/desktop/test/daemon-release-settle.test.ts` that open "starts no settle with the repository's setting off", "names the release branch's own work apart" and "asks nobody to turn the repository's setting on":

```
agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --timeout 0 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/daemon-release-settle.test.ts --bail 1 -t '#139|setting off'" <pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (27.2s)
```
