# Review round 8: 1798667263-a-persons-act-holds-while-owlery-works

```aicd
target: 2e40eef5dec593edfeed6b8ca15b485a2dcee763, fixes 7d36648161040c5a50e85939a54990df07fde997..2e40eef5dec593edfeed6b8ca15b485a2dcee763
```

The round verifies the fix pass of round 7, in the part of issue #2198. It found nothing a person would pay for.

## Findings

None.

## Confirmations

```aicd
confirms: round-7#1
```
What holds: in the built app, a person pressed "Delete" while a commit was held by a hook, read that it waits, pressed "Cancel", and archived the work item with "Keep the folder". The archive was carried out. Once the commit ended, the status line read `The delete of "Stored": The work item was archived since you asked for its delete, so nothing was deleted.`, and the folder and the branch stood. With the question taken out of the delete, four cases turned red.

What matched: a note is dropped where the daemon drops its work item (`daemon-work-items.ts#dropWorkItems`). `answered-meanwhile.ts` holds one entry for a work item however often it is archived and restored, and the store gives no id twice. A daemon that ends drops the acts that wait too, so a new one has none that a lost note mattered to. A note from before the press counts for nothing: with that comparison taken out, the case of a delete of a work item archived before turned red.

What matched: no note comes between the last question and the removal. The question and the hold stand in one step with no wait between them. From then on a delete that holds the work item refuses an archive and a restore, and an archive that removes the folder keeps its own hold. An archive that is still ending its sessions when the wait ends has made no note yet, and the delete refuses for the archive itself (`daemon-work-items.ts#deleteOne`). A removal that keeps the work items on disk asks once more after the sessions ended, in one step with the drop. An archive that ends after that drop is answered with an error and not as done. Read, and the restore under a delete by the crafter's case.

What matched: two acts that wait at once. Each keeps the count of its own press, so one archive refuses both, and a delete pressed again after that archive goes on. The crafter's case holds a delete and a removal together.

What matched: the words. Each refusal names the act, what the person did and what stands: "nothing was deleted", "nothing was archived", and for a removal "it was kept, and so was the repository" after the title of the work item. The last stays true where work items before that one are gone, since it speaks of that one alone.

What matched: the refusals that need not be. An archive and its restore leave the work item as it was at the press, and the delete is refused all the same. A removal of a repository is refused for one work item archived meanwhile. A restore asked for in the moment in which a delete holds the work item is refused, and that delete can then be refused too. The work item stays archived in that case. Each costs one more press and loses nothing, where the other way would remove what the person was told is kept. The status line says what happened in each.

What matched: both editions of the rule, the changelog and the rows of `gaps.md` and `frame/design.md` say what the code does.

Carried, not established again: what the earlier rounds found of the waits, the dialogs and the removal, from rounds 1, 2, 5, 6 and 7.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed the four lines round 7 judged and no other. All stand for the reasons given there.

One subject: `apps/desktop/src/daemon/daemon-work-items.ts` grew by the question a delete asks. The rule itself stands in a file of its own.

Cases that drive another program:

- `apps/desktop/test/daemon-work-items-archive.test.ts`, "what the person was answered": the acts stand on the commit in the turn, shown reached by its hook's file, and on the act behind it, shown by `sentBehind`; the commit's end stands on their answers. "that restore is refused": the restore stands on the delete holding the work item, read from the daemon, and the delete's last turn on the restore's answer.
- `apps/desktop/test/daemon-archive.test.ts`, "archives nothing where the person archived": the push in place of the commit, with the same conditions.
- `apps/desktop/test/daemon-repositories-panes.test.ts`, "keeps the repository": the archive stands on the first pane's hangup, shown by what it prints, and the first pane's end on the archive's answer. "ends no session": the archive stands on the removal behind the delete in the queue, shown by `sentBehind` for the delete and by the order of the messages for the removal, and the turn's end on the archive's answer.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck at the target: `unverified`, as `gaps.md` says | `agentory/threads/1798667263-a-persons-act-holds-while-owlery-works/gaps.md` *Not verified* | the orchestrator's broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_person.test.ts -t PROBE` in `apps/desktop`, a scratch file of the clone: "Delete", "Cancel", "Archive" with "Keep the folder", while a hook holds the commit | The archive was carried out, the delete was refused in the status line, and the folder and the branch stood |
| Two breaks, one at a time, over the cases of round 7 in `daemon-work-items-archive.test.ts`: the comparison with the press, and the question of the delete | Two and four cases red |
| `git merge-tree --write-tree` of the target with the release branch at e0c95e242, with a squash of the first part on that commit, and with the branch of issue #2173 | The first merges clean. The second conflicts in five records of the work item, and in `daemon-parts.ts`, `daemon-repositories.ts` and `daemon-wiring-work-items.ts` of `apps/desktop/src/daemon`, where this branch's side of each conflicting hunk holds both. The whole file of this branch does not: the release branch's `ignored` of `daemon-parts.ts` and its `dropKept` of `daemon-wiring-work-items.ts` stand outside those hunks and would be lost. The third conflicts in `agentory/config.json`, `docs/design.md`, `docs/design.ko.md`, `apps/desktop/src/renderer/removal.ts` and four files of the screenshots' tests |
