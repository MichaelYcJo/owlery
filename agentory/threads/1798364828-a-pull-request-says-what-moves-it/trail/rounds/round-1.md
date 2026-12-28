# Review round 1: 1798364828-a-pull-request-says-what-moves-it

```aicd
target: 0321576f8 against origin/release/next
```

## Findings

### 1. Owlery's push of a mark overwrites what the person wrote in the pull request's description while the push ran

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:296`, `apps/desktop/src/daemon/pull-request-send.ts:304`, `apps/desktop/test/watch-marks.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts`, its case P2, a probe of the clone; read `apps/desktop/src/daemon/pull-request-send.ts:205`
```

Why it matters: `sendMarks` reads the description at its list of the open pull requests, composes the new body from it, and only then pushes. The push runs the person's `pre-push` hooks and may take up to 60 s. `gh pr edit` then writes the body composed before all of that. In the probe the person added the line "Closes #8, which I added on GitHub." while the remote took the push. The body Owlery wrote did not hold the line, and the pull request merged without it. Since #2154 a merge closes no issue that the description does not name, so issue #8 also stays open, and nothing tells the person. `replacedBody` says of the body that every other line stays as the person wrote it. `sendHead`, the pull request stage's send, lists the pull request after its push on its usual way, so its window is only the time it takes to compose.

The fix composes the body before the push, so one that Owlery cannot write into still keeps the push back. It then reads the description again after the push and writes from that. A list that fails there, or that no longer holds the pull request, ends as `unwritten`, which the next read writes. The probe, the 23 cases of `test/watch-marks.test.ts` and the typecheck pass with it, together with the fixes of findings 2 and 3.

```ts
// apps/desktop/src/daemon/pull-request-send.ts#sendMarks, in place of line 296
  const body = await given.body();
  await replacedBody(worktree, given.from, head, open, body);

// and in place of line 304, inside the `try`
    // The person can edit the body on GitHub while the push and its hooks run, so the body written is the one GitHub gives after it.
    const now = (await followedOn(cli, [branch], given.url)).listed.find(({ url }) => url === given.url);
    if (now === undefined) throw new Error(`GitHub lists pull request #${String(given.number)} no more as open from the branch ${branch}`);
    await replaceSections(cli, worktree, given.from, head, now, body, given.bodyFile);

// and in its comment, in place of "The body is composed before the push, so one Owlery cannot write into keeps
// the push back."
 * The body is composed before the push, so one Owlery cannot write into keeps
 * the push back, and again after it from what GitHub then holds, so an edit
 * the person made meanwhile stays.

// apps/desktop/test/watch-marks.test.ts, in "what moves while Owlery sends (S8 to S10)"
  it("keeps what the person wrote into the description on GitHub while the push ran", async () => {
    const w = await published();
    const [own] = JSON.parse(w.gh.holds("list")!) as [Record<string, unknown>];
    const edited = join(w.bare, "edited.json");
    writeFileSync(edited, JSON.stringify([{ ...own, body: "Closes #7.\nCloses #8." }]));
    // The remote notes the edit as it takes the push, so the edit lands after the send's first list.
    standIn(join(w.bare, "hooks", "pre-receive"), `cat > /dev/null; cp '${edited}' '${join(w.made.base, "merge-gh", "list")}'`);
    w.marks(1);
    const c = await w.window({ prPollMs: 200 });
    await merged(w, c);
    expect(w.gh.holds(`body-${String(w.first.id)}`)).toContain("Closes #8.");
  });
```

```aicd
verdict: fixed b078ac28c
answer: `sendMarks` writes the body it composes, after the push, from what GitHub lists then. The composition before the push stays, so a body Owlery cannot write into still keeps the push back. `watch-marks.test.ts` "keeps what the person wrote into the description on GitHub while the push ran" is red with the body GitHub listed before the push. Cases that drive another program: `watch-marks.test.ts` "keeps what the person wrote into the description on GitHub while the push ran": the edit lands in the remote's `pre-receive` hook, so inside the push
```

### 2. Where the person came to merge the base themselves, the view says Owlery pushes the marks, and Owlery never does

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/shared/merge-offer.ts:57`, `apps/desktop/src/shared/merge-offer.ts:56`, `apps/desktop/test/merge-offer.test.ts:96`, `docs/product.md:133`, `docs/product.ko.md:133`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts`, its case P1, a probe of the clone; executed `git grep -c -F "Owlery pushes them to the pull request" -- .`; read `apps/desktop/src/daemon/daemon-pull-request.ts:663`, `apps/desktop/src/daemon/chain/pull-request.ts`
```

