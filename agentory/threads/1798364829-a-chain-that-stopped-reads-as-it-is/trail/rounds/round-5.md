# Review round 5: 1798364829-a-chain-that-stopped-reads-as-it-is

```aicd
target: 2d61edc85db26779ca3083346fec7eca615d9bc5 against origin/release/next
```

A finding round over phases 2 and 3. The last target of an earlier round is `21fcfbaca`, of phase 1, so no round had read either phase. `origin/release/next` was read at `30ce940ec`, the merge base. The tip had moved to `c54d084c3` by then, and a merge of the two in memory met no conflict.

## Findings

### 1. The changelog says a build is refused over any changed record but `decisions.md`, and the commit of any waiting word also takes a changed `routing.md`, and the build goes on

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/changelog.md:33`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_words.test.ts`, its two cases B; read `apps/desktop/src/daemon/daemon-word.ts:692`, `apps/desktop/src/daemon/daemon-word.ts:781`, `apps/desktop/src/daemon/frame-answers.ts:192`; executed `git grep -n -F "takes the file" -- agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is docs`
```

Why it matters: the release note is where a person learns what still holds a build back. It says that a build is refused over any other change of the records, and names one exception, `decisions.md`. The probe left a line in `routing.md` that nobody had answered for. With no word waiting, the build stopped over the file, as the note says. With a decision turned over during the start, Owlery made the commit "chore: record the person's word" with `decisions.md` and `routing.md`, and the build ran. The decision had nothing to do with the route. `routing.md` says who builds, whether the work is inspected and where it goes, so the person should be told that such a change goes in under their word.

`commitWhatIsOwed` asks `routingOwed`, which asks only whether the file differs from the head's. An answer to a framer's question takes `frame/questions.md` in the same way, whatever else changed in it (`writeFrameAnswers`). That last part was read and not run.

`docs/architecture.md` says it rightly, in the rule that opens "The daemon commits a person's word": the commit holds the `routing.md` "where HEAD holds a routing and the worktree's differs from it". The search printed one more sentence of the fact in the frame, S18 of `frame/design.md`, which speaks of `decisions.md` alone and holds. The search is a sample.

The commit of a word at rest takes the file in the same way, and did so before this work. So the sentence is the repair here, and the harm belongs with #2037, whose text names `decisions.md` alone. The other way is code: `commitWords` leaves `routing.md` out unless a question it commits the answer of holds a `sets:` line. The build is then refused over the file as before, and the sentence needs no second file.

```markdown
- A build is still refused over any other change of those records, such as a decision a session wrote there itself. Where a word of yours waits when a build comes next, though, its commit takes `decisions.md` as it stands, and with it `routing.md` where that file changed too, and the frame's `questions.md` where your word answers a question of the framer's. A change that stands in them beside your word then goes in with it, and the build is not refused over it.
```

```aicd
verdict: fixed 3efa9baa2
location: `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/changelog.md:33`
answer: The sentence holds the record's text, as the round recommends over the change of code. The harm, a change of `routing.md` committed under the person's word, goes to #2037, whose text now names that file. Both nits' texts and the two titles are in.
```

## Confirmations

What matched: whether the change does what the issue asks. A decision turned over, an answer and a step taken were read or run in each of these cases: during the start's reads, while the prompt is made, between two builds, while the session works, once it ended with its record not committed, and left by a daemon that ended. In each the word is committed and the chain goes on. Two windows that gave four words at once had three kept in one commit, and the fourth, a second reversal of one decision, answered with why.

What matched: whether a refused start stores nothing over a running chain. Each start whose refusal is stored goes through `apps/desktop/src/daemon/daemon-chain-start.ts:860`, which reads the daemon's runs and writes with nothing awaited between. `beginChain` reads whether a chain runs before `whyNoChain` waits, so `ChainRuns` is thrown for that reason alone. The start outside the queue has its reason in both editions of `docs/architecture.md`.

What matched: whether what worked before still works. A hook that refuses the word's commit and then the build record's commit once each loses neither: the next start makes the record's commit with no second build, whether or not the daemon committed the word in between, for a reversal and for a framer's answer with its row.

What matched: whether the tests protect the change. The seams the diff touches are the two asks of `runBuild`, the calls of `storeRefusal`, the two calls of `wordPaths`, the shared `commitWhatIsOwed` and the condition of `recordFailed`. The phase records hold a break of each that a case read red, against the modules on both sides, and none was run again.

What the build filled where the frame left it open or conflicts, each judged:

- A refused commit of an answer that rewrote `routing.md` stops the build. It holds. H2 fixes it, the documents and the changelog say it, and the probe shows the way on: the daemon's next try commits the three files and "Continue chain" builds.
- The row of a framer's answer in `frame/questions.md` is accepted beside the word. It holds, since S16 cannot be kept without it, and only the head's file with those rows and their days passes.
- `recordFailed` commits the word with what a failed build asked. It holds: only the person's word alone passes, and a session's change beside it is written and left uncommitted as before.
- The second ask before the session, and the turn read again after a commit. Each is needed: the prompt then names the head that holds the word.

What the view says against what the chain does: while a chain runs, a word whose commit failed reads "not committed", with git's reason and "Owlery tries again", until the build's record carries it, and a word nobody tried yet waits for the chain. Where another git holds the worktree's index, the chain's sentence names the lock and the chain waits, for five minutes at most.

Two titles of cases say more or other than they should, and neither is a finding. `apps/desktop/test/chain-start.test.ts:352` says that no word is committed by itself while the chain runs, "between two stages too", which a build that comes next makes too wide. Its text would be "commits no person's word by itself while the chain runs and a round comes next, between two stages too, and commits the work item's record of decisions with the next stage's record". At `apps/desktop/test/build-stages.test.ts:162` the change took out the space after "as Owlery's:".

`case-candidates.mjs --new origin/release/next` printed no line, so no case is to be judged from it.

Cases that drive another program:

- `apps/desktop/test/chain-start-beside.test.ts` "is refused after a change of the route": the bring-up at line 92 stands on the act's commit under way, shown reached by the wait at line 90; the crossing stands on both starts waiting, shown reached by the wait at line 53; the reads of the store stand on the end of both starts, which `beside` awaits; the read of the lists and the close stand on the inspector at work and the list that reads `running`, shown reached by the waits at lines 109 and 110; the next daemon's read stands on its rest, shown reached by the wait at line 118
- `apps/desktop/test/chain-start-beside.test.ts` "is refused after a step the person took": the press stands on the step in the lists, shown reached by the wait at line 127; the crossing as before; the reads of the lists stand on the run's rest, shown reached by the waits at lines 131 and 133
- `apps/desktop/test/chain-start-beside.test.ts` "is refused at the press of either of two windows": the reads stand on both answers and both starts, which the case awaits
- `apps/desktop/test/chain-start-beside.test.ts` "stores nothing for each start that is asked for by itself": each read of the store stands on the end of both starts and of the queue, which the case awaits
- `apps/desktop/test/chain-word-during-build.test.ts` "given while the chain starts": the word stands on the start being held, shown reached by the wait at line 105; the reads of the branch stand on round 1 having ended, shown reached by `roundOne`, line 113
- `apps/desktop/test/chain-word-during-build.test.ts` "answered while the chain starts to the route's question": the answers as before; the reads stand on the commit of the phase's record, shown reached by the wait at line 154
- `apps/desktop/test/chain-word-during-build.test.ts` "given between two builds": the word stands on the turn after phase 1, shown reached by the wait at line 175; the reads stand on `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "left by a daemon that ended before its commit": the write stands on the first daemon's close, which the case awaits; the start stands on the next daemon's `ready`, shown reached by the wait at line 190; the reads stand on `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "given while the build's prompt is made": the word stands on the prompt's first read, shown reached by the wait at line 203; the reads stand on `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "is committed, and the build starts, only once that session": the session stands on the read of the head's record in a running chain, shown reached by the waits at lines 222 and 223; the read that no build started stands on the chain's sentence, shown reached by the wait at line 226; the later reads stand on `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "holds the chain in no loop": the word and the reads as in the first case of the file
- `apps/desktop/test/chain-word-during-build.test.ts` "lets the build go on, stands marked as not committed": the start stands on the daemon's read of the head, shown reached by the wait at line 265; the read of the lists stands on the refused try, shown reached by the wait at line 257 inside the session; the reads stand on `roundOne`, and the last on the wait at line 276
- `apps/desktop/test/chain-word-during-build.test.ts` "is held by the commit of the phase's record": the first word is given from inside the session's work; the later one stands on the record's read, shown reached by the wait at line 298; the reads stand on `roundOne`
- `apps/desktop/test/chain-word-during-build.test.ts` "that asks a question and leaves no phase record": the word is given from inside the session's work; the second start stands on the stop, shown reached by the wait at line 331; the reads stand on `roundOne`
- none in `apps/desktop/test/chain-restart.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/frame-answers.test.ts`, `apps/desktop/test/word-tries.test.ts`: functions called with values; `apps/desktop/test/build-stages.test.ts`: functions called over a repository of the case, with git run to its end; `apps/desktop/test/prerequisites-turn.test.ts`, `apps/desktop/test/usage-hold-turns.test.ts`: the stand-in of the act that stores a refusal

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` the run of one work item's chain, to which the change adds the two asks before a build and their comment.

