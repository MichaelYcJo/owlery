# Design: a build stage reads the closing memo where the branch meets its base (#1638)

## Grounding

The tree as read at `6e422d784`, the work item's routing commit, whose parent is the tip of `origin/release/v0.13.0` on 2026-12-20. The fix this work carries was tried in round 3 of #1626, whose record `git show 3ae66377c:agentory/threads/1797695880-a-closing-memo-is-checked-where-it-is-written/trail/rounds/round-3.md` prints. `3ae66377c` is #1626's squash merge, which `origin/release/v0.12.0`, `origin/main` and `origin/release/v0.13.0` hold. `git diff --stat` between that round's target and `6e422d784` printed no change to `apps/desktop/src/daemon/build-stages.ts`, `stage-commit.ts`, `commit-reads.ts` or `apps/desktop/test/build-stages.test.ts` (executed).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/architecture.md` *Records are committed to the repository*, the paragraph opening "Owlery commits the record of a stage a crafter ran only where the work item's closing memo reads" | It states where a build's memo is read: "at the base the branch is read against, for a build". `## Rule changes` changes that clause in both editions. |
| `docs/architecture.md` *Overall layout*, as `CLAUDE.md` *Where the other rules stand* cites it for where a new subject's code stands | The work adds no subject. The change stays in `apps/desktop/src/daemon/build-stages.ts`, whose build stage reads the memo and the phase's start today (*Scope* items 1 to 3). |
| `docs/testing.md` *The runs of a work item* | The phase changes `apps/desktop/src/`, which the `test:app` entry of `Check inputs` in `agentory/config.json` selects. So its *Verified by* cell runs the built-app files once at its end, and runs each file of the layers `process`, `daemon`, `pty` and `app` it changes once more, slowed. |
| `docs/architecture.md` *Measure before building*, the item opening "A start of the app that an agent makes on a person's machine sets `OWLERY_BACKGROUND=1`" | The orchestrator's run of A7 starts the app built from the branch with that variable. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet opening "A run on the real path has a bound written before it starts" | The *Verified by* cell that gives A7 to the orchestrator states its bound, its stages and the limits outside the repository its time stands within. |

G1. **What produces the symptom** (read: `apps/desktop/src/daemon/build-stages.ts`, `apps/desktop/src/daemon/stage-commit.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/daemon-chain-run.ts`; executed: the probe of G2). In the daemon's chain the base that the standing gives a build stage is a branch's name. The daemon hands the standing the base that round 1's `target:` line takes, which is the base branch's name wherever the round block's grammar takes that name, and once round 1's record stands the standing takes the base that record names. The build stage hands that name to the memo's reader in `stage-commit.ts` as one of the commits the branch held, beside the head the stage started from. The reader checks each commit it is handed before the line from it to the worktree's head, and cuts the commit to seven characters in its sentence. So the base's tip is read first, and a name is cut as a hash. The same build stage hands the name on in two more places. It is the phase's start where no earlier phase closed and no commit of the plan alone stands, and the record commit's sentence cuts that start to seven characters. It is also the commit the prompt says the phase starts after. The producer stands in the repository and is what the issue asks to change, so the frame frames that change (`agents/framer.md` *A fix of a symptom is framed only after what produces the symptom is named*, its third item).

G2. **What the build stage says today with a base given by its name** (executed: `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/test_tmp_named_base.test.ts` in `<clone>/apps/desktop`, where `<clone>` is a `git clone --no-local` of the worktree at `6e422d784` made in the framer's scratch directory, with its dependencies installed by `pnpm install --frozen-lockfile`; exit 0, `Tests  2 passed (2)`; the probe printed what it read and asserted nothing). The probe gave the build stage and its record commit a standing whose base is the branch `release/v0.12.0`, cut at the commit before the frame's.

- With the base's tip holding the work item's `gaps.md` by a commit the branch had not merged, and the branch never holding one, the prompt's lines read "The head: `<head>`, against the base `release/v0.12.0`", "The phase starts after: `release/v0.12.0`", and "Owlery would not commit this stage's record as the worktree stands: the closing memo agentory/threads/1795388700-cleared-work/gaps.md was removed: the branch held it at release, and the worktree holds none; …". The record commit stopped with "the closing memo … was removed: the branch held it at release, and the worktree holds none; … Owlery commits the stage's record only once the memo reads".
- With a first phase whose stage made no commit and the same base, the record commit stopped with "the phase holds no commit of the build after release, where it starts".

G3. **Every place of the daemon's chain that reads a base given by its name, and how each reads it** (executed: `grep -rn "standing\.base\|\bbase\.named\|base\.reads\|base\.branch\|base\.commit"` over `apps/desktop/src` at `6e422d784`, and each use of `against` in the standing's read in `chain/standing.ts`; read: each function each printed line hands the value to). The list is built from what carries a base by its name, the first method of contract rule 12: the standing's base, which the standing's read sets from `against`, and the forms of the chain's base in `chain/standing.ts` that hold a name, the one round 1's target names, the one git reads and the branch. The chain base's commit is a commit, or none. A read is wrong for this class where it takes the base's tip as one commit that the branch holds, as a place to read a file the branch held, as a hash to name, or as a start of the branch's own commits. It is right where git reads the name as a range or an exclusion (`<base>..<head>`, `^<base>`, `<base>...<head>`), or through the commit the head last shared with it (`git merge-base`), since the branch's own line holds no commit the base's tip holds.

