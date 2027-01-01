# Review round 24: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: f6b3e85f653337e74de67eec8e62da5d12adb36a, fixes c518662c33f9e8cafa27b652fb9afb1beecdead8..f6b3e85f653337e74de67eec8e62da5d12adb36a
```

Round 22 left no finding, so this round answers the inspection withheld at `c518662c3`: its seven places, each read against the code and against the states beside the one it names. Six of the seven are mended whole. Of the sixth, on the calls to GitHub, one half is mended: the same sentence still gives 12 an hour for a pull request whose checks passed, where it is 120. That is the one finding, a `should`.

Round 22 confirmed two things that the inspection refuted, and both were this proofer's errors: 12 requests an hour "for each pull request that rests on a failed check", and that the changelog says what the code does. Nothing of that round's verdicts is carried here. Carried are only the places where the subsystems stand.

## Findings

### 1. The published cost of a pull request whose checks passed is a tenth of what the daemon asks, where GitHub's head is a commit Owlery did not send

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/measurements/daemon-stay.md:63`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_soon.test.ts`, the probe of *Probes*; `git grep -n "12 an hour\|120 an hour" -- docs apps/desktop`; read `apps/desktop/src/daemon/daemon-pull-request.ts:480`, `apps/desktop/src/daemon/daemon-pull-request.ts:908`, `apps/desktop/src/daemon/daemon-pull-request.ts:551`, `apps/desktop/src/daemon/run-checks.ts:126`
```

Why it matters: the daemon's `waitAfter` gives 30 seconds wherever GitHub's head is not the commit Owlery sent, whatever the checks say. `among` asks for the workflow runs at each of those reads, where every check passed as well as where one failed. In the probe, over 6 s with a short wait of 0.3 s and a rest wait no case reaches, a pull request with a passed check was asked for its runs 16 times, one with a failed check 17 times, and either of them 0 times where the head was Owlery's.

The mend gives the 120 to the failed check alone, and leaves "12 an hour for each such pull request at rest" for the passed one. Read beside each other, the two say that a passed one costs 12 in that state too. "At rest" can be read as the daemon's rest wait of 5 minutes, and then the sentence is true, but the file says that nowhere. A reader takes it as "nothing runs".

The state is not rare. Each pull request that the daemon finds opened outside Owlery is stored with no commit sent (`pushed: ""`), so it is read every 30 seconds for as long as it is open, unless Owlery sends a commit to it. The passed check is the state it stays in longest. The sentence on the passed check stood at the base, and the mend of its neighbour is what now sets it apart.

The search prints this line alone. A statement in other words would escape it. `docs/architecture.md` says when the daemon reads and gives no number, and the two rows of `frame/plan.md` speak of the failed check and are right.

```diff
--- a/apps/desktop/measurements/daemon-stay.md
+++ b/apps/desktop/measurements/daemon-stay.md
@@ -63 +63 @@
-Where the read finds that every check passed, or none listed, it reads the workflow runs of the last commit too, which is one REST request more, 12 an hour for each such pull request at rest. It does so too where a check failed and none runs, for how often GitHub ran the workflow: 12 an hour more, and 120 where GitHub's head is a commit Owlery did not send, which the daemon reads every 30 seconds, until a check runs again or a new commit comes.
+Where the read finds that every check passed, or none listed, it reads the workflow runs of the last commit too, which is one REST request more. It does so too where a check failed and none runs, for how often GitHub ran the workflow, until a check runs again or a new commit comes. Either is 12 an hour for each such pull request, and 120 where GitHub's head is a commit Owlery did not send, since the daemon reads it every 30 seconds then.
```

The first sentence of the line stays as it is.

```aicd
verdict: fixed 9b9eaae63
answer: The line gives 12 an hour and 120 an hour once, for a pull request whose checks passed and for one of which a check failed, as the round wrote it. S19 of `frame/design.md` speaks of the lists now.
```

## Confirmations

**1, the mark of a lapsed inspection.** What holds: the node draws the shape and the colour of a wait, as `shared.ts#stateClass` gives the line of a work item. With the mend taken out the new check is red, at "the mark of a lapsed inspection". The states beside it: every other mark a node can have (`LiveMark` and `PathMark`) has a rule with a shape in `index.html`, so no other node stands with an empty place. The node has no note, so the sentence on a note in `--state-waiting` says nothing false of it.

**2, "Stopped".** What holds, by each way a chain stops:

| How it stopped | What the node says |
|---|---|
| A stage failed, or its session reached its time limit or its budget | "while building phase 2", by the stage |
| The person pressed "Stop" on the session of a stage at work | the same, since that stage is stored as `failed` |
| The person ended a wait of the chain | "by you" |
| The last stage ended at the usage limit, and the chain did not go on | "at the usage limit" |
| The inspection was withheld or not decided, the daemon ended under a stage, a start was refused with no failed stage last, or a judgment stopped it | "Stopped" alone |

