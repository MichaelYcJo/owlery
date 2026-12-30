# Review round 1: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 82f82f9cec69fd3f0309631549cf3474ae8e50b8 against origin/release/next
```

The round read phase 1 alone. The path of 417 merged pull requests of this repository was composed with `readWorkPath` and held against their records: by an independent count of their 1204 round records, and by eye for #2204, #2202, #2195, #2188, #2182, #2178, #2056, #2084, #1818, #1819, #1317, #1072 and #1018. The counts of problems, their severities and their closes, the runs with a block and the verdicts with a block all agreed. The findings below are what did not.

Findings 1 to 6 draw something false or leave a step out without saying so. Findings 2, 3 and 6 change the type of H1, so phase 2 reads a type that still moves until they are answered.

## Findings

### 1. The path draws an order that did not happen where a branch merged a second line of its own

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/work-path-reads.ts:28`, `apps/desktop/src/daemon/work-path-reads.ts:26`, `apps/desktop/src/daemon/work-path.ts:9`, `apps/desktop/src/daemon/work-path.ts:307`, `apps/desktop/test/work-path-reads.test.ts`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:38`
evidence: executed `node <scratch>/drive.cjs` over 417 merged pull requests with `--topo-order` and again with `--date-order`; executed `node scripts/test-in-electron.mjs test/work-path-reads.test.ts` with the case below, under each of the two orders
```

Why it matters: `git rev-list --topo-order` keeps parents before children and puts two unrelated lines one whole line after the other, whichever it meets first. So the picture of pull request #1818 reads Plan, Phase 3, Review 3, Phase 1, Phase 2, Review 1, Fixes, Review 2, Fixes, Tests, Inspection, Fixes, Review 4. The commits say otherwise: on 2026-12-22 phases 1 and 2 and reviews 1 and 2 with their fixes stand from 11:16 to 13:44, phase 3 at 15:34 and review 3 at 15:35. The branch had joined the first part's own commits to its squash merge, as #1819's did, whose Phase 4 stands before Phases 1 to 3. A person sees a third review before the first, and the fixes of review 3 after the inspection of another part.

`--date-order` keeps parents before children too, and uses the commit's time only between lines that git gives no order. Of the 417 paths exactly these two changed under it, and both then agree with the dates. The three sentences "parents before children" stay true and say too little. The fix was run in the round's clone: the case fails with `--topo-order` and passes with `--date-order`, and the 13 cases beside it pass under both.

```ts
/** The commits `head` reaches and `outside` does not, or every one it reaches where `outside` is null: parents before children, and by the time of their commits between two lines a merge joined. */
async function lineOf(folder: string, head: string, outside: string | null): Promise<string[]> {
  const printed = await git(folder, ["rev-list", "--date-order", "--reverse", `--max-count=${String(LINE_COMMITS)}`, head, ...(outside === null ? [] : [`^${outside}`]), "--"], BRANCH_OUTPUT_BYTES);

// test/work-path-reads.test.ts, with `vi` added to the import of vitest
  it("draws two lines the branch merged in the order their commits were made, whichever line the merge names first", async () => {
    const { repo, read } = await given();
    /** Runs `act` with each commit it makes dated on the day given. */
    const on = <T>(day: number, act: () => T): T => {
      vi.stubEnv("GIT_COMMITTER_DATE", `2099-01-0${String(day)}T00:00:00Z`);
      try {
        return act();
      } finally {
        vi.unstubAllEnvs();
      }
    };
    const from = head(repo);
    const early = on(1, () => code(repo, "the first part"));
    on(2, () => record(repo, reviewOf(2, early)));
    git(repo, "checkout", "--quiet", "-b", "second", from);
    const late = on(3, () => {
      write(repo, "other.txt", "the second part");
      return commitAll(repo, "feat: other code");
    });
    on(4, () => record(repo, reviewOf(3, late)));
    const later = head(repo);
    on(5, () => git(repo, "merge", "--quiet", "--no-edit", BRANCH));
    git(repo, "branch", "--quiet", "--force", BRANCH);
    expect(shown((await read())!.steps).slice(-2)).toEqual(["Review 2: no problem", "Review 3: no problem"]);
    git(repo, "checkout", "--quiet", "--detach", `${BRANCH}^2`);
    on(5, () => git(repo, "merge", "--quiet", "--no-edit", later));
    git(repo, "branch", "--quiet", "--force", BRANCH);
    expect(shown((await read())!.steps).slice(-2)).toEqual(["Review 2: no problem", "Review 3: no problem"]);
  });
```