Why it matters: the person gives Owlery the merge into `release/x`, and later adds `release/*` to the repository's "Branches you merge". Then they mark the last step taken. The same follows where the base becomes the repository's default branch. The hold says "Owlery never merges into release/x, which matches release/* of the branches you merge, so that merge is left to you.", with `personHold` `into`. Beside it "Merge" stays disabled with "Owlery pushes them to the pull request once nothing else it judges holds the merge". In the probe Owlery pushed nothing over three reads, and it will push nothing while that setting stands. At the base commit the same state read "Push the branch, or bring GitHub's head into it." by `branchNotPushedSays`, which is what the person has to do, so this work takes the one true instruction away. A person who then merges on GitHub merges without the mark.

The search prints `apps/desktop/src/shared/merge-offer.ts` and its case. It is a sample: the two editions of the product document state the fact in other words, and the snippet covers them. `personHold` `into` also stands where the pull request goes into another base than the one chosen, and there `marksUnsent` is not set, so the sentence changes in the reported case alone.

```ts
// apps/desktop/src/shared/merge-offer.ts, in place of lines 56 and 57
/** The sentence of a branch whose head is not the pull request's head on GitHub: Owlery's push of marks, or, where none is to come, as where the merge into that base is the person's (`PersonHold`'s `into`), or two failed (its `head`), the person's of the branch. */
const unpushedSays = (branchHead: string, { head, marksUnsent, personHold }: PullRequest): string => (marksUnsent === true && personHold !== "head" && personHold !== "into" ? MARKS_UNSENT_SAYS : branchNotPushedSays(branchHead, head));

// apps/desktop/test/merge-offer.test.ts, in place of line 102, the expectation on `personHold: "head"`
    for (const personHold of ["head", "into"] as const) expect(at({ personHold })).toEqual({ is: "refused", why });

// docs/product.md, in place of "until that push failed twice."
until that push failed twice, or where the merge into that base is the person's.

// docs/product.ko.md, in place of "그 push가 두 번 실패한 뒤에는 앞의 말로 돌아갑니다."
그 push가 두 번 실패한 뒤나 그 기준으로의 머지가 사람의 일일 때는 앞의 말을 씁니다.
```

```aicd
verdict: fixed b078ac28c
answer: `unpushedSays` asks for the person's push at `personHold` `into`. The guard for `head` is gone from it, since `send` takes `marksUnsent` off from the second failed push on, which also mends the entry this round left outside its findings: beside a stopped chain the hold said to push and "Merge" said that Owlery does. `docs/product.md` and its Korean twin name both. The cases are the one of S11 in `merge-offer.test.ts` and `watch-marks.test.ts` "has the view ask for the push as its hold does from the second failure on, where a chain stands stopped and the line does not wait for the push". `git grep -c -F "Owlery pushes them to the pull request"` prints `merge-offer.ts` and `merge-offer.test.ts`, once each, both the sentence itself, which stands. Cases that drive another program: `watch-marks.test.ts` "has the view ask for the push as its hold does from the second failure on, where a chain stands stopped and the line does not wait for the push": the remote's hook refuses each push, and the case waits for the second refusal's sentence
```

### 3. Owlery pushes a mark's commit that the person took off the branch while the send ran

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/pull-request-send.ts:300`, `apps/desktop/src/daemon/pull-request-follow.ts:214`, `apps/desktop/test/watch-marks.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts`, its case P4, a probe of the clone; read `apps/desktop/src/daemon/merge-ask.ts`
```

Why it matters: the read judges the branch's head, and `sendMarks` then asks GitHub and the remote before it pushes that commit by its id. Nothing asks the branch again. In the probe the person amended the mark's commit while the send waited at `gh pr list`. Owlery pushed the old commit, though the branch held it no more. The branch and the pull request then part in both directions, so the person's own push is refused as no fast-forward, and only a forced push or a merge of the commit they removed brings the two together. A reset that takes the mark back meets the same. The time is the few seconds of the send, so this is rare. No wrong merge follows, since `askMerge` reads the branch's head again before a merge, and this fix gives the push the same read.

