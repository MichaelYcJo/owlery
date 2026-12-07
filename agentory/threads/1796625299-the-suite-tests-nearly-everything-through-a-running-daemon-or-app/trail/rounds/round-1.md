# Review round 1: 1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app

```iadd
target: 46492dc6 against origin/release/v0.5.0
```

The round read the work item's whole diff against `origin/release/v0.5.0` at `bbacdfcd`, its merge base after the merge `46492dc6`. That merge auto-resolved: `git show --cc 46492dc6` prints no hunk of its own, and it brought #1012's rule in `CLAUDE.md` *Framing and research* and in the bundle's framer, and #1012's records. No earlier round exists, so nothing is carried from one. The phase records' `seen red` and mutation claims were carried as claims and read against the cases they name, not run again. G15's placing of `## Rule changes` was derived again by a probe (`## Probes`).

## Findings

### 1. Phase 3 rewrote a policy document in place, and the frame says the rule does not change

```iadd
severity: must
kind: acted-on record
location: `docs/architecture.md:390`, `docs/architecture.ko.md:390`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:35`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:157`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:378-397`
evidence: executed `git diff origin/release/v0.5.0 HEAD -- docs/architecture.md docs/architecture.ko.md` and `git grep -n -e "neither rule changes" -e "10 minutes at most" -e "길어야 10분" -- docs agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`; read the plugin's `skills/implement/SKILL.md` *Document layout*, the row of `docs/`
```

Why it matters: the plugin's document layout says a work item whose subject is the code states the rules it changes in `## Rule changes`, for the settle, "so that work items running side by side do not each rewrite the same section". This work item's subject is the code. Commit `aceaafcb` rewrote the sentence on the daemon's second run in `docs/architecture.md` and `docs/architecture.ko.md`, *Code runs the order, the orchestrator judges*, the rule that opens "After the rounds settle". Phase 3 claimed the edit stands on *Scope* item 5 and contract rule 19 (`trail/phases/phase-3.md`). Rule 19 says a change rewrites the text it amends in place. The layout rule says where a code work item's change of a policy document goes, and that place is `## Rule changes`. The section is one other work items write to: `1796490241`'s design holds three `change` operations on other sentences of the same paragraph. The settle reads `## Rule changes` alone, so it does not learn that this paragraph changed.

The frame's records say the rule does not change, and the target changes it. The policy clause row at `frame/design.md:35` closes "G28 reads what that chain does with the lines of H2, and neither rule changes." G24 at `frame/design.md:157` closes "No sentence of `docs/` states the wait", and phase 3 found that sentence false at the commit G24 read. `## Rule changes` holds no operation on that sentence. The inspector withholds on a frame sentence that HEAD contradicts. The search above is a sample: it found the statements by the words named, and a statement of the same fact in other words would escape it.

The fix restores the two lines of `docs/architecture.md` and `docs/architecture.ko.md` to their text at the base, `git checkout origin/release/v0.5.0 -- docs/architecture.md docs/architecture.ko.md`, and adds these operations to the end of `## Rule changes`:

```markdown
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: The second run waits until no other heavy command runs and, for 10 minutes at most, until the load average is at or under the number of cores.
  to: The second run waits until no other heavy command runs and then starts, whatever the load average.
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 두 번째 실행은 다른 무거운 명령이 하나도 돌지 않을 때까지 기다리고, 부하 평균이 코어 수 이하로 내려올 때까지 길어야 10분을 더 기다립니다.
  to: 두 번째 실행은 다른 무거운 명령이 하나도 돌지 않을 때까지 기다리고, 그때 부하 평균과 상관없이 시작합니다.
```

It also rewrites the two frame sentences:

```markdown
frame/design.md:35, the row's last sentence:
G28 reads what that chain does with the lines of H2. Of the two rules, the sentence of the first on the second run's wait for the load changes (`## Rule changes`, G24), and no other sentence of either does.

