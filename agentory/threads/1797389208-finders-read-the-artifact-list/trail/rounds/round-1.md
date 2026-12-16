# Review round 1: 1797389208-finders-read-the-artifact-list

```iadd
target: ed37d1925 against origin/release/v0.9.0
```

This is the first round, so no fact is carried from an earlier round: every fact below was read or run at `ed37d1925`. The round worked in a clone of its own, `<scratch>/clone`, where `<scratch>` is the round's scratch directory, with the worktree's dependency folders copied in.

## Findings

### 1. No case holds that a page of the list waits on the reading's deadline in `slowdowns`, so a break of it passes every case

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/slowdowns.test.ts:303`, `apps/desktop/test/slowdowns.test.ts:332`, `apps/desktop/scripts/slowdowns.mjs:271`
evidence: executed `node scripts/test-in-electron.mjs test/slowdowns.test.ts test/shards.test.ts` in `<scratch>/clone/apps/desktop`, with `apps/desktop/scripts/slowdowns.mjs:271` edited to `artifactRuns({ call: (args) => gh(args, 60_000), repo, runId })`: 27 of 27 cases passed
```

Why it matters: *Scope* item 3 of `frame/design.md` promises that each call of `gh` the reading makes, "a page's among them, stands under the reading's deadline and its 60 s", and A8 promises the reading ends within 120 s. The diff adds up to 10 calls of a page ahead of the downloads. The code keeps the promise today, since `apps/desktop/scripts/slowdowns.mjs:271` hands the module the bounded `call`. No case holds it, though. The round gave the module a call that always allows 60 s and ignores the deadline, and every case of `slowdowns.test.ts` and `shards.test.ts` passed. The case at `apps/desktop/test/slowdowns.test.ts:332` has a name that says each page gets "the same time as any call". It asserts only that each page was given 60 s, and a call with no deadline gives that too. The cases at `:303` read one page, which comes first while the whole two minutes are left. The build's mutation claim replaced the call with the bare `gh`, which passes no limit at all, so it does not cover this break. If the bound is dropped, a list read slowly runs past the step's three minutes, and the job then ends with no list and no line saying why.

```ts
// apps/desktop/test/slowdowns.test.ts, in the describe of the deadline, beside the case at :303
it("gives each page of the list of artifacts the time left before the deadline, and makes no call of a page once none is left (A8)", () => {
  const dir = folder();
  artifacts(join(dir, "current"), { "case-times-app-1": caseTimes({ "test/z.test.ts > app": 30_000 }) });
  let clock = 0;
  const limits: (number | undefined)[] = [];
  const gh = (args: string[], limit?: number): string => {
    limits.push(limit);
    // Each page takes 50 s and holds a full page, so the list asks for a fourth.
    clock += 50_000;
    return JSON.stringify({ total_count: 400, artifacts: Array.from({ length: 100 }, (_, i) => ({ name: "case-times-app-1", expired: true, workflow_run: { id: 1000 + i } })) });
  };
  let out = "";
  main(["--hosted", `--current=${join(dir, "current")}`, `--records=${join(dir, "earlier")}`, "--repo=owner/name", "--run=101"], { gh, write: (line: string) => void (out += `${line}\n`), shares: GIVEN, now: () => clock });
  expect(limits).toEqual([60_000, 60_000, 20_000]);
  expect(out.split("\n")[0]).toBe("The reading of earlier runs ended after 0 runs that kept records, since it reached its deadline of 120 s, so the list compares against those.");
});
```

```iadd
verdict: fixed cac1d9e31
answer: Added the case "gives each page of the list of artifacts the time left before the deadline, and makes no call of a page once none is left (A8)" beside the deadline cases, as the record proposed it with `_args` for the unused parameter. Shown red with `apps/desktop/scripts/slowdowns.mjs` handing the module `call: (args) => gh(args, 60_000)`: 1 of 19 cases of `test/slowdowns.test.ts` failed, that case alone; green with the code as it stands. The seam is one path, the page call, and the case holds it; no other path changed.
location: `apps/desktop/test/slowdowns.test.ts`, `apps/desktop/scripts/slowdowns.mjs`
```

### 2. `slowdowns` says its reading ended because it read 10 pages of the list, where it ended because it had read 8 runs

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/scripts/slowdowns.mjs:284`, `apps/desktop/scripts/slowdowns.mjs:376`, `apps/desktop/test/slowdowns.test.ts:348`
evidence: read `apps/desktop/scripts/slowdowns.mjs:266-284`, `apps/desktop/scripts/slowdowns.mjs:376`, `apps/desktop/test/slowdowns.test.ts:332-349`; executed `git grep -n -F 'pages of the list of artifacts and stopped'` at the target, which printed `apps/desktop/scripts/slowdowns.mjs:284`, `apps/desktop/test/slowdowns.test.ts:348` and the phase record
```