One subject: `apps/desktop/src/daemon/daemon-chain-start.ts` the start of a chain, and the one act that stores a start's refusal answers for the same start.

One subject: `apps/desktop/src/daemon/daemon-word.ts` the person's words and their commits, and the new commit is the one it made already, asked for by the chain.

One subject: `apps/desktop/test/build-stages.test.ts` the prompts and the record commits of the stages from a build on, and the new case is of what a build accepts.

## Nits

| What differs | Location |
|---|---|
| H2 says that every other record a build does not write is refused as it stands, and a build accepts the framer's rows of the owed answers in `frame/questions.md`. In place of its second sentence: "The frame's `questions.md` is accepted beside such a text where it is the head's with the rows of the answers the text holds and nothing else but their days. Every other record a build does not write is refused as it stands when the build reads the worktree." | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/frame/design.md` *Data & interfaces* |
| S17 asks for a case of each of the three words during a build, and no answer can be given then, since no build runs while a question stands open. In place of its cell: "a case of the layer `daemon` for a reversal and for a step taken, red without the change; an answer in the commit of a build's record is held by S16's case" | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| S13 and S17 with a real crafter's session in the built app, and whether that session leaves a changed `decisions.md` out of its own commits | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md`, row 4 | the orchestrator's run on the real path |
| The suite as a whole at the head that merges, on the base with `c54d084c3` | `agentory/threads/1798364829-a-chain-that-stopped-reads-as-it-is/gaps.md`, row 3 | the orchestrator's broad run |

