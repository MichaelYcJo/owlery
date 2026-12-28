# Review round 2: 1798314459-a-keep-out-line-that-matches-nothing-says-so

```aicd
target: 44c506c30, fixes b3609cb0b..44c506c30
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/daemon/idle-patterns.ts:43` calls a line idle by the same `isEmpty` with which `included-paths.ts#stepsOf` passes over it, so the judgment and the copy cannot part over an empty pattern. The new case is red with the test taken out.

```aicd
confirms: round-1#2
```
What holds: both texts now say that a file "may be copied into new worktrees" and "may have been copied into this worktree". That is true where the patterns name the file, where none does and where git does not ignore it. The finding's search prints no old wording outside the work item's records, and S1, S13 and both editions of `docs/design.md` follow.

```aicd
confirms: round-1#3
```
What holds: the settings stay open at an answer with no text where a field changed since the press, and the next press saves the change. The list of what the replaced lines handled was read against `dialog.ts#answered` and `repository-dialogs.ts#saveSettings`, and each item is held by a case. The new object handed to `ask` was weighed at each place the prompt names:

- An opening forgets the earlier requests, since `dialog.ts#forget` compares the dialog and not the `Asking`. The one reader that compares the `Asking` itself, `dialog.ts#waiting`, is called for no settings.
- A refusal finds the dialog and its place, in a failure's colour, with what was typed over the Save kept.
- A refused plan that comes late stands under the new text, in that text's colour.
- A listener left by a Save nobody answered sets a variable of that Save alone. The next Save, with nothing typed over it, closed the settings with no word.
- A box pressed over a Save counts as a change, as a text does.

```aicd
confirms: round-1#4
```
What holds: `changelog.md`, C5 and *Operational impact* state the reading of a creation and one more walk for each line that does not start with `!`, as `idle-patterns.ts#idleAmong` takes them, with the figures round 1 measured. The finding's search prints the record of round 1 alone.

```aicd
confirms: round-1#5
```
What holds: `README.md:53`, `docs/architecture.md:361`, `docs/product.md:40` and `:46`, their Korean editions and `changelog.md` name a line that starts with `!`, and `changelog.md` says that a line with a space before its `!` is named at a save alone.

```aicd
confirms: round-1#6
```
What holds: `apps/desktop/src/renderer/view/facts.ts:548` puts the quotation marks on before `shownText`, so a tab at the line's end stands inside them. The case is red with the marks put on after, and the row of `gaps.md` that named the limit is gone because the limit is.

```aicd
confirms: round-1#7
```
What holds: the break that survived in round 1 is red under the new case of `apps/desktop/test/worktree-setup.test.ts`, which also holds that the setup was read a second time.

What matched: does the fix diff keep what worked? Yes. A dialog with no `said` closes at each answer as before, and an answer with a text goes before what the settings say themselves.

What matched: `case-candidates.mjs --new origin/release/next` printed no line. `file-sizes-notice.mjs --grew origin/release/next` names the two files round 1 judged, and the fixes change neither.

Cases that drive another program:

- `apps/desktop/test/setup-approval-window.test.ts` "stays open at an answer with no text where the person changed a field meanwhile": the texts typed over a Save (269 and 276) stand on that Save sent and unanswered, shown reached by the waits for the message held in the page (268 and 274); the reads of the field and the store (272 and 279) and the next presses (273 and 282) stand on the answer drawn and the button on again, shown reached by the waits for both (271 and 278), which no text of an earlier answer meets, since a press takes it away; the last read of the store (284) stands on the settings closed, shown reached by `closed` (283)
- none in `apps/desktop/test/idle-patterns.test.ts`, `apps/desktop/test/worktree-setup.test.ts`: units of the daemon called in the case's own process, which end before the reads; `apps/desktop/test/view-facts.test.ts`: the section's words, a unit with no program

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The full suite, the repository-wide lint and the typecheck over the tree | `agentory/threads/1798314459-a-keep-out-line-that-matches-nothing-says-so/gaps.md` *Not verified* | the orchestrator, at the broad run |

## Probes

Each ran in the round's clone at the target, from `apps/desktop`. `<launcher>` is `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `<launcher> test/setup-approval-window.test.ts` with a case added: a Save held in the page, the settings cancelled and opened again, a line typed, a second Save held, then the first let go and later the second | After the first answer the settings stood open with no text and "Save" off. After the second they closed, and the store holds the second Save's line |
| The same case: the box "Settle a release once its work has merged" pressed over a held Save of a name | The settings stood open with "The settings are saved as they were when you pressed Save.", the box as it was pressed |
| The same case: a name typed over a held Save, which then went with an account the daemon does not keep | The settings stood open with "Owlery keeps no such account." in a failure's colour, the typed name kept. The next Save, with nothing typed over it, closed them and was stored |
| A second case added: the settings' plan held, a line typed over a Save, the plan then refused | The new text stood first and the plan's refusal under it, in the text's colour. The next Save stored the line and closed the settings |
| `<launcher> test/idle-patterns.test.ts test/view-facts.test.ts test/worktree-setup.test.ts` | 110 cases passed |
| `agentic mutate src/daemon/worktree-setup.ts --replace 'await idleKeepOuts(repo, first.patterns, included)' 'await idleKeepOuts(repo, kept().own.patterns, included)'`, by the command of round 1's finding 7 | Red: "names the idle keep-out lines of the patterns the files were copied by" |
| `agentic mutate src/daemon/idle-patterns.ts --replace 'isEmpty(pattern) ? false : ' ''`, under `test/idle-patterns.test.ts` | Red: "names an exclamation mark with spaces or a line end alone after it" |
| `agentic mutate src/renderer/view/facts.ts`, the quotation marks put on after `shownText`, under `test/view-facts.test.ts` | Red: "names each of the person's keep-out lines that kept nothing out" |
| The searches of round 1's findings 2, 4 and 5, and `git grep -n -E 'copied where one st\|복사했다는 것과\|ownSent\|each keep-out line\|lines? with .!.' -- . ':!agentory'` | No old sentence outside the work item's records. `apps/desktop/src/daemon/worktree-setup.ts:355` says "each keep-out line", of the field that holds lines with `!` alone, which is true. The two lines of `apps/desktop/test/unsaved-edit-kept.test.ts` hold a name of that file's own |
| `node scripts/documents-check.mjs`, from the top | Exit 0 |