A commit that landed after the mark does not stop the push, as S10 has it, because the branch still holds the mark. With the fix, the probe's old commit stayed unpushed, and the 23 cases of `test/watch-marks.test.ts` passed.

```ts
// apps/desktop/src/daemon/pull-request-send.ts, among the imports
import { branchHead } from "./branch-since-base";
import { fileAt, holdsCommit } from "./commit-reads";

// #sendMarks, one more member of `given`, the local branch's name
  local: string;

// right before `const by = given.inTheWay();`, line 300
  const stands = await branchHead(worktree, given.local);
  if (stands === null || !(await holdsCommit(worktree, stands, head))) throw new Error(`the branch ${given.local} holds that commit no more`);

// apps/desktop/src/daemon/pull-request-follow.ts, line 214, in the call of `sendMarks`
  local: branch,

// apps/desktop/test/watch-marks.test.ts, in "what moves while Owlery sends (S8 to S10)"
  it("pushes no mark the branch holds no more, as after the person amended its commit", async () => {
    const w = await sending();
    write(w.first.worktree, "feature.txt", "More.\n");
    git(w.first.worktree, "add", "feature.txt");
    git(w.first.worktree, "commit", "--quiet", "--amend", "--no-edit");
    w.goes();
    // The read that comes after the send judges the branch as it now stands.
    await w.c.until(() => (pull(w, w.c).held?.includes(`is not the branch's head ${head(w.first.worktree).slice(0, 7)}`) === true ? true : undefined));
    expect([w.there(), w.pushes()]).toEqual([w.at.start, []]);
  });
```

```aicd
verdict: fixed b078ac28c
answer: Fixed in another shape than the paste-ready one. Right before `inTheWay`, `sendMarks` reads the clone's branch and answers `moved` where it holds the commit no more. The read then says what it says of a branch that moved before a merge, and the next read judges the new head. An error thrown there would have been kept as a failed send, saying that Owlery could not send a commit that is no longer the branch's. A commit that landed after the mark leaves the push as it is. Cases that drive another program: `watch-marks.test.ts` "pushes no mark the branch holds no more, as after the person amended its commit": the send is held at its list of the pull requests while the case amends the commit
```

### 4. That a sent mark takes the base's turn stands in no document and in no case

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:702`, `docs/architecture.md:697`, `docs/architecture.ko.md:697`, `apps/desktop/src/daemon/base-bring-up.ts:5`, `apps/desktop/src/daemon/daemon-bring-up.ts:18`, `apps/desktop/test/daemon-stage-turn.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-pull-request.ts`, the call taken out, over `test/watch-marks.test.ts`, `test/unsent-marks.test.ts` and `test/daemon-stage-turn.test.ts`, which survived; executed `git grep -n -F "takes the same turn once its pull request stage" -- docs apps/desktop/src`
```

Why it matters: after a send, `mergeRead` has the work item take its base's turn, so that Owlery brings no other work item of that base up while the checks of the mark run. That is right: without it, the other one is brought up, the marked one merges, and the other lacks the base's tip again, at the cost of one more gate's run and one more hosted run. The build changed who takes the turn and says so in one comment of the code alone. With the call taken out every case passes. The world of `test/watch-marks.test.ts` cannot show it: its base `release/x` is a local branch of the clone, and `takesAtStage` gives a turn for a remote's branch alone. `docs/architecture.md`, which lists who takes the turn, names the pull request stage alone. The two heads of files named above state the same, and the search on the document's words does not find them.

The snippet gives the document's sentence in both editions. The case is described, since the world of `test/daemon-stage-turn.test.ts` holds no step left.

```md
docs/architecture.md, in place of "takes the same turn once its pull request stage at `cleared` has opened its pull request or pushed to it, where no other work item holds the turn,":
takes the same turn once its pull request stage at `cleared` has opened its pull request or pushed to it, or once the daemon has pushed the commits that mark its steps taken, where no other work item holds the turn,

