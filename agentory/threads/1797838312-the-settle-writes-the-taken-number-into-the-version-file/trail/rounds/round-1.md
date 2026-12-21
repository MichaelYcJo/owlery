# Review round 1: 1797838312-the-settle-writes-the-taken-number-into-the-version-file

```aicd
target: f42672017 against origin/release/next
```

This is the first round of the work item, so it carries no fact from an earlier round. The diff is the branch against its merge base with `origin/release/next`, `0f12e4ff3`. The base has moved since, to `715699e84`, and the round judges the work against its own frame and base, as the prompt asks.

## Findings

### 1. A path of `Version files` that opens with `:` is read by git as a pathspec, so the daemon reads another file than the key names

```aicd
severity: should
kind: handover mismatch
location: `apps/desktop/src/daemon/version-files-git.ts:50-53`, `apps/desktop/test/version-files-git.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_version_files_probe.test.ts` in `apps/desktop` (its case P3), `git ls-tree -z --full-tree HEAD -- <path>` and `git update-index --cacheinfo 100644 <hash> ':/VERSION'` in a scratch repository; read `apps/desktop/src/daemon/version-files.ts:34-40`, `apps/desktop/src/daemon/release-settle-github.ts:65-70`
```

Why it matters: H1 of `frame/design.md` says each path of the key is "matched as written". The rule paragraph that `docs/architecture.md:416` gains says the same, and so does the header of `version-files.ts:4`. `fileAt` hands the path to `git ls-tree` as a pathspec, a pattern in git's own path syntax. A pathspec that opens with `:` carries git's "magic" words, which change what the pattern matches. The probe's case P3 read `:(top)VERSION` as the file `VERSION`. A shell run of `git ls-tree` read `:/VERSION` as `VERSION` too, and it ended on a fatal error for `:!README` and for `:(icase)version`. `pathFault` (`version-files.ts:34-40`) refuses a path that opens with `/`, holds `\`, ends with `/` or holds `.` or `..`. It refuses no leading `:`, so such a path reaches `ls-tree`. The other probes in P3 matched as written: `VER`, `V*`, `d/*.txt` and `d/x.tx?` each read as absent.

What a person gets for a key that names `:/VERSION`:

- The close reads the file `VERSION` and says that `:/VERSION` names its version.
- The settle's tree is written by `update-index --cacheinfo` (`release-settle-github.ts:65-70`), which takes the path literally. Git refused `:/VERSION` there with `cannot add to the index - missing --add option?` and exit 128. So the settle fails at every read of the close with git's words, and the release's row shows that sentence in place of a refusal of the key.
- A magic git refuses gives a refusal whose sentence quotes git's fatal line.

Phase 1 claimed that it removed "a path-equality test on the line `ls-tree` printed that git's own matching makes redundant" (`trail/phases/phase-1.md`, *Mutation claims*). The probe shows git's matching is not literal for a path that opens with `:`, so that check was not redundant. `release-settle-github.ts:63` already hands each directory to `ls-files` as `:(literal)<path>`, for the same reason. No tag is ever pushed on a wrong tree through this path, because the close still reads the file git found. So the defect is a wrong file read and a wrong sentence, and no tree is mislabelled.

The fix reads the path literally, as `settleTree` does. The shell run listed `VERSION` for `:(literal)VERSION` and nothing for `:(literal):/VERSION`. `--full-tree` still reads from the top, and the existing case of `version-files-git.test.ts` that runs `fileAt` from the folder `tool` holds that. A case pins it: a key that names `:/VERSION` at a commit that holds `VERSION` reads as absent. The same case runs against the line as it stands to show it red.

```ts
// apps/desktop/src/daemon/version-files-git.ts, in fileAt
  // The path is handed to git as itself and no pattern, so a path that opens with `:` names no pathspec magic (H1: each path is matched as written).
  const listed = (await gitOut(worktree, ["ls-tree", "-z", "--full-tree", commit, "--", `:(literal)${path}`])).toString("utf8");

// apps/desktop/test/version-files-git.test.ts, in the first case, after the read of "VERSION/inside"
    // A path that opens with `:` is a path, and no pathspec of git's: it names no file `VERSION`.
    expect(await fileAt(repo, head, ":/VERSION")).toEqual({ is: "absent" });
    expect(await fileAt(repo, head, ":(top)VERSION")).toEqual({ is: "absent" });
```

