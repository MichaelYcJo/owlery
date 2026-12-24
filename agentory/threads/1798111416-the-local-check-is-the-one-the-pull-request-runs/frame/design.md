# Design: the local check is the one the pull request runs

The tree as read at `84223f721`.

## Scope

In:

1. A command, `node scripts/records-check.mjs`, that runs on the machine the check the `records` job would run on this branch's pull request, from the copy the job would take, and says where its run differs from the job's (H1, H2, S1 to S9). Its subject lives in the new module `scripts/records-check.mjs`, which imports Node's own modules alone, since `scripts/gate.mjs` loads its modules in a job that installs nothing.
2. The broad gate, `scripts/gate.mjs`, runs that check before its typecheck and its test files and stops where the check refuses (H3, S10, S11). So a session that forgets the command still meets the refusal before the inspector is spawned.
3. A direct run of `pr-check/skills/code-review/scripts/chain_check.py` writes no bytecode beside its sources, unless the environment names a folder for it (S12).
4. `CLAUDE.md` *Work items across sessions and machines* gains one bullet, beside the bullet on heavy checks: before the orchestrator opens a work item's pull request, and before the push to its open pull request after which it waits on the checks to merge it, it runs `node scripts/records-check.mjs origin/<the branch the work item merges into>` with `--body <file>`, the file being the body the pull request holds once it is open or pushed, and it opens the pull request, or waits on its checks, at exit 0 alone. The bullet says that the push of a step that still owes a round or an inspection does not wait for the command, so each step is pushed as the bullet on pushing after every step has it. The bullet says that a pass of the installed plugin's preflight is no answer for this check, since that preflight reads the plugin's own copy, and links to `docs/testing.md` *The runs of a work item* for what the command does.
5. The rules of `## Rule changes`, in both editions.

Out:

- The reading of the plugin's table form of `## Rule changes` by `pr-check/`. It is work of its own. The table holds no `from` and no `to`, which this repository's settle writes the policy documents from, so taking it changes `pr-check/`, the settle's judgment and the role bundle's form together, and `docs/roadmap.md` *Releases and the tracker* has a work item weigh what Owlery takes from the plugin and never port it. #735, closed as not planned on 2026-12-24 with "Reopen it where the problem is met in use", holds the question. Until then a frame writes the items.
- The installed plugin's preflight and its copy of the check, which are not this repository's.
- The `records` job and the workflow Owlery writes for a connected repository: which copy the job takes stays as it is.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a record the job refuses | Given a branch whose committed records the job would refuse, when the command runs, then it prints each refusal as the check prints it, with its path and line, and exits 1 | a case of `apps/desktop/test/records-check.test.ts`, and the run on #1966's refused head in phase 1 |
| S2 before the pull request opens | Given a branch with no pull request, or with a draft, when the command runs, then the branch is judged as a ready pull request, so a refusal exits 1 and is no notice | the same file |
| S3 the copy the job takes | Given a workflow whose clone step names a version's tag and then a branch, when the command runs, then it takes the check at the tag where the tag stands and at the branch where it does not, and prints the ref and the commit it took | the same file, with a remote the case makes |
| S4 the workflow GitHub reads | Given a base whose workflow moved to another version since the branch left it, when the command runs, then it reads the workflow as the merge of the branch and the base holds it. Where that merge conflicts, it reads the workflow at `HEAD` and says so in one line | the same file |
| S5 a branch that changes `pr-check/` | Given a branch whose own `pr-check/` differs from the copy the job takes, when the command runs, then the job's copy judges | the same file |
| S6 the body | Given `--body <file>`, when the command runs, then the check reads the file as the pull request's body, the screenshots' links and the inspection section among what it reads. Without it, the output says that the body was not read | the same file |
| S7 where the run differs | Given a base that is a remote-tracking branch behind its remote, uncommitted changes under the records root, or uncommitted changes elsewhere, which the check opens where a `check:` line names the file, when the command runs, then one line for each says so, and the exit code is the check's | the same file |
| S8 the check could not run | Given no network, no `python3` that runs the check, no workflow at the path, a workflow whose clone step does not read, a base that names no commit, or a wrong argument, when the command runs, then it exits 2 with one sentence that names the cause, and it waits for no prompt and for no network call without a bound | the same file, one case for each cause a case can make |
| S9 what a run leaves | Given any run, one cut short and two at once among them, when it ends, then the worktree's `git status` is as it was, and the clone holds no new ref, no stash entry and no worktree entry. Each run takes a temporary folder of its own outside the repository, and removes it where it ends by itself | the same file reads the status and the refs after a pass, a refusal and two runs at once |
| S10 the gate meets a refusal | Given records the job would refuse, when `node scripts/gate.mjs` runs, then it prints the refusals after the documents' leg and the notice, runs no typecheck and no test file, writes no line into the work item's record, and exits 1. What only the gate and the inspector write after this run, the gate record and the inspection, refuses nothing here | `apps/desktop/test/repository-gate.test.ts` |
| S11 the gate where the check cannot run | Given no network, no workflow in the tree, no base, or another cause of S8, when the gate runs, then it says in one line that the records were not checked and why, and goes on to its course with the exit code the course gives. `--decide` runs no such check | the same file |
| S12 no bytecode in the worktree | Given a direct run of the repository's `chain_check.py` with no `PYTHONPYCACHEPREFIX`, when it ends, then no `__pycache__` stands under `pr-check/`. With the variable set, Python keeps its bytecode in that folder, as the suite's cases have it | a case of `apps/desktop/test/pr-check-folder.test.ts`, which starts Python and so stands in the layer `process` |
| S13 a branch with no work item | Given a branch no `routing.md` names, as a settle's, when the command or the gate runs, then the check's own answer stands, which refuses nothing for a missing declaration | `apps/desktop/test/records-check.test.ts` |

