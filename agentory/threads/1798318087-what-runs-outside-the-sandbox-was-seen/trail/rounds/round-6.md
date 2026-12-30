# Review round 6: 1798318087-what-runs-outside-the-sandbox-was-seen

```aicd
target: 89bcc7379, fixes d05fdb11f..89bcc7379
```

The range holds a merge of `release/next` at `2c3b17365`, which brought #2048's later part, and one commit of the branch's own. This round reads the merge's resolution (`git show --cc a5c09dc6b`), that commit, and what of #2048 meets this work: its commits, the cases that refuse one, and its sentences. The rest of #2048's text is not reviewed here. `<clone>` in this record is a clone at the target, and `<scratch>` is the round's scratch directory.

## Findings

None.

## Confirmations

What matched: #2048's code adds no start of git and no act that keeps the hooks. The lines of the daemon that start a program, and the four lines with `hooks: "kept"`, are the same before the merge and after it. Its commits go through `stage-commit.ts` and `cut-commit.ts`, so those in a linked worktree run no hook.

What matched: each case of #2048 that refuses or holds a commit does so by a cause that still acts. In a work item's worktree it is the signing program. The cases that use a hook refuse a commit in a repository's main checkout, where git still runs hooks: `cut-pass.ts`, `cut-stage-files.test.ts`, `kept-row-act.test.ts`, `decision-carry-checkout.test.ts`, and the carry from the settle's dialog in `daemon-late-reversals.test.ts`. `refusesToSign` is written on `signsThrough` now and refuses the same subjects as before. Each case that uses it turned red where it refused nothing (`## Probes`).

What matched: no sentence is lost or made untrue. In the seven documents and fragments both sides changed, each sentence stands that one side added or changed, or that both kept, but one: the reversal fragment's sentence on a hook, which #2048 had already dropped as it rewrote that fragment. `docs/architecture.md:549` holds both works' changes and its two editions say one thing. The merge brought one sentence with a hook, on the carry from the settle's dialog, and it holds, since that commit is made in the main checkout. The role bundle's texts that the merge brought say nothing of hooks.

Cases that drive another program: `none in` `apps/desktop/test/chain-work-item.ts`: the changed helpers write git's configuration and send no act; `none in` `apps/desktop/test/cut-reversals.test.ts`: the changed case calls the finishing in its own process and awaits it; `none in` `apps/desktop/test/chain-command-ruling.test.ts`, `apps/desktop/test/daemon-late-reversals.test.ts`, `apps/desktop/test/daemon-unruled-questions.test.ts`, `apps/desktop/test/daemon-word.test.ts`, `apps/desktop/test/screenshots-app.ts` and `apps/desktop/test/stage-commit-kept.test.ts`: the resolution changed the words of a refusal, a list of titles or an import, and no act

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the lint, the type check, the documents' check and the screenshot run at the target. | `agentory/threads/1798318087-what-runs-outside-the-sandbox-was-seen/gaps.md` *Not verified* | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_cut_noop.test.ts test/test_tmp_command_noop.test.ts` in `<clone>/apps/desktop`: `cut-reversals.test.ts` and `chain-command-reversals.test.ts` with a `refusesToSign` that does nothing | the six cases that use it red, each because the commit was not refused; the others pass |
| the same launch with `test/test_tmp_real.test.ts`, `cut-reversals.test.ts` as it is over a `cut-commit.ts` that no longer counts a pass's word on a reversal as its record | the three cases "counts the pass that closed no finding as recorded" red, the others pass |
| `python3 <scratch>/sent.py`: each sentence of the documents and fragments both sides changed, compared over the merge base, both sides and the target | one sentence of the branch's not at the target, named above; none of the base's or of #2048's |
