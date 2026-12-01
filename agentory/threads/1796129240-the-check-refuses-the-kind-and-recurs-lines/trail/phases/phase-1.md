# Phase 1: 1796129240-the-check-refuses-the-kind-and-recurs-lines

## What this phase found

**The frame holds for this phase.** Each path *Technical context* names stands at `a7195e37`. H1's keys, order, values, shapes and sentences are AgenticSeal 0.45.0's `lib/fields.py#FINDING_BLOCK`, read side by side with Owlery's copy before the build. Both readers are built to H1 as stated: `pr-check/lib/fields.py` and `apps/desktop/src/daemon/record-blocks.ts`. Judged against `frame/design.md` *Data & interfaces* H1 and `skills/implement/SKILL.md` *The frame is judged before it is built to*.

**Choices taken from the `left to the build` rows of `frame/plan.md` *Alternatives considered*.**

- *Where the new cases stand, and the numbers S1's `recurs:` names.* `apps/desktop/test/pr-check.test.ts` builds S1 and S2 with a helper of its own, `deferredTwice`, inside the file's `describe`. The helper writes two round records whose one finding each is closed `deferred #4<N>`, then the gate's record and a cleared inspection, as `clearedBuild` of `apps/desktop/test/pr-check-cases.ts` writes them. A `deferred` finding owes no verifying round (`pr-check/skills/code-review/scripts/chain_check.py#channel`), so the chain clears with no fix commit, and the only lines the case varies are the finding blocks' and the confirmation's. S1's round 2 holds `recurs: round-1#1`, which names round 1's one finding. The helper is not in `pr-check-cases.ts`, because no other file builds this chain.
- *How each module names the six values and words its comments.* Python keeps AgenticSeal 0.45.0's `FINDING_KINDS` and its pattern, `re.escape` included. TypeScript keeps a module-private `FINDING_KINDS` and joins the values as they are, since none holds a character a pattern reads. It builds the sentence with the module's own `listed(..., "or")`, which gives the Python sentence word for word; the parity case compares the two texts. A `literal` escape helper was written for the TypeScript side and taken out before the commit: no value exercises it, so no case could watch it.

**`ROUND_FIXTURES` gained an optional `why`.** The parity case compared the two readers with each other and the fixtures' refusal lines with the expectation, but no fixture held a refusal's sentence. H1's two sentences are what a person reads on GitHub, so contract rule 14 asks a case to pin them. A fixture's `why` lists the sentence of each refusal, and the round parity case compares it where given. This is a change to the case's own shape and adds no fixture of another kind.

**No new fixture of a block holding neither line.** *Scope* item 3 asks for one. The existing `ROUND_FIXTURES` already hold finding blocks with neither line ("a finding block with every key but a reopening" and the ones after it) and `confirms: none` ("a confirmation, and one of an earlier release that names none"). A case that covers nothing its group covers is not added (`skills/implement/SKILL.md` *A new test starts from its group*). S2 in `pr-check.test.ts` holds the same thing at the check's records arm.

**Seen red against the tree before the build (`a7195e37` plus the cases).** One run of `pnpm --filter @owlery/desktop run test test/record-blocks.test.ts test/round-record.test.ts test/pr-check.test.ts`, exit 1, three cases failed:
- the round parity case of `record-blocks.test.ts`, at its first new fixture, "a finding block with every key, a regression among them, and a recurrence beside it", which the old reader refused at line 3;
- S5 in `round-record.test.ts`, whose record the old reader refused at line 8, the `kind:` line;
- S1 in `pr-check.test.ts`.

The parity case stops at its first failing fixture, so a probe, `test_tmp_old_reader.py` in the crafter's scratch, ran the old `pr-check/lib/fields.py` once over each new fixture. It refused every one at a `kind:` or `recurs:` line as "no field of a finding block". Each refusal fixture expected another line or another sentence: "a second kind" at line 4 and not 3, "a second recurrence" at 5 and not 4, and "a kind of none of the six values", the capitals and trailing space fixture, "a recurrence that names a round alone" and "a line of a key a finding block does not take" each at the same line with H1's sentence in place of the old one.

S2 passed against the old reader, as it should: a record with neither line read before this work. It is shown red by its one guard removed, `kind:` made owed (`AT_MOST_ONE` to `ONE`), in the mutation runs below.

**Mutation runs (`agentic mutate`, after the commit `c2132a56`).**