Why it matters: `earlierRuns` sets `ended` to "it read 10 pages of the list of artifacts and stopped" whenever the list was cut, whatever number of runs it found (`apps/desktop/scripts/slowdowns.mjs:284`). `main` turns that into "The reading of earlier runs ended after 8 runs that kept records, since it read 10 pages of the list of artifacts and stopped, so the list compares against those." (`:376`). Where the reading found `EARLIER_RUNS` runs, it stopped at that count, and the pages played no part in it. The case at `apps/desktop/test/slowdowns.test.ts:348` pins exactly that sentence for a reading that found its full 8. At about 8 artifacts a run, the first 1,000 artifacts name far more than 8 runs. So nearly every cut list reaches 8 runs, and the summary then gives a person a false reason why the comparison is short. A10 asks only that the summary say it read 10 pages and stopped. The shards script already says this in a line of its own that is true in every case: "The list of artifacts holds more than 10 pages, and only the first 10 were read." `slowdowns` can say the same, and keep `ended` for the timeouts, which do end a reading early.

```js
// apps/desktop/scripts/slowdowns.mjs, earlierRuns: hand the cut back, and keep `ended` for the reading's own stops
    return { found, cut, ended: limit < 60_000 ? "it reached its deadline of 120 s" : "a call of gh ran past its 60 s" };
  }
  return { found, cut, ended: null };

// apps/desktop/scripts/slowdowns.mjs, main, --hosted
        const { found, cut, ended } = earlierRuns({ gh, repo: option(words, "repo") ?? "", runId: Number(option(words, "run")), dir: option(words, "records") ?? "", now: clock });
        const earlier = found.map((paths) => readable(paths));
        const listCut = cut ? [`The list of artifacts holds more than ${String(PAGES)} pages, and only the first ${String(PAGES)} were read.`] : [];
        const stopped = ended === null ? [] : [`The reading of earlier runs ended after ${String(found.length)} run${found.length === 1 ? "" : "s"} that kept records, since ${ended}, so the list compares against those.`];
        lines = [...now.said, ...earlier.flatMap((run) => run.said), ...listCut, ...stopped, ...slower({ machine: "hosted", share: shares.hosted?.percent ?? null, current: now.records, earlier: earlier.map((run) => run.records).filter((run) => run.length > 0) })];
```

```ts
// apps/desktop/test/slowdowns.test.ts:348
      expect(out.split("\n")[0]).toBe("The list of artifacts holds more than 10 pages, and only the first 10 were read.");
```

The `earlierRuns` docstring at `apps/desktop/scripts/slowdowns.mjs:245-257` should then name `cut` among what the function returns. The header comment at `:44-46` still holds as written, since a call that runs out its time still ends the reading with a line that says why. The phase record and `changelog.md` quote the old wording. The changelog bullet "its summary says where it read 10 pages of the list and stopped" stays true under the fix.

```iadd
verdict: fixed cac1d9e31
answer: `earlierRuns` returns `cut` on both its returns, the timeout one included, and keeps `ended` for the reading's own stops, so a cut list that also hit a deadline says both; `main` prints the line "The list of artifacts holds more than 10 pages, and only the first 10 were read." after the runs' own lines and before the ended line, as `shards.mjs` does. The docstring names the cut. The case of A10 now expects that line first; shown red against the code at the target (1 of 19 cases failed, that case alone). The phase record's sentence on the old wording stays as it reads, since it states the phase at its commit; at HEAD `slowdowns` prints the separate line and `ended` holds the two timeouts only. The changelog bullet stays true. `git grep -n -F 'pages of the list of artifacts and stopped'` now prints only the phase record and the round record. Files read for the changed paths: the nine of `node apps/desktop/scripts/tests-reading.mjs apps/desktop/scripts/slowdowns.mjs apps/desktop/test/slowdowns.test.ts` passed in one run, and `pnpm run typecheck` in `apps/desktop` exited 0. No document changed, so `documents-check` was not run.
location: `apps/desktop/scripts/slowdowns.mjs`, `apps/desktop/test/slowdowns.test.ts`
```

## Confirmations