```aicd
verdict: fixed 4801fdf9c
answer: The orchestrator applied the round's paste-ready fix: `fileAt` hands `ls-tree` the path as `:(literal)<path>`, its docstring says so, and the two assertions on `:/VERSION` and `:(top)VERSION` stand in the first case of `version-files-git.test.ts`. The class is every call of this module that hands git a path of the key: `fileAt` is the only one that reads one through a pathspec here, and `release-settle-github.ts#settleTree` already gave `ls-files` `:(literal)`. executed: `node scripts/test-in-electron.mjs test/version-files-git.test.ts` in `apps/desktop` gave `Tests  3 passed (3)` with the fix and `Tests  1 failed | 2 passed (3)` with the file at `f42672017`, its failure `expected { is: 'file', mode: '100644', …(1) } to deeply equal { is: 'absent' }`; the seven test files that import the version files' modules gave `Tests  121 passed (121)`; `pnpm run typecheck` exited 0. The commit changes one file outside its tests and the records by a few lines, and alters no format another program reads.
```

## Confirmations

What matched: the change does what issue #1698 asks (read). Its first *Done when* item has two halves. The settle's commit writes each file that names an older version, read at the commit the commit stands on (`release-settle-github.ts:57-74`, `daemon-release-settle.ts:155`). Its subject names the number (`release-settle.ts:50`). The opening's sentence names the marker `<X>.<Y>.<Z+1>-next` from the newest release tag (`release-opening.ts:238`). The second item asks where a connected repository's version stands, how code reads it, and what Owlery's merge of a settle reads. The rule paragraph at `docs/architecture.md:416` states where the version stands, `version-files-git.ts#versionAt` reads it, and `readSettleHead` reads the head against the moved tree (`release-settle-github.ts:162`). The issue's comment asks that a version file naming another number be said. `closeSays.versionWaits` and `closeSays.versionHeld` name each file with its version beside the number (`release-close.ts:268-277`), and `settleSays.stopped` gives the sentence of a file that stops.

What matched: what worked before still works, with the exception of finding 1 (read and executed). A repository without the key reads `none` (`version-files-git.ts:71`), and `closeOwed`, `closeMergeOwed`, `settleRead` and `settleStep` then decide as at the base. `numberOwed` passes `none` (`release-number.ts:35`). A branch an earlier build pushed with the removal alone reads as another commit, and nothing is pushed over it (`release-settle-github.test.ts:293`). This repository's own `.github/workflows/owlery-inspection.yml` equals the text `workflowText` writes for its pinned `0.15.1-next`. The round's comparison script printed `equal true`, so this repository's close reads the workflow's form and does not refuse it. The JSON scan moves only the top-level `version`: probe P2 kept a nested `version`, an escaped quote and a key that ends with a backslash.

What matched: the tests protect the change, read against the seams the diff touches (read). The round listed these seams from the diff:

- the close's read of the version at the tip and the number it reads against (`daemon-release-close.ts:308`);
- the head that Owlery's merge into the default branch reads (`daemon-release-close.ts:412`);
- the version the settle takes from `SettleFacts`;
- the moves handed to `pushSettle` and `mergeSettle`;
- the read at a judgment's commit (`daemon-release-settle.ts:155`);
- `settleTree`'s moves and `--no-filters`;
- `numberOwed`'s call of `closeOwed`;
- `VERSION_MOVE` in the routing and the paragraph;
- the reader lists of `scripts/suite-reads.mjs`.

Each break stands in the mutation claims of `trail/phases/phase-2.md` and `trail/phases/phase-3.md`, with its command and its red result. The one survivor that phase 3 reports was shown red by the extended N6 case. The round read these claims and broke no seam itself: each claim's replaced text is the seam, and its tests command runs the modules on both sides.