```aicd
verdict: fixed fcf8b0c7f
answer: The line is listed with `--date-order`. What `--topo-order` gave and the fix keeps: parents before children, held by the cases of `apps/desktop/test/work-path-reads.test.ts` that stood before, which pass under both; what it drops: one whole line after the other, which is the defect. The round's case holds the change and is red with `--topo-order`. Of the 417 paths of the round only those of #1818, #1819 and #1317 order a phase, a review or an inspection otherwise than before, the third by finding 9. Cases that drive another program: none in `apps/desktop/test/work-path-reads.test.ts`.
```

### 2. A problem that stands where an earlier review already found one shows no link to it

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/shared/protocol-path.ts:18`, `apps/desktop/src/daemon/work-path.ts:173`, `apps/desktop/src/shared/path-words.ts:49`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:191`
evidence: executed `gh issue view 724`; executed `python3 <scratch>/check.py`, which counts the links of 1204 round records; executed `git grep -n recurs -- agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame`, which prints nothing; read `apps/desktop/src/daemon/round-record.ts`
```

Why it matters: issue #724 names the edges as "each `regression:`, `reopens:` and `recurs:` link", and its first *Done when* item says that the path "holds every node and edge its records give, and a case fails where the path and the records disagree". H1 names the first two and is silent on the third, no row of *Cases left out* names it, and `roundSteps` reads `reopens` and `regression` alone. The records of this repository hold 329 `regression:`, 86 `reopens:` and 218 `recurs:` lines, so the path leaves out a third of the links. A person who opens the path to see why a work item took twelve reviews does not see that review 9 came back to the place review 6 had already been at. The fixture `1798318086.json` holds eleven such lines, and the case over it passes, so the case does not fail where the path and the records disagree.

The words need the change in the same commit. `reviewSays` takes every `how` other than `again` as "came from the fixes of", so a third value would be drawn as a fix that broke something, which is false. A window of an earlier build would read a later daemon's value the same way.

```text
The choice: how the path holds a `recurs:` line, whose finding stands in the
unit an earlier finding named and says neither that the earlier problem came
back nor that its fix made this one.

- A third value of `PathReturn.how`, `same-place`, with `round` and `number` as
  the two others have them. The reader takes it from `Finding.recurs`, which
  round-record.ts already gives. path-words.ts asks for each of the three by
  name and says nothing for a value it does not know. Words that are true
  alone: "1 stands where round 6 had found a problem."
- Left out, as a row of *Cases left out* with the owner's word, since it cuts a
  *Done when* item.

The first costs one value, one line of the reader and one sentence. H1, H2, S1
and the edges phase 2 and phase 3 draw follow it.
```

```aicd
verdict: fixed fcf8b0c7f
answer: `PathReturn` holds each link with the number of its problem, and `how` is `same-place` for a `recurs:` line. The words ask for each kind by its name, say a shared place where no other link of that problem names the review, and say of a kind they do not know that they do not know it. S37's cases and the fixture hold it. Over the 417 work items the paths hold 86, 329 and 218 links of the three kinds, as a count of the lines gives for each work item by itself. Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/path-records.ts`.
```

### 3. The fixes made after a failed run of the tests, and after comments were sent back, are no step, and what they answered stays unsaid

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/shared/protocol-path.ts:88`, `apps/desktop/src/daemon/work-path.ts:183`, `apps/desktop/src/daemon/work-path.ts:191`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:39`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:191`, `docs/architecture.md:391`, `docs/architecture.ko.md:391`
evidence: executed `node <scratch>/malformed.cjs`, cases "failure closed fixed" and "batch, its comment fixed"; read `apps/desktop/src/daemon/work-path.ts:182-197`
```

Why it matters: a chain of Owlery's writes a failed run into `trail/gate-failures/failure-N.md`, and the pass that repairs it closes that record with `fixed` and its commit. Comments sent back are closed the same way in `trail/comments/batch-N.md`. `failureSteps` and `batchSteps` read neither close. The probe's path reads "Tests: failed > Tests: passed", so a person takes a failure that a commit repaired for a run that failed and then passed by itself. The path "Sent back: 1 comment" is the same text while the comment is open and once a commit answered it. The strip then ends in a request that looks unanswered. The issue names "the fix passes and their commits" among the nodes, and the policy sentence says "The path is every step of the work that ended".

`FixesStep.round` is a required number, so no fixes but a review's fit the type. The same line of the issue asks for the commits, and `FixesStep` holds none. No merged work item of this repository holds one of these two records yet, so the state is shown by a probe and by no real path.

```text
The choice: what a fix pass answers in H1.