What matched: the change does what issue #1338 asks. Both finders now find earlier runs through `apps/desktop/scripts/artifact-runs.mjs`, however many runs that kept no records stand after them. `RUNS_READ` and the `run list` calls are gone (executed: `git grep -n -i -E 'RUNS_READ|newest 20|window of 20|20 (completed )?runs|--limit=20'` over the tree with the work items' records left out printed nothing). Both documents state the operations. Executed on the real path in the clone, with GitHub's own `gh` and reads only: `node apps/desktop/scripts/shards.mjs --deal --count=3 --records=<scratch>/deal/records --out=<scratch>/deal/out --root=apps/desktop --repo=<owner>/<repo> --run=` exited 0. It printed "The files of the layers before the built app are dealt by their times in run 49692072911 of check", and the out file held `shards={...}`.

What matched: the module's assumptions hold against GitHub's list today. Executed with `gh api 'repos/<owner>/<repo>/actions/artifacts?per_page=100&page=<n>'`: `total_count` read 721, page 8 was the last full one, pages 10 and 11 were empty, and the ids of the whole list came highest first (`sort -nr -c` over every id passed). Every artifact named a run, and every name was of the four kinds of records. The oldest was created 2026-12-08 and expires 2027-03-08. Since the module reads every page up to 10 and sorts by run id itself, it does not depend on that order while the list stays under 1,000 artifacts.

What matched: what worked before still works. Read: the command words and the line `shards=` stay (H1). `--pick` is untouched. A failing call of `gh` still ends in `shards=` and a line, and in `slowdowns` in "could not be read". `artifact-runs.mjs` imports nothing (H2), and the job `slowdowns` checks out the whole tree (`.github/workflows/check.yml:250`), so its new import resolves. `newestRecords` has no importer outside `shards.mjs` and its cases (executed: `git grep -n newestRecords`). The finders no longer read only completed runs, and the `rejected` row of `frame/plan.md` *Alternatives considered* decides this. A run in progress that lacks a shard's record is passed over by the deal, which the case of `shards.test.ts` holds.

What matched: the case candidates. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.9.0`, run from the worktree's top, printed no line and exited 0, so no case of the change is a candidate to judge.

What matched: the file lengths. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.9.0`, run from the worktree's top, printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.9.0." and exited 0, so no file is named to judge.

What matched: the seams between each finder and the module were broken as `## Probes` lists. The current run passed to the module, the skip of a run with no unit record, and the cut handed back are each held by the cases of `shards.test.ts`. The break of the deadline over a page is held by none, which finding 1 names.

## Nits

| What differs | Location |
|---|---|
| The cell says the real run of `slowdowns` gives a list that "names the earlier runs it read". The list names their count ("against 8 earlier runs"), and the phase record named the eight runs from the folder the run downloaded into. | `agentory/threads/1797389208-finders-read-the-artifact-list/frame/plan.md` *Phases* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree: `unverified`. The round ran only the probes and breaks below (contract rule 2). | the broad gate | the orchestrator |
| How long a page of the list takes on GitHub's runner (G8) | `agentory/threads/1797389208-finders-read-the-artifact-list/gaps.md` `## Not verified` | the orchestrator, on the release's pull request into `main` |
| The real run of `slowdowns --hosted` against GitHub was not run again by this round. The phase record's claim was read against the code. | `agentory/threads/1797389208-finders-read-the-artifact-list/trail/phases/phase-1.md` *Suites and runs* | the orchestrator, where it wants the run repeated |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/shards.test.ts` in `<scratch>/clone/apps/desktop`, with `apps/desktop/scripts/shards.mjs` handing the module `runId: 0` | 4 of 9 cases failed, among them "reads the run of check of the highest id, but this one" |
| the same, with the skip of a run that holds no `test-times-unit-` name removed from `newestRecords` | 5 of 9 cases failed, among them "gives none where no run the list names kept a record for each of its shards" |
| `node scripts/test-in-electron.mjs test/slowdowns.test.ts test/shards.test.ts`, with `apps/desktop/scripts/slowdowns.mjs:271` handing the module a call that always gives 60 s | 27 of 27 cases passed; finding 1 |
| `node apps/desktop/scripts/shards.mjs --deal --count=3 ... --repo=<owner>/<repo> --run=` in the clone, with GitHub's own `gh` | exit 0; dealt by run 49692072911, three shards of 923.5 s, 923.6 s and 923.5 s |
| `gh api 'repos/<owner>/<repo>/actions/artifacts?per_page=100&page=<n>'` for pages 1, 2, 5, 10 and 11, and `--paginate` over the whole list | `total_count` 721; pages 10 and 11 empty; ids highest first over the whole list; no artifact outside the four kinds of records |
| `gh run list --workflow=check.yml --limit 500 --json databaseId,headBranch,createdAt,event`, read for the index of each run whose head branch opens with `release/v` | gaps of 12, 60, 60, 144, 9, 18 and 29 runs from `release/v0.3.3` to `release/v0.8.0`, so the documents' "9 to 144" holds |