- `apps/desktop/src/daemon/record-blocks.ts`, seven mutants against the round parity case: a kind value dropped, `kind:` taking any text, the kind sentence reworded, `recurs:` renamed, the `recurs:` sentence reworded, `kind:` owed, `recurs:` of any number. 7 red, 0 survived.
- `pr-check/lib/fields.py`, six mutants against the same case: a kind value misspelt, `kind:` taking any text, the kind sentence reworded, `recurs:` renamed, the `recurs:` sentence reworded, `kind:` owed. 6 red, 0 survived.
- `pr-check/lib/fields.py` against S1 of `pr-check.test.ts`: a kind value misspelt, `recurs:` renamed. 2 red, 0 survived.
- `pr-check/lib/fields.py` against S2 of `pr-check.test.ts`: `kind:` owed. Red. The check's output in that run refuses each round record at line 11 with "### 1. A symptom — the finding block holds no `kind:` line, and it holds one", which is the guard S2 names.

The calls that run several mutants print one verdict line each and not the cases' output, so the failing line of each red is not in their logs. Each call's `--tests` selected one case by name, so each red is that case's.

Python's `re.escape(value)` replaced by `value` is no behaviour change for the six values, which hold no character a pattern reads, so it was not run.

**A `-t` filter makes the launcher wait for the machine's turn.** The first `agentic mutate` call passed `-t "<name>"` to `pnpm --filter @owlery/desktop run test test/record-blocks.test.ts`. `apps/desktop/scripts/suite-turn.mjs#heavyRun` takes any word that opens with `-` and holds no `=` as a run that can hold a `pty` or `app` file. So a run of one `process` file waited behind other worktrees' runs, and the baseline timed out at 300 s with no verdict. `--testNamePattern=<name>`, one word holding `=`, selects the same case and takes no turn. This is a cost of the launcher, not of this work, and is named in the crafter's hand-back for the orchestrator to file.

**Statements corrected after the first commit.** "AgenticSeal's reader" in a comment of `pr-check/lib/fields.py` stated a state outside the branch that a later AgenticSeal release can make false (contract rule 19); `bead2af0` names the release, 0.45.0. The read of the range `a7195e37..bead2af0` then found a comment of the same module that said `chain_check.py#channel` reads a `recurs:` line's shape, where `channel` does not read the line at all and the reader takes its shape. It also found the same unnamed release in two docstrings of `record-blocks.test.ts` and in the names of S1 and S5. `7945806e` corrects each. No case reads those comments, and S1 and S5 kept the words the mutation runs selected them by.

**The phase boundary's runs, at `7945806e`.**

- The unit set: `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed printed 97 files, run with one `pnpm --filter @owlery/desktop run test <files>`. Exit 1: 93 files passed, 3 skipped, and one case failed, `test/daemon-route-commit.test.ts` "writes `routing.md` back as it stood where the commit fails ... (#393 scenario 22)", where `routing.md` still held the changed route after a fixed wait.
- That file alone at `7945806e`: exit 1, and another case of it failed, "tries a change whose commit keeps failing again after a wait that doubles at each failure", whose fourth try came sooner than four waits. The file alone at `a7195e37`, from a worktree in the crafter's scratch removed after the run: exit 0, 14 passed. The file alone at `7945806e` again: exit 0, 14 passed. Both failing cases measure time against retries, each failed once and passed on the next run, and the file builds no round record and reads no finding block. The failures are timing flakes of that file under the machine's load, not of this work. The crafter's hand-back names them for the orchestrator to file.
- The built-app suite, `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`: exit 0, 23 files passed and 3 skipped.
- `pnpm run typecheck` in `apps/desktop`: exit 0.

**The run on the real path (S6, the first *Done when* item).** At `c2132a56`, `test_tmp_real_path.py` in the crafter's scratch read every `agentory/threads/*/trail/rounds/round-*.md` under `/Users/yc/.claude/plugins/cache/agenticseal/agentic/0.45.0` with the head's `pr-check/lib/fields.py` and `fields.ROUND_RECORD`. It read 32 records and refused none. 17 finding blocks it read hold `kind:`, and 1 holds `recurs:`. The framer's `test_tmp_real.py` refused 17 of the same 32 with the reader at `3e3b239` (`frame/design.md` *Grounding*). The commits after `c2132a56` change only comments of `pr-check/lib/fields.py`.
