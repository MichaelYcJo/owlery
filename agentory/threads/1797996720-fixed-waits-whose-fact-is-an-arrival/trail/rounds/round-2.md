# Review round 2: 1797996720-fixed-waits-whose-fact-is-an-arrival

```aicd
target: 06efe5feb, fixes 8f159a876..06efe5feb
```

A verifying round of the four findings round 1 closed. The breaks ran in a clone of the target, which was deleted unchanged at the round's end. Paths with no folder are under `apps/desktop/test`.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `frame/questions.md` row 2 puts the two waits to a person with its default taken, *Out* of `frame/design.md` names them, and *The waits that stand* gives them a kind of their own. The comments at `editor-typed.test.ts:57` and `korean-file-edit.ts:258` say that the syllable is a state and why the wait stands, and `editor-typed.test.ts:61` names both facts of its wait. A comment on issue #1230 holds the change, with the read it can end on. The class round 1 named is these three waits, and each is answered.

```aicd
confirms: round-1#2
```
What holds: both editions of `docs/testing.md` and the frame's criterion say that what a wait gives time to decides. Read against the waits round 1 listed, the text now allows each one kept: the limits and intervals (`daemon-pull-request-comments` 250, `session-log` 93), the order (`pane-status-line` 89), and the absences read after a release (`daemon-hand-git` 111, `chain-start` 370, `chain-route-change` 105, `daemon-word-questions` 326). The stand-ins that end late and the samples fall under "a wait whose length is the fact". It still refuses the waits of *The waits that change*. The two editions say the same thing, and the two rows of *Rule changes* match them.

```aicd
confirms: round-1#3
```
What holds: both editions and the frame say that `settled` ends once the daemon has taken what came before, though the work can still be under way. The comments of the three copies of `settled`, in `daemon-run.ts`, `daemon-work-items-cases.ts` and `daemon-repositories.test.ts`, and the comments of the cases of rows 6 and 7 say the same.

```aicd
confirms: round-1#4
```
What holds: `daemon-run.ts:182` takes `late`, with which the held command reads first and hands its answer on at the release. The case of row 6 failed with the daemon's wait for the read under way taken out, and passed on the target's code, slowed too. With that break and `late` taken out as well it passed, so `late` is what makes it able to fail. Without `late` the stand-in's text is what it was, and four files that call it passed. A case that throws while an answer is held left no process of the stand-in.

What matched: the counts of *The waits that stand*. The rows hold 197, 24, 9 and 2, each the sum of its files, and 232 together. The tree holds six lines of `pause(` more in the test files: the four waits rows 8, 10, 11 and 43 leave behind, and the two calls that are no wait, in `limits.test.ts` and `waits-calls.test.ts`.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` its cases all hold the daemon's watch of an open pull request, and the fixes changed the words of one comment.

The two commands of the repository print the lines they printed in round 1 and none that is new. The case at `find-bar.test.ts:179` stands on both, as round 1 says, and no fix touched it.

## Nits

| What differs | Location |
|---|---|
| The opening says that the work "leaves the other 232 as waits that measure time". Two of them stand for a syllable, and *Out* and `changelog.md` say so | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:5` |
| "43 of the suite's 275 fixed waits stood for a state" leaves out the two for a syllable, which the frame now calls a state too. "This work changed 43 of them" would hold. Both editions of `docs/testing.md` carry the sentence, and nobody acts on it | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/design.md:126` |
| The `chosen` row on the criterion still says that what follows a wait decides, where the criterion now says what the wait gives time to | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/plan.md:7` |
| Row 2 sends both waits to the person's run of #1230. That issue's run is `editors:typed`, which does not start `korean-file-edit.test.ts`. The script `korean:typed` does, so the comment on the issue has to name that run too | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/frame/questions.md:12` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the two waits for a syllable can end on the page's text at a real Korean input source | `apps/desktop/test/editor-typed.test.ts:58` | a person, by the run issue #1230 waits for |
| The whole suite, the lint and the typecheck, the other files that call `heldGit` among them | `agentory/threads/1797996720-fixed-waits-whose-fact-is-an-arrival/gaps.md:7` | the broad run |

## Probes

The first five ran `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` of the clone.

| Command | Result |
|---|---|
| `daemon-inbox-reads.test.ts` with `OWLERY_TEST_SLOW=1` | 12 passed |
| the same, not slowed, with `await this.readingCommits?.catch(() => undefined);` taken out of `daemon-clients.ts` | the case of row 6 failed, `expected [ 'inbox', 1 ] to deeply equal [ 'inbox', 2 ]`; 11 passed |
| the case of row 6 with that break and without `late` | passed |
| the case of row 6 with a throw before the release, then `ps -axo pid,etime,command` searched for `held-bin` | the case failed, and no process of the run was left |
| `daemon-work-items`, `daemon-word`, `daemon-hand-git` and `daemon-repositories` | 70 passed |
| `node scripts/documents-check.mjs` at the clone's top | exit 0 |
