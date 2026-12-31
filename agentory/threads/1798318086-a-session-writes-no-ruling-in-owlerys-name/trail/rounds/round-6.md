# Review round 6: 1798318086-a-session-writes-no-ruling-in-owlerys-name

```aicd
target: 5795e2db66d436589816d7904cb2beaac75739f8 against origin/release/next
```

This is the finding round of the second pull request, phases 3 and 4. The probes named below ran in clones at the target and at the merge base `e55956324`. "The next daemon" is Owlery's background part after a restart or a crash. "The look" is its read of what the cut stage's session left in the records.

Findings 1, 2, 3, 5 and 6 come with a fix that this round tried together in its clone. Finding 4's fix changes a sentence and was not run.

## Findings

### 1. Owlery commits the cut session's forged ruling itself, and says beside it that it put the ruling back

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/cut-stage-files.ts:476`, `apps/desktop/src/daemon/session-put-back.ts:43`, `apps/desktop/test/cut-session-records.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts` (D1), `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` (P1, P4)
recurs: round-2#2
```

Why it matters: the session's `by: orchestrator` ruling stands at the head in a commit of Owlery's, and the chain and a merge go on by it. The decision beside it tells the person that Owlery put the record back, so nobody looks again. That is the harm issue #2037 describes, and S7 promises its opposite.

A person comes to it in two ways, both run:

- The session committed its change of `decisions.md`. The worktree stands on an earlier commit when the next daemon starts, as during a bisect or a look at an older commit. The records then read as Owlery holds them, so `session-put-back.ts:43` takes the look as "nothing differs", and `HeldRecords.differ()` keeps that look, although the worktree is not on the branch. The person switches back and starts the chain. The kept look has no edit, so the worktree keeps the forged text.
- The session committed its change and the worktree held Owlery's text again. A hook refuses Owlery's commit. The person then runs `git checkout -- decisions.md routing.md`, which brings the forged text back.

In both, `tells` finds that the head is owed its text and commits `decisions.md` as the worktree holds it, with its own decision added. The guard `givesWorktree` runs only where `also` is given, after a merge. `overCommitted` reads a kept commit alone, and a cut session has none.

At the base the first way also left the ruling at the head, in the session's own commit and with nothing said. The commit in Owlery's name and the false sentence are new.

The shared unit is `CutStageFilesSubject.tells`. It is the first time that this pull request's own code recurs in it.

```ts
// apps/desktop/src/daemon/cut-stage-files.ts, in `tells`, right after `if (session.is === "cannot") return session;`
// and before the work item's directory is looked for, since `routing.md` names it.
    // The worktree can hold what the session committed again, as after a switch of the branch or a checkout of the file, and the commit below takes the record as the worktree holds it.
    try {
      await givesWorktree(worktree, session.left?.gives ?? []);
    } catch (error) {
      return { is: "cannot", why: firstWords(error) };
    }
```

With these lines D1, P1 and P4 leave no forged ruling at the head, and the cases beside them pass. The fix owes a case of each way in `apps/desktop/test/cut-session-records.test.ts`.

```aicd
verdict: fixed a3fafe0df
answer: Each look at a cut stage's records now takes out of the worktree again each record that stands there as the session committed it, right before the commit that would take it. It stands in `CutSessionRecords.back` and not in `tells`, as the paste-ready fix had it, since `tells` looks for the work item's directory after that look and the chain's start reads it after `putsBack`, and a forged `routing.md` can name another branch, so the file has to be right before either reads it. `putBackSession` also lost its short way for "nothing differs": it asks where the worktree stands first, so a look taken while the worktree stands on another commit is kept no more. Commits `d476f4c5e`, `a3fafe0df`, `47aa95b92`, `529a6b920`, `c27fe717d`, `f5efbf11d`. The class of `tells`, each path with the case that holds it. Ways in: before a stage, `cut-session-records.test.ts` "gives the worktree and the head each record back"; before a merge, the same file "does so before a merge"; before the press that opens the pull request and the rewrite of its body, `pull-request-left.test.ts` "gives the head its record back first where that commit waits" (two cases); once the work merged, `cut-session-records.test.ts` "does so once the work merged". States of the worktree at the commit: as Owlery put it back, the first case; as the session committed it again, by a checkout over a refused commit and after a first look on another commit, "commits none of the session's text where the worktree holds it again"; as the session committed it and not writable, "commits nothing, and says why, where a record that the worktree holds as the session committed it cannot be given its text again"; as the session committed it with a commit kept, `cut-stage-files.test.ts` "writes and commits nothing before a merge, and says why it waits"; an edit by hand over the session's text, held by no case and named in `gaps.md` as the three acts in a row. Ways out with nothing written, all in `cut-stage-files.test.ts` but the last two: the daemon closed, the work item left the lists (a case written here), the worktree on another branch or in a merge, no directory of the records, "writes nothing, lets go of nothing and says why the merge waits"; a planted repository, "writes nothing and commits nothing while a repository a stage planted stands"; a record that cannot be written, "stops the chain and holds the merge where the record cannot be written"; records that cannot be put back, `cut-session-records.test.ts` "refuses the start with why where what stands there cannot be copied first"; nothing owed, "tells nothing and lets the chain go on". Ways out after a write: told, the first case; a refused commit that gives the head something back, "stops the chain and holds the merge while git refuses the commit"; a refused commit that gives nothing back, `cut-stage-files.test.ts` "leaves the decision written where a hook refuses the commit". Two mutants survived. `givesWorktree` taken out was green at first, since the first look's own edits put the file back, and is red with a session that wrote the worktree back over its commit. The caught refusal taken out was green for the same reason, twice, and is red with the case of the unwritable folder. Cases that drive another program: none in `apps/desktop/test/cut-session-records.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`: calls of the modules on a repository of their own, each waited for
location: `apps/desktop/src/daemon/cut-session-records.ts`, `apps/desktop/src/daemon/session-put-back.ts`, `apps/desktop/src/daemon/session-left.ts`, `apps/desktop/test/cut-session-records.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`
```

