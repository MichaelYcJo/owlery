# Review round 6: 1797232017-a-failed-broad-gate-stops-the-chain-for-a-person

```iadd
target: 10f2f701c, fixes f118bbb85..10f2f701c
```

This is a verifying round. It opened round 5's record first. It then read issue #147 and its comments through `gh issue view 147`, `routing.md`, and the fix diff with the code it calls. The fix diff is `3c9381775`. The code it calls is `stage-commit.ts#commitRecords`, `commit-reads.ts#uncommittedPaths`, `chain/step.ts#inFolder`, `worktree-stands.ts#commitPaths`, and the three callers `gate-failure-stages.ts#recordFailure`, `build-stages.ts#recordFixPass` and `comment-stages.ts#recordComments`. The round also read the stages that hand each pass its drafts and its heavy runs (`failureStage`, `fixPassStage`, `commentsStage`, `chain/prompts.ts#heavyRunsLines`), the build's recorder (`build-stages.ts#recordBuild`, `notTheBuilds`), and `role-bundle/agents/crafter.md` *Job*, step 9 and the rule that opens "Before a fix pass hands back". Stage 2 then read the correction rows of `frame/plan.md` *Judgments of the run*, then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, the phase records and rounds 1 to 5, all at the target. `agentory/parity.json` is not declared.

The range also holds `721c6fe9a`, which records round 5 and adds a correction row for its nit, and `10f2f701c`, the close of round 5's finding 1. Both touch the work item's records alone. The range holds no merge of the base.

Carried from earlier rounds as coordinates, and not re-established: where the `paired` group of `apps/desktop/scripts/case-candidates.mjs` stands, and round 4's account of the class of stages that commit a crafter's pass's record (`git grep -n "noChangeOutside(" -- apps/desktop/src/daemon`). Every verdict below was reached at `10f2f701c`.

## Findings

### 1. A pass that takes the work item's screenshots again leaves them uncommitted, so the pull request links the shots from before the fix

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/stage-commit.ts:79-82`, `apps/desktop/src/daemon/stage-commit.ts:55-57`, `apps/desktop/src/daemon/gate-failure-stages.ts:204-205`, `apps/desktop/src/daemon/build-stages.ts:456-457`, `apps/desktop/src/daemon/comment-stages.ts:96-98`, `apps/desktop/test/gate-failure-stages.test.ts:133-141`, `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md:11`
evidence: read `apps/desktop/src/daemon/stage-commit.ts:79-82`, `apps/desktop/src/daemon/build-stages.ts:304-319`, `apps/desktop/src/daemon/build-stages.ts:444-449`, `apps/desktop/src/daemon/gate-failure-stages.ts:196-197`, `apps/desktop/src/daemon/comment-stages.ts:87-89`, `apps/desktop/src/daemon/chain/prompts.ts:628-647`, `apps/desktop/src/daemon/shot-links.ts:20-21`, `apps/desktop/role-bundle/agents/crafter.md:56-61`, `apps/desktop/role-bundle/agents/crafter.md:131-133`, `apps/desktop/role-bundle/skills/verify/SKILL.md:281-285`, `docs/design.md:575`, `docs/architecture.md:447`; executed the probe case below against `commitRecords` at the target in `<clone>` with `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts -t "test_tmp_round6"`, and again with the snippet below applied (`## Probes`); executed ``git grep -n -F -e '`changelog.md` and the files of' -e "and the frame's files" 10f2f701c -- apps/desktop agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md``
regression: round-5#1
recurs: round-5#1
```

Why it matters: the unit is `stage-commit.ts#commitRecords`, the filter `passWrites` that `3c9381775` put in place of round 4's filter to the work item's directory. Round 4's finding 4 and round 5's finding 1 both stand in this function, so this finding is the third of the chain round-4#4, round-5#1, round-6#1. By `CLAUDE.md` *Review*, the fix passes from this round on take the open `must` findings alone, and this `should` goes to a follow-up issue.