- `FixesStep` says what it answers, `{ answers: "review" | "tests" | "sent-back",
  number, fixed, problems, commits }`, and stands at the newest commit its
  closes name, after the step it answers, by the rule the fixes of a review
  follow. `SentBackStep` counts how many of `count` were answered and how many
  turned down, as `ReviewStep` counts its problems. `unverified` stays the
  reviews' own, or takes these fixes in, since no review read them either.
- Left out, as a row of *Cases left out* with the owner's word. The policy
  sentence of both editions then says that fixes after a failed run and after
  comments are no step.

`commits` can stand in the type while no word of a step holds one, as
docs/design.md asks of the words.
```

```aicd
verdict: fixed fcf8b0c7f
answer: `FixesStep` says what it answers, with its number and its commits, for a review, a failed run and comments sent back, and `SentBackStep` counts how each comment ended. The run says whether a fix, an answer without a change or nothing answered it. `unverified` names such fixes too. S20, S39 and S40 have their cases in `apps/desktop/test/work-path.test.ts`. Both editions of docs/architecture.md say it. No real work item holds either record yet, so no real path shows it. Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-words.test.ts`.
```

### 4. A record of the tests or of an inspection that holds no block leaves no step, and the path does not say that it could not read it

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/work-path.ts:202`, `apps/desktop/src/daemon/work-path.ts:215`, `apps/desktop/test/work-path.test.ts`
evidence: executed `node <scratch>/malformed.cjs`, cases "gate.md that holds the words of a failed run and no block", "inspection.md with no block" and "gate.md and inspection.md empty"; executed `python3 <scratch>/none.py` over the history of the merged pull requests
```

Why it matters: `docs/architecture.md` says that "A record that does not read gives no step and is named", and H1 says the same of `unread`. A round's record with no block is named. `readGate` and `readInspection` give an empty list and no refusal for a text without a block, so `gateSteps` and `inspectionSteps` give no step and name nothing. An `inspection.md` that says "Verdict: withheld" in words then leaves a path with no inspection in it and `unread` empty. About 30 merged work items had such a `gate.md` at a commit in the middle of their run, written when the first run of all the tests had failed. A person who opened the strip then would see that no test ran.

Either file stands only once a run or an inspection was recorded, so a text with none of them did not read. With the change below no path of the 417 heads names a record it did not name before. The two cases fail without it and pass with it.

```ts
// gateSteps
  if (runs.length === 0 || refusals.length > 0) return null;
// inspectionSteps
  if (verdicts.length === 0 || refusals.length > 0) return null;

// test/work-path.test.ts, two rows of the table of "gives no step and is named, and every other step stands: %s (S7)"
    [GATE, () => "# Broad gate: x\n\nThe run failed.\n", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Inspection: cleared"]],
    ["inspection.md", () => "# Inspection: x\n\nWithheld.\n", ["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Tests: passed"]],
```

```aicd
verdict: fixed fcf8b0c7f
answer: A gate record that gives no run and an inspection with no verdict's block are named in `unread`, each also where the file is empty, and so is a file of the three numbered folders under another name. The rows of S7 hold each. A gate record whose lines give a run is read, so it is named only where words stand below its last block. Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`.
```

### 5. A run of all the tests that failed is drawn nowhere where the record tells it in words, so the path shows "Tests passed" alone

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/work-path.ts:200`, `docs/architecture.md:391`, `docs/architecture.ko.md:391`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:39`
evidence: executed `python3 <scratch>/prose.py` over the 416 `trail/gate.md` of the merged pull requests; read `scripts/gate-record.mjs:82`, `apps/desktop/src/daemon/chain/says.ts:125`
```

Why it matters: 134 of the 416 records of this repository hold at least one line of the gate script for a run that failed, 228 such lines in all, beside the block of the run that passed. The path draws none of them. It draws 14 failed runs, each one that failed only in tests the base fails too. So for a third of the work items the strip and the pull request's section say "Tests passed", while the record says that the run failed first and what in. A step is missing and nothing says so. The issue names "the gate's runs", and no row of *Cases left out* names the failed ones.

Owlery's own chain writes the first of two runs in words as well (`earlierRunSays`), where the machine was over its load.