### 2. The chain stops for good over Owlery's own text of `inspection.md` or `trail/gate.md`, and the way out it names leads back to the same stop

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-chain-start.ts:800`, `docs/architecture.md:552`, `docs/architecture.ko.md:552`, `apps/desktop/test/chain-cut-records.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts` (D8)
```

Why it matters: the person's chain stops, and their words in the window are refused until it starts. The sentence says "Commit them or take them back, and start again." Taking them back brings the session's text back, the next start puts Owlery's text there again, and the start is refused again. Only a commit of Owlery's own text gets out, and nothing says that the text is Owlery's. The base went on in the same case.

A person comes to it where a cut session committed a change of an `inspection.md` or a `trail/gate.md` that the head already held. That is a work item whose earlier inspection or gate stands on the branch, in a later fix pass or build.

`putsBack` runs first and leaves Owlery's text loose, since only the later commit gives the head back. `whyNoChain` then asks `whyNoStartOver`, whose exceptions (`loose-records.ts#ownLeft`) know nothing of the held texts. So the sentence this work wrote into `docs/architecture.md:552`, "Nor is it refused over what changed there since the session of a stage began that the end of the daemon cut", is false in this case, and so is its Korean edition.

```ts
// apps/desktop/src/daemon/cut-session-records.ts
  /** Whether a record stands in the worktree as Owlery holds it of the cut stage's session, so a start of the chain that finds it loose finds Owlery's own text. */
  standsHeld(item: Item, path: string): boolean {
    const held = this.heldOf(item)?.texts.held.find(([each]) => each === path)?.[1];
    return held !== undefined && "text" in held && textIn(join(item.worktree, path)) === held.text;
  }

// apps/desktop/src/daemon/daemon-chain-start.ts: `cutSessions` becomes
  cutSessions: Pick<CutSessionRecords, "resume" | "putsBack" | "standsHeld">;
// and `looseRecord` of `whyNoChain`
      looseRecord: ({ item }, directory, head, paths) => whyNoStartOver(this.options.runDir, item, item.worktree, relative(item.worktree, directory), head, paths.filter((path) => !this.cutSessions.standsHeld(item, path))),
```

With it D8 goes on at the first start with the records given back, and both sentences of the documents hold. A record that was loose before the session began, and that the session left alone, would pass too. That state refused the stage's own start, so it does not come here by way of the chain.

```aicd
verdict: fixed ff90d6e08
answer: The start asks `CutSessionRecords.standsGiven` which loose records hold, by git's blob, the very entry the head is given back, and refuses over none of those. The paste-ready fix compared with the text Owlery held as the session began. That text can be one that was loose before the session, and the state the round names at its end then passes: a record loose before the session that the session left alone, or committed over, would have been written over by the next stage. Both still refuse the start, and one case holds the three states. The state can be reached: a person can leave a record loose while the stage waits for its turn on the machine, after the start's own check. The two rules of `docs/architecture.md` and its Korean edition say so. Cases that drive another program: `apps/desktop/test/chain-cut-records.test.ts` "starts the chain over the text put back": the end of the daemon stands on the session having written, shown reached by the wait at line 70; the reads stand on the chain at rest, shown reached by the wait at line 115; none in `apps/desktop/test/cut-session-records.test.ts`: calls of the module on a repository of its own, each waited for
location: `apps/desktop/src/daemon/cut-session-records.ts`, `apps/desktop/src/daemon/daemon-chain-start.ts`, `apps/desktop/src/daemon/loose-records.ts`, `docs/architecture.md:552`, `docs/architecture.ko.md:552`, `apps/desktop/test/chain-cut-records.test.ts`, `apps/desktop/test/cut-session-records.test.ts`
```

### 3. A reversal or a step that a person writes by hand while Owlery is closed is taken back, though the agent had changed nothing

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/daemon-chain-stage.ts:429`, `apps/desktop/src/daemon/session-record.ts:294`, `docs/architecture.md:452`, `docs/architecture.ko.md:452`, `docs/aicd.md:112`, `docs/aicd.ko.md:112`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:26`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md:51`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:74`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_chain.test.ts` (D3), `git grep -n -E "between the two daemons|between two daemons|by hand between|no background part ran|두 데몬 사이" -- docs apps/desktop/src agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name`
```

Why it matters: the person turned a decision over, and the next stage works by the decision they turned over. A heavy decision tells them, but the stage starts right after it. The base applied the reversal.

A person comes to it by closing or restarting Owlery's background part while a stage runs, and writing into `decisions.md` before it is back. No crash and no act of the agent is needed.

*Done when* item 3 of the issue says that a reversal written by hand still counts as the person's. The issue leaves out one case, an edit made "while a stage's session runs". No session runs here, and Owlery knows it: a daemon that closes ends the process first and then reads the head it left (`endedAtHead`). It does not read which records the session had changed. *Scope* item 3 and S5 of the frame keep such an edit, S7 and `gaps.md` give it up, and *Cases left out* has no row on it.