*Scope* item 5 of `frame/design.md` gives the pass's close to "the commit of its close", and round 4's finding 4 had that commit also take what the pass left in the work item's directory, as `recordBuild` does for a build. The fix narrowed that commit to the records the crafter's *Job* names. The *Job* names no screenshot, so the narrowing left out the one other kind of file a pass is told to make there. The defect came from taking the *Job* as the whole set of what a pass writes.

Each pass's prompt ends with the heavy runs it owes (`fixPassStage`, `failureStage` and `commentsStage` each pass `heavyRunsOf`). For the screenshot run, that prompt names the shots the work item commits in its folder `screenshots/` (`chain/prompts.ts:628-647`). The pass is to run it where its own change touches the run's input (`crafter.md:131-133`, step 4 at `:56-61`). A run that takes a shot again replaces the committed file, and the pull request then links the new one (`docs/design.md:575`). A build's recorder commits such a shot with every other loose file of the directory (`build-stages.ts:319`).

Before `3c9381775`, a pass's retaken shot was committed with its record. Now `passWrites` keeps only `gaps.md`, `changelog.md` and `frame/` (`stage-commit.ts:81`), so the shot stays uncommitted. A pass's record is followed by a round, the gate and the inspection, and none of them commits a loose file of the directory. So the shot is never committed, and the pull request's body links the shot from before the fix. The person then reviews a window the branch no longer draws. The close's `answer:` lists the paths into and out of the unit, `draft.md` among them, and names no file of `screenshots/`. The probe case below failed at the target: the commit after the pass held nothing but the fixture's record. With the snippet applied, the case and the 27 cases of the three recorders' files passed (`## Probes`).

The crafter's *Job* also says "A write not named here is a write you do not make" and names no shot, while step 4 and the prompt have a pass run the screenshot run. That contradiction predates #147. The fix below does not need it settled, since Owlery commits what the run leaves. The docstrings name the shots beside the records, and so do not claim the *Job* names them.

```ts
// apps/desktop/src/daemon/stage-commit.ts, beside the imports
import { SHOTS_FOLDER } from "./shot-links";

// commitRecords, at :79-81
// The records the crafter's definition gives a pass to write (`role-bundle/agents/crafter.md` *Job*): `gaps.md`, `changelog.md`, and the frame's three files and its keep files; and the shots in `screenshots/` (`shot-links.ts#SHOTS_FOLDER`) that the screenshot run its prompt names took again. Any other path of the directory stays uncommitted, a draft the next crafter stage is handed.
const passWrites = (path: string): boolean => [`${inside}/gaps.md`, `${inside}/changelog.md`].includes(path) || inFolder(path, `${inside}/${FRAME_FOLDER}`) || inFolder(path, `${inside}/${SHOTS_FOLDER}`);

