# Inspection: 1798314456-the-persons-git-configuration-is-met

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| Four breaks of the settle's step each turn a case red: the stop read as a failed call, the call of the person dropped, the account found by the unsigned commit alone, the limit not handed on | `trail/phases/phase-2.md` *The cases shown able to fail*, `daemon-release-settle.ts` | `agentic mutate apps/desktop/src/daemon/daemon-release-settle.ts --cwd apps/desktop --timeout 1200 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts --bail 1 -t 'B2\|B4\|B8\|H4'"` with the claim's four `--replace` pairs, in a clone at `eec241802` | holds: 4 mutants, 4 red |
| Four breaks of the push each turn a case red: the settler's commit not made again, the settle's commit unsigned, the signed commit not told, a standing branch not taken | `trail/phases/phase-2.md` *The cases shown able to fail*, `release-settle-github.ts` | `agentic mutate apps/desktop/src/daemon/release-settle-github.ts --cwd apps/desktop --timeout 1200 --tests "node scripts/test-in-electron.mjs test/daemon-release-signature.test.ts --bail 1 -t 'B2\|B4\|another daemon'"` with the claim's four pairs, in the same clone | holds: 4 mutants, 4 red |
| The tag's tries are apart from the settle's | `trail/phases/phase-2.md` *The cases shown able to fail*, `daemon-release-close.ts` | `agentic mutate apps/desktop/src/daemon/daemon-release-close.ts` with `this.settleSignatures.step(` in the place of `this.tagSignatures.step(`, over `-t 'signs the tag at once\|key is gone'` | holds: red |
| The settle's tries run on the daemon's clock | `trail/rounds/round-3.md` *Probes* | the same call, `Date.now()` in the place of the daemon's clock for the settle's tries | holds: red |
| The warning against turning the setting off is pinned | `trail/rounds/round-3.md` finding 1, `answer:` | `agentic mutate apps/desktop/src/daemon/release-close.ts` with `${offCosts}` taken out, over `-t 'B3, B7'` | holds: red, the case waits for the whole sentence |
| The setting is read as git reads a boolean, and a git that ended badly throws | `trail/phases/phase-2.md` *The cases shown able to fail*, `signing-git.ts` | `agentic mutate apps/desktop/src/daemon/signing-git.ts` with `"--type=bool", ` taken out and `code === 0 && ended === null` read as `true`, over `test/signed-tree-commit.test.ts` | holds: 2 mutants, 2 red |
| Owlery "tries again after about two minutes at first, then waits longer after each further failure, up to about an hour" | `changelog.md:22` | a probe in the clone over the world of `daemon-release-signature.test.ts`, with a signing program that refuses, the machine's clock and the daemon's own interval between two reads | holds: the second try started 121 s after the first failure and the third 360 s after it. The longest wait is an hour (`word-tries.ts#WORD_RETRY_MAX_MS`), and the try comes at the next read of the close |
| "What the session wrote is kept while Owlery's background process runs, the release's branch does not move, and "Settle a release once its work has merged" stays on, and no second session starts for it" | `changelog.md:22` | a probe in the clone: a settler's commit whose signature failed, then that setting turned off and on, with the branch and the daemon as they were | holds: one session until the setting was turned off, and a second once it was on again (`daemon-release-settle-judgment.ts#SettleJudgments.forget`) |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| The settle's commits are signed where the person's git signs | `release-settle-github.ts#pushSettle`, `signed-tree-commit.ts`, and the cases B1 and B2 of `daemon-release-signature.test.ts`, which read each pushed commit's signature with git | holds |
| Or, where the signing fails, the settle stops and says so with a way on | `daemon-release-settle.ts#signingOf`, `release-settle.ts#settleSays.unsigned`, `release-signature-tries.ts`, and the cases B4 to B8 | holds: nothing is pushed, the row gives git's lines and the two ways on, and warns where the second one costs |
| Where the person's git does not sign, nothing changes | `signed-tree-commit.ts#treeCommit` with no signing git gives `git commit-tree` the same tree, parent and message as before; `signing-git.ts#signingIn` reads the setting as off where it is unset; the case B3, B7 | holds |
| Cases hold both commits with a signing program that works and with one that fails | `daemon-release-signature.test.ts`: works, B1 and the two B2; fails, the settler's commit in B4 to B6 and the settle's own in B4 and in B3, B7 | holds |
| Left out (2026-12-27, #2006): a settle's branch that stands on the remote unsigned is kept as it is, with what then has Owlery make a signed one | the issue's edit of 2026-12-26T20:46Z, which holds the item and stands before the branch's first commit outside `agentory/`; the edit of 2026-12-28 changed only the sentences on what the person does. `release-settle-github.ts#pushSettle` takes a branch that stands, and `release-settle.ts#settleStep` stops at a pull request closed without a merge | holds: part of the issue, and what it says of HEAD is so |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `frame/design.md` H4, "While the tag waits, each read of the close still looks for the tag on the remote and in the clone" | HEAD does so, and no case holds the half on the clone: with the clone's tag looked for only where a try is due, the 65 cases of `daemon-release-signature.test.ts`, `release-close-github.test.ts` and `daemon-release-close.test.ts` pass |

```aicd
target: 1c9c38911dec33c0e5fc0c033642720e24bac9b6 against 635f750b05d690e4adb4774ba6bf14b5dedb311d
Verdict: cleared
```
