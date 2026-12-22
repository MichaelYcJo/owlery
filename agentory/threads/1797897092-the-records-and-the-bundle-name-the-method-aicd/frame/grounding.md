# Grounding: 1797897092-the-records-and-the-bundle-name-the-method-aicd

## Policy clauses

| Policy clause | What it fixes for this work |
|---|---|
| `docs/aicd.md` *The root and its configuration* | Either line is the marker, and the daemon, the chain command and the check read both. So the move of H1 changes no reader, and Owlery rewrites no root that stands, so this repository's root moves by this work's own commit. |
| `docs/aicd.md`, its rows on a commit written under the method's earlier name | No commit is rewritten, so every key and every block opener stays read. This fixes what stays of the old name. |
| `apps/desktop/role-bundle/README.md` *Where the files come from* | The bundle takes a change only as a work item weighs it for the daemon's code, a prompt the daemon writes or a role's definition, and copies none. H3 is fitted for that reason. |
| `docs/architecture.md`, the paragraph that opens **Each text of the role bundle that was taken from AgenticSeal records the AgenticSeal release** | A commit is weighed once taken, filed as an issue or left with its grounds, and a text's release moves only by a work item that weighs every commit listed for it. This fixes that `taken.json` does not change here. |
| `docs/testing.md` *The runs of a work item*, the paragraph on the files a gate skipped whole | A file the gate skips runs only under its script, so a passing gate says nothing of `apps/desktop/test/role-session.test.ts`. The memo's row on S3 stays open until its script ran. |

## Facts

**The condition of issue #1522.** The harness's registry of installed plugins, where this frame was drawn, holds one entry for the plugin: release 0.67.0, installed for the user and not for one project, last updated 2026-12-21 at 21:10 UTC. The framer's own session loaded its rules from 0.67.0. The older releases in the plugin cache are named by no entry of the registry, so no new session loads one. The issue's comment, written that day, says the sessions ran 0.66.0 then. A session opened before the update keeps the release it loaded. unverified: which release each open session or another machine runs, which the person answers (Q1).

**Which release of the plugin reads the AICD line** (executed). The reader of each release was run on a repository whose root opens with the AICD line, through `git archive v<X> lib` and a probe that calls `optin.home_at`:

| Reader | The AICD line | The IADD line |
|---|---|---|
| The plugin 0.42.1, 0.58.2, 0.61.1 and 0.62.0 | no root | the root |
| The plugin 0.63.0, 0.66.0 and 0.67.0 | the root | the root |
| Owlery's `pr-check/` at `v0.10.1` | no root | the root |
| Owlery's `pr-check/` at `v0.10.2`, at `v0.16.0` and at the commit read | the root | the root |

`62cfc36e`, first in 0.62.0, taught the plugin the block opener and the trailer, and `d6d098fb`, first in 0.63.0, the root's line (`git tag --contains`, executed). So 0.62.0 does not read the new line, and the issue's bound of 0.63.0 is right.

**What a session on an older release meets** (executed). `agentic mode` was run in a clone of the tree whose root opens with the AICD line. The plugin at 0.61.1 and at 0.62.0 says "no agentory/ here", names the tree's place and the place under the git directory, says that the first session asks which one and creates it, and exits 1. The plugin at 0.67.0 says "folder: shared agentory/" and exits 0. The repository's git directory holds no `agentory/` and no opt-out file at the read (executed, `ls`).

