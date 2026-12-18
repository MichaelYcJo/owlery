# Design: #1371, a run on the real path waits on checks that can no longer all pass

## Grounding

The tree as read at `d0c815568`.

| Policy clause | What it fixes for this work |
|---|---|
| `CLAUDE.md` *Framing and research*, the bullet that opens **A framer that sets a number in a frame from runs names the limits outside the repository that bound it** | H2 asks each frame for its run's bound together with the limits outside the repository that bound the run's time. Phase 1's own run states its bound the same way. |
| `CLAUDE.md` *Framing and research*, the bullet that opens **Each framer's spawn prompt asks it to name, before it frames a fix of a symptom, what produces that symptom** | G1 to G5 name what produced the idle wait before any fix is weighed. |
| `CLAUDE.md` *Work items across sessions and machines*, the bullet that opens **A unit of work stays small enough to finish, check and merge** | One phase, which one crafter spawn closes. |
| `docs/architecture.md` *Overall layout*, the bullet that opens **Each subject of the code stands in a module of its own** | *Scope* item 1 places the wait in a file of its own. |
| `docs/architecture.md` *Code runs the order, the orchestrator judges* | The daemon is meant to wait on CI in place of the plugin's command. The command of *Scope* item 1 is the orchestrator's tool until the daemon takes runs on the real path, and the daemon's own wait is left as it stands (G6). |
| `docs/testing.md` *The layers*, *Waits* and *The runs of a work item* | The commands of phase 1's *Verified by* cell. The rules for a case that runs the command and bounds a clock reading. |

What produced the symptom, and what the plan stands on:

- **G1** (executed, 2026-12-18). The probe pull request of #72's run is #1367. `gh pr view 1367 --json state,headRefOid,statusCheckRollup` gives a closed pull request whose head is the commit `gh pr view 1367 --json headRefOid` names. Of that head's checks, `records` concluded `FAILURE` at 11:11:46Z, 13 s after it started. `inspection` concluded `FAILURE` at 11:12:32Z. Every check had concluded by 11:12:34Z. A wait that ended at the first failed check would have ended within the first minute of the head's checks. The issue reports that the run's wait sat for 1 h 40 min.
- **G2** (read: the issue's account, not read in any record). The run's wait ended only when every check passed, and the run had no bound. The loop the run's agent typed stood in its scratch folder, and no record of the repository holds it. Nobody needs to answer this further: G3 and G4 show why the run had to write its own wait.
- **G3** (executed: `git grep -n -E "pr-wait|pr checks|--watch|run watch" -- ':!agentory/threads'` and `ls scripts apps/desktop/scripts`, at `d0c815568`). No command of the repository waits on a pull request's checks. The grep prints only the rows of `docs/architecture.md` that name the plugin's `seal pr-wait`, and lines that are about other things.
- **G4** (executed: `git grep -n -i "real path" -- CLAUDE.md docs`, at `d0c815568`). No rule of the repository gives a run on the real path a bound. The only lines are release notes in `docs/roadmap.md`. Since release 0.10.0 some frames gave an orchestrator's run a time, as #1257's plan did ("within 40 minutes", `frame/plan.md` of `agentory/threads/1797457426-usage-window-forecast` at `bb4dc1678`, read). No rule asks for that time, and nothing ends a run when the time comes.
- **G5** (read: the docstring of the plugin's `skills/code-review/scripts/pr_wait.py`, AgenticSeal 0.61.1). `agentic pr-wait` waits on the checks of the checkout's own HEAD. It waits until no check is pending, so that every bad check is named at once. After the first check is listed, no time limit applies. It reads `gh`'s `bucket` and keeps no table of states of its own.
- **G6** (read: `apps/desktop/src/daemon/pull-request-checks.ts`, `apps/desktop/src/shared/line-state.ts`, `apps/desktop/src/renderer/view/line.ts`). The daemon's watch of a work item's pull request already reads the checks as `failed` as soon as one check failed, even while others are pending. The line then names that check. Done when 2 asks nothing new of the daemon.
- **G7** (read: `apps/desktop/role-bundle/skills/implement/framing.md`, the paragraph that opens **A phase is verified by its suites, and each promise by a run on the real path**). Owlery's own chain gives the person each run on the real path that starts an agent, as a `leaves:` step. The daemon takes no such run, so today the orchestrator of this repository is the party that takes one, under the AgenticSeal plugin.
- **G8** (executed: `gh pr checks --help`, gh 2.92.0). `--json` gives a `bucket` field with one of `pass`, `fail`, `pending`, `skipping` and `cancel`. `--watch --fail-fast` ends at the first failure, and `--watch` takes no time limit. `gh pr checks 1367` exits 1 without `--json` and exits 0 with `--json`, both for the same failed checks. `which timeout` found the command only under a package manager's folder, not among macOS's own commands. Read in G5's docstring: `gh pr checks` lists the checks of the pull request's head as it stands at each read.
- **G9** (executed: `gh pr view 1367 --json statusCheckRollup` against `gh pr checks 1367 --json name,workflow,bucket,state,completedAt`). The rollup holds two runs of `records`. `gh pr checks` lists one of them, the newer. So gh's own list already keeps only the newest run of a check.
- **G10** (executed: `gh pr checks 329 --json name,bucket`, and `gh pr list --state all --limit 400 --json number,statusCheckRollup`). Pull request #329 is closed, and its head lists no check. On it `gh pr checks` exits 1 with `no checks reported on the '<branch>' branch`, and `gh pr view` gives an empty rollup.
- **G11** (executed: `gh api rate_limit`). The token's limits are 5000 requests an hour for the REST API and 5000 for GraphQL. These are limits outside the repository, and they bound how often a wait can read.
- **G12** (read: `apps/desktop/test/rerun-unstarted.test.ts` and `.github/scripts/rerun-unstarted.mjs`). Structural assumption: a command at the repository's top that imports only Node's modules and calls `gh` from the PATH can be held by cases that run it as a process, with a stand-in `gh` first on its PATH.
- **G13** (read: `043e1e480`, the squash of #1193). Structural assumption: a work item of this repository has added a command of its own and one `CLAUDE.md` bullet that names it, in one pull request.
- **G14** (read: `scripts/file-sizes.mjs`, `scripts/documents-check.mjs`). The size check counts the files under `apps/desktop/src` and `apps/desktop/test` alone. The documents' check reads `README.md` and `docs/*.md`, and not `CLAUDE.md`. No check of the tree limits a file at the repository's `scripts/` folder.

## Scope

In:

1. A command `scripts/checks-wait.mjs`, a module of its own, whose subject is one wait: on one pull request's checks at one commit, until one of the ends H1 states. It imports only Node's own modules and calls `gh` from the PATH. Rows W1 to W12.
2. One bullet of `CLAUDE.md` that states the rule of H2. Row W13.

Out:

- The plugin's `agentic pr-wait`, which is AgenticSeal's to change (G5).
- The daemon's watch of a work item's pull request, which already ends its wait at the first failed check (G6).
- A cancelled check whose job no runner took, which this repository reruns. That is #1079's subject in this release, and *Overlap with the release* in `frame/plan.md` holds the order. Here a `cancel` ends the wait as W2 states.
- A run on the real path that starts from records the suite seeds, and which stages it takes for real. That is #1372, in `backlog: ideas`. H2 gives #1372's estimate of the run's time a place, the cell's bound.
- The daemon taking a run on the real path itself (*What the daemon could do beyond the issue*).
- Owlery's role bundle. Its chain gives each run that starts an agent to the person (G7), so no wait of the daemon's chain needs H2.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| W1. One check fails while others run | Given a pull request whose head is the commit named, one check in `fail` and the others `pending`, and a bound an hour away. When the wait reads it. Then it ends at that read with exit 1, and its first line names the check that failed, by its workflow and its name, with its link. It waits neither for the pending checks nor for the bound. | A case (the issue's third *Done when*); the build's run on the real path on #1367 (phase 1) |
| W2. A check is cancelled | Given a check in `cancel` and none in `fail`. Then the wait ends with exit 1, and its first line names that check as cancelled. | A case |
| W3. Every check passes | Given at least one check listed, and every check in `pass` or `skipping`. Then the wait ends with exit 0. | A case |
| W4. A check is still running at the bound | Given a check that stays `pending`. When the time `--until` names comes. Then the wait ends at that time with exit 3, and lists each check of its last read with its bucket. A `gh` call still out at that time ends with the wait. | A case |
| W5. No check is listed yet | Given a head on which gh lists no check, as right after a push or on #329 (G10). Then the wait reads again and does not end at exit 2. Where the bound comes first, it ends with exit 3 and says that no check was listed on the commit. | A case; the orchestrator's run on #329 (phase 1) |
| W6. The head moves | Given a pull request whose head is not the commit named, at the first read or at a later one. Then the wait ends with exit 4 and names both commits. No check of the newer head is read as a check of the commit named. | A case |
| W7. A check ran again | Given a check whose older run failed and whose newer run passed or is pending, as gh lists the newest run alone (G9). Then the older failure does not end the wait. | A case |
| W8. The bound has passed at the start | Given a `--until` already past. Then the wait reads once. It ends as that read decides, or with exit 3 where the read decides nothing. | A case |
| W9. Two ends in one read | Given one read whose head is not the commit named and which also lists a failed check: the wait ends with exit 4. Given one read with a failed check and pending checks: it ends with exit 1. | A case |
| W10. The wait cannot ask | Given unusable arguments, a missing or unreadable `--until`, no `gh`, a `gh` call that fails other than gh's answer for a head with no check, an answer that does not read, or a bucket outside the five of G8. Then the wait ends with exit 2 and names which. | Cases |
| W11. A pull request of another repository | Given `--repo <owner>/<name>`. Then each `gh` call names that repository. | A case |
| W12. Two waits at once, and a wait that is stopped | Given two waits on one pull request at the same time, or a wait ended by a signal. Then nothing is left behind, because the command writes no file and holds no lock. | Read by the round: the command's code writes no file |
| W13. A run on the real path ends at its bound | Given a frame whose *Verified by* cell gives a run on the real path to the orchestrator, with the run's bound in minutes. When the orchestrator takes the run. Then the orchestrator sets the run's end from its start and the bound. Each wait of the run on checks ends at the first failed check or at that end. The row of `gaps.md` the orchestrator closes for the run says what the run read, and that it ended at its bound where it did. | The orchestrator's run of phase 1 (the issue's first *Done when*) |

## User flow

The work changes no flow a user of Owlery follows: the command and the rule are tools of the session that runs this repository's work items.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The command `node scripts/checks-wait.mjs <pull request> <commit> --until <time>`, with `--repo <[host/]owner/name>` optional. It reads no file of the repository, so it runs from any folder. Without `--repo`, gh takes the repository from the folder it runs in. `<pull request>` is a number or a pull request's address, as `gh pr view` takes either. `<commit>` is 7 to 40 hexadecimal characters, and it is the head where it is a prefix of the head's id. `<time>` is an ISO 8601 date and time with `Z` or an offset, such as `2026-12-18T15:40:00Z`, and it is required. Each read takes the pull request's head and its checks in gh's buckets (G8). The first read comes at the start. Within one read, the ends are taken in this order. **Exit 4**: the head is not `<commit>`, including a head that moved between the calls of one read. The first line names both commits. **Exit 1**: a check is in `fail` or `cancel`. The first line names that check by its workflow and its name, with its bucket and its link. Where several are, the one that concluded first is named first. **Exit 0**: at least one check is listed, and every check is in `pass` or `skipping`. **Otherwise**, where a check is `pending` or none is listed, the next read follows. **Exit 3**: `<time>` comes before a read decided. The wait ends at that time, including where a call is still out. **Exit 2**: the wait could not ask or read, as W10 lists, and nothing is waited for. All output goes to standard output. The first line opens `checks-wait:` and names the pull request, `<commit>` and the end. Every end but 2 adds one indented line for each check of the last read: its bucket, its workflow and its name, and for a concluded check the time it concluded. At exit 3 with no check listed, one line says so instead. The command writes no file. | The orchestrator and any agent it hands a run to; the rule of H2, which names the command |
| H2 | The rule *Scope* item 2 writes into `CLAUDE.md`. (a) Each framer's spawn prompt asks the framer to state, in each *Verified by* cell that gives a run on the real path to the orchestrator, the run's bound in minutes, with the stages the run takes and the limits outside the repository its time stands within. (b) Before the orchestrator starts such a run, it sets the run's end: the start's time plus the cell's bound. Where the cell states no bound, as in a frame written before the rule, the orchestrator first states the bound in a correction row of `frame/plan.md` *Judgments of the run*. (c) Each wait of the run on a pull request's checks is H1's command with `--until` set to the run's end, and the orchestrator acts on its exit code. The work item's own pull request is no such wait, and a run that a phase gives to its checks is no run this rule bounds: no bound is stated or set for it, `agentic pr-wait` reads those checks once the pull request opens as the plugin's gate gives it, and the run's row of `gaps.md` stays open as the plugin's order inside a ticket gives it (A4). (d) Where the orchestrator hands the run to an agent, the spawn prompt gives the run's end. At that end the orchestrator reads the agent's output, and not its notifications alone, and stops the agent where it still runs. (e) At the run's end the run stops. The row of `gaps.md` the orchestrator closes for it says that the run ended at its bound, and what it had read by then. The bullet cites #1371, and the run of #72 that waited 1 h 40 min on a head whose first check had failed 13 s after it started (G1). | The orchestrator; each framer, through its spawn prompt |

## What the daemon could do beyond the issue

- **The end line names when each failed check concluded** (inside the scope, cheap). The row of `gaps.md` then says how soon after the push a run could have known. H1 holds it.
- **The daemon takes a run on the real path itself** (beyond the scope). Where a run needs no person's hands, the daemon could start the built app on a run folder of its own, drive the stages, and end the run at the bound the frame's cell states. For checks it would wait through its own watch of the pull request (G6). This belongs with #1313, the daemon running a whole release, by the orchestrator's search.
- **The line names a check still pending past a bound** (beyond the scope). The daemon's watch says "Checks running" for as long as a check stays pending, as a job waiting for a runner can. A bound could make the line name the check and how long it has run. This sits beside #1482, a merge held by a running check that does not say which check.
- **The window lists the runs on the real path a release still owes** (beyond the scope). The daemon reads every work item's records, so it could list each *Verified by* cell's run with its party and its bound, and show which runs passed their bound.

## Rule changes

- nothing
  why: no document of the policy root states how a run on the real path is taken (G4). The rule stands in `CLAUDE.md`, *Scope* item 2, outside the policy root.

## Removes

- nothing
  why: the work adds a command and one rule, and takes out no file, unit, case or sentence. No policy document asks a new rule or command to name what it takes out.

Framed 2026-12-18 by framer, before the build.
