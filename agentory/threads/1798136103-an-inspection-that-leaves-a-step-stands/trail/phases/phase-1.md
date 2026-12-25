# Phase 1: 1798136103-an-inspection-that-leaves-a-step-stands

## What this phase found

The docstring of `pr-check/lib/left_steps.py` states H1 whole, as the check reads it. The daemon's reader of phase 2 gives the same answer for the same history by that text.

### Departure from the frame

- **H1's range needs one condition more: the line of first parents from the head reaches F, and each commit on that line is held to the same two tests, one the base holds among them.** H1 as framed holds a merge to its first parent's text and reads the branch's own commits alone. Two histories passed it with another text of the file. In the first, the merge is made on another branch, so its first parent does not hold F and its text is that branch's. In the second, the base has taken a decision committed after F, so that commit is no longer the branch's own, and a mark follows it. Each has its case in `apps/desktop/test/left-steps.test.ts`, "a merge made on another branch" and "a mark after a decision that the base has taken". Judged against *Scope* item 1 and S4, which let no other later change through. H1's row of `frame/design.md` *Data & interfaces* lacks the condition.

### Gaps of the frame, filled

Phase 2's builder and the round read each of them, in the docstring and in the cases.

- `decisions.md` is a regular file whose mode is the parent's, and `inspection.md` is a regular file. A changed mode or a link is another change.
- "The heading and the prose Owlery opens a new record with" is an exact text: the heading with the directory's own name, a blank line, and one of the three wordings a build that left steps has written (`OPENINGS`). A sentence added there is another change. A new wording in `apps/desktop/src/daemon/decision-record.ts#head` fails the case "is the same rule over each text" until `OPENINGS` holds it.
- A text that is not UTF-8 is not read, and the change is judged as today. The daemon's reader has to decode strictly too, where its usual read puts a replacement character.
- A step's id is not read.
- A last line with no end may gain one where a step is added below it, since Owlery's own writer adds it.

### Choices from the `left to the build` rows

- `pr-check/lib/fields.py` spells the step's block, beside the other kinds, and `apps/desktop/test/record-blocks.test.ts` compares it with the daemon's.
- `chain_check.py` asks `alone` for each commit of the gate's walk, and `since`, through `closing_since`, for the range of the inspection and of the gate's run. `since` is asked only where the file differs at the range's two ends.
- `apps/desktop/test/left-steps.test.ts` holds real histories, read by the check's script, and a table `CHANGES` of texts alone, read by `left_steps.change` in one process. Phase 2 gives both to the daemon's reader. The gate's input of its worlds selects every path, so each history asks both arms.

### What stands as before

- A decision committed and taken back leaves the inspection standing, since the file is the same at both ends, and the gate's walk refuses it, as it did.
- A merge of the base whose resolution git made, which brings another text of `decisions.md` that the base holds, over a branch with no change of its own there after F, keeps the inspection, as such a merge keeps it for any other file. S8's last sentence reads as if it lapsed. H1 leaves the file to today's reading there.

### What the runs showed

The cases of what stands were seen red against the check before the change:


```
agentic red --from 57093516b --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs test/left-steps.test.ts'" pr-check/lib/fields.py pr-check/skills/code-review/scripts/chain_check.py
agentic red: red (exit 1 with the paths as 57093516b holds them, exit 0 at HEAD 327fad208; 0 of 2 paths did not stand at 57093516b, and 0 files of HEAD's were taken out; 188.8s)
```

The first batch over `pr-check/lib/left_steps.py` was stopped after mutant 13, since other work held the machine past its bound for the rest. Mutants 1 to 6 and 8 to 13 were red. Mutant 7 survived: the count of verdicts was held already by the comparison of the earlier ones, so the code now asks only whether the file holds a verdict, which the second batch breaks.

```
agentic mutate pr-check/lib/left_steps.py --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/m1 \
 --replace 'if len(parents) != 1:' 'if False:' \
 --replace ' or (was is not None and was[0] != held[0])' '' \
 --replace 'if at not in left or now !=' 'if now !=' \
 --replace 'by is None or by.value != INSPECTOR' 'by is None' \
 --replace 'if block.fields[fields.STATE].value == LEFT:' 'if True:' \
 --replace ' and now[:-1] == before' '' \
 --replace 'len(now) == len(before) + 1' 'len(now) > len(before)' \
 --replace 'if not line or line[-1][1][:1] != [full]:' 'if not line:' \
 --replace 'dict([*own, *line])' 'dict(own)' \
 --replace 'dict([*own, *line])' 'dict(line)' \
 --replace 'if mode not in REGULAR:' 'if False:' \
 --replace '.decode("utf-8")' '.decode("utf-8", "replace")' \
 --replace 'if not added and (ended or len(new) > len(old)):' 'if not added and ended:' \
 --replace 'if not added and (ended or len(new) > len(old)):' 'if not added and len(new) > len(old):' \
 --replace 'if len(new) < len(old):' 'if False:' \
 --replace 'block.line - 1 < start or ' '' \
 --replace 'return not adds or _adds_a_verdict(root, item, commit, parents[0])' 'return True' \
 --replace 'if any(at not in added and new[at].strip() for at in range(start, len(new))):' 'if False:' \
 --replace 'HEADING.format(name=name)' 'opening[0]'
mutant 13: red (exit 1, 130.1s)
```

The second batch takes the changed line and the breaks the first did not reach. Its mutant 4 survived, and the row "the last block taken out" of `CHANGES` was added for it and is red against it in the run below it.

```
agentic mutate pr-check/lib/left_steps.py --timeout 3000 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/m3 \
 --replace 'return bool(now) and now[:-1] == before' 'return now[:-1] == before' \
 --replace 'return bool(now) and now[:-1] == before' 'return bool(now)' \
 --replace 'if not added and (ended or len(new) > len(old)):' 'if not added and len(new) > len(old):' \
 --replace 'if len(new) < len(old):' 'if False:' \
 --replace 'block.line - 1 < start or ' '' \
 --replace 'return not adds or _adds_a_verdict(root, item, commit, parents[0])' 'return True' \
 --replace 'if any(at not in added and new[at].strip() for at in range(start, len(new))):' 'if False:' \
 --replace 'HEADING.format(name=name)' 'opening[0]'
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (633.2s)
```

```
agentic mutate pr-check/lib/left_steps.py --timeout 3000 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/m4 --replace 'if len(new) < len(old):' 'if False:'
red: the cases failed against the mutation (exit 1) (56.3s)
```

The calls that wire the rule into `pr-check/skills/code-review/scripts/chain_check.py`, in `#follows`, `#since_run` and `#moved_since`, are each broken by the same cases:

```
agentic mutate pr-check/skills/code-review/scripts/chain_check.py --timeout 3000 --cwd apps/desktop --tests "node scripts/test-in-electron.mjs test/left-steps.test.ts --bail 1" --out <scratch>/m2 \
 --replace ' and LEFT_STEPS.alone(root, item, later)' ' and False' \
 --replace ' and LEFT_STEPS.alone(root, item, later)' '' \
 --replace 'closing = closing_since(root, item, sha, base, differ)' 'closing = closing_records(item)' \
 --replace 'allowed = closing_since(root, item, full, base, moved)' 'allowed = closing_records(item)'
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (312.8s)
```

`apps/desktop/src/daemon/record-blocks.ts` changes in one comment, and `scripts/suite-reads.mjs` in the name of the new test file, whose readers are the whole suite. The files the listing prints for those two alone are left to the broad gate.