## Probes

Each case ran in a clone at the target, on a real daemon, real git and the suite's stand-in for an agent. `test_tmp_words.test.ts` was run once whole. Two of its cases then ran once more, since each had waited for a state that could not come: a sentence of the lists while the index was locked, and a new time on a clock that stands still.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_words.test.ts`, A: a hook refuses the word's commit and the record's commit once each, for a reversal and a framer's answer, with and without the daemon's own try in between | four of four: the chain stops with "the chain's next start makes that commit again", the next start finishes it, one build ran, and the head holds the word and its row |
| the same, B: `routing.md` changed by nobody's answer | no word: "The chain stopped: the worktree holds a change no commit holds to a record the build does not write", at `routing.md`. A reversal during the start: "chore: record the person's word" holds `decisions.md` and `routing.md`, and the chain reached round 1 |
| the same, C: a decision a session wrote beside a waiting reversal, the case of S18 | the word's commit takes the file whole and the chain goes on, as S18 and the changelog say |
| the same, D: the commit of a route's answer refused once | the build stops over `routing.md`, the daemon commits the answer, the row and the routing at a later try, and the next start builds |
| the same, E: the index lock held from the start | the chain says that it waits for another git and names the lock; nothing is committed, and no session starts |
| the same, F: the daemon closed while the chain's commit of the word was under way | the word stands in the file; the next daemon commits it alone and builds once |
| the same, G: git never reads the head's record | the word is committed once and the chain goes on. The lists say that the committed word waits for the chain while it runs, and nothing at rest |
| the same, I: the case the frame leaves out, a session that commits `decisions.md` with a word given while it worked | the build fails with "a commit of the phase changed a record the build does not write", and the next start stops with the same. Deferred to #2037, whose text holds the case |
| the same, J: two windows, four words at once | three written and committed in one commit, one refused with why |
| `node scripts/test-in-electron.mjs test/test_tmp_alone.test.ts`: `wordsAlone` and `answeredRowsAlone` over 17 texts, such as several lines, a fence, control characters, a no-break space and 20,000 characters, with both line ends | each word the person's writer writes reads as the word alone |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | the four files under *Confirmations* |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | nothing printed, exit 0 |