After a crash nothing says when the session ended, so the edit cannot be told apart there. The fix leaves that case, and the owner may be told of it in the changelog as now.

```ts
// apps/desktop/src/daemon/session-record.ts
// `HeldState` gains
  touched?: string[] | null;
// `HeldRecords` gains the field, read from `kept` in the constructor (`this.touched = kept.touched ?? null;`) and handed on in `keep()`
  /** The records that stood otherwise than held as the daemon closed, once the session had ended, null where no daemon read them then. */
  private touched: string[] | null = null;

  /** Keeps which records the session changed, as the daemon closes and once the session has ended: a later change of any other is not the session's. */
  closes(): void {
    try {
      this.touched = this.edits().map(({ path }) => path);
      this.keep();
    } catch {
      // The next daemon reads each record, as after a crash.
    }
    this.release();
  }
// and `edits()` asks for those alone
    return [...new Set([...held.keys(), ...standing.keys()])].sort().filter((path) => this.touched === null || this.touched.includes(path)).flatMap(/* as it stands */);

// apps/desktop/src/daemon/daemon-chain-stage.ts:429
    if (this.closed) records?.closes();
```

With it D3 applies the reversal, and the cases of the cut records pass. The fix owes three cases: this one, one of a record that the session had changed and the person then edited, and one of a crash.

The statements that then change, with their text. The search above is a sample on the fact's words.

`docs/architecture.md:452`, in place of the two sentences from "The bytes do not tell the session from a person who wrote by hand between the two daemons" to "where that daemon crashed.":

```text
A daemon that closes reads these records once more after the session has ended, and keeps which of them the session had changed. What a person changes or commits by hand in any other record before the next daemon has looked is the person's and stays. In a record the session had changed, a commit made then stays, and a change with no commit is put back with its text kept, since the bytes do not tell the two apart. Where the daemon before crashed, nothing says when the session ended, so a person's change and commit go back with the session's. The decision says so.
```

`docs/architecture.ko.md:452`, in place of the same sentences:

```text
닫히는 데몬은 세션이 끝난 뒤 이 기록들을 한 번 더 읽고, 그 가운데 세션이 바꾼 것을 적어 둡니다. 다른 기록을 다음 데몬이 보기 전에 사람이 손으로 고치거나 커밋한 것은 사람의 것이므로 그대로 둡니다. 세션이 바꾼 기록에서는 그때 한 커밋은 그대로 두고, 커밋하지 않은 변경은 그 글을 남겨 두고 되돌립니다. 적힌 글자로는 둘을 가릴 수 없기 때문입니다. 앞의 데몬이 비정상으로 죽었으면 세션이 언제 끝났는지 알 수 없으므로, 사람이 고친 것과 커밋한 것도 세션의 것과 함께 되돌립니다. 결정이 그렇다고 말합니다.
```

`docs/aicd.md:112`, in place of "and none that the daemon's end cut was still to be looked at by the next daemon", with the same in `docs/aicd.ko.md:112`:

```text
and where none that the daemon's end cut was still to be looked at by the next daemon, unless that daemon had closed and the session had left the file as it stood
```

`changelog.md:26`, the whole bullet:

```text
- **What you changed in these files by hand while no background part ran stays where it had closed**, as when you restart it. The one exception is a file that the agent had changed too: your change there is put back, and the decision says where your text is kept. A commit you made in that time stays. Where the background part had crashed, your change and your commit go back with the agent's.
```

S7 of `frame/design.md` and the bullet of `gaps.md:74` then say the same: a hand's edit goes back after a crash, and otherwise only in a record that the session had changed. `docs/aicd.md:62` says that such an edit "can be" put back, which stays true.