What matched: each of the 22 operations of `frame/design.md` *Rule changes* stands in its document, and none of their `from` texts is left (executed: the round's `test_tmp_ops.py`, which printed `to: found` and `from: gone` for every operation). So D1 holds.

No case of the diff drives a window or a process it does not own. The daemon cases start their own daemon on a temporary repository with a stand-in for `gh`. So `skills/code-review/when-a-case-acts.md` holds no case of this round.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file asks for a line of one subject.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed one line: `paired`, bodies of 12 tokens, for `apps/desktop/test/view-settings.test.ts:87`. The case stands. It pins `SETTLES_SAYS`, and each of the four cases it pairs with pins another constant: `claude-memory.test.ts:42`, `package.test.ts:178`, `publish-mark.test.ts:22` and `view-budgets.test.ts:31`. The five share the shape of one `toBe` on a string, and no fact.

`apps/desktop/test/release-settle-github.test.ts` defines a `versionTip` of its own beside the exported one of `release-settle-world.ts`, with another shape and other files. It is a helper and no case, so the rule on each new test against its group does not weigh it.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck at the audited commit. The build hands over with the suite labelled `unverified`, and that label is honest: `gaps.md` names the broad run for the whole suite | `gaps.md` *Not verified* | the orchestrator, at the broad run |
| The screenshot run of the view `settings`, whose sentence under "Settle a release once its work has merged" phase 3 changed, and its shot under the work item's `screenshots/` | `gaps.md` *Not verified*, `frame/plan.md` *Phases* row 3 | the orchestrator, before the preflight |
| The built-app files that `test:app` skipped whole at `c671ed54c` and at `2cff1efde`, among them `role-session-settle.test.ts` and `role-session-release-number.test.ts` | `gaps.md` *Not verified* | the orchestrator, before the preflight |
| A close and an opening run against GitHub itself, for a repository that names `Version files` | `frame/questions.md` Q1 | a person: the owner, under #1354 and #1239 |
| V5 and S8, an earlier build's daemon beside this build's key and settle branch. No case runs an earlier build. The round read that no code at the base reads the key (G2 of `frame/design.md`), and ran no earlier build | `frame/design.md` V5, S8 | the orchestrator |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_version_files_probe.test.ts` in `apps/desktop`, with the probe file written there and removed after its one run | P1, which read this repository's own files at HEAD through `versionAt`, failed on the suite's guard of reads of the repository, which refuses a path not taken from `ownPath`, so it gave no result. P2 passed: three JSON texts each had only their top-level `version` moved. P3 passed and printed `:(top)VERSION` read as the file `VERSION`, and `VER`, `V*`, `d/*.txt` and `d/x.tx?` read as absent. P4 printed that a word file and a `.json` file each opening with a byte order mark do not read, each with a refusal |
| `git ls-tree -z --full-tree HEAD -- <path>` in a scratch repository holding `VERSION`, for six paths | `:(top)VERSION` and `:/VERSION` listed `VERSION`. `:!README` and `:(icase)version` ended on git's fatal line "pathspec magic not supported by this command". `:(literal):(top)VERSION` listed nothing, and `:(literal)VERSION` listed `VERSION` |
| `GIT_INDEX_FILE=<scratch>/lsprobe-index git update-index --cacheinfo 100644 <hash> ':/VERSION'` in the same scratch repository | exit 128, `error: :/VERSION: cannot add to the index - missing --add option?` |
| `node <scratch>/test_tmp_workflow_compare.mjs apps/desktop/src/daemon/records-place.ts .github/workflows/owlery-inspection.yml` at the top | `pinned 0.15.1-next equal true` |
| `python3 <scratch>/test_tmp_ops.py <root> agentory/threads/1797838312-the-settle-writes-the-taken-number-into-the-version-file/frame/design.md` | 22 operations, each `to: found` and `from: gone` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` at the top | no file grew past the guide; exit 0 |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` at the top | one `paired` line, for `apps/desktop/test/view-settings.test.ts:87`; exit 0 |

`<scratch>` is the round's scratch directory, outside the repository, and `<root>` is the branch's worktree.
