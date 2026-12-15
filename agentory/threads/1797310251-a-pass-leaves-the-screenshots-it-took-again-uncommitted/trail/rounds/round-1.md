# Review round 1: 1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted

```iadd
target: 0606b76ca against origin/release/v0.8.0
```

This is a finding round over the branch against `origin/release/v0.8.0` at `d4d4e1a75`. It read issue #1281 through `gh issue view 1281` and `routing.md`, then the diff of `fd8fc6af8` and `0606b76ca` with the code it calls. That code is `stage-commit.ts#commitRecords`, `commit-reads.ts#uncommittedPaths`, `chain/step.ts#inFolder`, `worktree-stands.ts#commitPaths`, `shot-links.ts` and `github.ts`'s composition of the screenshots' section. It also read the three recorders that give `corrected` (`build-stages.ts#recordFixPass`, `gate-failure-stages.ts#recordFailure`, `comment-stages.ts#recordComments`), the chain command's calls of two of them, the build's recorder `build-stages.ts#recordBuild`, the screenshot run's output folder (`apps/desktop/test/screenshots.ts`, `screenshots.test.ts`) and `role-bundle/agents/crafter.md`. Stage 2 then read `frame/plan.md`, whose *Judgments of the run* holds no row, `gaps.md` and `changelog.md` at the target. The work item has no `frame/design.md`, no `frame/questions.md`, no phase record and no earlier round (`Planning: none`). `agentory/parity.json` is not declared. The range holds no merge of the base.

Nothing was carried from an earlier round of this work item. Round 6 of #147's review, at `agentory/threads/1797232017-a-failed-broad-gate-stops-the-chain-for-a-person/trail/rounds/round-6.md`, was read for coordinates only: the class of stages that commit a crafter's pass's record. That class was listed again at the target (`## Probes`).

## Findings

### 1. The crafter's *Job* says the screenshot run writes the retaken shots into the work item's folder, but the run writes them elsewhere and the crafter's copy is a write the *Job* does not name

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/role-bundle/agents/crafter.md:35-38`, `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/changelog.md:11`
evidence: read `apps/desktop/role-bundle/agents/crafter.md:35-38`, `apps/desktop/test/screenshots.ts:42-56`, `apps/desktop/test/screenshots.test.ts:254-268`, `apps/desktop/package.json:38`, `agentory/config.json:10`, `.gitignore:163`, `docs/design.md:564`; executed `git grep -n -F "written by that run" 0606b76ca -- apps docs agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted`
```

Why it matters: `crafter.md` *Job* lists every write the crafter makes, and ends with "A write not named here is a write you do not make" (`crafter.md:38`). The diff adds one sentence for the shots just above that line (`:35-37`). It says the shots a screenshot run takes again "are written by that run". That is not what the run does.

The run is `pnpm --filter @owlery/desktop run screenshots` (`agentory/config.json:10`, `apps/desktop/package.json:38`). It writes into `apps/desktop/screenshots/<the run's start>/`, which git ignores (`.gitignore:163`), or into the folder `OWLERY_SCREENSHOT_DIR` names (`screenshots.ts:47-56`). It never writes into the work item's `screenshots/` folder by itself. A retaken shot reaches that folder in only two ways:

- the crafter copies the new shot of a view over the committed file, a write the *Job* does not name;
- the run is pointed at the folder through `OWLERY_SCREENSHOT_DIR`, and then it writes a file for every view, in each appearance of each theme asked for (`screenshots.ts:42-45`, `screenshots.test.ts:255-268`).

So a crafter that holds to the *Job* as written has two readings, and each one breaks the behaviour the issue asks for:

- It does not make the copy, because the *Job* says the run writes the shot. The pass then leaves the committed shot unchanged, and the pull request links the shot from before the fix. That is the defect #1281 fixes.
- It points the run at the folder. The folder then holds a shot of every view, and the pass commits all of them (`stage-commit.ts:83-84`). `docs/design.md:564` asks for a shot of each view the change touched, not every view.

The search for the sentence's words printed only `crafter.md:36`. That search is a sample under contract rules 12 and 19. The changelog's `### Process changes` row (`changelog.md:11`) describes the *Job* sentence and has to follow the fix.

```markdown
The shots of the work item's `screenshots/` folder are yours to replace
where a screenshot run you owe draws again a view whose shot the work item
commits: copy that view's new file from the folder the run wrote into over
the committed one, and copy in no other view. In a fix pass, a pass on a
failed check or a batch of line comments, Owlery commits them with the
pass's record.
A write not named here is a write you do not make.
```

The fix also rewrites the `### Process changes` row of `changelog.md:11`. That row should say that the *Job* names the copy of a retaken shot as the crafter's write, and that Owlery commits the copy with the pass's record.

```iadd
verdict: fixed de4760825
```

## Confirmations

What matched: whether the change does what the issue's first *Done when* line asks. `passWrites` now also takes each uncommitted file under `<directory>/screenshots/` (`stage-commit.ts:83`). Each pass has a case that writes a shot after the fix and finds it in the pass's record commit, with nothing left uncommitted:

- the fix pass of a round: `build-stages.test.ts:390-395`;
- the pass on a failed check: `gate-failure-stages.test.ts:133-141`;
- the batch of line comments: `comment-stages.test.ts:124-135`.

All three passed at the target (executed, `## Probes`).

