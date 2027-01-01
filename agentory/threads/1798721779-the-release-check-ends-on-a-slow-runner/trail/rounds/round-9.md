# Review round 9: 1798721779-the-release-check-ends-on-a-slow-runner

```aicd
target: 4ce29c00d, fixes e73cb7d9c..4ce29c00d
```

The round answers the four findings of round 8. The fixes stand in 43e27addf, 624a23582 and 4ce29c00d. `<scratch>` is the scratch directory of round 8, whose sums of the runs' artifacts this round read again.

## Findings

None.

## Confirmations

```aicd
confirms: round-8#1
```
What holds: `apps/desktop/measurements/suite-times.md:352` to `:356` holds run 53024113339 between the other two, and each of its cells is the sum round 8 took from the artifacts. The paragraph under the table says that 492 s of the 995 s had gone before any chain was shorter, that the last step points to shorter chains and does not give how much they save, and that no saving of #2238 shows. The two places where the fix leaves the ready text are better than it. `git log d5be11cad..317cb60c3` over four of the 21 files prints #2242 and #2262 beside the two parts of this work, so other work stands in the second step too, and that run 53024113339's runners were faster was a conclusion the times do not give. Both entries of `changelog.md`, both rows of `gaps.md` and `trail/phases/phase-4.md:7` carry the figure of release 0.23.0's check, and none states a saving on GitHub's runners.

```aicd
confirms: round-8#2
```
What holds: all files take 11,904, 12,129 or 12,697 s by the three readings. That is a room of 1.17, 1.15 or 1.10 and 1,514, 1,739 or 2,307 s past 10,390 s, as both editions and `suite-times.md:375` and `:388` now round them. "By each reading a shard dealt evenly ends on the first of those runners and is cancelled on the last, and the readings do not agree on the two between" holds: 1.06 is under 1.10, 1.34 is over 1.17, and 1.15 and 1.16 lie between the readings. "That tree" names the tree of the run in both editions and in the changelog.

```aicd
confirms: round-8#3
```
What holds: `frame/plan.md:58` says what the three shards cost release 0.23.0, as the jobs of runs 52954191084, 52996508655 and 53024113339 give it, names the longest files of run 53175482826 and sets its next cut against the one Q1 names. "One to three releases" holds as well. Four shards of 40 minutes end about 18,600 to 18,700 s at release 0.22.0's speed and about 13,900 s at 1.34 of it. From there to 11,904 s the files of a release, 734 to 1,048 s, fit 1.9 to 2.7 times, and to 12,697 s 1.2 to 1.7 times.

```aicd
confirms: round-8#4
```
What holds: `frame/design.md` *What the sum has to fall to* starts from 12,281 s, its last column reads 13, 2 and 15 percent, which the three bounds over 12,281 s give, and S8 sums all the files of the four shards. `frame/plan.md:57` says so and gives the range for all files. `frame/grounding.md` keeps the estimate made before the build.

What matched: no changed sentence says more than the runs give. Each of `changelog.md`, both editions of `docs/testing.md` and `suite-times.md` was read whole where the fixes changed it. The figures that stand without a range are sums as run, or the 15 percent against the run's own runners, which is its own times worked out.

What matched: the two editions of `docs/testing.md` agree sentence by sentence: 26 minutes, 15 percent, 10 to 17 percent by how the speed is read, 7 and 8 percent, 1.34, 10,390 s, 11,900 to 12,700 s and 1,500 to 2,300 s.

What matched: whether what worked before still works, and whether tests protect the change. The fixes touch documents and records alone, and no seam, so no break was owed. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line, and `node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

Cases that drive another program: none

## Nits

| What differs | Location |
|---|---|
| The cell of phase 4 asks for the sum of the files that this tree and the two earlier runs share, and S8 now asks for the sum of all the files the four shards hold. `suite-times.md` gives both | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/frame/plan.md:28` |
| "where S8 asks for 10,390 s at most" and "S8 compares the files two trees share" speak of S8 as it stood before 43e27addf | `agentory/threads/1798721779-the-release-check-ends-on-a-slow-runner/trail/phases/phase-4.md:5` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the documents, and the whole suite, pass at this commit | `apps/desktop/test` | the broad run of the orchestrator, open as row 7 of `gaps.md` |

## Probes

| Command | Result |
|---|---|
| a script over both editions of `docs/testing.md` that prints each sentence of e73cb7d9c and of 4ce29c00d the other lacks | the same changes in both, and no other sentence changed |
| the room, the shortfall and the releases a limit of 40 minutes holds, worked out from 11,904, 12,129 and 12,697 s | the figures of the confirmations of round-8#2 and round-8#3 |
| the commands of round 8's findings that search the tree, run again | each statement they print holds the figure of release 0.23.0's check, the range, or the reading it names |
| `node scripts/documents-check.mjs` | exit 0 |