docs/architecture.ko.md, in place of "`cleared`의 PR 단계가 PR을 열거나 열린 PR에 push한 뒤 다른 작업이 차례를 쥐고 있지 않으면":
`cleared`의 PR 단계가 PR을 열거나 열린 PR에 push한 뒤, 또는 할 일을 마쳤다고 표시한 커밋을 데몬이 올린 뒤 다른 작업이 차례를 쥐고 있지 않으면

The heads of `base-bring-up.ts` and `daemon-bring-up.ts` gain "or once it sent marks of steps taken (#2097)" after what they say of the stage.

The case, in `test/daemon-stage-turn.test.ts`: a world of `broughtCleared` whose taking work item's record holds a step left before its chain clears it, both pull requests open, the checks of both running. The step is marked taken and the mark reaches the remote. Then the waiting work item's checks pass, and its hold reads `BEHIND`, the sentence that names the taking work item, and its worktree holds no merge. With the call taken out, the waiting one is brought up.
```

```aicd
verdict: fixed b078ac28c
answer: `docs/architecture.md` and its Korean twin, the heads of `base-bring-up.ts` and `daemon-bring-up.ts`, and the comments of `takesAtStage` and `onStage` say that a sent mark takes the turn. They say it of the pull request the daemon stores, since `onStage` reads the base from the store: where the look finds the pull request and sends in one read, no turn is taken, which `gaps.md` *Not done* now holds with its cost. `git grep -n -F "takes the same turn once its pull request stage"` prints `docs/architecture.md:697` alone, which goes on with the mark. Cases that drive another program: `daemon-stage-turn.test.ts` "is taken as well once Owlery sent the mark of a step taken to the open pull request, whose checks run anew (#2097)": it waits for the stored head to be the mark's commit, which is stored after the turn is taken, before the other work item is read
```

### 5. No case holds that the commit of a mark has the pull request read at once

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-pull-request.ts:385`, `apps/desktop/test/watch-marks.test.ts`, `agentory/threads/1798364828-a-pull-request-says-what-moves-it/gaps.md:20`
evidence: executed `agentic mutate src/daemon/daemon-pull-request.ts`, the judging of the marks made 3 s slower with the line and without it, over the case P3 of `test/test_tmp_marks.test.ts`; executed `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts -t P6` with the line and without it
```

Why it matters: this answers the mutant the build left. A person does meet a wait without the line. What holds the merge must be no hold of the record, such as a failed check or a draft, and the daemon must read the branch's new head before `marksCommitted` stored that marks wait. That read of the head then finds nothing that makes a read due. With git 3 s slower at that place, the mark went out 5.0 s after the press with the line, and not within 15 s without it. The next read then comes after the rest of `PR_REST_POLL_MS`, 5 minutes, and GitHub's checks at the new head start that much later. S2 promises that the commit of a mark makes the read due at once, and the build's cases pass without the line. `gaps.md` *Not done* names the case as not written.

One more line of the kind has no case, and no snippet here: `soon = sent === true;` of `adopt`, at `apps/desktop/src/daemon/daemon-pull-request.ts:881`. Without it, a pull request that the look finds and whose marks that same read sends is read again only after the 5 minutes, where GitHub lists no running check at that moment. The mutant of it survived too.

The case below holds the line that makes the read due. It passes with the line, and fails at its wait for the push without it. The line stays as it is. The bullet of `gaps.md` that opens "A case for the read a mark has due at once" goes with the fix.

```ts
// apps/desktop/test/watch-marks.test.ts, last in "a step marked taken, whose commit the merge waits for (S1 to S3)"; `checkRun` joins the import from "./watch-merge-cases"
  it("has the pull request read at once where what holds the merge is no hold of the record, though the branch's new head was read before the marks were judged (S2)", async () => {
    const w = await published();
    w.gh.set(`checks-${String(w.first.id)}`, JSON.stringify([checkRun("inspection", "SUCCESS"), checkRun("build", "FAILURE")]));
    const c = await w.window({ prPollMs: 200 });
    await c.until(() => (pull(w, c).held?.includes("The check build failed") === true ? true : undefined));
    await readAgain(c, 1);
    // Git answers which commits part the branch only once the daemon read the branch's new head, which makes no read due by then, since nothing stored says yet that marks wait.
    const answers = join(w.made.base, "answers");
    failingGit(w.made.base, `case "$*" in *"^${w.at.start}"*) while [ ! -e '${answers}' ] && [ -d '${w.made.base}' ]; do sleep 0.1; done ;; esac`);
    await take(w, c, 1);
    await c.until(() => (c.workItem(w.first.id)?.branchHead !== w.at.start ? true : undefined));
    expect(pull(w, c).marksUnsent).toBeUndefined();
    writeFileSync(answers, "");
    await until(() => (w.pushes().length > 0 ? true : undefined), "the push");
    expect(w.pushes()).toEqual([`${w.at.start} ${head(w.first.worktree)}`]);
  });