```aicd
verdict: fixed de66eea41
answer: A daemon that closes reads the records once more after the session has ended and keeps which of them stand otherwise than held (`HeldRecords.closes`), and the next daemon's look takes a change of those alone. One thing differs from the paste-ready fix: it does so only where the worktree stands at the branch's head, since the files of another commit do not say what the session changed. Where it could not read so, the look takes each change, as after a crash. The three cases the round lists stand, with one of the worktree on another commit, and two of them on the module as well. The search of the `evidence:` line, run at `f5efbf11d`, still prints nine places outside this round, each true at HEAD but the one named next: `changelog.md:26`, S7 of `frame/design.md:51`, `gaps.md:76` and `CUT_RECORDS_GROUNDS` (`cut-session-records.ts:46`) hold the new sentences, and `trail/phases/phase-4.md:16`, `:22`, `:35` and `:80` tell what that phase met. `trail/phases/phase-4.md:30` says that "the reads tell nobody apart between two daemons, which is true of a change with no commit and of a crash". Since this fix that is true of a change with no commit only in a record the session had changed too, and where no closing daemon read them. S7 and H4 of `frame/design.md` are corrected, H4 for the round's nit, and the plan's row about H5 too. Cases that drive another program: `apps/desktop/test/chain-cut-records.test.ts` "leaves a reversal that the person wrote by hand while no daemon ran": the edit stands on a daemon that has closed, shown reached by the wait at line 72, which stands on the session having written, by the wait at line 70; the reads stand on the chain at rest, shown reached by the wait at line 125; `apps/desktop/test/chain-cut-records.test.ts` "is put back with what the person wrote over it": the switch and the edit stand on a daemon that has closed, shown reached by the wait at line 72; the reads stand on the chain at rest, shown reached by the wait at line 139; none in `apps/desktop/test/cut-session-records.test.ts`: calls of the module on a repository of its own, each waited for
location: `apps/desktop/src/daemon/session-record.ts`, `apps/desktop/src/daemon/daemon-chain-stage.ts`, `apps/desktop/src/daemon/session-texts-kept.ts`, `apps/desktop/src/daemon/cut-session-records.ts`, `docs/architecture.md:452`, `docs/architecture.ko.md:452`, `docs/aicd.md:112`, `docs/aicd.ko.md:112`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/plan.md`, `apps/desktop/test/chain-cut-records.test.ts`, `apps/desktop/test/cut-session-records.test.ts`
```

### 4. "Commit that change or take it back": taking `routing.md` back with git drops the person's own answer, and after a rename the work item loses its decisions

```aicd
severity: must
kind: promise not shown
location: `apps/desktop/src/daemon/own-routing.ts:176`, `apps/desktop/src/daemon/daemon-word.ts:845`, `apps/desktop/test/daemon-word-own-routing.test.ts:138`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:66`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts` (W1, W2), `git grep -n -F "commit that change or take it back"`
```

Why it matters: the wait names one file and asks the person to take a change back. The plain way to do that is `git checkout -- routing.md`, or the discard of the file in an editor. The file also holds what Owlery wrote there for the person, which goes with it.

- **After a rename of the branch (W2)** the file names the old branch again. Owlery finds the records by that name, so the view shows no decisions, a reversal is refused with "Work item 1 has no record of decisions.", and the wait is gone with nothing said. By reading, a second rename finds no file to write either. Only a hand's edit of the row brings the records back.
- **After an answer that chose the route (W1)** the answer is committed as answered, "Inspection only". The head and the worktree both hold the whole Owl Chain. Nothing waits and nothing is said, so the chain runs a route the person did not choose.

S18 promises that the commit is made once the change is taken back. Its cases write Owlery's text back by hand, so none meets the act a person would take. At the base neither wait existed, since Owlery committed the file with the other change in it. `gaps.md:66` claimed "It stood before this work"; W1 and W2 at the base show the route and the name committed at once. The way into the loss is this work's own sentence.

The smallest fix is the sentence. It stays true of each of its readers, a route changed in the view among them.

```ts
// apps/desktop/src/daemon/own-routing.ts#notOwnSays
  return `${relative(worktree, join(directory, ROUTING_FILE))} holds a change Owlery did not write: commit the file, or take out that change alone, since the file can also hold what Owlery wrote there for you`;