## User flow

The work changes no flow a user of the app follows.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The command `node scripts/records-check.mjs <base> [--inspecting] [--body <file>]`, run at the repository's top. `<base>` is any name git resolves to a commit, and is the pull request's base. `--inspecting` is the check's own option of that name: the gate record, the inspection and what the inspector confirms are printed and refuse nothing. The check judges `HEAD` on the branch checked out. It gets a payload that names a ready pull request, with the body only where `--body` gives one, and no token, so nothing is posted. The copy it runs is read from the clone step of `.github/workflows/owlery-inspection.yml` in the merge of `HEAD` and `<base>`: each ref the step names, in the step's order, from the address the step names, the first that stands there. An address that does not answer ends the run with exit 2, and so do a `HEAD` on no branch and an error Python stopped the check with. The check is handed the id of the base's commit | phase 2, a session and a person who types it |
| H2 | Its exit codes: 0 where the job would pass, 1 where the job would refuse, with each refusal printed, and 2 where the check could not run, with one sentence on the error output | phase 2 and the session |
| H3 | The gate calls the same module with `--inspecting` and the base its notice takes, the nearest of `origin/main` and each `origin/release/*`, and a release branch where it and `origin/main` leave the same count of commits, since a work item merges into the release branch and a branch cut at a release's last commit leaves the same count to both. Exit 1 ends the gate with 1, and exit 2 is one line and changes no exit code | the session and the daemon that run `Broad gate` |

## What the daemon could do beyond the issue

