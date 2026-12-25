# Review round 3: 1798182939-a-sessions-line-says-its-stage

```aicd
target: 94310c4a0, fixes 95c8bd872..94310c4a0
```

This round reads the merge of the base that `94310c4a0` makes, and what this work and the merged tree do together. The work before the merge was cleared and is not read again.

## Findings

## Confirmations

What matched: the five resolved files against their two parents. The merge differs from git's own merge of the two parents only in the conflict regions of these files.

- `apps/desktop/src/renderer/view/facts.ts`: both imports stand, and the lines this work changes are the same before and after the merge.
- `apps/desktop/test/screenshots-held.ts`: the view `disk-held` opens its line with the base's `openLine`, and still waits for "Proofer, round 1".
- `apps/desktop/test/view-facts.test.ts`: the import names `promptKey` of this work and `UNAPPROVED_SAYS` of the base.
- `docs/design.md` and `docs/design.ko.md`: the row *The lines of the daemon's chain* keeps the base's clause on the characters of the gate's command, and holds this work's text as `## Rule changes` gives it. Both editions say one thing.

What matched: whether a prompt has to be drawn as `apps/desktop/src/renderer/view/shown-command.ts#shownText` draws a command. It does not, for these reasons:

- A person approves a command from the text the window shows, and that text then runs with the person's rights. A prompt under a session's line was already given to the agent. Its one use is to read what was asked. The one act beside it, "Stop", approves nothing.
- A prompt is prose in any language and can hold emoji. `shownText` puts a code in the place of the joiners and variation signs those need, and drops the white space at the text's ends, so the text a person selects would no longer be the prompt.
- The answer, the error output and the gate's output under the same lines are drawn as they are.

No sentence says otherwise. *A setup's text* of `docs/design.md` speaks of a setup's command and patterns, the clause in the chain's row speaks of the gate's command, and "the whole prompt ... in the form of the gate's output" is what the window does. The probe below shows the limit this leaves: a hidden character in a prompt is not seen. A mark that turns the order of the text turns its own line of the prompt alone.

What matched: what the base brought beside the session's name.

- #1987 changes which chains go on waiting, and keeps their stages. The store still drops each stage's session id at the daemon's start (`apps/desktop/src/daemon/chain/store.ts#chainRead`), so a stage names no later daemon's session.
- #1641 adds sentences of a pull request's merge, and #879 changes cases of a pane's links. Neither names a session or a stage.
- The words of a file that another program runs stand on the work item's line in the sidebar and the inbox, and name paths, not the stage.
- The Machine dialog's row still says that no session is named by its prompt, which speaks of that dialog's own list.

What matched: the sentences of `changelog.md`, and of both editions of `docs/architecture.md` on the press, against the merged tree.

What matched: whether the tests protect the merge. The resolution adds no seam: it joins import lists, one test's click and a row of a document. The three cases of `apps/desktop/test/gate-line-view.test.ts` passed beside the probe at the target.

One subject: `apps/desktop/src/renderer/index.html` is the window's one page with its style. `node scripts/file-sizes-notice.mjs --grew origin/release/next` names it at 2212 lines, 2 more than the base, and the merge resolved nothing in it.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| The row of #927, #1248 and #1641 says #2004 merges first, and #1641 merged before it. The row's rule for the later one, to take its shots after the merge of the base, is now this work's | `frame/plan.md` *Overlap with the release* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the six committed shots still show what the merged tree draws. The base changed the scene and the sidebar's lines after they were taken, and no screenshot run of the merged tree stands in the worktree | `screenshots/` | the orchestrator, by the screenshot run and the views `disk-held`, `resume` and `conversations` |
| The whole suite, the repository-wide lint and the typecheck over the merged tree | `gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_unseen.test.ts` in a clone at the target, a copy of `gate-line-view.test.ts` with one more case. It opens a prompt whose first line ends in 13 tag characters (from U+E0020 on) that spell "remove it all", whose second line opens with U+202E and whose third is plain, for a session with no role and for one of the proofer's round | The 13 characters took 6.6 px together, where the 14 letters before them took 92.7. The second line read backwards. The third line, the answer and the state's word read forwards. The page's text was the prompt whole, and the session with a role was named "Proofer, round". |