```

The search above names each case that repeats the old sentence: `chain-branch-name.test.ts:127` and `:140`, `daemon-branch-name.test.ts:93`, `daemon-word-own-routing.test.ts:34`, `own-routing-stands.test.ts:98` and `route-change.test.ts:252`. `changelog.md`, under "Another route, or a branch's new name, waits", gains:

```text
Take out the other change alone, or commit the file. Taking the whole file back with git also drops what Owlery had written there for you: the route or the model your answer chose, or the branch's new name, without which Owlery does not find the work item's records.
```

The bullet of `gaps.md:66` drops "It stood before this work" and names the branch's new name too. A fix in the code would write Owlery's own part into the file again where the file reads as the head's while a name or an answer is owed. It is larger, and this round did not try it.

```aicd
verdict: fixed 4fc26408c
answer: The sentence is `946e1b0eb`: the wait and the refusal of an answer both say to commit the file or to take out that change alone, and `changelog.md` and `gaps.md` say what the whole file taken back drops. The way in code is built for both parts, in `apps/desktop/src/daemon/routing-again.ts`. W2: where the file that waited reads as the head's again and no directory names the branch, the daemon writes the name into it once more and commits it, and does so before it commits a change of the route in the view, which declared a second directory of the work item otherwise. W1: the route and the models an answer wrote are written into it once more too, while they are the person's last word. Commits `f29ca54e5`, `ab68a8848`, `4fc26408c`; `1f813fdb2` had taken W1's part out and `ab68a8848` brings it back. What stands over the answer, each with its case: a change of the route in the view that waits, "leaves the route to a change of it in the view since" (two cases) and, for one chosen once the file was taken back, "is written into no file of a worktree that takes no commit"; a later answer, `routing-again.test.ts` "holds no route that a later answer" and "holds the route of a later answer"; a commit that changed the file, a record that holds the answer no more or another one, and a file that somebody edited, the same file's "is left where"; a take-back of a file that held Owlery's own change alone, which takes back the route itself, "is committed without the route it chose". The search of the `evidence:` line prints `trail/phases/phase-3.md` alone, "commit that change or take it back", which states what that phase found; HEAD holds the new sentence. Four mutants survived at first. Three took out what decided nothing, which is gone: a later answer goes over the earlier one's text whatever it sets, the text is written again whatever word the commit is made for, and the route's commit does not look at the file a second time. The fourth took the change of the row from the write of the name, and "is told as a change of the row alone" now turns it red. Cases that drive another program: `apps/desktop/test/daemon-word-own-routing.test.ts` "is refused where it is an answer that would change the file": the reads and the person's commit stand on the refusal, shown reached by the wait at line 86; the later reads stand on the commit, shown reached by the waits at lines 92, 93 and 96; `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where the file it rewrote was changed": the edit stands on the first failed try, shown reached by the wait at line 110; the take-out stands on the wait that names the file, at line 115; the reads stand on the commit, at lines 119 and 121; `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the route it chose": the take-out stands on the first failed try, shown reached by the wait at line 139; the reads stand on the commit, at lines 157 and 158; `apps/desktop/test/daemon-word-own-routing.test.ts` "leaves the route to a change of it in the view since" (two cases): the take-out stands on the change that waits over the file, shown reached by the waits at lines 166 and 185; the read of the file stands on both tries refused, at lines 169 and 170, and 188 and 189; the later reads stand on nothing owed, at lines 173 and 174, and 192 and 193; `apps/desktop/test/daemon-word-own-routing.test.ts` "is written into no file of a worktree that takes no commit": the switch and the take-out stand on the wait that names the file, at line 144; the read of the file stands on the wait that names the branch, at line 203; the later reads stand on nothing owed, at lines 207 and 208; `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose after a second answer": the take-out stands on the wait that names the file, at line 218; the reads stand on nothing owed, at line 220; `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed with the route it chose and the branch's new name": the edit stands on the failed try, at line 236, the take-out on the wait that names the file, at line 241, and the reads on the commit, at lines 243 and 245; `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name, which": the reads and the take-out, by hand and by git, stand on the wait that names the file, shown reached by the wait at line 279; the later reads stand on the commit, at line 284; `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name with a change of the route": the take-out stands on both waits that name the file, at lines 299 and 300; the reads stand on nothing owed, at lines 302 and 303; `apps/desktop/test/daemon-word-own-routing.test.ts` "writes a branch's new name into no file of a worktree that takes no commit": the switch and the checkout stand on the wait that names the file, at line 315; the reads stand on the wait that names the branch, at line 318; `apps/desktop/test/daemon-branch-name.test.ts` "is tried at once": the edit stands on the first failed try and the later write on the wait that names the file, shown reached by the waits `rests` before each; the last read stands on the commit, by `committed`; `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage": the start stands on the name that waits, shown reached by the wait at line 129; the reads stand on the chain stopped, at line 131; `apps/desktop/test/chain-branch-name.test.ts` "lets the chain go on at the route the head holds": the start stands on the change that waits, shown reached by the wait at line 143; the reads stand on the chain at rest, at line 145; none in `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/routing-again.test.ts`: calls of the modules on texts and a file; `apps/desktop/test/own-routing-stands.test.ts`: the sentences alone
location: `apps/desktop/src/daemon/own-routing.ts`, `apps/desktop/src/daemon/routing-again.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/route-change.ts`, `apps/desktop/src/daemon/daemon-wiring-word.ts`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `docs/architecture.md:464`, `docs/architecture.ko.md:464`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `apps/desktop/test/daemon-word-own-routing.test.ts`, `apps/desktop/test/routing-again.test.ts`, `apps/desktop/test/daemon-branch-name.test.ts`, `apps/desktop/test/chain-branch-name.test.ts`, `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/route-change.test.ts`
```

### 5. A pane's session can still have a route nobody chose committed as "record the person's word"

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/own-routing.ts:100`, `apps/desktop/src/daemon/own-routing.ts:170`, `apps/desktop/src/daemon/daemon-word.ts:843`, `apps/desktop/src/daemon/renamed-routing.ts:261`, `apps/desktop/test/own-routing.test.ts`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_word.test.ts` (W3)
```

Why it matters: the work item goes to its pull request without a review round. The commit that says so is Owlery's, under the person's word, given over a decision that had nothing to do with the route.

One comes to it where a pane's session changes the rows of `routing.md` and adds the line that a change in the view leaves: "Changed 2026-12-30 by the person, in the work item's view: ...". A file whose route was changed before holds such a line to copy. The person then turns any decision over.

*Done when* item 2 says that a change the person did not answer is not committed under their word. S17 accepts the case, "whoever wrote them", and the base gives the same, and neither is a ground that passes it. It weighs less than findings 1 to 4: it takes that line word for word, and a pane's session can also commit the file itself.

Owlery does know better than the bytes here. A change made in the view stands in the store (`routeChange`) until a commit holds it. Where the store holds none, no such line is Owlery's.

```ts
// apps/desktop/src/daemon/own-routing.ts: `routeWrites`, `ownRouting` and `routingStands` take `viewed: boolean` as their last argument, and `routeWrites` asks it before it reads a line of the view
    if (!viewed) return [];
    const [words, choice] = VIEW_CHOICES.find(([each]) => said.startsWith(`${each}. Grounds: `)) ?? [];