- The daemon runs the same check on a work item's branch before it opens the pull request, and names each refusal on the row. Cost: a phase or two, since the daemon runs no Python. Not taken: #609 held it and closed as not planned, and what was met since was met in sessions this work answers. It meets no condition of `docs/roadmap.md` *Releases and the tracker*, so it stays a line of the report.
- `pr-check/` and the settle read the plugin's table of `## Rule changes`. Cost: a work item of its own, across the check, the settle's judgment and the role bundle's form. Not taken, for the reason under *Scope*. It meets the first condition, **It was met**: in release 0.19.1 #1882 was refused and six of seven work items held the table, and on 2026-12-24 #1966 was refused, at the cost of a failed check, a rewritten record and a second inspection. #735 is the closed issue to reopen with both.
- The window says when the copy of the check a connected repository's workflow pins is older than the app. Cost: small. It meets no condition, so it stays a line of the report.

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: The notice changes no exit code of the gate: where no such branch stands or the notice fails, the gate says so in one line and goes on.
  to: The notice changes no exit code of the gate: where no such branch stands or the notice fails, the gate says so in one line and goes on. The gate then runs the check of the records, `node scripts/records-check.mjs <base> --inspecting` against that same branch, which is a release branch where one and `origin/main` leave `HEAD` the same count of commits, and stops with 1 where the check refuses, before the typecheck and every test file and with no line written, since the pull request would be refused for the same record. Where the check could not run, as with no network, the gate says so in one line and goes on.
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **`node scripts/records-check.mjs <base>` runs the check the `records` job of the check `inspection` would run on the branch's pull request into `<base>`, and it stands in the broad gate, before a pull request opens and before the push after which its merge waits on the checks.** The job does not run the branch's `pr-check/`, and the installed AgenticSeal plugin's preflight runs neither: the job clones Owlery at the tag its workflow pins, or at `release/next` where no such tag stands, and GitHub reads that workflow in the merge of the branch and its base. The command reads the same clone step from the same merge, takes the same copy into a temporary folder and has it judge `HEAD` as a ready pull request, so it names each refusal before the job meets it and leaves nothing in the worktree. It prints the ref and the commit of the copy it ran. It says in one line each where its run differs from the job's: a base behind its remote, uncommitted records, a merge that conflicts, or a body it was not given with `--body <file>`. It exits 0 where the job would pass, 1 where the job would refuse and 2 where the check could not run. The broad gate runs it with `--inspecting`, under which the gate record and the inspection, which come after the gate, refuse nothing, and `CLAUDE.md` says when the orchestrator runs it whole. On 2026-12-09 the plugin's preflight and an inspector passed a branch whose merge the job then refused (#1078), and the plugin's preflight passed records the job refused in release 0.19.1 (#1882) and on 2026-12-24 (#1966), each at the cost of a second inspection (issue #1148).
    check: apps/desktop/test/records-check.test.ts apps/desktop/test/repository-gate.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: So a work item that changes documents or records alone, a settle among them, runs the documents' leg alone at its first gate and after a gate that passed.
  to: So a work item that changes documents or records alone, a settle among them, runs the documents' leg and the check of the records alone at its first gate and after a gate that passed.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 그런 브랜치가 없거나 알림이 실패하면 전체 검사는 한 줄로 그렇게 말하고 계속합니다.
  to: 그런 브랜치가 없거나 알림이 실패하면 전체 검사는 한 줄로 그렇게 말하고 계속합니다. 그다음 같은 브랜치에 대고 기록의 검사 `node scripts/records-check.mjs <base> --inspecting`을 돌립니다. 릴리스 브랜치와 `origin/main`이 `HEAD`에 남기는 커밋 수가 같으면 그 브랜치는 릴리스 브랜치입니다. 이 검사가 거절하면 전체 검사는 타입 검사와 테스트 파일에 앞서, 기록에 줄을 남기지 않고 1로 멈춥니다. 같은 기록 때문에 PR도 거절되기 때문입니다. 네트워크가 없을 때처럼 검사를 돌리지 못하면 한 줄로 그렇게 말하고 계속합니다.
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **`node scripts/records-check.mjs <base>`는 `inspection` 검사의 `records` 작업이 `<base>`로 향하는 이 브랜치의 PR에서 돌릴 검사를 그대로 돌리며, 전체 검사 안에서, PR을 열기 전에, 그리고 병합하려고 검사를 기다리게 되는 푸시 전에 돌립니다.** `records` 작업은 브랜치의 `pr-check/`를 돌리지 않고, 설치된 AgenticSeal 플러그인의 사전 검사는 둘 가운데 어느 것도 돌리지 않습니다. 작업은 워크플로가 고정한 태그에서, 그런 태그가 없으면 `release/next`에서 Owlery를 클론하고, GitHub는 그 워크플로를 브랜치와 base를 병합한 상태에서 읽습니다. 이 명령은 같은 병합에서 같은 클론 단계를 읽고, 같은 사본을 임시 폴더로 받아, `HEAD`를 준비된 PR로 판단하게 합니다. 그래서 작업이 거절하기 전에 거절을 하나하나 알리고 워크트리에는 아무것도 남기지 않습니다. 돌린 사본의 ref와 커밋을 출력하고, 작업의 실행과 다른 점을 한 줄씩 말합니다. 원격보다 뒤처진 base, 커밋하지 않은 기록, 충돌하는 병합, `--body <file>`로 받지 못한 본문이 그것입니다. 작업이 통과할 상태면 0, 거절할 상태면 1, 검사를 돌리지 못했으면 2로 끝납니다. 전체 검사는 `--inspecting`을 붙여 돌리며, 그때는 전체 검사 뒤에 생기는 전체 검사 기록과 검수 때문에 거절하지 않습니다. orchestrator가 언제 이것을 온전히 돌리는지는 `CLAUDE.md`가 말합니다. 2026-12-09에 플러그인의 사전 검사와 inspector가 통과시킨 브랜치의 병합을 작업이 거절했고(#1078), 플러그인의 사전 검사가 통과시킨 기록을 릴리스 0.19.1에서(#1882), 그리고 2026-12-24에(#1966) 작업이 거절했습니다. 그때마다 검수를 한 번 더 했습니다(이슈 #1148).
    check: apps/desktop/test/records-check.test.ts apps/desktop/test/repository-gate.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 그래서 문서나 기록만 바꾸는 작업은 정리(settle)도 포함해, 첫 전체 검사와 통과한 전체 검사 뒤의 전체 검사에서 문서 검사만 돕니다.
  to: 그래서 문서나 기록만 바꾸는 작업은 정리(settle)도 포함해, 첫 전체 검사와 통과한 전체 검사 뒤의 전체 검사에서 문서 검사와 기록의 검사만 돕니다.

## Statements of a rewritten fact

### R1 what the broad gate runs before its course

*Scope* item 2 and the first and third items of `## Rule changes`.

```
git grep -n -i "documents' leg first\|documents' leg and\|after the documents' leg\|after its documents' leg\|After that leg\|문서 검사를 먼저\|문서 검사 뒤에는\|the documents' leg (\`scripts" -- . ':!agentory/threads'
```

| Statement | The build |
|---|---|
| `docs/testing.md` *The runs of a work item*, "After that leg it prints the notice of the files a change grew" | rewritten |
| `docs/testing.ko.md` *작업 하나가 거치는 실행*, "문서 검사 뒤에는 변경이 키운 파일의 알림을 출력합니다" | rewritten |
| `scripts/gate.mjs`, "the documents' leg (`scripts/documents-check.mjs`) and exits with its code" | rewritten |
| `scripts/gate-course.mjs`, "What a run of the broad gate takes, after the documents' leg and the" | rewritten |
| `apps/desktop/test/gate-course.test.ts`, "`scripts/gate.mjs` runs after its documents' leg and its notice" | rewritten |
| `apps/desktop/test/repository-gate.test.ts`, "files past the guide it prints after the documents' leg" | rewritten, the file's head naming the check too |
| `apps/desktop/test/repository-gate.test.ts`, "runs the documents' leg and no typecheck or test file" | stands: in that case's repository no workflow stands, so the check runs nothing |
| `apps/desktop/test/repository-gate.test.ts`, "prints after the documents' leg each file past the guide" | stands: the notice keeps its place |
| `.github/workflows/check.yml`, "runs the documents' leg and decides from the changed paths" | stands: it is said of the job `changes`, whose `--decide` runs no check of the records |
| `apps/desktop/test/check-workflow.test.ts`, "Only the jobs of the suite are skipped by the base" | stands: it is said of the jobs of `check` |

## Removes

- nothing
  why: the check the pull request runs had no run on the machine in this repository, so nothing gives way to the command.

Framed 2026-12-24 by framer, before the build.