```text
The choice: what the path says of a failed run that only words tell of.

- The two exact forms are read. The gate script of this repository writes each
  run as "The gate at <commit> ran <what> <range>: <result>." and holds a
  regular expression that reads the line back (scripts/gate-record.mjs).
  `earlierRunSays` writes the other. A line in neither form is no step. The
  first form belongs to this repository's script and to no other repository.
- The path says that the record holds more than its blocks: a count beside
  `unread`, or a sentence of the "Tests" step's whole line, that Owlery reads
  the runs that failed from no words. It reads nothing new and is true anywhere.
- Left out, as a row of *Cases left out*. The policy sentence then has to say
  so, since it reads "every step of the work that ended". In English: "A run of
  the tests that failed and that the record tells of in words alone is no
  step." In Korean: "실패한 테스트 실행을 기록이 글로만 적어 두었으면 그 실행은 경로에
  단계로 서지 않습니다."
```

```aicd
verdict: fixed fcf8b0c7f
answer: The new module `apps/desktop/src/daemon/gate-lines.ts` reads the lines the gate and the chain leave, and nothing in another form. S41 and S42 have their cases in `apps/desktop/test/gate-lines.test.ts`, which hands the reader what `scripts/gate-record.mjs`, `scripts/gate-skipped.mjs` and `chain/says.ts` write, and in `apps/desktop/test/work-path.test.ts`. The 417 paths hold 113 runs that passed on a rerun, 44 that failed, 14 with no new failure and 4 with notes, as the framer's own count of the records does. Mutants that survived the first runs were closed: of the module, by the cases "belong to one block at most" and "are words where they stand in a fence" and by taking out a fallback and a condition that no input could turn red; and one of the text a run is known by on the base, by the last lines of "told by lines alone belongs to the part that merged". The change went to `docs/testing.md`, its Korean edition and the head of `scripts/gate-record.mjs` too (R5). Cases that drive another program: none in `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/work-path.test.ts`.
```

### 6. The line of a review says that its problem was fixed where a later review found the same problem again

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/shared/path-words.ts:55`, `apps/desktop/src/shared/path-words.ts:82`, `apps/desktop/src/shared/protocol-path.ts:73`, `apps/desktop/src/daemon/work-path.ts:161`
evidence: executed `node <scratch>/drive.cjs`, whose paths hold 86 problems that came back, 81 of them to a review whose line says that all its problems were fixed; executed `node <scratch>/malformed.cjs`, case "reopened"
```