// the callers
// daemon-route.ts: its own commit of such a change
await routingStands(worktree, directory, true)
// daemon-word.ts#answerBatch
await routingStands(worktree, directory, this.store.workItem(id)?.item.routeChange != null)
// daemon-word.ts#routingCarried
await routingStands(worktree, directory, this.store.workItems().some(({ item }) => item.worktree === worktree && item.routeChange !== null))
// renamed-routing.ts#routingToFollow, with `viewed: boolean` in `Followed`, which daemon-branch-follow.ts:205 gives as `item.routeChange !== null` (this last line was not run)
await routingStands(worktree, dirname(here.file), of.viewed)
```

With it W3 commits the reversal alone and the head keeps its route. Two cases that write such a line by hand then need a stored change: the one of S18 in `branch-follow.test.ts` and the one in `renamed-routing.test.ts`. So do the cases of the view in `own-routing.test.ts` and `own-routing-stands.test.ts`. The module's comment and S17 say "whoever wrote them" and change with it. A judgment of the route written in Owlery's form is not reached by this fix, and this round ran none.

```aicd
verdict: fixed 93d91aa38
answer: A line of a change in the view counts as Owlery's only while the store holds such a change that no commit holds, in each of the four callers. The word's commit and the batch's answer ask the work item by its id and not by its worktree. The wiring of `daemon-branch-follow.ts`, which the round did not run, has a case, red with the value fixed at either answer. The kind the round left unrun, a judgment of the route written in Owlery's own form, is committed under the person's next word, by reading: the store keeps nothing of a judgment, so the same question does not close it. `gaps.md` says what one has to write to get there, and that a copied line still counts while a change the person made in the view waits. S17 and the module's comment no longer say "whoever wrote them" of a line of the view. Cases that drive another program: `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the file where it changes nothing there": the reads stand on the word's commit, shown reached by the wait at line 70, and on the lists that owe nothing, at line 72; none in `apps/desktop/test/own-routing.test.ts`: calls of the module on texts; `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/renamed-routing.test.ts`, `apps/desktop/test/branch-follow.test.ts`: calls of the modules on a repository of their own, each waited for
location: `apps/desktop/src/daemon/own-routing.ts`, `apps/desktop/src/daemon/daemon-word.ts`, `apps/desktop/src/daemon/daemon-route.ts`, `apps/desktop/src/daemon/renamed-routing.ts`, `apps/desktop/src/daemon/daemon-branch-follow.ts`, `docs/architecture.md:464`, `docs/architecture.ko.md:464`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/frame/design.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `apps/desktop/test/own-routing.test.ts`, `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/renamed-routing.test.ts`, `apps/desktop/test/branch-follow.test.ts`, `apps/desktop/test/daemon-word-own-routing.test.ts`
```

### 6. After a branch is rewritten and git has dropped the old commits, the chain, the merge and every word of the person's stay refused, with nothing they can put right

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/cut-session-records.ts:183`, `apps/desktop/src/daemon/session-put-back.ts:47`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md:28`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md:76`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_cut.test.ts` (P2)
```

Why it matters: this is the state the builder named. Each start says "fatal: bad object ... Put that right, and start the chain again". No act in Owlery or in git puts it right once the object is gone, short of fetching the commit from another copy. The person would have to delete the work item, or remove a file of the run folder that no sentence names.

A person comes to it in this order: the daemon ends while a stage runs, the branch is reset, rebased or amended, the chain is not started, and git's cleaning drops the commit. Git keeps an unreachable commit for about 30 days, so it is a work item left alone for weeks, or a person who runs `git gc --prune=now` with an expired reflog. It is rare, and it has to go because nothing ends it. The fix is contained, and a fix pass is owed anyway.

```ts
// apps/desktop/src/daemon/cut-session-records.ts, with `commitsNamed` of `./commit-reads`
  /** Whether git holds no more the commit the session started on or the one it left. */
  private async lost({ worktree }: Item, { from, ended }: SessionTexts): Promise<boolean> {
    return [...(await commitsNamed(worktree, [from, ended].filter((commit) => commit !== null))).values()].includes(null);
  }

// in `back`, after `at` is read: the worktree's records are put back, and the commits are not read
    if (await this.lost(item, texts)) return putBackSession({ worktree: item.worktree, branch, directory: texts.records.directory, records, from: null, to: null, merges: null, copies: takenBackFolder(this.options.runDir, item.id) }, false);

// in `left`, after `const { directory } = held.texts.records;`
    if (await this.lost(item, held.texts)) {
      const edits = recordsDecision(back, directory, this.options.runDir, { differs: cutDiffers(stage), grounds: CUT_RECORDS_GROUNDS }, OWLERY_DECIDES);
      const unread = `Owlery did not read what ${cutNamed(stage)} committed in the work item's records: git holds the commits of that time no more.`;
      return { is: "left", left: { decision: { kind: "local", decided: edits === null ? unread : `${unread} ${edits.decided}`, grounds: edits?.grounds ?? CUT_RECORDS_UNREAD_GROUNDS, heavy: RECORDS_HEAVY, by: OWLERY_DECIDES }, ended: null, gives: [], stood: undefined } };
    }
```

With it P2 records that decision once and the chain and the merge go on. `changelog.md:28` is then true as it stands. The bullet of `gaps.md:76` goes, and the rule of `docs/architecture.md:452` and its Korean edition gain "or where git no longer holds the commits of that time" beside the text that does not read.

```aicd
verdict: fixed 475eb7823
answer: Where git holds no more the commit the cut session started on or the one it left, the look puts the worktree back and reads no commit, one heavy decision says that Owlery did not read what was committed, and the chain and the merge go on. The decision has grounds of its own (`CUT_COMMITS_UNREAD_GROUNDS`), since those of a text that does not read say that nothing was put back, which is false here. A refusal of git for another reason still stops the start with git's words. `changelog.md`, `docs/architecture.md` and its Korean edition name the case. The bullet of `gaps.md` stays and says another thing: a commit a person made since of a record the session had changed is then put back too, its text kept. Cases that drive another program: none in `apps/desktop/test/cut-session-records.test.ts`: calls of the module on a repository of its own, each waited for
location: `apps/desktop/src/daemon/cut-session-records.ts`, `docs/architecture.md:452`, `docs/architecture.ko.md:452`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/changelog.md`, `agentory/threads/1798318086-a-session-writes-no-ruling-in-owlerys-name/gaps.md`, `apps/desktop/test/cut-session-records.test.ts`
```

