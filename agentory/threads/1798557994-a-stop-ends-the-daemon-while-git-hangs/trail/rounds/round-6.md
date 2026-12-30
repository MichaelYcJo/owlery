# Review round 6: 1798557994-a-stop-ends-the-daemon-while-git-hangs

```aicd
target: 42a7107e1, fixes 61adbd1a9..f49d65e21
```

The round answers round 5's two findings and reads the sentence of `docs/architecture.md` and its twin, with `changelog.md` whole. Round 7 reads phase 4, and was written first, on the branch of #2173. The base `84d114c25` is merged in. `<electron>` is the installed Electron, run as Node, and `<probe>` the round's folder of probes, which holds the settle bundled from two sources: `base.js` from round 5's target and `target.js` from this one.

Carried from the rounds before and not read again: the second thread of a stop, phase 3's readers, and the settle's last look.

## Findings

None.

## Confirmations

```aicd
confirms: round-5#1
```
What holds: a file that stands keeps what the person wrote, since `git checkout-index` without `--force` writes over none (`apps/desktop/src/daemon/settle-removal.ts:275`), one written between the last two gits too. The case fails with the commit's text over every path, as the close says.

What matched: whether `git checkout-index` puts back the same as `git checkout <commit>` did. Run through the whole of `settleRecords`, with a commit that a hook refuses: a link, a link to nothing, an executable file whose name holds a space, brackets and a star, a smudge filter, line ends of CRLF, `ident` and a binary file came back byte for byte, with their modes and a clean status, at both sources. The `.gitattributes` that names the filter was itself among the files that were gone, and git read it from the index.

What matched: the index against the commit. The `reset` before it sets each path of the index to the commit `HEAD` names, so the two are the same unless that `reset` fails, and then the `checkout` of before needed the same lock. Where a commit of the person's landed after the last look, the files now come back as that commit holds them, and not as the older commit of the plan. `gitWith` gives a failure as an answer and throws none, so the person still reads the first error.

```aicd
confirms: round-5#2
```
What holds: the bound of 150 ms stands well under the 198.56 ms round 5 measured at the least, and well over the 20 ms at which the first reading comes without the wait.

What matched: the texts. The new sentence of `docs/architecture.md` and the one of `docs/architecture.ko.md` say one thing, and the probe holds it for a file saved while the commit ran. `changelog.md` was read whole: each bullet holds.

What matched: the two commands. `node scripts/file-sizes-notice.mjs --grew origin/release/next` and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` print what round 4 judged, and no fix touched a file they name.

Cases that drive another program:

- `apps/desktop/test/settle-removal.test.ts` "keeps what the person wrote after its plan was read": what the person does stands in the plan's last git, before it ends; the reads stand on the refusal, awaited in the line before
- none in `apps/desktop/test/stop-limit.test.ts`: notes, readings and ends the case gives itself

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite. This round ran no test file, since the broad gate ran beside it | `agentory/threads/1798557994-a-stop-ends-the-daemon-while-git-hangs/gaps.md` | the orchestrator, by the broad gate |

## Probes

| Command | Result |
|---|---|
| `RUN=<source> WHAT=whole <electron> <probe>/<source>.js`, the files named in *Confirmations* and a commit a hook refuses | `at the base:` and `at the target:` each file as before, the status clean |
| the same with `WHAT=saved`, the hook also saving a file of the directory again | `at the base:` the commit's text over it. `at the target:` the saved text stands, the other files are back |
