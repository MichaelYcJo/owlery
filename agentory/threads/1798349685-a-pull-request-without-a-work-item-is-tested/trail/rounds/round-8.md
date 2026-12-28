# Review round 8: 1798349685-a-pull-request-without-a-work-item-is-tested

```aicd
target: e3baa5638, fixes fe4b7b6f5..e3baa5638
```

A verifying round of phase 2 (#1651), by the proofer of the rounds before. Round 7 closed no finding, so the round confirms none by name. The range holds a merge of the base with #2135, which resolved nothing by hand and whose own text is not reviewed here. The branch's own commits since round 7 change one test file, the texts on a settle's gate with the two cases that pin one of them, and the records. No suite command was run.

## Findings

None.

## Confirmations

What matched: whether the texts on a settle's gate say what `docs/roadmap.md:162` says, that a settle runs the broad gate after the version moves. `docs/testing.md:241` and its twin say that no work item's record holds a broad gate of such a pull request, so no check asks for one, and that a settle's own gate leaves no such record. The head of `.github/workflows/check.yml`, the head of `scripts/gate-course.mjs`, the sentence of `declared` at line 275 and the second paragraph of part 2 of `changelog.md` say the same of the record and no longer deny the gate. The check `inspection` asks for a gate record only where a `routing.md` at the head names the branch, as round 5 read. The two cases of `apps/desktop/test/repository-gate.test.ts` hold the sentence as `declared` builds it.

What matched: whether the comment on `heldFiles` in `scripts/gate-course.mjs` is true of the code. The line of the first run is given each file that failed, and the sentence after a second run that passed names the held file. Where the second run failed, the function returns before that sentence, as the comment now says.

What matched: whether the document still says what `--decide` prints. `docs/testing.md:196` and its twin now say that it prints whether a change holds only documents the suite does not read, which is what round 6 confirmed of it.

What matched: whether the old claim stands elsewhere. Each sentence that names a gate beside "no", "none", "without" or "nothing", and each that names a settle, a move of the version or a pull request with no work item, was read in the documents, the workflows, the scripts, the frame, phase 2's record and `gaps.md`. One place in the frame's grounds is left, the first row of *Nits*. `docs/roadmap.md:157`, that the settle Owlery's daemon starts runs no broad gate, is of another settle and holds. The row on version moves of `frame/grounding.md`, that a settle "still runs nothing", is of GitHub's jobs under a dropped alternative. The search is a sample.

What matched: whether `--norc` ends the failure on the runner. Both calls of `apps/desktop/test/check-workflow-result.test.ts` take it. A shell started the same way read a planted `.bashrc` without it, with an input and with none, and read nothing with it. The environment of each call names no `BASH_ENV`. No other case starts `bash` with a command: the others start `sh`, which reads no such file.

What matched: the closure of S10 and S11 in `gaps.md`. The two commits of the pull request #2131, their jobs' results and times on GitHub, the three files that failed in both runs of the first commit, and the closed pull request with its branch gone are as the row says. The commit that ran differs from `21b277f58` outside the records in `58fab8205` and the wording that followed it, and in the version with its pin.

Cases that drive another program: none in `apps/desktop/test/check-workflow-result.test.ts` (two shells it starts itself, each waited for), `apps/desktop/test/repository-gate.test.ts` (runs of the gate script it starts and waits for)

Of the line of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, the pair `gate-reruns.test.ts:226` and `gate-reruns.test.ts:283`: both stand, as in round 5. The first holds the record's line that the next gate reads, and the second a pull request's run, which writes no record.

## Nits

| What differs | Location |
|---|---|
| "the job of this work holds the pull requests that run none": a settle runs a gate, as the same row says, and the job holds it too. It is each pull request whose gate no work item's record holds | `frame/grounding.md`, the row on "A settle runs the `Broad gate` after the version moves" |
| The row says that `reading` passed at the second commit, and not that `kept-findings-view.test.ts` failed there in the first run of the files and passed in the second, which is #2137 | `gaps.md`, the closed row of S10 and S11 |

## Not judged

| What | Location | Who answers |
|---|---|---|
| S12: this phase's own pull request skips `reading` and asks for no macOS runner | `gaps.md`, the open row of S12 | the pull request's checks |

## Probes

| Command | Result |
|---|---|
| `bash -c 'echo ran'` and `bash --norc -c 'echo ran'` from Node's `spawnSync`, with and without an input, the home folder holding a `.bashrc` that prints to the error stream | without `--norc` the planted line is printed in both; with it the error stream is empty in both |
| `gh api` for the check runs of the two commits of #2131, and the logs of its two `reading` jobs | the first commit: `reading` failed in 22 min 16 s, 3 of 139 files in each run, `check` failed; the second: `reading` passed in 19 min 31 s after one file failed once, `check` passed |
| `node scripts/documents-check.mjs` | exit 0 |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | no file grew past the guide |