What matched: whether the change reaches every path a pass takes. Executed: `git grep -n "commitRecords(" -- apps/desktop/src` lists 13 calls. Read: only the three recorders above give `corrected` (`build-stages.ts:514`, `gate-failure-stages.ts:255`, `comment-stages.ts:136`). The generic `daemon-chain-stage.ts#chainCommit` cannot give it, because its `stage` type leaves `corrected` out (`daemon-chain-stage.ts:122-124`). In a pane, the chain command's `fix-pass` and `comments` call the same recorders (`chain-command-stages.ts:449`, `chain-command-comments.ts:39`). The chain command hands no failure pass (`crafter.md:290-291`). The build's recorder already commits every loose file of the directory (`build-stages.ts:304-320`).

What matched: whether `inFolder(path, <directory>/screenshots)` takes only the folder's files. `inFolder` takes the path itself or a path under it followed by `/` (`chain/step.ts:301-304`). So a sibling such as `screenshots-draft/` stays out, and the case at `gate-failure-stages.test.ts:133-141` holds that. `uncommittedPaths` lists single files, because it runs `git status` with `--untracked-files=all` (`commit-reads.ts:136`). So no folder is staged whole, and a file git ignores is never listed. `.DS_Store` is ignored in this repository (`.gitignore:164`). The filter also takes a new shot and a shot an earlier stage left, not only a shot taken "again". The body then links each of them, which is the build's behaviour too (read).

What matched, read and not shown end to end: whether the pull request body then links the shot the pass took, the issue's second *Done when* line. The daemon writes the screenshots' section from the files under the work item's `screenshots/` at the head commit, each linked at that commit (`github.ts:537`, `shot-links.ts#shotsSection`, `shot-links.ts#shotFiles`). The chain command's `body` writes the same section (`chain-command-stages.ts:596-603`). Before a body is sent, the count refuses a link whose commit does not hold the file as the head holds it (`shot-links.ts#unlinkedShots`). Once the pass commits the shot, any body composed at that head or later links the new file. `shot-links-stage.test.ts:52` holds the link at the head. No case runs a pass and then composes a body, and the closing memo gives the run on the real path to the orchestrator (`gaps.md:11`). `agentic pr-body` composes this repository's own bodies from `gaps.md` *Not done*. It is outside the daemon's chain the issue names.

What matched: whether what worked before still works. Executed: the five test files the diff changes passed 69 cases at the target. Read: records that no pass writes, and any path outside the directory, stay uncommitted (`gate-failure-stages.test.ts:143-151`). A change outside the directory is still refused by `noChangeOutside` before each pass's commit.

What matched: whether the tests protect the change. The diff splits no module. It removes, moves and narrows no case. It widens the case at `gate-failure-stages.test.ts:143`, and it replaces the pinned prompt sentences in `chain-prompts.test.ts:319` and `:359` and `gate-failure-pass.test.ts:68` with the new ones. So it touches no seam a break is owed for. The crafter claims `agentic red` turned 4 cases red and a mutation run gave 2 of 2. Each of the three per-pass cases asserts the shot's path in the record commit and an empty status, so each fails where the `screenshots/` clause is absent (read, not run again). The name of the case at `gate-failure-stages.test.ts:143` still lists `gaps.md`, `changelog.md` and the frame's files only, though the case now also pins a shot. That gap is in a name alone, and no finding is opened for it.

What matched: whether each sentence that names what a pass commits is now true. The three prompts (`chain/prompts.ts:261`, `gate-failure-stages.ts:159`, `chain/comments-prompt.ts:65`), `crafter.md` step 9 (`:139-144`), the failure rule (`:284-286`), and the docstrings of `commitRecords`, `recordFixPass`, `recordFailure`, `recordComments` and `failurePrompt` each name the shots with the records. `docs/architecture.md:356` says a pass's record is committed and names no set. The one sentence that does not hold is finding 1.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` printed one line: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.8.0." No file is owed a line.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed nothing and exited 0. No case is owed a line.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate at the target: the whole suite, the repository's lint and the typecheck. The suite is `unverified` (contract rule 2), and the closing memo labels it so. The round ran five narrow files and no typecheck. The crafter's claims that the typecheck passed and that the narrow files passed were read as claims. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/gaps.md:12` | the orchestrator, at the broad run |
| A real chain in which a pass takes a shot again and the pull request body then links the new file. This is the issue's second *Done when* line, on the real path. | `agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted/gaps.md:11` | the orchestrator |

The round leaves finding 1 open. Once a fix pass closes it, a verifying round reads the fix. After that come the orchestrator's runs on the real path, then its broad run, then the inspector's spawn.

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/build-stages.test.ts test/gate-failure-stages.test.ts test/comment-stages.test.ts test/chain-prompts.test.ts test/gate-failure-pass.test.ts` in `<root>/apps/desktop` at `0606b76ca` | exit 0: 5 files, 69 cases passed |
| `git grep -n "commitRecords(" -- apps/desktop/src` in `<root>` | 13 calls; three give `corrected: true`, at `build-stages.ts:514`, `comment-stages.ts:136` and `gate-failure-stages.ts:255` |
| `git grep -n -F "written by that run" 0606b76ca -- apps docs agentory/threads/1797310251-a-pass-leaves-the-screenshots-it-took-again-uncommitted` in `<root>` | one line, `apps/desktop/role-bundle/agents/crafter.md:36` |
| `git check-ignore -v apps/desktop/screenshots/x/y.png` and `git check-ignore -v agentory/threads/x/screenshots/.DS_Store` in `<root>` | `.gitignore:163` and `.gitignore:164` |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` in `<root>` | exit 0; one line, quoted under `## Confirmations` |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` in `<root>` | exit 0; printed nothing |