```

```aicd
verdict: fixed b078ac28c
answer: Two cases of `watch-marks.test.ts` *the read a mark has due (S2)* hold the two lines, that of `marksCommitted` and `soon = sent === true;` of `adopt`, and each is red with its line taken out. The bullet of `gaps.md` is gone. In `trail/phases/phase-2.md` the sentences that the ninth mutant's line "stays unverified" and that a gaps bullet holds it are no longer true. Cases that drive another program: `watch-marks.test.ts` "comes at once where what holds the merge is no hold of the record, though the branch's new head was read before the marks were judged": git's answer on the marks is held until the daemon stored the branch's new head; `watch-marks.test.ts` "comes soon again after the look found the pull request and sent the marks in one read, so the merge goes": the look's list is held until the window is ready
```

### 6. The changelog says Owlery pushes only marks, and every other commit is the person's to push

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364828-a-pull-request-says-what-moves-it/changelog.md:6`
evidence: executed `git grep -n -F "Owlery pushes only commits" -- .`, which prints that line alone; read `docs/architecture.md:577`, `apps/desktop/src/daemon/pull-request-send.ts:171`
```

Why it matters: the release's text is made from this file, and its reader decides from it what to push. The chain's pull request stage and the press of "Open pull request" push the branch's whole head, as before, also where the merge is the person's. The sentences as written say that they do not. `docs/architecture.md` states the bound right: "Outside a chain's stage and a person's press it pushes one thing of a work item's branch, commits that only mark steps taken."

```md
- **After a mark, Owlery pushes only commits that mark steps taken and change nothing else.** A chain and your own press push the whole branch as before. Outside those, every other commit that GitHub lacks is still yours to push. Owlery never forces the push, and it sends no mark by itself where the merge is yours.
```

```aicd
verdict: fixed 360e264cb
answer: The bullet says what goes after a mark, and that a chain and the person's press push the whole branch. The read of the whole fragment corrected five more sentences: that GitHub never got the commit, that the work item names the other step, what the view says while marks wait and after each failed push, the time of the next try, and when the line of an uninspected route calls the person. `git grep -n -F "Owlery pushes only commits"` prints line 6 of `changelog.md` alone, which now opens "After a mark".
```

## Confirmations

What matched: the change does what #2097 asks. A mark after a chain of a pane, a stopped chain or a daemon that ended reaches the pull request by itself and the merge follows, at `apps/desktop/src/daemon/daemon-pull-request.ts:662` and `apps/desktop/src/daemon/pull-request-send.ts:288`, run in the cases of S1 to S3 of `apps/desktop/test/watch-marks.test.ts` and read whole.

What matched: the change does what #2064 asks. The sentence and the missing button on a route that takes no inspection stand at `apps/desktop/src/shared/uninspected-route.ts` and `apps/desktop/src/shared/pull-request-offer.ts`, read with their cases in `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/pull-request-press.test.ts` and `apps/desktop/test/open-pull-request-view.test.ts`.

What matched: the push can carry no commit but those the read judged. It names one commit by its id and is never forced. `apps/desktop/src/daemon/unsent-marks.ts` lets through only commits with one parent that change `decisions.md` of the work item's own directory and turn `left` into `taken`. A merge commit, an empty commit, a closing record and a mark beside another change each stop it. It goes to the remote of the base, to a branch whose one open pull request is the stored one and is no fork's, and only where `git ls-remote` shows GitHub's head or the mark there. Read, with the cases of S5, S8, S9 and S10.

What matched: a second push does not come. Where the remote's branch already stands at the mark, nothing is pushed, and beside a chain that starts meanwhile the branch takes the mark once, by the two S8 cases.

What matched: no merge goes out without the mark or without the person's word. A step left holds the merge. A mark not committed yet is counted in the hold of the record. After the commit the two heads differ until the send. `apps/desktop/src/daemon/merge-ask.ts` reads the branch's head, the base and what stands in the way again after #2154's read of the merge's message, and a failed read of that message holds the merge. The two works were read together there.

What matched: the hand-joined merge of the base lost nothing of either side. `git show --remerge-diff 0321576f8` shows the imports of two tests, the stand-in's answers of both works and the paragraphs of both works kept, and a comparison of the added and removed lines of the base's range with those of the merge shows only the lines both works changed.

What matched: the choices the phases left to the build hold. `body` for a push that went and whose body failed is right, since the marks then stand on GitHub and `head` would tell the person to push. The hold `route` before the others is right, since none of the later holds can end there. A restart that tries a stored failed send at once costs one try and calls nobody anew. The sentence of `docs/product.md` that no row of `## Rule changes` names is true but for finding 2. Both editions of each changed document say one thing, and each row of `## Rule changes` stands in its document.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's word and the commit of it, and gains the one call that tells the pull request a mark was committed.