Both editions of `docs/design`, the changelog and `user-flow.md` are true of each row. The second row is the one a reader may not expect: a person who stopped a stage reads its name and not "by you". No sentence says otherwise, and the whole line holds the chain's own sentence.

**3, "Waits for".** What holds: the title stands where the lists hold one work item for the issue on the base, and the number otherwise. The lists the strip is given hold no archived work item, and a restored one is in them again, so its title comes back with the next list. Where the daemon names the work items that can end the wait, the strip looks for those alone. A stopped one still listed keeps its title, with the mark of a wait for the person. The two waits for the rest of a request are in both editions now. What the texts leave out, and say nothing false of: "and 1 more", and "other work" for a chain that holds no list of issues.

**4, the release among the nodes.** What holds: the Korean sentence, which states an order, has the release with what holds the merge, after "Checks", as `onGitHub` has it. The English one lists the release under "Waits for" and states no order, so it stays true.

**5, the pull request.** What holds: a closed one stands alone, without checks or count; one opened again is found by the daemon's look, stands as "open" and has its checks, and the count once a read at rest gave it; a merged one shows the count and "Merged"; an archived open one stands alone. The changelog says the first, and nothing false of the others.

**6, the watch.** What holds for a failed check: 30 seconds where GitHub's head is not the one sent, 5 minutes otherwise, in `daemon-stay.md` and in the two rows of `frame/plan.md`. Finding 1 is the passed check. The states beside it: a read GitHub did not answer waits 5 minutes at either head, unless the end of a merge Owlery asked for is unread. Three reads come after 30 seconds and are not in `daemon-stay.md`: the one after the last check ended, the one after Owlery sent marks, and each while nobody has read what became of a merge Owlery asked for. `docs/architecture.md` names all three. The first two are one read each and the third ends with the merge, so they change no number a reader would count with.

**7, the comment in `path-live.ts`.** What holds: `shortened` is called twice there, on a question and on a title, and the node's whole line holds both uncut.

**The lines of `case-candidates.mjs --new origin/release/next`.** Nine lines, none of a case this range changes. Each stands:

- `paired titles 27/36`, `daemon-open-pull-request.test.ts:398` and `daemon-pull-request.test.ts:231`: a person's press, and the daemon's own look, which also holds the count of an earlier head.
- `paired titles equal`, `work-path.test.ts:416` with `chain-start-refusal.test.ts:132`, with `cut-files-merge.test.ts:210`, with `git-programs.test.ts:800`, with `left-steps.test.ts:180`, with `left-steps.test.ts:285` and with `stay.test.ts:20`, six lines: the title is `%s`, and each row gives its own name.
- `paired titles equal`, `work-path.test.ts:397` with `work-path.test.ts:416`: the order of the steps, and fixes nobody read.
- `unreached export VIEWS`, `screenshots.ts:13`: the list stood at the base.

One subject: `apps/desktop/src/daemon/daemon-pull-request.ts` holds the watch of a pull request.

One subject: `apps/desktop/src/daemon/repositories.ts` holds the store.

One subject: `apps/desktop/test/path-strip.test.ts` holds the strip's cases in the built app.

One subject: `apps/desktop/test/screenshots-app.ts` holds the scene of the pictures.

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "keeps its steps as they were until the path of a moved branch comes": the mark is read on the last node with the path's answer kept back, shown reached by the `until` of `nodesAre` that ends in the lapsed node. Nothing redraws it between the two.

## Nits

| What differs | Location |
|---|---|
| S19 gives the issue's number "where Owlery holds none or more than one"; the lists are what the strip reads, so an archived one gives the number too, as `docs/design.md` now says | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad run at the target: `path-strip.ts`, `path-live.ts` and a test changed after the run at `c518662c3` | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/trail/gate.md` | the orchestrator's broad run |
| Whether a committed picture shows a lapsed inspection on a path, whose mark is new | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/screenshots/` | the orchestrator, by the screenshot run, which `apps/desktop/src/renderer/` selects |
| Where the path stands, and whether the phases are counted on the approval line | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/questions.md` | the owner, in Q1 and Q2 |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_soon.test.ts`: the daemon of `daemon-stay-calls.test.ts` on an open pull request, a short wait of 0.3 s, a rest wait of 600 s, the calls counted for 6 s after the first 3 s; the head sent by Owlery, no commit sent, and another commit sent | a failed check: 0 reads of the runs, 17 and 17. A passed check: 0 with the head Owlery's, 16 with no commit sent. A check that runs: 18 reads of the pull request and none of the runs |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts -t "keeps its steps as they were until"` with the mend of the mark taken out | 1 failed, "the mark of a lapsed inspection: expected false to be true" |
| `git grep -n "12 an hour\|120 an hour" -- docs apps/desktop` | line 63 of `daemon-stay.md` alone |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | nine lines, judged under *Confirmations* |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs` | four files, named under *Confirmations*; exit 0; exit 0 |