Why it matters: 66 of the 417 work items hold a problem that a later review reopened, which says that the earlier close did not hold. The line of "Review 7" of `1798318086-a-session-writes-no-ruling-in-owlerys-name` ends "It was fixed." and the "Fixes" after it says "1 problem of review round 7 was fixed", and review 8 found that very problem again. The later line does say "It came back from round 7", and a person who reads one node reads the other nowhere. Each line is to be true alone (S14, and H2's whole line).

The word cannot be repaired from the step alone, since a step knows nothing of a later one, so the type gains a field. `returns` names the problem by its number and `problems` holds titles with no number, so a window cannot compute it either.

```ts
// protocol-path.ts, on ReviewStep and on FixesStep. NOT RUN: the round composed no path with it.
  /** The later reviews that found a problem of this one again though it was closed, the lowest first. On the fixes, those that found one of the problems they fixed. */
  cameBackIn: number[];

// work-path.ts#readPathRecords, once every review is read. A `reopens:` that names no number may be any problem of its review.
  const reviews = records.placed.flatMap(({ step }) => (step.kind === "review" ? [step] : []));
  for (const review of reviews)
    review.cameBackIn = reviews.filter(({ returns }) => returns.some(({ how, round }) => how === "again" && round === review.number)).map(({ number }) => number);

// path-words.ts#reviewSays, after the sentence that counts the fixed ones, and the same on the fixes
    ...(cameBackIn.length === 0 ? [] : [`${all === 1 ? "It" : "A problem of it"} came back in ${cameBackIn.length === 1 ? "round" : "rounds"} ${inProse(cameBackIn.map(String))}.`]),
```

```aicd
verdict: fixed fcf8b0c7f
answer: `cameBack` stands on the review and on the fixes, one entry for each `reopens:` line of a later review with the number of the problem, and both lines say "It came back in round 8." The short note of the fixes says it too. A problem that was turned down and came back is said by its review alone. S38's cases and the fixture hold it. A mutant that let a review name itself survived the first run and is red since the case holds a `reopens:` of the same review. Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-words.test.ts`.
```

### 7. "Not taken" lists the option that was taken, where the answer is written in other words

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/work-path.ts:103`, `apps/desktop/src/daemon/work-path.ts:116`, `apps/desktop/src/daemon/work-path.ts:148`, `apps/desktop/src/daemon/work-path.ts:127`
evidence: executed `node <scratch>/drive.cjs`, pull requests #1018, #439 and #423; executed `node <scratch>/malformed.cjs`, the cases of a status in free words; executed `node <scratch>/drive-fix.cjs`, which holds the change below
```

Why it matters: H1 says that `others` holds "the options not taken". `others(answer, labels)` drops the option whose name equals the whole answer. So the line of a question of #1018 reads "The answer: option 2, a work item's first gate runs every file … Not taken: … “2. The first gate runs every file.” …". Eight answered questions of three real work items name every option as passed over, the taken one among them. The type's own comment says that `others` is empty where a ruling in free words answers, and the code keeps that for a stage's question alone.

The rule of the stage's question serves all three. With the change below the eight lists are empty, and no other question of the 417 paths changes. The type check and the 106 cases of the four files of the path passed with it in the clone, and the case below fails without it.

```ts
/** The option an answer is, or opens with, and undefined for an open question and for an answer in other words, whose record does not say which option that is. */
const optionOf = (answer: string | null, options: readonly { label: string }[]): string | undefined =>
  answer === null ? undefined : options.map(({ label }) => label).filter((label) => answer === label || (answer.startsWith(label) && /^[\s:.,;]/u.test(answer.slice(label.length)))).sort((a, b) => b.length - a.length)[0];

/** The options an answer passes over: every option but the one it is or opens with, and none where it is or opens with none of them. */
function others(answer: string | null, options: readonly { label: string }[]): string[] {
  const taken = optionOf(answer, options);
  return taken === undefined ? [] : options.map(({ label }) => label).filter((label) => label !== taken);
}

// decisionSteps, in place of `taken` and its comment
    steps.following.push({ step: { kind: "question", record: RECORD_FILE, asks, answer: optionOf(says, options) ?? says, fallback, others: others(says, options) }, after: standsAfter(at) });

// a case beside "is read from the frame's table with the person's answer"
  it("names no option as passed over where the answer is in other words", () => {
    const path = pathOf({ "frame/questions.md": TABLE(row("Show it?", "answered 2026-12-31 by the owner: option 1")), [PLAN]: planOf("") });
    expect(path.steps[1]).toMatchObject({ answer: "option 1", others: [] });
  });
```

```aicd
verdict: fixed fcf8b0c7f
answer: The rule of the stage's question serves the three places, as the round wrote it. The replaced comparison dropped the option equal to the whole answer, which the new rule keeps, and `decisions.md`'s cases hold; what it drops is every option of an answer in other words. #1018, #439 and #423 are the only work items whose lists changed. A Status cell that opens with `open` in any letters is an open question (S46). Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`.
```

### 8. "It came from the fixes of round 9" is said where round 9 had nothing to fix

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/shared/path-words.ts:54`, `apps/desktop/src/shared/protocol-path.ts:16`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:191`
evidence: executed `node <scratch>/drive.cjs`, whose paths hold 46 `by-fix` links with no number, 11 of them to a review that has no fix; read `apps/desktop/src/shared/path-words.ts:49-54`
```

Why it matters: a record may name a review alone in its `regression:` line, which says that something that review had seen whole broke since. The words and H1 read it as "a new one that a fix of that round made". In eight real work items (#2202, #2111, #2056, #2024, #1958, #1839, #632, #537) the review so named closed no problem as fixed. A person who goes to round 9 to see which fix did it finds a review with no fix.

A change made after a review is what every such link says, so the words below are true of each of the 46. The type's comment and H1's `by-fix` then read "a change made after that review made this new one". The change below was not run.

```ts
  const [again, fromAll] = [returns.filter(({ how }) => how === "again"), returns.filter(({ how }) => how === "by-fix")];
  const [byFix, since] = [fromAll.filter(({ number }) => number !== null), fromAll.filter(({ number }) => number === null)];
    // in place of the line of `byFix`
    ...part(byFix.length, `came from the fixes of ${roundsOf(byFix)}.`),
    ...part(since.length, `came from a change made after ${roundsOf(since)}.`),
```

```aicd
verdict: fixed fcf8b0c7f
answer: A link with no number is said to come "from a change made after round 9", and the type's comment says the same. A case holds both sentences beside each other. Cases that drive another program: none in `apps/desktop/test/path-words.test.ts`.
```

### 9. A phase stands after the review that read it, where its Status cell names a later fix too

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/work-path.ts:330`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:39`
evidence: executed `node <scratch>/drive.cjs`, pull request #1317; executed `node <scratch>/drive-fix.cjs`, which holds the change below; executed `node <scratch>/malformed.cjs`, case "a phase whose cell names its fix too"
```

Why it matters: the Status cell of `1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted` reads "built `fd8fc6af8`, fixed `de4760825`". The phase takes the newest of the commits its cell names, so the path reads Plan, Review 1, Phase 1, Fixes: a review of work that was not built yet. It is one work item of 417. The frame says "at the commit of its Status cell" and leaves several commits open.

With the change below that path reads Plan, Phase 1, Review 1, Fixes, and no other of the 417 changes. The case fails without it and passes with it.

```ts
  const placesOf = ({ commits }: Placed): number[] => commits.flatMap((commit) => placeOf(commit) ?? []);
  // A phase's cell may name the commit of a later fix beside the ones that built it, and the phase was built before the review that asked for the fix.
  const fixes = new Set(records.placed.filter(({ step }) => step.kind === "fixes").flatMap(placesOf));
  const at = new Map<Placed, number>();
  for (const placed of records.placed) {
    const places = placesOf(placed);
    const built = placed.step.kind === "phase" ? places.filter((place) => !fixes.has(place)) : [];
    if (places.length > 0) at.set(placed, Math.max(...(built.length > 0 ? built : places)));
  }

// a case beside the one of a phase with several commits
  it("stands a phase at the commits that built it, and not at a later fix its cell names too", () => {
    const path = pathOf({ [PLAN]: planOf(`built \`${commit(1)}\`, fixed \`${commit(4)}\``), ...reviewOf(1, commit(3), { 1: `fixed ${commit(4)}` }) });
    expect(shown(path.steps)).toEqual(["Plan: 1 phase", "Phase 1", "Review 1: 1 problem", "Fixes: 1 fixed"]);
  });
```

```aicd
verdict: fixed fcf8b0c7f
answer: A phase stands at the latest commit of its cell that closes no problem, and at the latest where each of them closes one. S45's case holds both. #1317 is the one work item it changes. Cases that drive another program: none in `apps/desktop/test/work-path.test.ts`.
```

### 10. A question asked after the reviews is drawn right after the plan, before the first phase

```aicd
severity: should
kind: frame gap
location: `apps/desktop/src/daemon/work-path.ts:252`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md:42`
evidence: executed `python3 <scratch>/q.py`, which finds the commit that first holds each question's words; executed `git log --reverse -S` on `frame/questions.md` of the pull requests #1546, #1349 and #1805
```

Why it matters: the frame puts "the questions the plan left" after the plan, and the code takes every row of `frame/questions.md` for one. A run adds rows to that table later. In #1546 the question "Whether the push and the look keep to branches that carry the work item" came with the commit that closed review 4, and the path draws it between the plan and phase 1. In 23 of the 417 work items the words of a row, 25 of 265, first stand in a commit after phase 1's. The round read three of those by hand. Some of the others may be a row that was reworded.

```text
The choice: where a row of the frame's table stands.

- At the commit that first held the row, which costs one more git for a work
  item with such a table (`git log -S` a question, or one `git log -p` of the
  file), and a reworded row then stands late.
- After the plan, with the whole line saying what the path does not know: "A
  question of the plan: … The record does not say when it was asked." It costs
  no git, and the place is then no claim.
- After the plan as today, as a row of *Cases left out*.
```

```aicd
verdict: fixed fcf8b0c7f
answer: A row of the frame's table stands at the first commit of the line that added a row of its number, read by one git and only where the table holds a person's row. The replaced rule put every row after the plan, which the new one keeps for a row of the frame's own commit; it moves a row added later (17 of the 417 paths) and puts one no commit of the line added in "Earlier part" (5). Mutants that survived a first run over the git that finds the rows are red since, with the cases of a row two lines added, of one a merge of the base brings in and of one the base held before, and the options `git-past-settings.ts` gives every git are gone. S43's cases hold each, with a row worded anew, moved, taken away and given back, brought in by a merge, and added on two lines. Cases that drive another program: none in `apps/desktop/test/work-path-reads.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/work-path.test.ts`.
```

### 11. "The plan was changed after a review" is said of a change that came before any review

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/path-words.ts:76`, `apps/desktop/src/shared/protocol-path.ts:51`, `apps/desktop/src/daemon/work-path.ts:265`
evidence: executed `node <scratch>/drive.cjs`, pull request #1018; executed `node <scratch>/malformed.cjs`, case "reframed after round 0"
```

Why it matters: the last line of #1018's design reads "after round 0", which says that no review had run. `readPathRecords` gives null for every word that is no number from 1, and the words then name a review. The change below was not run. The step stands under "Order unknown", so the one thing the line adds is the false one.

```ts
    case "plan-changed":
      return { keyword: "Plan changed", note: step.round === null ? null : `after review ${String(step.round)}`, whole: step.round === null ? "The plan was changed, and its record names no review it was changed after." : `The plan was changed after review round ${String(step.round)}.` };
```

The comment of `PlanChangedStep` then reads "A change of the plan, with the review it came after, or null where the record names none by its number."

```aicd
verdict: fixed fcf8b0c7f
answer: The words read "The plan was changed, and its record names no review it was changed after.", and the type's comment says so. A case holds the line. Cases that drive another program: none in `apps/desktop/test/path-words.test.ts`.
```

## Confirmations

What matched: the change does what the issue asks for a review, a phase, a run with a block, an inspection, a route, an earlier part and a step of no known order. The composed paths of 417 merged pull requests agreed with an independent count of their records. What the issue asks and the change leaves out is findings 2, 3 and 5.

What matched: the callers of what the change touched. `filesUnderThreads` takes the folder as a fourth argument with the old value as its default, and its other seven callers name none (`apps/desktop/src/daemon/record-at-commit.ts:51`). `rulingOn` is what `unruledQuestions` asks, with the same answers. `readPath` is refused as `readBackRecords` is where the worktree's folder is gone or the head cannot be read (`apps/desktop/src/daemon/daemon-reads.ts:719`).

What matched: the count of gits. Four where every step's commit stands on the branch and six where one does not, on #2089, #2204 and #2202 through a stand-in that logs each start. The first reading of a linked worktree in a daemon's life starts two short `git config` more, which the case leaves out of its count by name.

What matched: the bound of a long work item. #2204, with 17 reviews and 10 phases, took 163 to 265 ms and 18.7 KB, the largest of the 417. The median was 125 ms and 3.7 KB. A made-up record of 40 reviews with 20 problems each composed in 33 ms and gave 85 KB. Each text is cut at 2000 characters and the line at 20,000 commits. No count of steps or of problems is cut.

What matched: both editions of `docs/architecture.md` say one thing in the new paragraph, in the section `## Rule changes` names.

One subject: `apps/desktop/test/fixtures/work-path/1798318086.json` holds the trimmed records of one work item, which `file-sizes-notice.mjs` names at 841 lines. One subject too: `apps/desktop/src/renderer/renderer.ts` is two lines longer, 981 to 983, for the one entry that takes the new message.

The lines of `case-candidates.mjs --new origin/release/next`, each judged:

- `paired bodies` of `path-plan.test.ts:10` and `path-words.test.ts:70` with `merge-message.test.ts:18`, `page-truth.test.ts:10`, `quiet-text.test.ts:113`, `quiet-text.test.ts:156` and `routing-declaration.test.ts:111`: both cases stand. The pairs share the form of a table of rows and one `expect`, and call different units with different facts.
- `paired titles equal`, `work-path.test.ts:228` with `chain-start-refusal.test.ts:132`: stands. The title is `%s`, and each row brings its own name.
- The same with `cut-files-merge.test.ts:210`: stands, for the same reason.
- The same with `git-programs.test.ts:799`: stands, for the same reason.
- The same with `left-steps.test.ts:180`: stands, for the same reason.
- The same with `left-steps.test.ts:285`: stands, for the same reason.
- The same with `stay.test.ts:20`: stands, for the same reason.
- `unreached export`, `path-records.ts:35 heldWork`: `heldPath` in the same file is its one caller, so the function stands and the word `export` can go. No case hangs on it, so it is no finding.

One gap in the cases that is no finding: with `"readPath"` taken out of `ANSWERS_THE_WINDOW` (`apps/desktop/src/daemon/acts.ts`), `acts.test.ts` passes, so no case holds that a path that is being read keeps no daemon from ending.

Three texts read badly and are not false. A verdict's reason that opens with a small letter gives "The inspection did not clear the work. it lacks …". A home in backticks keeps them, "put off to phase 8 of `frame/plan.md`". A Status cell that reads "open, the default stands", or "Open", is given as the answer of its question. No merged work item has the third at its head.

Cases that drive another program:

- `apps/desktop/test/daemon-work-path.test.ts` "answers a `readPath` with the steps": the asks at lines 36, 39 and 40 stand on the daemon that serves the stored work items, shown reached by `await standing` at line 31, and on the records' commit, shown reached by `commitInspection` at line 33, which returns once git ended; the ask at line 42 stands on the branch's removal, shown reached by the git at line 41, which returned; each answer is read once the message of its own request came, through `c.asked`
- `apps/desktop/test/daemon-work-path.test.ts` "is null for a work item with no branch yet": the send at line 47 stands on the daemon that holds the work item, shown reached by `await daemonWithoutBranch` at line 46; the answer is read through `c.message` at line 48
- `apps/desktop/test/daemon-work-path.test.ts` "is read in the repository's main checkout while": the removal of the folder at line 56 stands on the first daemon's end, shown reached by `await stood.d.close()` at line 55; the ask at line 58 stands on the second daemon, shown reached by `await stood.start()` and `chainClient` at line 57; the ask at line 61 stands on the branch's removal, shown reached by the git at line 60, which returned
- `apps/desktop/test/daemon-gone-reads.test.ts` "is refused and tells every client that the folder is gone": the asks at lines 87 and 92 stand on the folder's move, which `goes` makes in the case's own process and returns from; the lists read after them stand on the daemon's list, shown reached by `watching.until` at lines 88 and 96
- none in `apps/desktop/test/work-path.test.ts`, `apps/desktop/test/path-plan.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/plan-parts.test.ts`, `apps/desktop/test/unruled-questions.test.ts`, `apps/desktop/test/answers.test.ts`, `apps/desktop/test/path-records.ts`: functions of the case's own process; `apps/desktop/test/work-path-reads.test.ts`: the reads of git, each awaited to its end; `apps/desktop/test/fixtures/work-path/1798317026.json`, `apps/desktop/test/fixtures/work-path/1798318086.json`: records the cases read

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |
| Whether the edge and the fixes that findings 2, 3 and 5 name may be left out, since each cuts a node or an edge that a *Done when* item of #724 asks for | `frame/design.md` *Cases left out* | the owner, where the orchestrator would cut one |

## Probes

| Command | Result |
|---|---|
| `node <scratch>/drive.cjs`, `readWorkPath` over 659 merged pull requests, each at its head against its merge's first parent | 417 composed, 240 with no one directory that names the branch, 2 with no base, no error. 18 name a record they could not read, each an older plan or table of questions |
| `python3 <scratch>/check.py`, a count of the round records, the runs and the verdicts written apart from the code | 1204 round records, no count differs from the path's |
| The same drive with `--date-order` | #1818 and #1819 alone change, and both then agree with the commits' dates |
| `node <scratch>/drive-fix.cjs`, with the changes of findings 1, 4, 7 and 9 | the order of #1317 alone changes, eight lists of options not taken in #1018, #439 and #423 are empty, and no path names one more unread record |
| `node <scratch>/malformed.cjs`, records that are empty, malformed, without a block, renamed or in free words | findings 3, 4, 6, 7, 9 and 11. An empty round record and one with no block are named. A file under `trail/rounds/` whose name is no `round-N.md` gives no step and is not named, and no merged work item has one |
| `node <scratch>/count.cjs` and `count2.cjs`, with a stand-in that logs each git, in a main checkout and in a linked worktree | four and six gits, with two of `git config` at the first ask in a linked worktree |
| `node scripts/test-in-electron.mjs test/acts.test.ts test/work-path-reads.test.ts test/work-path.test.ts`, with `--date-order` in place of `--topo-order` and `readPath` out of `ANSWERS_THE_WINDOW` | 60 passed: no case held either |
| `node scripts/test-in-electron.mjs test/work-path-reads.test.ts test/work-path.test.ts test/path-short.test.ts test/path-words.test.ts`, with the changes of findings 1, 4, 7 and 9 and the case of finding 1 | 106 passed, and `tsc --noEmit` exit 0 |
| `node scripts/test-in-electron.mjs test/work-path-reads.test.ts`, the same with `--topo-order` put back | the case of finding 1 failed, 13 passed |
| `node scripts/test-in-electron.mjs test/work-path.test.ts`, with the cases of findings 4, 7 and 9, with the changes and then with `work-path.ts` as the target holds it | 39 passed with them; without them those four cases failed and 35 passed |
| `python3 <scratch>/prose.py`, the lines of the gate script for a failed run in each `trail/gate.md` | 416 records, 134 with one or more, 228 lines |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0, two files, judged above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, eight lines, judged above |
