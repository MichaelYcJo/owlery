## Run <N>

### Claims checked by reading

| Claim | Source | Read at | Result |
|---|---|---|---|
| <what was claimed> | <`path:line` of the claim> | <`path:line` of what was read against it> | <holds, or does not hold: what the tree says> |

### The change against the issue

| Item of the issue or decision | Read against | Result |
|---|---|---|
| <one decision or *Done when* item of the issue, or one decision of `decisions.md`, by its number or its words> | <the diff's coordinate, or the fact of the audited commit it was read against> | <holds, or does not hold: what the audited commit does instead> |

### Record notes

| Record | What the audited commit or the issue gives |
|---|---|
| <the coordinate of a sentence your audit met in a record that only describes the run; where the audit found none, the line `No record note.` stands in place of this table> | <the fact of the audited commit or the issue, and the sentence it contradicts> |

```aicd
target: <the line your prompt gives, `<sha> against <base>`, each one word>
confirms: <one line for each finding your prompt names whose close you confirmed, `round-<N>#<n>`; where your prompt names none, delete this line>
Verdict: <`cleared`, `withheld reason: <reason>` or `undecided question: <question>`>
```