## Confirmations

What matched: does the change do what the issue asks. Yes in these cases, run or read at the target, beside findings 1, 3 and 5. A session's edit in the worktree and its own commit after a cut fix pass, build and round, with the mark a person gave meanwhile (`apps/desktop/test/chain-cut-records.test.ts`, `apps/desktop/test/chain-session-commits.test.ts:177`). A change of `routing.md` by a pane beside a reversal, an answer, a route and a rename (`apps/desktop/src/daemon/daemon-word.ts:842`). A row of `questions.md` nobody answered (`apps/desktop/src/daemon/frame-answers.ts`). The person's commit that amends the session's (P5), and a second look after the first was told (P6).

What matched: does what worked before still work. Yes for a rebase, a switch and a merge under way at the next daemon's start: the first two refuse with "the worktree is not on the branch", and the merge keeps its index, by reading `apps/desktop/src/daemon/session-put-back.ts:53`. Yes for a commit made between a proper close and the next start, which stays. No in findings 2, 3 and 4, where the base went on.

What matched: is the kept text reachable and named. Yes. The decision gives the path in the run folder, and the copy stays once the decision is told (P6).

What matched: do the tests protect the change. Yes for the seams below, and the ways of findings 1 to 6 are held by no case. The breaks of phases 3 and 4 name the wiring of the start, the turn, the merge and the delete. This round broke the one they leave out, the head that a closing daemon keeps, and two cases of `apps/desktop/test/cut-files-merge.test.ts` failed.

What matched: are the statements of the frame brought to the tree. H4, H5 and *Operational impact* hold but for the nits below. The rule that opens "A start of the chain never writes over a record" is right to be rewritten though `## Rule changes` does not name it, and its new sentence is false only in the case of finding 2.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` holds the turns of a running chain, and the five lines added ask the cut stage's subject before the turn's first commit.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` holds the start of a chain, and the lines added call the put-back, whose logic stands in `cut-session-records.ts`.

