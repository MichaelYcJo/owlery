# Review round 2: 1798311987-the-unit-shards-stand-in-their-limit

```aicd
target: 88b2428fb, fixes 664b66ee9..88b2428fb
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/measurements/suite-times.md:329` says the count "stayed three then" and sends its reader to `docs/testing.md` *`check` on GitHub*, a heading that document has. The search the frame now gives under *Statements of a rewritten fact*, run at the target, prints no statement of three as the present count: its lines are the case's own input in `shards.test.ts`, a git setting in `claude-role-launch.test.ts`, the row of release 0.2.2 and the dated run in `docs/testing.md:236`.

```aicd
confirms: round-1#2
```
What holds: both editions of `docs/testing.md` at line 236 and the row of `frame/grounding.md` say 24 min 45 s, and GitHub's record of the job, read again, gives 1,485 s. `git grep` finds the old figure in round 1's record alone.

```aicd
confirms: round-1#3
```
What holds: the *Verified by* cell of `frame/plan.md:18` bounds the run at 150 minutes and names its stages, the cancel after about 15 minutes without a runner and the five attempts, which `.github/scripts/rerun-unstarted.mjs:46` holds as `CEILING`. `frame/grounding.md:12` says how many runners each run got, as the jobs of each attempt read in round 1 show.

What matched: the fix does what the findings asked and nothing else. It changes one sentence of the measurements, one figure in each edition of the document and the frame's and the changelog's words, and the workflow, the scripts and the tests stand as round 1 read them, so the diff touches no seam. The four nits of round 1 are corrected in place, and the changelog's title and body now say what the tree holds.

Cases that drive another program: none

`node scripts/file-sizes-notice.mjs --grew origin/release/next` names no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether each of the four `unit` jobs ends within 30 minutes on GitHub's runners | `agentory/threads/1798311987-the-unit-shards-stand-in-their-limit/gaps.md` row 1 | the orchestrator, on the release's pull request |

## Probes

| Command | Result |
|---|---|
| `gh run view 51793841100 --json jobs`, the seconds of `unit (3)` | 1485 |
| `node scripts/documents-check.mjs` | exit 0 |