frame/design.md:157, G24's last sentence:
`docs/architecture.md` and `docs/architecture.ko.md` state the wait, in the rule that opens "After the rounds settle", and the operations of `## Rule changes` on that section change that sentence; `docs/iadd.md` states the second run, alone, and no wait on the load.
```

*Scope* item 6 lists the subjects of the operations. The fix pass adds "the daemon's second run, which waits on no load" to that list. The fold that takes these sentences is the framer's (`skills/implement/fold-and-reframe.md`).

```iadd
verdict: fixed 7be3ecaa
answer: `7be3ecaa` restores `docs/architecture.md` and `docs/architecture.ko.md` to `origin/release/v0.5.0` by `git checkout origin/release/v0.5.0 -- docs/architecture.md docs/architecture.ko.md`, and `git diff origin/release/v0.5.0 HEAD --stat -- docs/architecture.md docs/architecture.ko.md` now prints nothing (executed). The fold `f132e369` took the round's two `change` operations in `## Rule changes` (`frame/design.md:388-397`), the sentences of `frame/design.md:35` and G24 at `:157`, and *Scope* item 6's subject (read). `node scripts/documents-check.mjs` exits 0 at `9ddb4772` (executed). The evidence's `git grep -n -e "neither rule changes" -e "10 minutes at most" -e "길어야 10분" -- docs agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, run again at `9ddb4772`, prints: `docs/architecture.md:390` and `docs/architecture.ko.md:390`, the base's sentence that the settle's operations change; `frame/design.md:121`, G19's search at `29a5a220`, which names the words it searched for; `frame/design.md:391` and `:396`, the operations' `from:`; `trail/phases/phase-3.md:5`; and this record. No line prints `neither rule changes`. `trail/phases/phase-3.md:5` says the two documents "now say the second run starts once no other heavy command runs, whatever the load" and that the edit was judged against *Scope* item 5 and contract rule 19. It stays as it reads, as the record of phase 3 at `aceaafcb`, and gets no dated note: `skills/implement/fix-pass.md` *The close blocks, last* keeps a phase record's sentence that a fix makes false of HEAD and has this answer name it, and contract rule 19 refuses a correction written beside the sentence it corrects. HEAD's documents hold the base's sentence, and the change stands in `## Rule changes` for the settle.
```

### 2. R4 and the rule on the gate's course say a change of documents runs no test file, and the gate runs the files its last run failed in

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:225`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:331`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:338`
evidence: read `scripts/gate-course.mjs:393-396`, `scripts/gate-course.mjs:34-35`, `apps/desktop/test/gate-course.test.ts:225-233`; executed `git grep -n -e "runs no test file at any gate" -e "어느 전체 검사에서도 테스트 파일을 하나도 돌리지 않고" -e "R4. A change no test file reads" -- agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app docs`
```

Why it matters: H1 gives a gate after a run "each file the last run's line names after `failed in`" for any change, and the code holds H1. At `scripts/gate-course.mjs:393-396` a change of documents alone runs no typecheck and runs the files the last run failed in. The case "runs the files the last run failed in, and no typecheck, for a change of documents alone" (`apps/desktop/test/gate-course.test.ts:225`) pins that. The code is the right reading: a gate that failed, followed by a commit of records alone, would otherwise pass with no file run.

Row R4 says otherwise: "Given a change of documents the suite does not read, at a work item's first gate or at a gate after a run, then the gate runs no typecheck and no file". The operation on `docs/testing.md` *The runs of a work item* says "A change of documents alone runs no test file at any gate". Its Korean edition says the same at line 338. The settle writes that operation into the policy document, where an orchestrator who commits records alone after a failed gate reads that the gate will run the documents' leg alone. The inspector withholds on R4, which HEAD contradicts. The command above printed the three places, and no other statement of the fact in those words. It is a sample, since a statement in other words escapes it.

```markdown
frame/design.md:225, R4's second cell:
Given a change of documents the suite does not read, at a work item's first gate or at a gate after a run that passed, then the gate runs no typecheck and no file, and writes H2's line with `no test file`; at a gate after a run that failed, it runs no typecheck and the files that run failed in. Given, at a gate after a run, a change of code for which H1 gives no file, it runs the typecheck alone and writes H2's line with `no test file`. Each exits 0 where what it runs passes.

frame/design.md:331, in the `to:`, in place of the sentence that opens "A change of documents alone runs no test file at any gate":
A change of documents alone runs no typecheck at any gate, and no test file but the files the last run failed in, and a change after the first gate that no test file reads runs no other file either. So a work item that changes documents or records alone after a gate that passed, a settle among them, runs the documents' leg alone.