// commitRecords' docstring, at :55-57
//   `corrected`, each record the crafter's definition gives a pass to write
//   that no commit holds, `gaps.md`, `changelog.md` and the files of `frame/`,
//   and each file of `screenshots/` no commit holds, the shots its heavy run
//   took again, together and nothing else
```

```ts
// apps/desktop/test/gate-failure-stages.test.ts:133-141, the case of `commitRecords` alone: the shot joins the files written and the paths committed
for (const record of ["gaps.md", "changelog.md", "frame/plan.md", "frame/keep-1.txt", "screenshots/night-dark-inbox.png", "routing.md", "issue.md", "inspection.md", "trail/gate.md", "trail/rounds/round-1.md", "draft.md"]) write(worktree, `${DIRECTORY}/${record}`, "# A record\n");
// ...
expect(commitsAfterMain(worktree).at(-1)?.paths).toEqual(["changelog.md", "frame/keep-1.txt", "frame/plan.md", "gaps.md", "screenshots/night-dark-inbox.png"].map((record) => `${DIRECTORY}/${record}`));
```

The case's name takes "and the shots of `screenshots/`" after "the frame's files". The docstrings of `recordFailure` (`gate-failure-stages.ts:204-205`), `recordFixPass` (`build-stages.ts:456-457`) and `recordComments` (`comment-stages.ts:96-98`) take "and each file of `screenshots/` no commit holds" after "the files of `frame/`". The changelog bullet at `changelog.md:11` takes ", and the shots of `screenshots/` a pass took again" after "the records the crafter's definition gives a pass to write". ``git grep -n -F -e '`changelog.md` and the files of' -e "and the frame's files" 10f2f701c -- apps/desktop agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md`` printed these six statements of the set and `view-inspection.test.ts:181`, a comment on a frame stage and not on a pass. That search is a sample under contract rules 12 and 19.

```iadd
verdict: deferred #1281
answer: The finding is the third of the chain round-4#4, round-5#1, round-6#1, so under the repository's `CLAUDE.md` *Review* the fix passes from this round take `must` findings alone, and this `should` moves to #1281, which states the shots a pass takes again and the case per pass that holds them.
```

## Confirmations

```iadd
confirms: round-5#1
```
What holds: a pass's record commit no longer takes `routing.md`, `issue.md`, `inspection.md`, a file of `trail/` or an unnamed file of the directory. `passWrites` keeps only `gaps.md`, `changelog.md` and the files of `frame/` (`stage-commit.ts:81`). The case at `gate-failure-stages.test.ts:133-141` writes each of those records and leaves them out, and it passed (executed). The set matches `crafter.md` *Job* (`:16-35`) for a pass: `gaps.md`, `changelog.md`, the three frame files and the keep files, which stand in `frame/` (`role-bundle/skills/verify/SKILL.md:68`, `framer.md:91-92`). The phase record is a build's write, and the close blocks are handed back, not written. `frame/**` is wider than the three files and the keep files. No party writes another file there, so the difference changes no commit a pass makes. Two of the crafter's six mutants were built again in `<clone>`: the set widened to the whole directory, and `frame/` taken out. Each turned the case red (`## Probes`). The docstrings of `commitRecords`, `recordFailure`, `recordFixPass` and `recordComments` now name the set the code keeps. The changelog's "as it already did for a build" is gone. The three prompts (`chain/prompts.ts:261`, `gate-failure-stages.ts:159`, `chain/comments-prompt.ts:65`) and `crafter.md:139` and `:281` say that Owlery commits "each other record of the work item's directory you corrected and left uncommitted". For a crafter that writes what its *Job* gives it, those records are the set the code commits, so the sentences hold. Finding 1 above is what the new filter left out, and not a part of round 5's defect left standing.

What matched: whether the fix diff does what issue #147 asks. *Done when* 1 asks that a failed gate becomes a fix pass's input and a round reads the fix. The pass on a failure still commits the `gaps.md` its pass left with its close (`gate-failure-stages.test.ts:117-131`), so the round after it reads that record at its target. That case passed (executed, `## Probes`).

What matched: whether what worked before still works. Executed: the six test files of the three recorders and their prompts passed 75 cases at the target. Read: the record of decisions and `trail/refusals.md` are still committed beside the files given (`stage-commit.ts:83`). A change outside the directory is still refused before the commit by `noChangeOutside` in each caller. The normalisation `inside.split("\\")` changes no path on a POSIX file system. What the narrowing left out beyond the records no pass writes is finding 1.

What matched: whether the tests protect the fix. The fix diff splits no module and narrows no case's behaviour. It replaces the filter, a unit the diff changes, whose mutation the build claims. Two of those mutants were built again and turned the case red, and the wiring of `corrected` into the three callers is unchanged since round 5 broke it.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the daemon's run of a chain, the loop over the steps from a start to a rest and the stage each step runs, and the fix range does not change it. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed "apps/desktop/src/daemon/daemon-chain-run.ts: 884 lines, past the guide of 800, and 858 at the merge base with origin/release/v0.8.0."

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed one line: the `paired` group of five cases, whose member of this work is `apps/desktop/test/gate-stage.test.ts:78`. The case stands, on the grounds rounds 3 to 5 gave: it is the one case that pins the words of `gate-stage.ts#rejectedNoteSays`, and the group shares a shape and not a fact. The fix range does not change that file. The command printed no line for the case the fix range rewrites, `gate-failure-stages.test.ts:133`.

## Nits

| What differs | Location |
|---|---|
| The `### Process changes` row for `crafter.md` says that `crafter.md` names the records Owlery commits as those "of those its definition gives it to write". `crafter.md:139` and `:281` say "each other record of the work item's directory you corrected and left uncommitted", with no such qualifier, and the fix range does not change `crafter.md`. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/changelog.md:21` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2). The round ran six narrow files and no typecheck. The crafter's claims of a typecheck that exited 0 and of 11 narrow files with 148 cases were read as claims and not run again. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md` *Not verified* | the orchestrator, at the broad run |
| Whether the run on the real path at `e9c08e9c6`, which closed the *Done when* 1 row, still stands for the target. The fix ranges of rounds 5 and 6 change what the pass on a failure commits, and no run on the real path shows that commit. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/gaps.md:13` | the orchestrator |
| A pane's session that makes a pass itself corrects every file the rule "Before a fix pass hands back" names, `routing.md` among them (`role-bundle/skills/implement/fix-pass.md:159-171`). The chain command's `fix-pass` and `comments` now leave a `routing.md` that session left uncommitted. Whether that session commits such a correction itself is not stated (`role-bundle/skills/inspection/SKILL.md` *The fix pass*). | `apps/desktop/src/daemon/stage-commit.ts:81`, `apps/desktop/role-bundle/skills/inspection/SKILL.md:195-211` | the orchestrator |
| Whether a pass's own commits should be refused where they touch a record no pass writes, as `recordBuild` refuses a build's. Round 5 raised it, and it stands outside the fix diff. | `apps/desktop/src/daemon/build-stages.ts:499-502`, `apps/desktop/src/daemon/gate-failure-stages.ts:231-245` | the orchestrator, for a follow-up issue |
| `frame/questions.md` Q1 and Q2 stay `open` with their defaults, which the build follows. | `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/frame/questions.md` | the owner for Q1; the orchestrator for Q2 |

The round leaves finding 1 open. It is the chain's third finding and a `should`, so by `CLAUDE.md` *Review* it goes to a follow-up issue and is closed `deferred #<issue>`, and no fix pass is owed for it. After that, what comes due is the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts test/chain-prompts.test.ts test/gate-failure-pass.test.ts test/comment-stages.test.ts` in `apps/desktop` of `<clone>` at `10f2f701c` | exit 0: 6 files, 75 cases passed |
| A case `test_tmp_round6` added to `test/gate-failure-stages.test.ts` in `<clone>` through the `Edit` tool, which writes `<directory>/screenshots/night-dark-inbox.png` and calls `commitRecords` with `corrected`. Then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts -t "test_tmp_round6"` | exit 1: the commit after the call held no shot; the newest commit was the fixture's, with `<directory>/trail/gate-failures/failure-1.md` alone |
| Finding 1's filter written into `stage-commit.ts` of `<clone>` through the `Edit` tool, then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts test/build-stages.test.ts test/chain-command-comments.test.ts`, then restored | exit 0: 3 files, 28 cases passed, `test_tmp_round6` among them |
| `passWrites` widened to `inFolder(path, inside)` through the `Edit` tool in `<clone>`, then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts`, then restored | exit 1: 1 of 8 cases failed, the case at `:133` |
| `frame/` taken out of `passWrites` through the `Edit` tool in `<clone>`, then `node scripts/test-in-electron.mjs test/gate-failure-stages.test.ts`, then restored with the probe case | exit 1: the case at `:133` and `test_tmp_round6` failed |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; one `paired` line, read under `## Confirmations` |

`<root>` is the branch's worktree. `<clone>` is round 5's `git clone --no-local` of it in the work item's scratch folder, fetched and checked out at `10f2f701c`, with the worktree's `node_modules` folders that round copied in. Its `git status --porcelain` printed nothing after the breaks and the probe case were restored. `<directory>` is the test fixture's work item directory.
