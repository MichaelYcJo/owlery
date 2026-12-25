# Review round 4: 1798157581-the-check-names-a-line-or-a-record-it-cannot-read

```aicd
target: 1f9b5e829, fixes c0e8914f7..1f9b5e829
```

## Findings

None.

## Confirmations

```aicd
confirms: round-3#1
```
What holds: each text that hands the section to a reader now has that reader told to read it.

- `apps/desktop/role-bundle/agents/settler.md` *Order of work*, step 1, covers a section that holds no operation "with such a table or with none", and says what to read from it: the document, the heading, the text taken out and the text put in. The settler writes that as an operation and names the design and the line, so a person sees in its answer that the rule was read from words outside the form.
- `apps/desktop/role-bundle/agents/proofer.md` and `apps/desktop/role-bundle/skills/code-review/SKILL.md` hold one exception in the same words, after the sentence it is an exception to. It leaves out the AgenticSeal plugin's table and, since it asks for a rule change that is stated, a sentence that no rule changes.
- The form, `pr-check/README.md`, the notice, F3, F5 and the changelog name the two readers and promise no more than the two definitions do.

The proofer's exception sends a round to nothing the check refuses, but in two narrow states. A misspelt operation with a plain `to:` or another field below it, and one beside a comment line, are refused by the check though no line of theirs opens an operation. There a round names before the gate what the check would refuse after the inspection. That saves an inspection and costs nothing, and the form the exception cites says which lines make a section the check's. So this is no finding.

What matched: the fix changes the words of one notice and no reading of the check. The two cases that hold the role texts pin the new sentences whole, and the close says both were red against the round's target.

What matched: the merge of the base brought no resolution of its own. Of what the check stands on, it changes the version in `apps/desktop/package.json` and the inspection workflow's ref, which move together. The refusals read that version and state none.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file that grew past its guide, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line.

## Nits

| What differs | Location |
|---|---|
| "This repository's pull requests are judged by the new check once this work stands on `release/next`" holds only while the inspection workflow's first ref names no tag that stands. The merge brought a workflow that names a release's tag, and once that tag stands the job clones the check of that release until the workflow's ref moves on | `agentory/threads/1798157581-the-check-names-a-line-or-a-record-it-cannot-read/frame/plan.md` *Operational impact* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck | the branch's head | the broad run |

## Probes

| Command | Result |
|---|---|
| `rule_changes.parse` of the target over four sections: a bold operation with no field, one below a comment line, one with a plain `to:` below it, and the plugin's table | the first and the last are named by the new notice, and the other two are refused |
| `node scripts/documents-check.mjs` | exit 0 |