frame/design.md:338, in the `to:`, in place of the sentences that open "문서만 바꾼 변경은 어느 전체 검사에서도":
문서만 바꾼 변경은 어느 전체 검사에서도 타입 검사를 돌리지 않고, 지난 실행에서 실패한 파일 말고는 테스트 파일을 돌리지 않습니다. 첫 전체 검사 뒤의 변경 가운데 어느 테스트 파일도 읽지 않는 변경도 다른 파일은 돌리지 않습니다. 그래서 통과한 전체 검사 뒤에 문서나 기록만 바꾸는 작업은 정리(settle)도 포함해 문서 검사만 돕니다.
```

```iadd
verdict: fixed f132e369
answer: The fold `f132e369` rewrote R4 at `frame/design.md:225` and the `to:` of the operations on `docs/testing.md` and `docs/testing.ko.md` *The runs of a work item* at `:331` and `:338`, in words of its own that say what the round's fix says: a change of documents alone runs no typecheck at any gate and no test file but the files its last run failed in, and runs the documents' leg alone at a first gate and after a gate that passed (read). The code holds that reading and this pass changed none of it: `scripts/gate-course.mjs#taken` returns no typecheck and the last run's failed files that the tree still holds for a change of documents or an empty change, before it asks whether a last run stands, so a first gate of documents alone runs nothing (read). The cases that hold it passed in the plain run of `test/gate-course.test.ts` and `test/repository-gate.test.ts` at `0b69e143` (executed): "runs the files the last run failed in, and no typecheck, for a change of documents alone" and "runs the typecheck alone for a change of code no test file reads, and no typecheck and no file for a change of documents" in `gate-course.test.ts`, and the cases of a change of documents in `repository-gate.test.ts`. The evidence's `git grep -n -e "runs no test file at any gate" -e "어느 전체 검사에서도 테스트 파일을 하나도 돌리지 않고" -e "R4. A change no test file reads" -- agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app docs`, run again at `9ddb4772`, prints `frame/design.md:225`, R4's heading, which the fold's sentence follows, and this record's lines 57, 62 and 68; it prints neither of the two old sentences (executed).
```

### 3. A file the work item's change holds that failed once and passed once is not run again where another file failed twice

```iadd
severity: should
kind: unforeseen defect
location: `scripts/gate-course.mjs:478-486`, `scripts/gate-course.mjs:248-262`, `agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md:242-243`
evidence: read `scripts/gate-course.mjs:255-258`, `scripts/gate-course.mjs:393`, `scripts/gate-course.mjs:478-486`, `scripts/gate-record.mjs:94-107`
```

Why it matters: take a gate whose first run fails in `X` and `Y`, where the work item's change holds `X`. The second run passes `X` and fails `Y`. The gate fails with the second run's code and writes a second line whose result names `Y` alone after `failed in`, with no word of `X` (`scripts/gate-course.mjs:478-486`). The next gate reads its last run from the newest line whose commit HEAD holds (`scripts/gate-course.mjs:255-258`), which is that second line, so it runs `Y` and the files that read the fix. `X` runs only where the fix reaches what it reads. A case the work made fail one run in two then passes the gate unread, which is what the plan's row on a file the work item's change holds was chosen to stop: "a case the work made unsteady fails before a party reads the record". The same loss happens where `X` failed and `Y` passed in the second run with `Y` held.

The build holds H1 and H2 here word for word. H2 gives a failing second run's `<result>` as `failed in` and the failing files alone, and H1 has the next gate read the one line of the last run. So the fix needs a fold of H1 and H2 by the framer, and this round names it rather than calling the build wrong. The fix below reads every line at the last run's commit, so the first run's files come back with the second's. It lists the same files where the second run passed and the gate failed over a held file, plus the first run's other files, which run again at the cost of their own time.

```javascript
// scripts/gate-course.mjs, in place of the loop over the lines in `lastRunIn`.
const lines = linesIn(text);
for (let at = lines.length - 1; at >= 0; at--) {
  const newest = /** @type {{ head: string, failed: string[] }} */ (lines[at]);
  const sha = held(newest.head);
  if (sha === null) continue;
  // The two lines of one gate share its head, so a file that failed in its first run and not in its second runs again with what failed in the second.
  const failed = lines.filter((line) => line.head === newest.head).flatMap((line) => line.failed);
  return { sha, failed: [...new Set(failed)] };
}
```

```typescript
// apps/desktop/test/gate-course.test.ts, in "a gate after a run (R2, R4, R6)".
it("runs each file the first run of the last gate failed in, where its second run failed in another", async () => {
  const copy = await repository.copy(cleanups);
  const ran = headOf(copy);
  recorded(copy, [
    line(ran, "the typecheck and every test file", SINCE_RELEASE(copy), "failed in `apps/desktop/test/a.test.ts`, `apps/desktop/test/b.test.ts`"),
    line(ran, "2 test files", "again, since the run before failed", "failed in `apps/desktop/test/b.test.ts`"),
  ]);
  const gated = gate(copy);
  expect(gated).toMatchObject({ status: 0, pnpm: [run("test/a.test.ts", "test/b.test.ts")] });
});
```

The fold rewrites H1's "each file the last run's line names after `failed in`" to "each file a line at the last run's commit names after `failed in`", and H2's "The next gate reads two things of a line" to say it reads the paths of each line at the last run's `<head>`. The head comments of `scripts/gate-course.mjs` (lines 33-34) and `scripts/gate-record.mjs` (lines 30-31) state the reading and change with it. The operation on `docs/testing.md` *The runs of a work item* says "each file its last run failed in", which still holds.

```iadd
verdict: fixed 0b69e143
location: `scripts/gate-record.mjs`, `apps/desktop/test/gate-course.test.ts`, `apps/desktop/test/gate-reruns.test.ts`
answer: The round's paste-ready fix is not applied: the fold `f132e369` rejected it in `frame/plan.md` *Alternatives considered* (the row "The next gate reads the paths of every line at the last run's commit"), since it runs again the files a gate that passed passed over, and chose the row "A second run that fails names in its line, after its own failing files, each file the work item's change holds that failed in the first run and passed in the second", with H2 at `frame/design.md:243` and R6 at `:227`; this pass builds that row. `0b69e143` changes `scripts/gate-course.mjs#course` so the second run's line carries `held` whichever way the second run ended: the files that failed in the first run, did not fail in the second and the work item's change holds. `scripts/gate-record.mjs#lineOf` writes them after `passed` or after the second run's own failing files, and `LINE` reads `failed in <paths>, and the gate failed in <paths>, which the work item's change holds`; `linesIn` already took every path after the first `failed in`, so the next gate runs both kinds. The head comments of both modules say so (`ff774f62` reflows the course's). The next gate still reads the newest line alone, so the course's sentence at `scripts/gate-course.mjs:33-34` and the record's at `scripts/gate-record.mjs:32-33` stand. Two new cases, each seen red against `f132e369`'s code in one launcher run of `test/gate-course.test.ts test/gate-reruns.test.ts` (executed): in `gate-reruns.test.ts`, "names a file the work item's change holds that failed in the first run and passed in the second after the files the second run failed in, and no file that failed in both, and fails with the second run's code" failed on its line, which read `failed in` B alone; in `gate-course.test.ts`, "runs each file the line of a second run that failed names, those after `the gate failed in` among them, though the change since reaches neither, and no file the first run alone failed in" failed on its calls of `pnpm`, which ran `c.test.ts` too, because the old `LINE` refused the new form and the gate fell back to the first run's line. `00fa203f` makes the change hold B in the first case too, and the mutant that drops the second run's failing files from `held` turned it red on its line naming B twice (executed). The fix replaces the reading of `LINE`, so what the replaced pattern decided: `passed`, held by "runs the typecheck alone for a change of code no test file reads..." of `gate-course.test.ts`; `passed, and the gate failed in …`, held by "runs each file the line of a second run names after `the gate failed in`..." of `gate-course.test.ts`; `failed in …`, held by "reads its last run from the newest line whose commit HEAD holds..." of `gate-course.test.ts`; each kept, each passing after the change. The course's two branches after the second run became one; what they decided is kept, each held by a case of `gate-reruns.test.ts` that passed after the change: a pass where the change holds none, a fail with the first run's code where it holds one, a fail with the second run's code, and no line where the second run's record names no file. `agentic mutate` (executed, at `00fa203f`, over both files with each mutant run through the session's runner): `scripts/gate-course.mjs`, 5 mutants (the passed-in-the-second-run filter dropped, the work item's filter dropped, `held: []`, `failed: []`, the second run's record read where it passed), 5 red; `scripts/gate-record.mjs`, 4 mutants (`LINE` without `failed in` before the held files, `LINE` as it was, `lineOf` writing `passed` before held files, `lineOf` dropping its own failing files), 4 red; none survived. Runs (executed): `test/citations.test.ts test/file-sizes.test.ts test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts test/tests-reading.test.ts`, the files `node apps/desktop/scripts/tests-reading.mjs` names for the changed paths, 79 cases passed at `0b69e143`; `test/gate-reruns.test.ts`, 12 passed at `00fa203f`; `OWLERY_TEST_SLOW=1` over `test/gate-course.test.ts test/gate-reruns.test.ts`, 22 passed at `00fa203f`; `test/citations.test.ts test/file-sizes.test.ts`, 24 passed at `ff774f62`; `pnpm run typecheck` in `apps/desktop` exits 0 at `00fa203f`. Rows R2, R5 and R6 on the real path stay in the open row of `gaps.md` *Not verified* (unverified, the orchestrator). `9ddb4772` writes `changelog.md`, which the last phase left unwritten, with the line's new form and the process rows of `CLAUDE.md`.
```

### 4. A new case of the gate with no base repeats a case of `repository-gate.test.ts`

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/gate-course.test.ts:268-275`, `apps/desktop/test/repository-gate.test.ts:200-216`
evidence: read `apps/desktop/test/gate-course.test.ts:268-275`, `apps/desktop/test/repository-gate.test.ts:200-216`, `apps/desktop/test/repository-gate.test.ts:110`
```

Why it matters: the case "runs the typecheck and every test file where no remote-tracking branch of main or of a release stands and no last run does, and its line says it had no base" (`gate-course.test.ts:268`) holds the gate's line of why, its calls of `pnpm` and its line `with no base to read a change from`. The case of the same group in `repository-gate.test.ts:200` holds each of those, the whole output with the notice's line, and the branches below `main`'s name that the base's reading skips. The one difference is that the new case's copy names a work item for `topic`, so the line goes to the record, and its `toContain` does not read where the line went. The first gate's case at `gate-course.test.ts:144` already holds the line in the record. The new case covers nothing its group does not, and each run pays for its copy and its listing.

```typescript
// apps/desktop/test/gate-course.test.ts: remove the case at lines 268-275, the third of "a change the listing cannot answer for (R3)".
// Row R3's "no base to read a change from" stays held by apps/desktop/test/repository-gate.test.ts:200.
```

```iadd
verdict: fixed 0b69e143
answer: `0b69e143` removes the case "runs the typecheck and every test file where no remote-tracking branch of main or of a release stands and no last run does, and its line says it had no base" from `apps/desktop/test/gate-course.test.ts`. Row R3's gate with no base stays held by the case at `apps/desktop/test/repository-gate.test.ts:200`, and the first gate's line in the record by the case at `apps/desktop/test/gate-course.test.ts:144` (read); both files passed at `0b69e143` (executed, in the run finding 3's answer names). The account of the read of the range: at `00fa203f`, the head after the last fix commit, `agentic range agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app --from 46492dc6 --out /private/tmp/claude-501/s/821753415852/scratchpad/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/fix-1/range.txt --fix-pass` printed `agentic range: 46492dc6267767b55b6cd3060a522a1d50c4ca5d..00fa203f81b8949041d2d8baee18810500def34b`, `wrote: …/fix-1/range.txt, 870 lines`, `bytes: 203983 in the file, 199109 in its hunks, 4664 in its records`, `bound: 40 lines, printed hunks cut at it: 5`, `not printed: …/changelog.md, absent`, and `not printed whole` for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`, since `--fix-pass` prints them by their hunks. The read reached line 870, the file's last. It did not read lines 193 to 437, the hunk of `frame/plan.md` and the new file `trail/rounds/round-1.md`. In their place it read both files whole as `f132e369` holds them, which no later commit changes: `cat agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/plan.md` and `cat agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/trail/rounds/round-1.md`. The read found two things, each corrected after it: the course's head comment held a line past the file's width at `scripts/gate-course.mjs:660` of the range, which `ff774f62` reflows; and `changelog.md` stood nowhere at HEAD, which `9ddb4772` writes. `git show --stat --format='%h %s' ff774f62 9ddb4772` printed `scripts/gate-course.mjs | 13 +++++++------` and `.../changelog.md | 18 ++++++++++++++++++`. The sample of other places that state the line's form: `git grep -n -e "held: \[\]" -e "which the work item's change holds" -e "the gate failed in" -- scripts apps/desktop/test apps/desktop/src docs CLAUDE.md apps/desktop/role-bundle` at `9ddb4772` printed `apps/desktop/test/gate-course.test.ts:212`, `:217`, `:225` and `:230`, `apps/desktop/test/gate-reruns.test.ts:208`, `:224` and `:233`, cases of the form; `apps/desktop/test/view-settings.test.ts:8`, a match of `held: []` in another subject; `scripts/gate-course.mjs:461`, `:468` and `:474`, the lines of a first run, whose `held` H2 leaves empty; and `scripts/gate-record.mjs:19`, `:76` and `:87`, the form itself. No document, `CLAUDE.md` or role-bundle text states the form. The settle's operation on `docs/testing.md` *The runs of a work item* at `frame/design.md` (the `to:` that opens "A run of the gate that fails in test files") says a second run's line names, after `and the gate failed in`, each such file, which holds of both forms. The sample searched those words and the code's names; a statement of the form in other words, outside the paths searched, stands unreached, and the round that follows this pass reads the frame whole. Statements left standing: `trail/phases/phase-3.md:5`, as finding 1's answer gives; `frame/plan.md` *Phases* row 3's Status cell, which names `aceaafcb`, the commit whose edit of the documents `7be3ecaa` takes back, and which records the phase as it closed. No statement of `routing.md` or of a frame file within the bound of a hunk is contradicted by HEAD, so none is handed to the orchestrator to fold.
```

## Confirmations

What matched: H1's first gate. With no line and no run block in the record and a change that holds code, `taken` runs the typecheck and every test file whatever the listing names (`scripts/gate-course.mjs:398`), and the line reads `every test file` with the base's name and the merge base's commit (`scripts/gate-course.mjs:431`). Read, and executed through `apps/desktop/test/gate-course.test.ts:144` in the slowed run of `## Probes`.

What matched: a file the work item's change holds that fails fails the gate, at a first gate and after it. After a second run that passes, the gate reads the work item's change from the nearest base whatever the last run (`scripts/gate-course.mjs:488-494`). Where that change holds a file that failed, the gate exits with the first run's code and the second line names the file after `and the gate failed in`. `apps/desktop/test/gate-reruns.test.ts:203` and `:212` hold both. Read, and executed in the slowed run.

What matched: H2's line. `scripts/gate-record.mjs#lineOf` writes the form H2 gives, `LINE` reads the head and each path after the first `failed in`, a line in a fence is none, and the gate writes to `OWLERY_GATE_NOTES` where given and otherwise appends to the record with its heading. The heading is the one #1012's record at the base carries. Read.

What matched: H5's order. A run binds the turn's port, waiting while a run of this suite holds it, then binds free slots and holds the turn while it waits for more, so a later run that would fit cannot pass it (`apps/desktop/scripts/suite-turn.mjs:303-376`). It frees the turn once it holds what it asks. The case of R11 (`apps/desktop/test/suite-turn.test.ts:339`) tells the turn's guard from the slots' guard by the line the later run says. A wake that fires during a pass resolves the promise that pass awaits, so no free slot is missed (`suite-turn.mjs:329-375`). Two waiting runs cannot both hold slots while they wait, since only the holder of the turn binds slots. Read.

What matched: a port held by another program. Where the turn's port or a slot's port answers with no line of this suite within 2 s, the run lets go its slots and the turn, says so, and starts at once (`suite-turn.mjs:309`, `:355`). The slot's case is phase 2's filled gap of H5. The operation on `docs/testing.md` names the turn's port alone, beside "where a port cannot be bound". No party or program breaks on the difference, so it is the build's choice and no finding. Read.

What matched: H4. `apps/desktop/scripts/layers.mjs#filesAtOnce` is the one place of the count, which `vitest.config.mts#projectsOf` and `suite-turn.mjs#atOnce` both read, and its comment says the owner set two thirds on 2026-12-07 and no measured run chose it. Read.

What matched: `## Removes`. `scripts/gate-reruns.mjs`, `scripts/gate-slowed.mjs` and `apps/desktop/test/gate-slowed.test.ts` are gone; `scripts/gate-load.mjs` keeps `reading` alone; `HEAVY_LAYERS`, `untilCalm`, `CALM_WAIT_MS`, `Turn.restart` and the options `calm` are gone. Executed: `git grep -n -e NONE_SLOWED -e gate-slowed -e 'gate-reruns\.mjs' -e untilCalm -e CALM_WAIT_MS -e OWLERY_GATE_WAIT_MS -e OWLERY_GATE_POLL_MS -e HEAVY_LAYERS -e WAIT_NAMED -e 'calm machine'` outside `agentory/threads` and `docs` prints only #1012's rule in `CLAUDE.md` and the name of a stand-in load in `apps/desktop/test/gate-load-lines.ts`. Phase 3 also took `load` out of `turn-socket.ts#GiverOptions`, which *Removes* does not name; nothing reads it once the wait is gone, so it is a removal of dead code and no finding. Other designs' `check:` lines still name `apps/desktop/test/gate-slowed.test.ts` (#970's and #977's); this design's operation on that rule replaces the line, and the probe of `## Probes` placed every pending operation.

What matched: where the diff put each subject the frame placed. The course stands in `scripts/gate-course.mjs`, the record's line in `scripts/gate-record.mjs`, the reading of the load in `scripts/gate-load.mjs`, and `scripts/gate.mjs` keeps the documents' leg, the notice and the call of the course. The units moved from `scripts/gate-reruns.mjs` into the course are the choice the plan leaves to the build. Read.

What matched: the frame holds #1012's rule in `CLAUDE.md` *Framing and research*. The rerun the frame keeps, the second run of the files that failed, has its row of *Alternatives considered* say what produces the failure and why this work item does not change the cases (`frame/plan.md:30`). The daemon's second run, kept without its wait, names its cause in its row (`frame/plan.md:50`). That row says the work does not change the other cause and not why; the reason stands in the row before it on the keeper as the counter (`frame/plan.md:41`) and in the review's row on `MachineTurns`. A reader of the two rows acts on both, so this is no finding. The wait for slots is the counter itself, which is the change of what produces the load.

What matched: phase 1's slowed run. `gaps.md` says phase 1 ran the slowed run of the five `process` files it changed, and `trail/phases/phase-1.md` records no slowed run. This round ran three of them slowed, `gate-course`, `gate-reruns` and `repository-gate`, and they passed (`## Probes`). The other two, `tests-reading.test.ts` and `test-failures.test.ts`, changed one comment line each.

What matched: the merge `46492dc6`. The merged tree contradicts no unit of this work item's diff. The rows of `frame/design.md:40` and `frame/plan.md:86` that say the branch does not hold `bbacdfcd` are dated to the read of 2026-12-07 and state that moment.

One subject: `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named no file, so no file of this change owes a line here. `apps/desktop/test/suite-turn.test.ts` stands at 712 lines, the largest file the change grew.

The broad gate is not this round's. The suite stays labelled `unverified`, and the orchestrator answers it with the work item's first broad gate, which `gaps.md` rows R1 and R14 name.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether two thirds of the cores lengthens the `unit` shards of `check` on GitHub's runner | `frame/questions.md` Q6, `apps/desktop/scripts/layers.mjs#filesAtOnce` | The orchestrator, on this work item's pull request |
| Rows R1, R2, R5, R6, R10, R14 and R15 on the real path | `gaps.md` *Not verified* | The orchestrator, as each row names |
| Whether one slot for each core holds the load under the cores when runs of one file stand beside a whole run | `frame/plan.md:44`, `apps/desktop/scripts/suite-turn.mjs:409` | The work item of the measured runs, as `frame/design.md` *Scope* names |

## Probes

| Command | Result |
|---|---|
| `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts` in `apps/desktop`, through the session's runner of heavy commands | 3 files and 44 cases passed in 7.7 s |
| `test_tmp_place.py` in the round's scratch folder: the plugin's `skills/settle/scripts/rule_changes.py`, `pending`, `order` and `apply_op`, over every design under `agentory/threads/` in merge order, in memory over the policy documents at HEAD | 190 operations of 12 designs placed and none refused, this design's 28 among them |
| `node apps/desktop/scripts/tests-reading.mjs scripts/gate-load.mjs` | `citations`, `gate-course`, `gate-reruns`, `repository-gate` and `tests-reading`, so a change of the load's reading reaches the gate's cases through the course's imports |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` | No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines |
