# Inspection: 1798203890-a-file-the-person-leaves-out-is-not-copied

The runs were made in clones outside the repository, from `apps/desktop`. `<files>` stands for the test files a row names. The rows of the product's code were run at `31d4b00d6`. The one commit after it changes `apps/desktop/test/daemon-panes-setup.test.ts` alone, whose rows were run at `4593bae90`.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The cases of a left-out file and of a folder ignored in part, over a running daemon, were seen red | `trail/phases/phase-1.md` *The cases shown able to fail* | `node scripts/test-in-electron.mjs test/daemon-person-setup.test.ts test/ready-worktree-person.test.ts test/view-repository-setup.test.ts -t "#2033"`, with `apps/desktop/src` of the base | holds: `config/` came as one path where its parts were expected, and `part/` does not stand in the new worktree, since the base copied nothing of it |
| The case of the ready worktree was seen red | the same section | the same run | holds: the ready worktree holds `prod.env` |
| The case of the hint was seen red | the same section | the same run | holds: it fails at the sentence's text |
| The case of the built app was seen red | the same section | `node scripts/test-in-electron.mjs test/setup-approval-window.test.ts`, with `apps/desktop/src` of the base | holds: the new worktree's `config` holds `prod.env` |
| Each of these cases passes with the change | the same section | `node scripts/test-in-electron.mjs <files>` at the target's product code, over those four files and `test/included-paths.test.ts`, `test/worktree-setup.test.ts` and `test/bounded-git.test.ts` | holds: every case passes |
| A left-out path let through, and a failed `git check-ignore` let through, are red | the same section, `mutB` | each break of `included-paths.ts` alone, over `test/worktree-setup.test.ts` | holds, each at its own assertion |
| The person's patterns not handed on, a folder's mode opened, and a failure not read, are red | the same section, `mutC` | each break of `worktree-setup.ts` alone, over `test/worktree-setup.test.ts` | holds, each at its own assertion |
| The person's patterns not handed to the ready worktree's reading is red | the same section, `mutD` | the break of `ready-made-from.ts`, over `test/ready-worktree-person.test.ts` | holds |
| The drop of a path below a folder given whole is red | the same section, `mutF` | the break of `included-paths.ts#topmost`, over `test/included-paths.test.ts` | holds |
| The rows of `## Removes` are gone | `frame/design.md` *Removes* | a read of `worktree-setup.ts`, and a search of the tree for the names and the words of the old rule, a sample | holds: none stands there, and no sentence found states the old rule |
| The changed case holds the copy before a pane starts, and fails without the refusal it is for | commit `4593bae90` | `node scripts/test-in-electron.mjs test/daemon-panes-setup.test.ts`, as it stands and with the second `worktreeFor` check of `daemon-panes.ts#runSetup` taken out | holds: 15 of 15 pass, and under the break that case alone fails |
| First judged clause of a small change, for the commit after the last round: a case holds the behaviour | commit `4593bae90` | the row above | holds: the commit changes a case and no behaviour, and the case can fail |
| Second judged clause: it alters no format another program reads | commit `4593bae90` | a read of its diff | holds: one test file |
| The close of finding 1 of round 1: the plan and the changelog state the wait and which pattern avoids it | `trail/rounds/round-1.md` finding 1 | `copyIncluded` over this repository's top `node_modules/`, one run each on a loaded Mac | holds: no pattern 4.2 s, `!config/prod.env` 3.8 s, one package's folder by its path 6.0 s for 343 paths, `!README.md` 20.6 s for 3,407 paths. The fix touched the records alone, and the finding asked for no change elsewhere |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| A file that the person's own patterns leave out is copied into no new worktree, whether the repository names it or a folder above it | `apps/desktop/src/daemon/included-paths.ts#includedPaths`, which each start of a setup and the ready worktree take their paths from, and a run of `beginSetup` of the base and of HEAD over real git | holds: the base copied `config/prod.env` where the repository or the person named `config/`, and HEAD copied the rest of the folder and not that file |
| A case holds both | `apps/desktop/test/daemon-person-setup.test.ts` and `apps/desktop/test/setup-approval-window.test.ts` | holds: each leaves out a file the repository names and one in a folder it names |
| The hint says what holds | `apps/desktop/src/renderer/view/repository-setup.ts#OWN_PATTERNS_SAYS` and the committed shot in the light theme | holds |
| The comment of 2026-12-25: a named folder gives the files git ignores in it, and no other | the same run of `beginSetup`, with `keep/*` and `!keep/k.txt`, and with a folder ignored in part, tracked in part and not | holds: `keep/k.txt` came at the base and does not at HEAD, and the folder ignored in part gives its ignored file, where the base gave none |

## Notes

| Record | What HEAD or the issue gives |
|---|---|
| `trail/phases/phase-1.md` *The runs* | `frame/plan.md` *Verified by* asks for each file that `apps/desktop/scripts/tests-reading.mjs` lists for the changed paths. It lists `apps/desktop/test/daemon-panes-setup.test.ts`, which the phase's runs do not name, and which the first broad run then found failing. Commit `4593bae90` changed its case, and the broad run at that commit passed |

```aicd
target: 4593bae90b15b3bfc419f7d3aea86d7b7011f182 against d6e569f4fc72f48e5960b3b6094066839ff7eecd
confirms: round-1#1
Verdict: cleared
```
