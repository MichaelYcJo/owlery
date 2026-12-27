# Inspection: 1798349685-a-pull-request-without-a-work-item-is-tested

## Claims re-run

`<scratch>` is the inspector's scratch directory, and the clone there stood at `9a62b0248`, but where a row names another commit. The code the breaks ran on differs from the audited commit's in the sentence `declared` prints and in comments, beside what the base's merge brought.

| Claim | Source | Command | Result |
|---|---|---|---|
| S10: a moved version alone fails `reading` and `check`, and the log names the files, in both runs | `gaps.md`, row 3 | `gh run view 52167702191`, the logs of `reading`, `changes` and `check` | holds: 139 files, 3 failed in both runs, `records-place-workflow-text.test.ts` and `version-files.test.ts` among them, 22 min 16 s; `changes` said `none`; `check` failed |
| S11: with the pin moved and `21b277f58` in, `reading` and `check` pass | the same | `gh run view 52171448874`, the same logs; `git diff 21b277f58 cb8314f2b` | holds: 19 min 31 s, `check` succeeded. The commit's code is `21b277f58`'s less `58fab8205` and the texts of `4d7cf5078`, with the version and the pin moved. `kept-findings-view.test.ts` failed in the first run and passed in the second |
| `round-5#1`: a change of `docs/architecture.md` or its twin alone prints `suite`, and `docs/product.md` stays `documents` | `trail/rounds/round-5.md`, finding 1 | `node scripts/gate.mjs --decide --base origin/release/next` in the clone, one changed document at a time | holds for the three; `docs/roadmap.md` and `docs/testing.md` print `documents`, `agentory/config.json` and `agentory/README.md` print `suite` |
| Which pull request a work item names is read from the head and the branch | `trail/phases/phase-2.md`, *What decides which pull request is tested* | `node scripts/gate.mjs --work-item` in the clone, for this branch, for phase 1's branch and for a settle's | holds: `named`, `none`, `none` |
| `21b277f58`: a shell handed its input by Node reads `~/.bashrc`, and `--norc` keeps it out | the commit | `node <scratch>/test_tmp_bash.mjs`, with a `.bashrc` that prints an error | holds: the error stands on the error stream without `--norc` and not with it |
| Four breaks of `.github/workflows/check.yml` each turn a case red: `reading` for a work item's pull request too, `check` passing a skipped `reading` with no work item named, `check` passing a `reading` of any result, `check` not waiting for `reading` | `trail/phases/phase-2.md`, *Each new unit and seam broken alone* | `agentic mutate ../../.github/workflows/check.yml <four pairs> --tests 'node scripts/test-in-electron.mjs test/check-workflow.test.ts test/check-workflow-result.test.ts --bail 1'` in the clone | holds: 4 mutants, 4 red |
| Three breaks of `scripts/gate-course.mjs` each turn a case red: a second `Branch` row counted, the base's branch in place of the merge base, no base for a rerun's own change | the same | `agentic mutate ../../scripts/gate-course.mjs <three pairs> --tests 'node scripts/test-in-electron.mjs test/gate-course.test.ts test/gate-reruns.test.ts test/repository-gate.test.ts -t 1651 --bail 1'` in the clone | holds: 3 mutants, 3 red |
| A row of `docs/architecture.md` put into `PATH_READERS` turns "names in the three maps" red | `round-5#1`, its `answer:` | `agentic mutate ../../scripts/suite-reads.mjs <one pair> --tests 'node scripts/test-in-electron.mjs test/repository-gate.test.ts -t "three maps" --bail 1'` in the clone | holds: red, "docs/architecture.md is a document, whose readers stand in SUITE_READERS" |
| `c96a76e07`: the printed sentence and the case that pins it agree | the commit | `node scripts/test-in-electron.mjs test/repository-gate.test.ts -t 1651` in the clone at that commit | holds: exit 0 |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| Done when: a pull request into a release branch with no work item cannot pass `check` while a test that reads a path it changed fails | `.github/workflows/check.yml`, the jobs `changes`, `reading` and `check`; `scripts/gate-course.mjs` `declared`, `readingCourse`, `run`; the two runs on GitHub | holds: a `reading` that failed, was cancelled or ran out its time fails `check`, and a skipped one passes only where `changes` said `named` or printed `documents` |
| The candidate by the trailer `AICD-Routing: no work item` | `declared`, which reads the head's `routing.md` files | taken by another way, which the issue leaves open: no commit's trailer decides |

## Notes

No note.

```aicd
target: c83a6acfcc043ce1c8c14a94a440a1df1adc041e against 317aaeecddc78fefca28f6ad62c667b0cc925397
Verdict: cleared
```

```aicd
target: c35f1849a5fa1d5aea307dba7e06b88e31215930 against c54d084c3f9ea3bb3f8d360b4257600d9194b215
Verdict: cleared
```