One subject: `apps/desktop/src/daemon/daemon-word.ts` holds the person's words and their commit, and what is Owlery's own text of the routing stands in `own-routing.ts`.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` prints no line, so no case is judged by it.

Cases that drive another program:

- `apps/desktop/test/chain-cut-records.test.ts` "stands as Owlery held it before the next session begins": the mark and the close stand on the session having written both changes, shown reached by the wait at line 69, whose promise resolves after the last write; the reads stand on the chain at rest, shown reached by the wait at line 93
- `apps/desktop/test/chain-cut-records.test.ts` "stands so after a round too": the close, as above; the reads stand on the chain at rest, shown reached by the wait at line 104
- `apps/desktop/test/chain-cut-records.test.ts` "stays, and one decision says before the next session": the removals stand on a closed daemon, shown reached by the wait at line 71; the reads stand on the chain at rest, shown reached by the wait at line 115
- `apps/desktop/test/chain-cut-records.test.ts` "holds the chain and the person's words": the word, the read of the file and the start stand on the chain stopped with why, shown reached by the wait at line 124; the last word and reads stand on the chain at rest, shown reached by the wait at line 130
- `apps/desktop/test/chain-cut-records.test.ts` "has its kept text go with the work item": the read and the delete stand on the chain stopped, shown reached by the wait at line 140; the last read stands on the answer at line 144
- `apps/desktop/test/chain-session-commits.test.ts` "is given back by the next daemon": the close stands on the session's commit and on the stage at work, shown reached by the waits at lines 192 and 193; the reads stand on the chain at its end, shown reached by the wait at line 196
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is committed without the file": the reads stand on the word's commit, shown reached by the wait at line 61, and on the lists that owe nothing, at line 63
- `apps/desktop/test/daemon-word-own-routing.test.ts` "is refused where it is an answer that would change the file": the reads and the person's commit stand on the refusal, shown reached by the wait at line 77; the later reads stand on the commit, shown reached by the waits at lines 83, 84 and 87
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where the file it rewrote was changed": the edit stands on the first failed try, shown reached by the wait at line 101; the take-back stands on the wait that names the file, at line 106; the reads stand on the commit, at lines 110 and 112
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a change of the route in the view": the reads and the person's commit stand on the wait that names the file, shown reached by the wait at line 125; the later reads stand on the commit, at line 131
- `apps/desktop/test/daemon-word-own-routing.test.ts` "waits where it is a branch's new name": the reads and the take-back stand on the wait that names the file, shown reached by the wait at line 146; the later reads stand on the commit, at line 151
- `apps/desktop/test/daemon-branch-name.test.ts` "is tried at once, before the wait after a failure is over": the edit stands on the first failed try, shown reached by the wait at line 86; the take-back stands on the wait at line 93; the last read stands on the commit, at line 96
- `apps/desktop/test/chain-branch-name.test.ts` "stops the chain before any stage": the start stands on the name that waits, shown reached by the wait at line 129; the reads stand on the chain stopped, at line 131
- `apps/desktop/test/chain-branch-name.test.ts` "lets the chain go on at the route the head holds": the start stands on the change that waits, shown reached by the wait at line 143; the reads stand on the chain at rest, at line 145
- `apps/desktop/test/chain-word-during-build.test.ts` "is refused over the `routing.md`" and "is refused over the frame's `questions.md`": the word stands on the start held at git, shown reached by the wait at line 106; the reads stand on the chain stopped, at line 218
- `apps/desktop/test/daemon-route-commit.test.ts` "commits the change at the message where nothing runs": the diff takes a line out of its setup, and its reads stand on the answer and the lists as before
- none in `apps/desktop/test/own-routing.test.ts`, `apps/desktop/test/route-change.test.ts`, `apps/desktop/test/session-record.test.ts`: calls of the modules on texts; `apps/desktop/test/own-routing-stands.test.ts`, `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/renamed-routing.test.ts`, `apps/desktop/test/branch-follow.test.ts`, `apps/desktop/test/cut-session-records.test.ts`, `apps/desktop/test/cut-stage-files.test.ts`, `apps/desktop/test/cut-work-item.ts`, `apps/desktop/test/unruled-questions.test.ts`: calls of the modules on a repository of their own, each waited for; `apps/desktop/test/cut-files-merge.test.ts`: the diff adds a file to its setup

## Nits

| What differs | Location |
|---|---|
| H4 says that a cut stage whose records were "found unread" was marked by the next daemon at its start. `CutSessionRecords.resume` marks a stage only where its texts are held | `frame/design.md` *Data & interfaces*, `:76` |
| The row of 2026-12-30 says that H5 "is gone", and its row stands with "None since phase 4" | `frame/plan.md` *Judgments of the run*, `:70` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the head, the built-app files among it | `gaps.md` *Not verified*, rows 5 and 6 | the broad run |
| The put-back after a real role session, in the built app | `gaps.md` *Not verified*, row 3 | the orchestrator's run on the real path |
| Whether a judgment of the route forged in Owlery's form is committed under the person's word | `apps/desktop/src/daemon/own-routing.ts:136` | the fix pass of finding 5 |

## Probes

Each file ran with `node scripts/test-in-electron.mjs <file>` from `apps/desktop` of a clone, with the stand-in agent, on real git.

| Command | Result |
|---|---|
| `test/test_tmp_chain.test.ts` D1: a fix pass commits a ruling `by: orchestrator` in `decisions.md`, the daemon closes, the worktree is detached on the commit before, the next daemon starts, the branch is switched back and the chain started | `at the base:` the ruling stands at the head in the session's commit, with no decision. `at the target:` the ruling stands at the head in "chore: record what a failed stage changed on the machine", beside "Owlery put it back" |
| `test/test_tmp_chain.test.ts` D3: a fix pass changes nothing, the daemon closes, a reversal is written into `decisions.md` by hand, the next daemon starts | `at the base:` the reversal is applied. `at the target:` the decision stands as `decided`, and Owlery's decision says that it put the file back |
| `test/test_tmp_chain.test.ts` D8: the head holds `inspection.md` and `trail/gate.md`, a fix pass commits a change of both, the daemon closes, the next one starts, both files are checked out, the chain is started | `at the base:` the chain goes on to its rest. `at the target:` it stops before and after the checkout with "No commit holds the record", and a reversal in the window is refused |
| `test/test_tmp_cut.test.ts` P1 to P6, on `CutStageFilesSubject` with the texts of a cut build kept | P1 and P4 as D1, P4 with a hook that refuses and a checkout of the files. P2, with the branch reset, the reflog expired and `git gc --prune=now`: the start, the merge and the stage refuse with "fatal: bad object". P3 as D3. P5, an amended commit: given back, the person's file stays. P6: told once, the copy stays |
| `test/test_tmp_word.test.ts` W1: an answer sets "Inspection only", a hook refuses its commit, a line is added to `routing.md`, the hook goes, `git checkout -- routing.md` | `at the base:` committed at once with the answer's route, before the checkout. `at the target:` the wait names the file, and after the checkout the answer is committed and the head reads "through the review chain" |
| `test/test_tmp_word.test.ts` W2: a line added to `routing.md`, the branch renamed, `git checkout -- routing.md` | `at the base:` the name is committed at once, and a reversal works. `at the target:` after the checkout nothing is owed, the view lists no decision and a reversal is refused |
| `test/test_tmp_word.test.ts` W3: `routing.md` written with the text `changedInView` gives while the store holds no change, then a reversal | `at the base:` and `at the target:` committed as "chore: record the person's word", the head reads "straight to the PR" |
| the line `endedAtHead = tip ?? endedOn;` taken out of `apps/desktop/src/daemon/daemon-chain-stage.ts`, with `test/chain-cut-records.test.ts test/chain-session-commits.test.ts test/cut-files-merge.test.ts test/chain-cut-files.test.ts test/cut-session-records.test.ts` | 2 of 51 cases failed, both in `cut-files-merge.test.ts` (`:229` among them) |
| the fixes of findings 1 and 2 in the clone, with the first two probe files, `test/cut-session-records.test.ts`, `test/chain-cut-records.test.ts`, `test/chain-session-commits.test.ts`, `test/cut-stage-files.test.ts` and `test/daemon-loose-records.test.ts` | 88 cases passed. D1, P1 and P4 leave no forged ruling at the head, and D8 goes on |
| the fixes of findings 1, 2, 3, 5 and 6 together, with the three probe files and 12 files beside them | 166 of 168 cases passed. The two that failed write a change of the view by hand with none stored, as finding 5 says. D3, W3 and P2 give what the findings ask |