| Place | How it reads the base by its name | This work |
|---|---|---|
| `apps/desktop/src/daemon/build-stages.ts`, the memo's commits that the build stage's prompt and its record commit hand the memo's reader | the tip as a commit the branch held, read before its line and cut to seven characters (G1, G2) | changes it (*Scope* item 1) |
| `apps/desktop/src/daemon/build-stages.ts`, the phase's start where no earlier phase closed and no commit of the plan alone stands, which the record commit's sentence cuts | the name as a commit to name (G2) | changes it (*Scope* item 2) |
| `apps/desktop/src/daemon/build-stages.ts`, the commit the build prompt says a phase with no closed phase before it starts after | the name in the line that names the start's commit (G2), a line the bundle's `apps/desktop/role-bundle/agents/crafter.md` calls "the commit the phase starts after" | changes it (*Scope* item 3) |
| `apps/desktop/src/daemon/build-stages.ts`, the line of the phase's commits | `git log --first-parent <base>..<head>`, a range | keeps it |
| `apps/desktop/src/daemon/build-stages.ts` (the round's merges and changes, and the heavy runs since the fork), `stage-records.ts` (the commits after the inspection), `chain/standing.ts` (the changed paths, the merges after the last target, the line of the inspector's ruling), `gate-checks.ts` (the checks' values the branch changed) | through the commit the head last shared with the base | keeps it |
| `chain/standing.ts` (whether the branch built), `workflow-choice.ts`, `inspector-repository.ts`, `commit-reads.ts` (round 1's diff, the inspection's diff and the route judgment's diff) | a three-dot diff from the commit the two last shared | keeps it |
| `commit-reads.ts` (the inspection's lapse, the gate's input, the failed checks' input), `small-change.ts`, `commit-reads.ts` (the build's trailers and another work item's taken commits), `env-files.ts` through `pull-request-send.ts` | an exclusion `^<base>`, a range from the base, or the commit each shares with the base | keeps it |
| `chain/step.ts` and `stage-records.ts`, the `target:` line `<head> against <base>` | the name the round block's grammar takes, which the pull request check reads | keeps it: the form asks for the name |
| `stages-before-build.ts`, the frame's and the route judgment's prompts, and the build prompt's line "against the base" in `chain/prompts.ts` | the name, called the base | keeps it: the line names a base and claims no commit |
| `accepted-inspectors.ts`, the refusal of a module the list does not accept | the list of accepted inspectors in `config.json` at the base's tip, named as `<base> at <commit>` | keeps it: the list is the base's own, and its tip is the commit that list stands at |
| `chain/standing.ts`, why a chain has no base | whether the name names a commit, then the commit the two share | keeps it |

G4. **Where a build stage is run** (read: `apps/desktop/src/daemon/daemon-chain-run.ts`; executed: `grep -n "buildStage\|recordBuild"` over `apps/desktop/src/daemon/chain-command-*.ts` and `daemon-chain-*.ts`). The daemon's chain alone runs the build stage. The chain command hands no build. Each fix pass, comment pass and failure pass hands the memo's reader a commit for the place its pass started (`build-stages.ts`, `comment-stages.ts`, `gate-failure-stages.ts`), not the base.

G5. **A chain whose head shares no commit with its base does not reach a build's read** (read: `apps/desktop/src/daemon/chain/standing.ts`, `chain-start-refusal.ts`, `build-stages.ts`). The chain's start refuses a base that names a commit and shares none with the head. The build stage stops before the session where the head shares no commit with the name git reads the base at, when it reads the heavy runs since the fork. A base that names no commit is refused where the line of the phase's commits is read, before the memo is read.

G6. **The one shared commit is stable within a stage** (read: `apps/desktop/src/daemon/commit-reads.ts`, the shared commit's read, which runs `git merge-base`). The commit git names for the head the stage started from and the base is that head's newest ancestor the base holds. Where the base takes more commits during the stage, and none of them merged the branch, git names the same commit.

G7. **The cases and texts that state what the change touches** (executed at `6e422d784`: `git grep -n -F -e "starts after" -e "where it starts" -e "phase starts" HEAD -- apps/desktop/src apps/desktop/test docs apps/desktop/role-bundle`, and round 3's search `git grep -n -F -e "chain's base for" -e "at the chain's base" -e "base the branch is read against, for a build" -e "브랜치를 읽는 base에서" -e "for a build stage is the work item's base" -e "the base for a build" -e "the base for a phase" -e "since the chain's base" HEAD -- apps docs ':!*/trail/rounds/*'`). The case of `apps/desktop/test/chain-build.test.ts` that builds a phase again after a failed stage asserts the prompt's line "The phase starts after: `main`", on a daemon whose base is the branch `main`. The cases of `apps/desktop/test/build-stages.test.ts` hand the base as a commit, and those of `apps/desktop/test/chain-prompts.test.ts` hand the build prompt its start as written, so a commit the head holds reads as before there. The docstrings the searches printed in `build-stages.ts`, `stage-commit.ts` and `chain/prompts.ts` are named in *Scope* item 4, and the paragraph of `docs/architecture.md` and its Korean edition in `## Rule changes`. The title of the case of `build-stages.test.ts` that ends "from the commits since the chain's base (A4, A5)" holds as it stands: the commits it reads are the branch's commits after the base, whichever commit the line is read from. The bundle's `agents/crafter.md` already calls the prompt's line "the commit the phase starts after", and `apps/desktop/test/role-bundle-texts.test.ts` pins that text, which this work leaves as it stands. The other lines the searches printed state another subject's start. The searches are samples.

G8. **File sizes** (executed: `wc -l` at `6e422d784`; read: `scripts/file-sizes.mjs`). The guide is 800 lines and the limit 1000 under `apps/desktop/src` and `apps/desktop/test`. `daemon/build-stages.ts` holds 540 lines, `daemon/stage-commit.ts` 178, `daemon/chain/prompts.ts` 731, `test/build-stages.test.ts` 701 and `test/chain-build.test.ts` 168.

G9. **The policy root has no index, and asks no mechanism what it takes out** (executed: `ls docs`, which lists no `README.md`; `git grep -n -i -e "takes out in return" -e "catch record" -e "in return" HEAD -- docs CLAUDE.md`, which printed nothing; read: `agentory/config.json`, which names no `Policy root`). Each `file:` of `## Rule changes` is the document whose section states the rule.

## Scope

In:

1. **The memo's commits.** A build stage's prompt and its record commit read the closing memo at the head the stage started from and at the commit that head last shared with the chain's base, each before the line from it to the worktree's head, in place of the base's tip (A1, A2, A3). The reading of a fix pass, a comment pass and a failure pass does not change (G4).
2. **The phase's start.** Where no earlier phase closed and no commit of the plan alone stands, the phase's start is the commit the head the stage started from last shared with the base, and the record commit's sentence names it (A5).
3. **The prompt's start.** For a phase with no closed phase before it, the prompt's line "The phase starts after" names the same commit whole (A5). The case of `apps/desktop/test/chain-build.test.ts` of G7 asserts that commit in place of `main`.
4. **The texts that say where a build reads.** The docstrings in `apps/desktop/src/daemon/build-stages.ts` of the build stage, its record commit and the phase's commits, in `apps/desktop/src/daemon/stage-commit.ts` of the record commit and the memo's reader, and in `apps/desktop/src/daemon/chain/prompts.ts` of the build prompt, where each says the base or the chain's base for a build's memo or start, say the commit the head last shared with the base. `## Rule changes` changes the policy documents.
5. **The cases** of A1, A2, A3 and A5 in `apps/desktop/test/build-stages.test.ts`, with the base given by a branch's name, as round 3 of #1626 gave the first three.

The cases of an input, beyond the acceptance rows:

- **A base that moves during the stage.** Another work item's merge into the base between the prompt and the record commit leaves the shared commit as it was (G6), so the prompt and the record commit read the same commits.
- **A base given by a commit.** The chain command's `--base <commit>` and a daemon's work item with no base branch give a commit the head holds. The commit the two share is that commit, so the reading is the one of today (A4).
- **A head that shares no commit with the base.** No build stage reaches the read (G5). Where git names no shared commit, the stage reads the base as it is given, as today.
- **Interruption.** The change only reads, so an end of the daemon during the stage leaves what such an end leaves today.
- **An older build.** Nothing stored changes. A work item an older build began meets the new reading at its next build stage.

Out:

1. **The other reads of a base by its name** (G3). Each keeps its read, for the reason its row gives.
2. **The prompt's start for a phase whose start is a commit of the plan alone.** The prompt names the base, or after this work the shared commit, while the build stage reads the phase's commits after that commit of the plan. This was so before the work and is not the issue's (*What the daemon could do beyond the issue*).
3. **The fix pass, the comment pass and the failure pass**, which hand the memo's reader commits (G4).
4. **The memo's reader in `stage-commit.ts`.** It keeps its contract: it is handed commits.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A memo only the base's tip holds stops nothing | Given a build stage whose chain's base is a branch given by its name, whose tip holds the work item's `gaps.md` by a commit the branch has not merged, and whose branch never held one, when the stage's prompt is written and its record committed, then the prompt holds no line of the memo and the phase's record is committed. | a case of `apps/desktop/test/build-stages.test.ts` |
| A2. A removal is named at a commit of the branch | Given the base of A1, and a branch that held `gaps.md` at a commit of its own line and removed it by a later commit, when the next build stage's prompt is written and its record committed, then the prompt's line and the stop's sentence say "the branch held it at" the first seven characters of the newest commit of the branch's line that held the memo, and never the base's name. Nothing is committed and what the stage left stays. | a case of `apps/desktop/test/build-stages.test.ts`; A7 |
| A3. A removal before a merge of a moved base still stops | Given the base of A1 moved by another work item's commit, and a branch that removed its memo and then merged the moved base, when the next build stage runs, then it stops and names the removal at the branch's commit, as it does today. | a case of `apps/desktop/test/build-stages.test.ts` |
| A4. A base given by a commit reads as before | Given a build stage whose base is a commit the head holds, then each case of `apps/desktop/test/build-stages.test.ts` that hands the base as a commit passes as it stands. | the file's existing cases |
| A5. The phase's start is named as a commit | Given a first phase where no commit of the plan alone stands and a base given by its name, when the build stage's prompt is written, then its line "The phase starts after" names, whole, the commit the stage's head last shared with the base. When the stage's record commit finds no commit of the phase, its sentence reads "the phase holds no commit of the build after", that commit's first seven characters, then ", where it starts". | a case of `apps/desktop/test/build-stages.test.ts`; the case of `apps/desktop/test/chain-build.test.ts` of G7 |
| A6. A memo that stands in the worktree reads as before | Given a build stage whose worktree holds `gaps.md`, then the memo is read from the worktree and no commit is read, as today. | the existing cases of `apps/desktop/test/build-stages.test.ts` for a memo that reads and one that does not |
| A7. The daemon's build stage on the real path | Given the app built from the branch, its daemon with no window, and a scratch repository whose work item's base is a branch given by its name, whose tip holds the work item's `gaps.md` that the branch has not merged, and whose branch held `gaps.md` at its frame's commit and removed it by a later commit, when the daemon runs the build of phase 1 in a crafter session, then the prompt the daemon handed the session says the branch held the memo at the frame's commit by its first seven characters and says the phase starts after a commit, and no sentence of the stage names the base's name cut to seven characters. | the orchestrator's run of `frame/plan.md` *Phases* row 1 |

## User flow

The work changes no flow a user follows: a build stage stops or commits as it did, and only which commits it reads and the commit its sentences name change.

## Data & interfaces

The work has no handover. It has one phase, and what the crafter, the person and the window read of it is stated as the results of *User scenarios & acceptance*.

## Rule changes

- change
  file: docs/architecture.md
  section: Records are committed to the repository
  from: where the branch held a memo at the base the branch is read against, for a build,
  to: where the branch held a memo at the commit it last shared with the base it is read against, for a build,
- change
  file: docs/architecture.ko.md
  section: 기록은 저장소에 커밋합니다
  from: 빌드라면 브랜치를 읽는 base에서,
  to: 빌드라면 브랜치가 읽히는 base와 마지막으로 공유한 커밋에서,

## Removes

- nothing
  why: The work changes which commits a build stage hands the memo's reader and which commit it names as the phase's start, and takes out no code, case, record or rule. The case of `apps/desktop/test/chain-build.test.ts` of G7 asserts a commit in place of the base's name and holds the same line. Owlery's policy documents ask no mechanism what it takes out in return (G9).

## What the daemon could do beyond the issue

The daemon reads every work item's branch, its base and the merges between them, and each stage's prompt and stop.

- **Tell a base's name from a commit by type.** The chain carries a base's name and a commit in the same string type, so the compiler lets a name reach a function documented to take commits, as G1 found. Separate types for a commit and a base's name would refuse the next such call at the typecheck. That touches every reader of G3, so it is no part of this issue.
- **Name in the prompt the phase's start the daemon reads.** Where a commit of the plan alone stands, the build stage reads the phase's commits after it, while the prompt says the phase starts after the base (*Scope* out item 2). The prompt could name the start the daemon reads, so the crafter and the daemon read one start.
- **Read the commit the head shares with the base once for a stage.** The standing's read, the round stage, the inspection's records and the build stage each ask git for it again at one head. A field of the standing would give one answer to every reader.
- **See when the base takes a work item's own records.** The base's tip holds a work item's own `gaps.md` only where a cut part of that work item merged first. The daemon sees that merge, and could name it on the open work item's line, as the moment to merge the base.

Framed 2026-12-20 by framer, before the build.