One subject: `apps/desktop/src/daemon/github.ts` holds the calls of the person's `git` and `gh` that reach a remote or GitHub, and gains the read of one branch's head on a remote.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store of the repositories and their work items, and gains one field's name.

One subject: `apps/desktop/test/repositories.test.ts` holds the cases of that store, and gains the lines of that one field.

Cases that drive another program:
- `apps/desktop/test/watch-marks.test.ts` "is committed, sent to the pull request": the mark at line 80 stands on the hold of the step, shown reached by line 79; the reads from line 82 stand on the merge, shown reached by line 81.
- `apps/desktop/test/watch-marks.test.ts` "is sent by the first read of a daemon": the reads from line 102 stand on the push, shown reached by line 101.
- `apps/desktop/test/watch-marks.test.ts` "waits while another step is left": the first mark stands on the hold, shown reached by line 109; the first hold and the pushes stand on a read after the mark, shown reached by lines 113 and 114; the second mark stands on the read git failed, shown reached by line 121; the push and the head stand on lines 125 and 128; the last reads stand on line 134.
- `apps/desktop/test/watch-marks.test.ts` "is no more said to be Owlery's to push": the mark stands on the draft's hold, shown reached by line 144; the commit after it stands on the read the mark had due, shown reached by lines 146 and 148; the last reads stand on line 152.
- `apps/desktop/test/watch-marks.test.ts` "is sent by that read, which stores": the mark stands on the read that waits at GitHub, shown reached by line 163; the release stands on line 166; the reads after it stand on lines 169 and 170.
- `apps/desktop/test/watch-marks.test.ts` "is pushed by nobody but the person": the reads stand on the hold `head` and one more read, shown reached by lines 193 and 194.
- `apps/desktop/test/watch-marks.test.ts` "calls nobody at the first failure": the reads stand on the second failure, shown reached by line 214; the end of the daemon stands on the same; the hook taken away stands on the next daemon's hold, shown reached by its wait before the pause; the last push stands on the merge at line 229. The pause of 2 s shows that nothing changes, and a slower machine leaves it as true.
- `apps/desktop/test/watch-marks.test.ts` "asks nothing of the remote again": the reads stand on lines 239 and 240.
- `apps/desktop/test/watch-marks.test.ts` "holds the merge as the person's where the body": the reads stand on line 250, and the last push on the merge at line 254.
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing where the branch carries a `.env` file": the reads stand on line 275.
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing over the same commit the person pushed": the person's push stands on the send that waits, shown reached by line 289; the reads stand on lines 298 to 300.
- `apps/desktop/test/watch-marks.test.ts` "forces no push over a commit another put": the change of the remote stands on line 289; the reads stand on the hold at line 311.
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing where the pull request": the new list stands on line 289; the reads stand on the hold at line 327.
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing once the person": the change of the route stands on line 289; the reads stand on the commit of the change and one more read, shown reached by lines 341 and 342.
- `apps/desktop/test/watch-marks.test.ts` "pushes nothing once the record holds another step": the release stands on the step read, shown reached by line 349; the reads stand on lines 351 and 352.
- `apps/desktop/test/watch-marks.test.ts` "carries the commit judged": the later commit stands on line 289; the reads stand on lines 361 to 363.
- `apps/desktop/test/watch-marks.test.ts` "has the branch take the marks once": the start of the chain stands on line 289; the reads stand on the chain's end and the push, shown reached by lines 374 and 375.
- `apps/desktop/test/watch-marks.test.ts` "waits for the person, whose merge it is": the reads stand on line 397, and the later ones on the reads at lines 400 and 406.
- `apps/desktop/test/open-pull-request-view.test.ts` "says on the direct route, with no button": the first press stands on the sentence drawn, and the second on the sentence after the commit, each shown reached by the `app.until` before it; each refusal stands on the daemon's answer to its request, and so do the last reads.
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "refuses with the sentence of the route": the press stands on the lists the helper `pressing` asked again, and the reads on the answer to the press.
- `apps/desktop/test/chain-pull-request-merge.test.ts` "holds the merge the person chose in the form": the push stands on the chain at rest, and the reads on the hold, shown reached by the `c.until` before them.
- none in `apps/desktop/test/unsent-marks.test.ts`: git's own answers, each waited for by the call; `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/merge-offer.test.ts`, `apps/desktop/test/pull-request-offer.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-press.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-merge-pull-request.test.ts`, `apps/desktop/test/view-open-pull-request.test.ts`: functions over values and the store's own file; `apps/desktop/test/watch-merge-cases.ts`: the stand-in's answers alone, with no act and no wait of a case.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the test files that read the change pass at the target, with the lint and the typecheck over the whole tree. The row's label `unverified` is honest | `gaps.md` `## Not verified`, row 1 | the orchestrator's broad gate |
| A merge that GitHub itself makes after a sent mark | `gaps.md` *Not done* | the first work item of this repository whose person marks a step after the release |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts`, P1: a base the person came to merge themselves, over a mark | Held with `into` and `marksUnsent`. "Merge" says that Owlery pushes the marks. No push over three reads. Finding 2. |
| The same, P2: the description edited while the remote takes the push | The body written lacks the edit, and the pull request merged without it. Finding 1. |
| The same, P3: a mark while a failed check holds the merge | Pushed 2.9 s after the press. |
| The same, P4: the mark's commit amended while the send waits at `gh pr list` | The old commit was pushed, and the branch does not hold it. Finding 3. |
| The same, P5: a mark committed beside a decision, with no chain of the daemon | The inspection lapsed, the line says so, and nothing was pushed, as `frame/design.md` *Cases left out* has it. |
| `agentic mutate src/daemon/daemon-pull-request.ts` with 3 s before the judging of the marks, over P3 | With the line that makes the read due: pushed 5.0 s after the press. Without it: no push in 15 s. Finding 5. |
| `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts test/watch-marks.test.ts test/merge-offer.test.ts` with the fixes of findings 1 to 3 | Exit 0, 55 passed. P1 says "Push the branch, or bring GitHub's head into it.", P2 keeps the edit, P4 pushes nothing. |
| `node scripts/test-in-electron.mjs test/watch-marks.test.ts test/merge-offer.test.ts`, with the cases of findings 1, 2, 3 and 5 written into the two files as given above | With the fixes of findings 1 to 3: exit 0, 52 passed. Without them, the cases of findings 1 to 3 alone selected: exit 1, all three failed. |
| `node scripts/test-in-electron.mjs test/test_tmp_marks.test.ts -t P6`, the case finding 5 proposes, without the line | Exit 1: "timed out after 30000 ms waiting for the push". With the line it passed in the run above. |
| `agentic mutate src/daemon/daemon-pull-request.ts`, the call of `onStage` after a send taken out, over `test/watch-marks.test.ts test/unsent-marks.test.ts test/daemon-stage-turn.test.ts` | SURVIVED. Finding 4. |
| The same call, `soon = sent === true;` of `adopt` taken out | SURVIVED. Named in finding 5. |
| The same call, the read whether the head owes the step `reviewed` replaced by `false` | Red: the case of S18 noticed it. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | No line. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | Four files, each judged on a `One subject:` line above. |