**What an older Owlery app meets.** At `v0.10.1`, `apps/desktop/src/daemon/records-place.ts` compares the root's first line with the IADD line alone, and takes an `agentory/` that opens otherwise for the project's own. From `v0.10.2` on it compares with both lines (#1504).

**What the pull request check and the workflows read.** `.github/workflows/owlery-inspection.yml` checks out the pull request's head and fetches the check at the tag of the version it names, or, where no such tag stands, at `release/next`. The version it names at the commit read is a marker with no tag, so the check that judges this work is the integration branch's, which reads both lines. The check takes the root's name from the head's tree, and from the merge base only where the head holds no root. A probe committed the AICD line in a clone over the commit read and called the check's own reader on both commits: each gives `agentory` (executed). The files `check.yml`, `package.yml` and `rerun-unstarted.yml` of `.github/workflows/` name no `agentory` (executed, `grep -n agentory`).

**What produces the symptom of issue #1632.** Release 0.10.1 moved the keys Owlery writes to AICD (`1e8e08d75`, #1468). `apps/desktop/test/role-session.test.ts` was not changed with them, and no gate runs the file, since each of its cases runs only under a script of its own. `apps/desktop/src/daemon/build-stages.ts` writes the phase's commit with `BUILT_BY_TRAILER`, and the crafter case reads `IADD-Built-By`, so it reads an empty builder. `apps/desktop/test/chain-build.test.ts` holds, at every whole gate, that a phase's commit carries `AICD-Built-By`.

**The defect's class.** `git grep -n 'IADD-\(Routing\|Built-By\)' -- apps/desktop/test` (executed) lists each place of the suite that spells an earlier trailer. Two of them expect that spelling of a commit Owlery wrote: the crafter case, and the framer case of the same file, which expects `IADD-Routing` of the commit that `apps/desktop/src/daemon/stages-before-build.ts` writes with `ROUTING_TRAILER`. The others make a commit or read one that the case itself made. The hand-run files beside it, `apps/desktop/test/role-session-*.test.ts`, spell no earlier trailer.

**Which occurrences stay.** `git grep -c -i iadd -- ':!agentory/threads'` names 100 files (executed). The lines under `agentory/README.md`, `apps/desktop/role-bundle/`, `apps/desktop/src/`, `pr-check/`, `scripts/` and `docs/` were read, and the suite's were read as a list of matches. *Scope* items 1 to 3 name each that moves. The rest falls in three kinds:

- *A reader, or the text that says what it reads.* Records, commits and roots already written hold the old spelling and are not rewritten. These are `apps/desktop/src/`, `pr-check/`, `scripts/gate-course.mjs`, `scripts/gate-record.mjs` and the rules of `docs/aicd.md`. Of the bundle, `docs/forms/the-round-record.md` and `skills/code-review/SKILL.md` say that a reader takes `iadd`, and `skills/core/SKILL.md` gives both lines of a root.
- *A fixture of such a reader.* The files of `apps/desktop/test/` that write a record, a commit or a root in the old spelling hold that it is still read.
- *History.* `docs/roadmap.md` and `docs/architecture.md` say what a release did or read. `apps/desktop/role-bundle/skills/inspection/SKILL.md` names the form Owlery read before the rename to IADD, which is the form of `seal/`, so the AICD name there would be false.

**The weighing of `62cfc36e`** (AgenticSeal#2018, the readers take both spellings), for the bundle and the daemon. This paragraph and the next are where a later work item finds the weighing.

| Part | Weighed |
|---|---|
| The two block openers in `docs/forms/the-round-record.md`, and the readers of a block and of the trailer | Already taken by #1456 and #1468. The daemon and `pr-check/` read each spelling, and the bundle's form says so. |
| The rule of `skills/core/SKILL.md` that a script holds a gate on a line in a spelling its form gives, a second only across a rename | **Taken, fitted**, as H3. The bundle still says that a form gives one spelling and that no script carries a list of spellings, which the readers of the round record's block contradict. The plugin allows a second spelling. Owlery's trailer has three, since it was renamed twice, so H3 allows one for each name the records were written under. |
| The settle's texts and scripts, and the templates of a repository's setup | Left. The bundle holds none of them. |

**The weighing of `d6d098fb`** (AgenticSeal#2022, the writers and the texts say AICD), for each text of the bundle whose source it changed:

| Text of the bundle | Weighed |
|---|---|
| `agents/inspector.md`, `docs/forms/the-inspection.md`, `skills/implement/fix-pass.md`, `skills/writing-style/SKILL.md`, `templates/records/sdd-inspection.md`, `templates/records/sdd-round.md` | Already taken by #1468: each block they show or name opens with `aicd`, and none holds the old name. |
| `docs/forms/the-round-record.md`, `skills/code-review/SKILL.md` | Already taken by #1468. A record is written with `aicd`, and each keeps the one sentence on what a reader still takes. The plugin dropped it from the second text. The bundle keeps it there, because a proofer's rules file holds that text and not the form. |
| `skills/agent-contract/SKILL.md`, `skills/core/SKILL.md` | The method's name is already taken by #1468. That a root opens with one of two lines is already taken, fitted, by #1504: the core gives both lines, and a case of `apps/desktop/test/role-bundle-texts.test.ts` holds them. |
| `skills/implement/SKILL.md` | Already taken, fitted: it cites the core's paragraph for the marker and spells no line. |
| The hook's header, `lib/`, the setup's templates, the evals and the plugin's own documents | Left. The bundle holds none of them, and Owlery's setup already writes the AICD line (#1480). |

Nothing of either commit is filed as an issue.

**Which texts' release can move.** `node scripts/agenticseal-changes.mjs --repo <clone> --to 0.67.0`, `<clone>` being a clone of AgenticSeal at `v0.67.0`, listed the commits for each text of `apps/desktop/role-bundle/taken.json` (executed). They were set against the commits the issues of the release name and against issue #1469's comment of 2026-12-21 on what is left for a later release, both read on 2026-12-22. `615ab9af` and `c6ce8f4f` count as weighed by #1793 and #1795, whose frames file them as #1798 and #1796.

| Text | Can it move to 0.67.0 | What it still waits for |
|---|---|---|
| `templates/records/sdd-inspection.md` | Yes, once #1793 has weighed `952dcb9b` | Its other commit, `d6d098fb`, is weighed above. #1793 moves it |
| `skills/core/SKILL.md` | Yes, once #1793 and #1795 have weighed `615ab9af`, `952dcb9b` and `7255c0c2` | Its two other commits are weighed above. The work item that weighs the last moves it |
| `templates/records/sdd-gaps.md` | Yes, by #1792 | `51f87be4`, `671b0812` |
| `skills/code-review/when-a-case-acts.md` | Yes, by #1793 | `4234ce51` |
| `templates/records/sdd-phase.md`, `templates/records/sdd-questions.md` | Yes, at any time: no commit is listed. This work leaves both, since neither commit it weighs reached them | nothing |
| `templates/records/sdd-round.md` | No | `49dd3153`, left on #1469 |
| `skills/writing-style/SKILL.md` | No | `89b1f425`, `49dd3153`, left on #1469 |
| `agents/crafter.md`, `skills/implement/SKILL.md` | No | `c2520eb8`, `ff512846`, `55acff59`, `81b34164`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `agents/framer.md` | No | `ff512846`, `55acff59`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `agents/inspector.md` | No | `55acff59`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `agents/proofer.md` | No | `c2520eb8`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `docs/forms/the-inspection.md` | No | `ead72190`, `55acff59`, `81b34164`, `43f758e6`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `docs/forms/the-round-record.md` | No | `ff512846`, `ead72190`, `49dd3153`, left on #1469 |
| `docs/forms/the-rule-changes.md` | No | `c2520eb8`, `49dd3153`, left on #1469 |
| `skills/agent-contract/SKILL.md` | No | `ba42b36e`, `49dd3153`, left on #1469 |
| `skills/code-review/SKILL.md` | No | `fc2cfed0`, `49dd3153`, left on #1469 |
| `skills/implement/fix-pass.md` | No | `c2520eb8`, `ff512846`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `skills/implement/framing.md` | No | `c2520eb8`, `ff512846`, `ead72190`, `fc2cfed0`, `49dd3153`, left on #1469 |
| `skills/verify/SKILL.md` | No | `fc2cfed0`, `89b1f425`, `49dd3153`, left on #1469 |
| `templates/records/sdd-design.md` | No | `55acff59`, `49dd3153`, left on #1469 |
| `templates/records/sdd-plan.md` | No | `5e4bceb2`, `fc2cfed0`, `49dd3153`, left on #1469 |

**Who has taken a run that starts role sessions.** In release 0.16.0 the plan of `1797778103-a-merge-git-cannot-finish-goes-to-the-crafter`, read at `32aefd307`, gave `role:run:merge` to the orchestrator before the broad gate, because it spawns agents, and that work item's `gaps.md` closed the row on the orchestrator's run. `docs/testing.md` gives such a run to nobody by name. `docs/architecture.md` *Measure before building* keeps for a person what rests on the Dock, the focus, the pointer or the screen, and `role:run:crafter` starts no window.

**What a check of the tree holds the phase to.** `scripts/file-sizes.mjs` refuses a file of `apps/desktop/test/` past 1,000 lines. `apps/desktop/test/role-session.test.ts` holds 872 lines at the commit read (executed, `wc -l`), past the guide of 800, so the notice of files past their guide names it where the phase adds a line.

**No case pins the sentences H3 replaces.** `git grep -n 'spelling the form gives\|carries a list' -- apps/desktop/test docs` prints no line (executed), and both phrases stand in the core, the first broken over two lines there.

## Alternatives dropped

| Approach | Failure scenario | Why dropped |
|---|---|---|
| Keep the IADD line in this repository's root | The process's own repository names the method by the name it gave up, and the case that holds it stays pinned to a wait that is over | Both lines read alike from 0.63.0 on, and the condition the wait rested on holds (Q1) |
| Copy the plugin's 0.67.0 paragraph on the marker into `agentory/README.md` | The paragraph says `lib/optin.py#MARKER` holds the file's line. That constant holds the IADD line, so the sentence is false below the AICD line | The plugin's template still opens with the IADD line, and its paragraph is written for that |
| Hold this repository's root to the constant `MARKER`, the line Owlery writes | A later change of the written line fails this case until the root moves too, though sessions on an older plugin could not read it yet | The wait of #1522 was that situation. A literal of its own lets the two move apart |
| Read the builder in the crafter case under each key of `BUILT_BY_TRAILERS_READ` | A build that wrote the old key again would pass | The case holds what Owlery writes, and the issue names `BUILT_BY_TRAILER` |
| Leave the framer case's old trailer for an issue of its own | The next person who runs `role:run:framer` pays for a framer's session and reads a failure of the same cause | The same cause in the same file, answered by one line |
| Take the plugin's words of the core's rule as they stand, a second spelling only across a rename | A reader of the rule finds Owlery's trailer, read in three spellings, in breach of it | H3 names one spelling for each name the records were written under |
| Leave the core's rule | A role judges the readers of `iadd` by a rule that forbids a list of spellings | The bundle's core then contradicts its own round record form |
| Sweep the old name from comments and fixtures | A fixture that no longer holds the old spelling leaves its reader with no case | Neither issue asks for it, and each such place is true as it stands |
| Move `templates/records/sdd-phase.md` and `templates/records/sdd-questions.md` to 0.67.0 here | None found | This work's two commits did not reach them, and the work stays as small as its issues |
| The person takes the run of `role:run:crafter` | The work waits on a person for a run that shows nothing only a person can see | Release 0.16.0 gave runs of that kind to the orchestrator |
