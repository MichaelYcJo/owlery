# Review round 5: 1798580923-the-wait-on-checks-knows-every-check

```aicd
target: d9505aaa8521d5ddb216159922332a6a5a268645 against origin/release/next
```

A finding round over phase 3, whose code is `fc363202a..d9505aaa8`. Phases 1 and 2 merged as #2185 and are not reviewed again. From rounds 1 to 4 this round carried where `scripts/checks-wait.mjs` and its cases stand, and no verdict. Phase 4 was built in the branch's worktree while this round read, so everything ran in clones at the target.

## Findings

### 1. A run that GitHub leaves out of a pull request's checks reads as a check of it, so a green pull request says "Check failed:" or "Checks running"

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/head-runs.ts:131`, `docs/architecture.md:678`, `docs/architecture.ko.md:678`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/changelog.md:5`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/frame/design.md:79`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` (P4), `node test_tmp_world.mjs`, `node test_tmp_events.mjs`, `git grep -n -F -c 'workflow run' -- docs/architecture.md docs/aicd.md docs/product.md apps/desktop/src`
```

Why it matters: `runChecksOf` counts each run GitHub gives for the commit, whatever started it. GitHub does not. Its page on required status checks, "Troubleshooting required status checks", names the events whose jobs show on a pull request, `push`, `pull_request`, `pull_request_review`, `pull_request_target`, `deployment` and `deployment_status`, and says of a run started by hand that "checks reported by its jobs do not appear in the pull request's checks section".

- **A run by hand.** A person starts a preview or a benchmark on the work item's branch and cancels it, or it fails. The line then says "Check failed: deploy a preview" and waits for them, a notification says so, and the chain is offered a failure that is none of the pull request's. While it runs, the line says "Checks running" and the daemon stays for it, up to six hours. At the base the same answers read "Checks passed".
- **GitHub's own review agent.** GitHub runs its review of a pull request, and its agent's sessions, as runs of the event `dynamic` on the head. None of the ones this round looked up stands in the pull request's list. Of 235 open pull requests of twelve public repositories whose list reads passed or empty, the word of two changed for this alone: one says "Check failed:" for a review that broke off, and one "Checks running" while the review goes on. A repository that has each push reviewed so meets this at every push.
- **Code scanning is the exception.** Its runs have the event `dynamic` too, and GitHub lists their jobs. So the event alone does not decide, and the run's `path` tells them apart: `dynamic/github-code-scanning/codeql` against `dynamic/agents/` and others.

The frame's H2 asks for "each run, the newest of a workflow for an event", so the build did what the frame says. No row of *Cases left out* names a run GitHub leaves out. The fix changes the word alone. A merge given to Owlery waits for such a run and is held by one that failed, at the base and at the target alike, and this round hands that back apart.

The answers GitHub gave for this were read again with the change below: the two words change back, and the other 32 of the 34 changed words stay.

```diff
diff --git a/apps/desktop/src/daemon/head-runs.ts b/apps/desktop/src/daemon/head-runs.ts
index b065d4f5..047d17a5 100644
--- a/apps/desktop/src/daemon/head-runs.ts
+++ b/apps/desktop/src/daemon/head-runs.ts
@@ -37,6 +37,9 @@ const isRecord = (value: unknown): value is Record<string, unknown> => typeof va
 /** One run of the answer, with what the decision reads of it. */
 interface Run {
   id: number;
+  event: string;
+  /** The file of the run's workflow, or for one GitHub makes itself the name it gives it, such as `dynamic/github-code-scanning/codeql`; empty where GitHub gives none. */
+  path: string;
   key: string;
   name: string;
   status: string;
@@ -55,7 +58,7 @@ function runOf(entry: unknown): Run | null {
   const workflow = typeof entry.workflow_id === "number" ? String(entry.workflow_id) : null;
   if (workflow === null || typeof entry.event !== "string") return null;
   const started = [entry.run_started_at, entry.created_at].map((value) => (typeof value === "string" ? Date.parse(value) : Number.NaN)).find((value) => !Number.isNaN(value));
-  return { id: entry.id, key: `${workflow} ${entry.event}`, name: typeof entry.name === "string" && entry.name !== "" ? entry.name : `workflow ${workflow}`, status: entry.status, conclusion: typeof entry.conclusion === "string" ? entry.conclusion : null, at: started ?? 0, startedAt: typeof entry.run_started_at === "string" ? entry.run_started_at : null, link: typeof entry.html_url === "string" ? entry.html_url : null };
+  return { id: entry.id, event: entry.event, path: typeof entry.path === "string" ? entry.path : "", key: `${workflow} ${entry.event}`, name: typeof entry.name === "string" && entry.name !== "" ? entry.name : `workflow ${workflow}`, status: entry.status, conclusion: typeof entry.conclusion === "string" ? entry.conclusion : null, at: started ?? 0, startedAt: typeof entry.run_started_at === "string" ? entry.run_started_at : null, link: typeof entry.html_url === "string" ? entry.html_url : null };
 }
 
 /** The runs an answer of `gh api` lists, or, as text, why Owlery does not read it: it is no list of runs, a run of it lacks a field the decision reads, or it lists fewer runs than its `total_count` says stand. */
@@ -86,6 +89,12 @@ const waitsForApproval = ({ status, conclusion }: Run): boolean => status === "a
 /** Whether the run has ended without passing its workflow. */
 const failed = ({ status, conclusion }: Run): boolean => status === "completed" && !PASSING.has(conclusion);
 
+/** The events of a run whose jobs GitHub shows on the commit and not among a pull request's checks: started by hand, by a call of its API or by a schedule. */
+const BESIDE: ReadonlySet<string> = new Set(["workflow_dispatch", "repository_dispatch", "schedule"]);
+
+/** Whether GitHub counts the run's jobs among a pull request's checks. Of the runs it makes itself (`dynamic`) those are the ones of code scanning, and not a review or a session of its own agent. */
+const ofPullRequest = ({ event, path }: Run): boolean => !BESIDE.has(event) && (event !== "dynamic" || path.startsWith("dynamic/github-code-scanning/"));
+
 /** The hold of a merge where the runs were not read, with why. */
 const unreadSays = (detail: string): HeadRuns => ({ ended: false, reason: "unread", why: `Owlery could not read the workflow runs of the pull request's head, so it does not merge it: ${detail}.` });
 
@@ -132,7 +141,7 @@ export function runChecksOf(answer: unknown): PullRequestCheck[] | null {
   const runs = runsIn(answer);
   if (typeof runs === "string") return null;
   const newest = new Set(newestOf(runs));
-  return runs.flatMap((run): PullRequestCheck[] => {
+  return runs.filter(ofPullRequest).flatMap((run): PullRequestCheck[] => {
     const state = waitsForApproval(run) ? null : run.status !== "completed" ? "pending" : newest.has(run) && failed(run) ? "failed" : null;
     return state === null ? [] : [{ name: run.name, state, link: run.link, ...(run.startedAt === null ? {} : { startedAt: run.startedAt }) }];
   });
```

The statements the fix owes beside it, which the search above lists by file and which is a sample, since a statement in other words escapes it:

```text
docs/architecture.md:678, in place of "and a run that waits for a person's approval counts as neither.":
  ... since it took the place of the older ones. A run that waits for a person's approval counts as neither. Nor does a run whose jobs GitHub leaves out of a pull request's checks: one started by hand, by a schedule or by a call of GitHub's API, and one of GitHub's own agents, such as its review of the pull request.

docs/architecture.ko.md:678, in place of "사람의 승인을 기다리는 실행은 어느 쪽으로도 세지 않습니다.":
  사람의 승인을 기다리는 실행은 어느 쪽으로도 세지 않습니다. GitHub이 작업을 PR의 검사에 넣지 않는 실행도 세지 않습니다. 사람이 손으로 시작했거나 일정이나 GitHub API 호출로 시작한 실행, 그리고 PR 리뷰처럼 GitHub의 에이전트가 하는 실행이 그렇습니다.

changelog.md:5, after "with the workflow's name.":
  A workflow you start by hand, one that runs on a schedule and GitHub's own review of the pull request do not count, since GitHub does not count them among the pull request's checks either.

The comment over runChecksOf, after "A run that waits for a person's approval is neither.":
  Nor is one GitHub leaves out of a pull request's checks (`ofPullRequest`).

frame/design.md H2 and its third row of *Rule changes*: the same exception, the orchestrator's to write.
A case in test/head-runs.test.ts beside the one of A21: runs of `workflow_dispatch`, `repository_dispatch` and `schedule`, and of `dynamic` with the path `dynamic/agents/x`, failed and running, count for nothing, and one of `dynamic` with `dynamic/github-code-scanning/codeql` counts.
```

```aicd
verdict: fixed 327c2e1adb5feb9e9b3dcf8b99fda692855ed655
answer: One function, `head-runs.ts#counts`, says whether a run counts for a pull request, and `runsIn` leaves out each run that does not once it has judged that the answer is whole. So the word (`runChecksOf`), a merge given to Owlery (`headRunsOf`), the older runs and the times of runs that `merge-runs.ts#runsForMerge` judges, and the wait of a base's turn and of a check GitHub does not list (`runUnended`) all share it, as the orchestrator decided. It leaves out `workflow_dispatch`, `repository_dispatch`, `schedule`, and `dynamic` whose path does not stand under `dynamic/github-code-scanning/`. An event Owlery does not know and a `dynamic` with no path count, since a needless wait costs less than a merge that did not wait. No event was found for which a merge should wait though GitHub does not list it. The replaced code handled a run of any event, an answer that is not whole and one that is no list: the first is what changed, and the other two stand. `docs/architecture.md` and `docs/aicd.md` say it in both editions, the turn of a base at `90954c68c`, and so does the changelog. Survivor of the mutation run: `event !== "dynamic" ||` taken out, which got the case of a `pull_request` run with a path, and is red since. The search of the evidence line prints 31 files at HEAD. The sentences read there that this fix does not change say which run a function reads and not which counts, or cite `runUnended` or `headRunsOf`, whose own comments say it. What a search for "workflow run" does not find stands unread. Left for the orchestrator: `frame/design.md` H2 and the row of *Rule changes*.
```

### 2. A workflow that could not start is told again each time a listed check runs or one call fails, and forgets that you handed it on

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/check-failures.ts:74`, `apps/desktop/src/daemon/run-checks.ts:48`, `apps/desktop/src/daemon/daemon-pull-request.ts:474`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/changelog.md:5`, `agentory/threads/1798580923-the-wait-on-checks-knows-every-check/gaps.md:61`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` (P2 and P3)
```

Why it matters: `frame/design.md` A18 promises that "one notification says so", and `changelog.md` tells the person "You are told once". Both hold only while every read in a row finds the list green and gets an answer.

The runs are asked for only where no listed check runs or failed (`run-checks.ts:49`). A read in which a listed check runs therefore holds no entry of the failed run, and `failuresAfter` lets the event go as one "the read no longer lists". The next green read makes the event anew, with a new `since` and without its `taken`. `notices.ts#newFailures` tells an event by its `since`, so the person is told again. In the probe a workflow `package` could not start beside a workflow whose three jobs need each other. Five reads gave "Check failed: package" three times, with "Checks running" between them.

- **How a person comes to it.** They need a workflow that could not start, or was cancelled before it listed a job, beside a second workflow. A read of the watch then falls into the gap between two jobs, or a later event starts a workflow again, such as a label or an edit of the pull request's body. Of the 34 public pull requests whose word changed, sixteen changed for a run that could not start, nine of them in one repository.
- **What it costs.** The notification comes again for the same failure. The mark that a failure was handed to the crafter stands on the event, so it goes with it, and the failure can be handed a second time. That was read in `failuresAfter` and not run.
- **One failed call does the same.** `gaps.md:61` names it for the failed call and leaves it. The probe shows it: the event's `since` moved, and "Finished" and "Check failed: check" were both told. `gaps.md` does not name the more ordinary way above.

A read that asked for no run, or got no answer, says nothing of the runs. So the last answer at the same head stands in for it: its failed runs keep their events while a listed check runs, and all of it stands where the call fails. The word while a listed check runs stays "Checks running", as A20 has it. The change below was built in a clone, where the type check passes. The probe then gives the results of its row in *Probes*. The replaced lines handled three inputs: a list that owes no run, an answer, and a call that failed or did not read. The fix keeps the first two and changes the third only where an answer at that head came before. A15's word stands where none did.

```diff
diff --git a/apps/desktop/src/daemon/check-failures.ts b/apps/desktop/src/daemon/check-failures.ts
index d340b22b..9c7315ab 100644
--- a/apps/desktop/src/daemon/check-failures.ts
+++ b/apps/desktop/src/daemon/check-failures.ts
@@ -42,6 +42,8 @@ export interface FailureReads {
   tried: (event: FailedCheck) => number | undefined;
   /** The checks of the read's list that are workflow runs of the head (`run-checks.ts#RunChecks.among`), none where it is left out. */
   ofRuns?: readonly PullRequestCheck[];
+  /** The workflow runs of the head that ended without passing by an earlier answer, where the read asked for none (`run-checks.ts#AmongRuns.standing`). */
+  standing?: readonly PullRequestCheck[];
 }
 
 /**
@@ -83,6 +85,11 @@ export function failuresAfter(read: Pick<PullRequest, "head" | "list">, stored:
     if (kept === undefined) events.push({ ...runOf(check), since: reads.at, ...(reads.ofRuns?.includes(check) === true ? { output: "none" as const, title: null } : { output: "unread" as const }) });
     else events.push(kept.startedAt === undefined && run?.startedAt !== undefined ? { ...kept, startedAt: run.startedAt } : kept);
   }
+  // A run that failed is in no list GitHub gives, so a read that asked for no run says nothing of it, and its event stands with its hand.
+  for (const { name, link, startedAt } of reads.standing ?? []) {
+    const kept = stored?.find((event) => sameEvent(event, { name, head: read.head, link, ...(startedAt === undefined ? {} : { startedAt }) }));
+    if (kept !== undefined && !events.some((event) => event.name === name)) events.push(kept);
+  }
   const owed = events.filter((event) => {
     if (event.output !== "unread") return false;
     const tried = reads.tried(event);
diff --git a/apps/desktop/src/daemon/daemon-check-output.ts b/apps/desktop/src/daemon/daemon-check-output.ts
index 56392e10..fad7ffc5 100644
--- a/apps/desktop/src/daemon/daemon-check-output.ts
+++ b/apps/desktop/src/daemon/daemon-check-output.ts
@@ -50,10 +50,10 @@ export class CheckOutputSubject {
   }
 
   /** The read with the failed-check events that stand after it, given those the work item stored, and those of them that owe a read of their output (`check-failures.ts#failuresAfter`) with the machine's clock they were judged at, a new event's `since` being the read's time. `ofRuns` names the checks of the read that are workflow runs, whose failure has no text (`run-checks.ts`). */
-  judgeFailures(workItemId: number, stored: readonly FailedCheck[] | undefined, read: PullRequest, ofRuns: readonly PullRequestCheck[]): { read: PullRequest; owed: OwedOutputs } {
+  judgeFailures(workItemId: number, stored: readonly FailedCheck[] | undefined, read: PullRequest, ofRuns: readonly PullRequestCheck[], standing: readonly PullRequestCheck[] = []): { read: PullRequest; owed: OwedOutputs } {
     const tries = this.outputTries.get(workItemId);
     const clock = Date.now();
-    const { events, owed } = failuresAfter(read, stored, { at: read.readAt, clock, restMs: this.uses.restMs(), tried: (event) => tries?.get(eventKey(event)), ofRuns });
+    const { events, owed } = failuresAfter(read, stored, { at: read.readAt, clock, restMs: this.uses.restMs(), tried: (event) => tries?.get(eventKey(event)), ofRuns, standing });
     return { read: withFailures(read, events), owed: { events: owed, clock } };
   }
 
diff --git a/apps/desktop/src/daemon/run-checks.ts b/apps/desktop/src/daemon/run-checks.ts
index 3dc6a571..46539dcb 100644
--- a/apps/desktop/src/daemon/run-checks.ts
+++ b/apps/desktop/src/daemon/run-checks.ts
@@ -24,18 +24,50 @@ const owed = ({ state, checks }: Pick<Listed, "state" | "checks">): boolean => s
 export interface AmongRuns<P> {
   read: P;
   ofRuns: readonly PullRequestCheck[];
+  /** The runs that ended without passing by the last answer at this head, where this read asked for none: their events stand until a read asks again. */
+  standing: readonly PullRequestCheck[];
+}
+
+/** The runs GitHub last gave of each work item's head, by the work item's id, in memory: what a read stands on whose call for them failed, or that owes none. */
+export class RunsKept {
+  private readonly answers = new Map<number, { head: string; checks: readonly PullRequestCheck[] }>();
+
+  /** What the last answer gave of the head, or null where none came. */
+  at(workItemId: number, head: string): readonly PullRequestCheck[] | null {
+    const kept = this.answers.get(workItemId);
+    return kept?.head === head ? kept.checks : null;
+  }
+
+  note(workItemId: number, head: string, checks: readonly PullRequestCheck[]): void {
+    this.answers.set(workItemId, { head, checks });
+  }
+
+  /** Forgets a work item that left the lists, or whose id is given to a new one. */
+  drop(workItemId: number): void {
+    this.answers.delete(workItemId);
+  }
 }
 
 /** The workflow runs of one read of a pull request. They are asked for once at a head, where they are owed, and again for a merge, whose answer then stands for both. */
 export class RunChecks {
-  private last: { head: string; checks: PullRequestCheck[] | null } | undefined;
+  private last: { head: string; checks: readonly PullRequestCheck[] | null } | undefined;
 
-  constructor(private readonly ask: GhRead) {}
+  constructor(
+    private readonly ask: GhRead,
+    private readonly kept: RunsKept,
+    private readonly workItemId: number,
+  ) {}
+
+  /** The answer of one call, noted where GitHub gave one, and the last one at that head where it gave none. */
+  private taken(head: string, checks: readonly PullRequestCheck[] | null): void {
+    if (checks !== null) this.kept.note(this.workItemId, head, checks);
+    this.last = { head, checks: checks ?? this.kept.at(this.workItemId, head) };
+  }
 
   /** The runs of `head` as a merge judges them, asked now, whatever was read before the merge took its turn. */
   async forMerge(head: string): Promise<HeadRuns> {
     const { runs, checks } = await readRuns(this.ask, head);
-    this.last = { head, checks };
+    this.taken(head, checks);
     return runs;
   }
 
@@ -46,12 +78,12 @@ export class RunChecks {
    * asks again.
    */
   async among<P extends Listed>(read: P): Promise<AmongRuns<P>> {
-    if (!owed(read)) return { read, ofRuns: [] };
-    if (this.last?.head !== read.head) this.last = { head: read.head, checks: (await readRuns(this.ask, read.head)).checks };
-    const ofRuns = this.last.checks ?? [];
-    return ofRuns.length === 0 ? { read, ofRuns } : { read: { ...read, ...checksRead([...ofRuns, ...read.list], read.listCount + ofRuns.length) }, ofRuns };
+    if (!owed(read)) return { read, ofRuns: [], standing: read.state === "open" ? (this.kept.at(this.workItemId, read.head) ?? []).filter(({ state }) => state === "failed") : [] };
+    if (this.last?.head !== read.head) this.taken(read.head, (await readRuns(this.ask, read.head)).checks);
+    const ofRuns = this.last?.checks ?? [];
+    return { read: ofRuns.length === 0 ? read : { ...read, ...checksRead([...ofRuns, ...read.list], read.listCount + ofRuns.length) }, ofRuns, standing: [] };
   }
 }
 
 /** The workflow runs of one read of a pull request, asked through the person's `gh`. */
-export const runChecks = (cli: GitHubCli): RunChecks => new RunChecks((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd));
+export const runChecks = (cli: GitHubCli, kept: RunsKept, workItemId: number): RunChecks => new RunChecks((group, call, args, keepEnd) => ghCall(cli, group, call, args, keepEnd), kept, workItemId);
```

```text
The wiring beside it, one place each:
- daemon-pull-request.ts: `readonly runsKept = new RunsKept();` beside `mergeAsks`; `runChecks(cli, this.runsKept, item.id)` in `readPullRequest` and in `adopt`; `among.standing` as the last argument of `judgeFailures` in `readPullRequest`; `this.runsKept.drop(workItemId)` beside `this.waits.drop(workItemId)`.
- daemon-pull-request-stage.ts, daemon-open-pull-request.ts and daemon-merge-pull-request.ts take `runsKept` among their uses and pass it with the work item's id to `runChecks`.

The sentences:
- docs/architecture.md:678, in place of "Where GitHub does not give the runs, its list stands alone until the next read.": Where GitHub does not give the runs, the runs it last gave of that commit stand, and its list stands alone where it gave none since the daemon started. The event of a run that failed stands, with the word that it was handed on, while a check GitHub lists runs beside it.
- docs/architecture.ko.md:678, in place of "GitHub이 실행을 주지 않으면 다음 읽기까지는 GitHub의 검사 목록만으로 말합니다.": GitHub이 실행을 주지 않으면 그 커밋에서 마지막으로 받은 실행을 그대로 쓰고, 데몬이 시작한 뒤로 받은 것이 없으면 GitHub의 검사 목록만으로 말합니다. 실패한 실행의 이벤트는 GitHub 목록의 다른 검사가 도는 동안에도, 넘겼다는 표시와 함께 남습니다.
- changelog.md:5, in place of the sentence that opens "Where GitHub does not give Owlery the workflow runs": Where GitHub does not give Owlery the workflow runs, the work item keeps what GitHub last said of them for that commit, or reads what GitHub's list of checks says where it never said. It reads that list too where a workflow waits for a person's approval.
- run-checks.ts, the comment over `among`, and gaps.md:61, whose first bullet then says only what is left: a daemon that started since holds no answer, so its first read stands on GitHub's list alone where that call fails, and a run that ended while the calls fail reads as it last stood until one is answered.

The cases: test/watch-run-checks.test.ts, a failed run told once over a list that goes green, running and green, with `taken` set on it between; the same over a call that fails; test/run-checks.test.ts, which gives `RunChecks` a `RunsKept` and an id.
```

```aicd
verdict: fixed 5c36ab1452c7d56ea6b3bcfa3ea3545d6480e509
answer: The daemon keeps GitHub's last answer on the runs of each work item's newest head (`run-checks.ts#RunsKept`), one answer for a work item, and forgets it once the pull request is not open, the work item is archived or it left the lists. `failuresAfter` keeps the stored event of a run that failed in that answer (`ofHead`) while a listed check runs or failed, or the call failed, and lets it go once GitHub gives the run otherwise or the head moved. In place of the record's `standing`, which each reader of `among` passes on, `judgeFailures` reads the kept answer itself, so every place that stores a read has it with no value to thread. A merge judges a fresh answer alone (`RunChecks.forMerge`), and a kept one lets none in, which `run-checks.test.ts` holds. The replaced code handled a list that owes no run, an answer, and a call that failed or did not read: the first two store as before, and the third goes on from the kept answer where one came at that head. With `ofHead` empty, with the kept answer left unread and with nothing forgotten, the new cases of `watch-run-checks.test.ts` are red. One gap stands in `gaps.md`: a head that comes to hold more than 100 runs keeps what the daemon read before.
```

### 3. One call that fails while a workflow run goes on tells the person that the work item finished

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/run-checks.ts:50`, `apps/desktop/src/daemon/daemon-pull-request.ts:474`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts` (P1)
```

Why it matters: the pull request read "Checks running" for its workflow run. One read got GitHub's list and no answer for the runs, and the store then said "Checks passed". With no window open the daemon told "Finished" while the run went on, and told "Finished" a second time when the run had ended. The person who comes back at the first one finds "Checks running", or merges by the press, which looks at no check. This is the harm #2128 names, a green word before the last check is in, one failed call away. The base told it at every such gap, so the target is better and not whole. `frame/design.md` A15, a `chosen` row of `frame/plan.md` and `gaps.md:61` accept it, and none of them is a ground that passes it: the runs were known at that commit half a minute before.

The merge is not at risk. `RunChecks.forMerge` hands the merge its own answer, and a call that failed holds it.

The fix is the one of finding 2, whose `taken` goes on from the last answer at the same head:

```text
run-checks.ts#RunChecks.taken, as finding 2 gives it:
    this.last = { head, checks: checks ?? this.kept.at(this.workItemId, head) };
The case: test/watch-run-checks.test.ts, a run that goes on, a call that fails and a run that ended and passed, with [[FINISHED]] told once, after the last.
```

```aicd
verdict: fixed 5c36ab1452c7d56ea6b3bcfa3ea3545d6480e509
answer: The kept answer of finding 2 stands where the call for the runs fails, so a run that goes on reads "Checks running" through it, and "Finished" is told once, when the run ended. `watch-run-checks.test.ts` holds it with the notifications the daemon made. A daemon that started since has no answer to go on from, and `gaps.md` says what a failed first call then costs. The round's note on `chain-pull-request-merge.test.ts:71` is answered at `f2ad06816`: the case now counts every read of the runs before the merge and is red where the adoption asks twice. Cases that drive another program, of this pass: `watch-run-checks.test.ts` "is not said to have passed": the failed answer at 114 stands on the stored word shown at 112 and on the closed window shown at 113, the read at 116 on further reads shown at 115, the end on the daemon's own exit shown at 118; the same file, "has what GitHub gave of its runs kept": the answer at 127 stands on the stored word shown at 124, the read at 129 on the forgotten answer shown at 128; the same file, "keeps its event while", both rows: the answers at 237, 240 and 244 stand on the words shown at 235, 238 and 242 and the closed window shown at 236, the reads at 243 and 248 on those shown at 242 and 246, and the read at 249 on the notice shown at 247; `chain-pull-request-merge.test.ts:71`, the read of the calls stands on the merge the case awaited; none in `check-failures.test.ts`, `head-runs.test.ts` and `run-checks.test.ts`, functions called with values, and `chain-run.ts`, which hands out the calls its stand-in noted.
```

## Confirmations

What matched: whether the change does what the issue asks, for the part phase 3 takes. The issue names the script alone, and phase 1 answered its three items. The daemon's word was run in these cases: a green list and an empty one with a run queued, a list that grows job by job, a run that ends as passed, a workflow that could not start, and a daemon that starts again. It says "Checks passed" in none of them while the last answer it got holds a run that goes on.

What matched: whether what worked before still works. A merge of Owlery's judges `headRunsOf` as at the base (`apps/desktop/src/daemon/head-runs.ts:103`), reads GitHub's own list, and asks the runs in its own turn of the base (`run-checks.ts:36`). Findings 1 to 3 are the word's.

What matched: whether the tests protect the change. The seams are the watch's read, the adoption, the stage, the two presses, the turn of the base, the time to the next read and the key of a merge GitHub took. The build's record holds a red run for the reads and for the key, and this round broke the time to the next read and the key once more, each red in *Probes*. That an adoption asks for the runs once is held by no case: `apps/desktop/test/chain-pull-request-merge.test.ts:71` says so in a comment, and line 72 reads the first of the calls and not their number. The target does ask once (`apps/desktop/src/daemon/daemon-pull-request.ts:904`), and a break would cost one more call at an adoption, so this round opens no finding for it. Read, not run.

What matched: a cancelled run. Where a newer run of the same workflow for the same event passed, no entry stands, and two runs that began in one second are told apart by their id, as 48211365396 and 48211366099 of this repository, the first cancelled and the second passed. Where none passed, the run reads as failed, as GitHub's own list reads its cancelled jobs, and the merge says that the workflow concluded cancelled. A push that cancels the run of an older commit moves the head, so the older commit is read no more. Among 235 public pull requests no word changed for a cancelled run.

What matched: the notification over a restart. A daemon that started again on a failed run it had told kept the event's `since` and told nothing (P5, run over the changes of findings 1 and 2, which touch nothing a restart reads).

What matched: a failed run handed on. The session gets the workflow's name, the head and the run's address on GitHub, with "GitHub gave no text of this failure: read it at the check's address" (`apps/desktop/src/daemon/chain/comments-prompt.ts:54`), which is where the reason of a workflow that could not start stands.

What matched: a run that waits for the approval of a deployment, or never ends. GitHub lists the job of such a run as one that waits, so the line reads "Checks running" as at the base, the daemon stays six hours at most, and a merge says that the workflow is waiting.

What matched: the page of the daemon's calls. The counts of `apps/desktop/measurements/daemon-stay.md` follow from `daemon-stay-calls.test.ts` and the two times between reads: 240, 720 with 360 of each kind, 36, and 12 an hour more for each pull request at rest. Ten open pull requests at rest cost 120 requests of REST an hour of 5,000. Neither fix changes a count.

What matched: the two editions of the rule at line 678 say one thing, sentence by sentence, but for the sentences findings 1 and 2 replace.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case of the work item. The four lines it printed name this round's own probe file in the clone.

A head whose runs from a fork wait for an approval for thirty days is a case nobody named. GitHub then ends each such run as `completed`, `failure`, with no job, so the line turns from "Checks passed" to "Check failed:" a month later. 46 runs of the public pull requests ended as failed 30.0 days after they started, on their first attempt, and one looked up had no job. Owlery follows a pull request of a fork only where a work item already holds its address (`apps/desktop/src/daemon/pull-request-find.ts:322`), so this round opens no finding for it and hands it back as a limit for `gaps.md`.

Cases that drive another program:
- `apps/desktop/test/watch-run-checks.test.ts` "is said to have checks that run where": the read at 111 and the window's leaving at 113 stand on the run in the store, shown reached by `holdsRun` at 110; the read at 117 stands on four further reads, shown reached by `readsOn` at 114, and the span at 116 is one an exit must not come in; the read at 120 stands on the exit and the notice before it, shown reached by `exit` at 119, since the daemon asks to exit once the program that shows notices ended
- the same file, "is never said to have passed between a job": the read at 126 stands on reads that ended, shown reached by `readsOn` at 125; each change of the list, at 130, 133 and 136, stands on the read of the one before, shown reached at 129, 131 and 134; the read at 138 stands on the exit, shown reached at 137
- the same file, "is read again by a daemon that starts again": the close at 144 stands on the run in the store, shown reached at 143; the read at 148 and the leaving at 149 stand on the second daemon's read, shown reached by `says` at 147; the read at 151 stands on the exit, shown reached at 150
- the same file, "keeps a daemon no longer than the six hours": the leaving at 157 stands on the stored run, shown reached at 156; the read at 160 and the clock's step at 161 stand on reads made since the step before, shown reached at 159; the read at 163 stands on the exit, shown reached at 162
- the same file, "is said so by %s that opened it": the reads at 172 and 173 stand on the chain's rest or the press's answer, shown reached at 170 and 171
- the same file, "is said so by the look that finds one": the reads at 183 and 184 stand on the stored pull request, shown reached at 182
- the same file, "is said to have a check that failed, linked": the reads at 194 and 198 stand on the stored failure and on reads after the clock's step, shown reached at 193 and 197; the reads at 202 and 203 stand on the event of the new start, shown reached at 201
- the same file, "tells the check that failed where no window": the leaving at 209 stands on the stored run, shown reached at 208; the read at 212 stands on the exit, shown reached at 211
- the same file, "asks for no text of the run where a check": the reads at 219 and 220 stand on the stored failure and further reads, shown reached at 217 and 218
- the same file, "is said to have passed, as GitHub lists it": the reads at 234 and 235 and the leaving at 236 stand on the stored word, shown reached at 233; the read at 238 stands on the exit, shown reached at 237
- `apps/desktop/test/stay-merges.ts` `leaves`: the socket's close stands on the wait for each merge, shown reached by the `until` before it, and its return on the daemon's end of the connection, shown reached by the one after it
- `apps/desktop/test/daemon-stay-merge.test.ts` "stays while a workflow run of the head and then a check": the run's end stands on the check stored as running, shown reached by the `until` on the stored list; the last read stands on `exit`
- the same file, "goes on through reads that GitHub or git did not answer": each answer given back stands on both merges unread, shown reached by `unsettled`, and the last two acts on reads that judged them, shown reached by the `until` that ends the loop; the last read stands on `exit`
- the same file, "ends once each merge waits for the person, here as a draft" and "ends once each merge waits for %s": the end of the runs stands on no merge being waited for, shown reached by the `until` on `mergeWaits`; the reads after stand on `exit`
- the same file, "holds no wait for a work item whose id is free": the drop and the read after it stand on two judged merges, shown reached by the `until` on settled waits
- `apps/desktop/test/daemon-stay-persons.test.ts` "ends where git refused the commit": the refusing program stands on the wait for the first merge, shown reached by the `until` before it; the end of the runs and the socket's close stand on the hold in the lists, shown reached by the client's `until`; the read stands on `exit`
- the same file, "ends where the base %s once they left": the end of the runs stands on the lapse told and the wait ended, shown reached by the `until` on both; the read stands on `exit` and on two notices, shown reached by the `until` after it; the last read stands on three more reads, shown reached by the last `until`
- `apps/desktop/test/daemon-stay-limit.test.ts` "makes at the last read a merge": the answers set at 45 to 47 stand on no read under way, shown reached at 44; the read at 52 stands on the merge stored and the program's run, shown reached at 49, and the span at 51 is one an exit must not come in; the reads at 56 to 58 stand on the exit, shown reached at 54
- `apps/desktop/test/daemon-stay-calls.test.ts` "asks for the pull request and the runs", "asks for the pull request a build waits for" and "asks for a merge given to Owlery": the calls stand on a whole read that asked what the one before asked, shown reached by `oneRead`, which waits for the read and the comments read after it
- `apps/desktop/test/daemon-bring-up.test.ts` "keeps the turn while every check listed": the reads at 816 and 818 stand on the hold in the lists and two answered `readLists`, shown reached at 812 and 815; the read at 822 stands on the merge of the base, shown reached at 821
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "says in what it stores that a check runs": the press stands on the answered read of the watch, shown reached by `pressing`; the last read waits for the word itself
- `apps/desktop/test/watch-merge.test.ts` "holds the merge while a workflow run of the head has not ended": the reads at 191 and 193 and the failure at 194 stand on both holds, shown reached at 189; the reads at 197 and 198 and the end at 199 stand on the hold of the failure, shown reached at 196; the read at 202 stands on the merge, shown reached at 201
- the same file, "holds each merge with the release's sentence": its assertion on the calls stands on an answered `readLists`, shown reached by the client's wait for `done`
- `apps/desktop/test/watch-merge-persons.test.ts` "is asked no second time where a workflow run of the head began": the reads at 237 and the run's start at 238 stand on the first judged read, shown reached at 236; each later read stands on an answered `readLists`, shown reached by `readAgain`, and the second daemon on the first one's end, shown reached by the awaited close at 243
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected, the cleared pull request": the reads of the calls stand on the merge's call, shown reached by the `until` on `merges`
- `apps/desktop/test/daemon-pull-request.test.ts` "reads the pull request at a client's hello and again while its checks run": the reads of the calls stand on the word passed in the lists, shown reached by the client's `until`
- the same file, "reads the pull request again at a `readLists` with one gh pr view": the reads stand on the answered `readLists`, shown reached by the client's wait for `done`
- `apps/desktop/test/gh-stand-in.test.ts` "answers the reads a merge takes" and "refuses with exit 97 a gh api": each read of the calls stands on the end of the program the case started, shown reached by its awaited close
- none in `apps/desktop/test/chain-run.ts`: which calls of the stand-in its lists hold; `apps/desktop/test/check-failures.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/run-checks.test.ts`: functions called with values

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` its ten added lines call the runs' own module at the reads this file already holds, and no judgment of a run stands in it.

One subject: `apps/desktop/test/daemon-bring-up.test.ts` the changed case is one of the turn of a base, which is what the file's cases are about.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Phase 3 on the real path, the built app that follows a pull request of this repository from its opening | `gaps.md` `## Not verified` 4 | the orchestrator, by the agent it gave the run to |
| The full suite, the repository-wide lint and the typecheck of the gate | `gaps.md` `## Not verified` 5 | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts`, P1: a list that passed and a run in progress, then one call of the runs that fails, then the run in progress again, then passed, with no window | "Finished" told while the run went on, and "Finished" told again at its end |
| the same run, P2: a workflow that could not start, one call that fails, the same answer again | the event's `since` moved from ...000 to ...001; told: "Finished", then "Check failed: check" |
| the same run, P3: `package` could not start, beside a workflow whose jobs `changes`, `unit` and `check` come one after another | the word: failed, pending, failed, pending, failed; the event gone and made anew at each; "Check failed: package" told three times |
| the same run, P4: a run of `workflow_dispatch` that was cancelled, one of `dynamic` of GitHub's review agent that failed, and one of it in progress, each beside a list that passed | "Check failed: deploy a preview" and "Check failed:" with the review's name, each told; "Checks running" for the third |
| `node test_tmp_world.mjs` and `node test_tmp_events.mjs`: `runChecksOf` of the target over GitHub's answers for the 360 newest open pull requests of twelve public repositories | 235 whose list reads passed or empty; 34 words changed: 2 for the review agent, the others for workflows that failed or could not start and listed no job; none for a cancelled run. Of the runs of `dynamic` looked up, those of code scanning stand in GitHub's list and none of the review or session agents does |
| the same answers through the change of finding 1 | 32 words changed: the two are gone and no other |
| `node test_tmp_runs.mjs`: `runChecksOf` over the runs of the 259 commits of this repository that hold a run among its 300 newest cancelled ones | a newer run that passed leaves no entry, two that began in one second among them |
| the probe in a second clone with the changes of findings 1 and 2, `node scripts/test-in-electron.mjs test/test_tmp_round.test.ts test/run-checks.test.ts test/head-runs.test.ts test/check-failures.test.ts test/watch-run-checks.test.ts test/daemon-stay-calls.test.ts` | exit 1, `Tests 8 failed \| 74 passed (82)`, and each failure is a wait or a shape the change alters. P1, P2 and the three of P4 wait 30 s for the wrong word and it never comes: P1 stays "pending" and P2 "failed" while each call fails, and P4 lists no run. P3 passes with one `since` and "Check failed: package" told once. Three cases of `test/run-checks.test.ts` compare the whole answer, which now has `standing`. All of `head-runs`, `check-failures`, `watch-run-checks` and `daemon-stay-calls` pass |
| the same run, P5: a daemon that starts again on a failed run it told | the event's `since` is the same after the restart, and "Check failed: check" told once. Run over the changes, which do not touch what a restart reads |
| break: `this.waits.soon(item.id, before, read)` given GitHub's own list, `{ ...read, list: viewed.list }`; `node scripts/test-in-electron.mjs test/watch-run-checks.test.ts --bail 1` | red: `Tests 1 failed \| 4 passed (15)`, the case of the six hours, stopped there by `--bail 1` |
| break: `holdKept` by `asksAt` in place of `askedAt`; `node scripts/test-in-electron.mjs test/pull-request-watch.test.ts` | red: `Tests 1 failed \| 82 passed (83)`, the case of A22 that keeps the hold of a merge the queue let go |
| `node scripts/documents-check.mjs`; `node scripts/file-sizes-notice.mjs --grew origin/release/next` | exit 0; exit 0, the two files of the `One subject:` lines |
