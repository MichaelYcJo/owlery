# Review round 5: 1798039753-the-chain-leaves-other-pull-requests-alone

```aicd
target: 67fd52ad2, fixes 9a14535fc..67fd52ad2
```

The round reads the comment the inspection withheld on, and then each sentence the whole change adds or amends for a claim about these reads that one case breaks. The comment holds. Three file headers do not.

## Findings

### 1. Three file headers claim every read or store of a pull request for a place that does not hold them all

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-pull-request.ts:16`, `apps/desktop/src/daemon/daemon-pull-request.ts:18`, `apps/desktop/src/daemon/daemon-pull-request-comments.ts:7`, `apps/desktop/src/daemon/merged-meanwhile.ts:3`
evidence: executed `git grep -n "comments\.\(replaced\|readStored\|drop\|readOwed\)" -- src/daemon` and `git grep -n "viewPullRequest\(Updated\)\?(" -- src/daemon` and `git grep -n "tells of\|each pull request it stores\|each store\|told of" -- src/daemon/daemon-pull-request*.ts` in `apps/desktop`; read `apps/desktop/src/daemon/merged-meanwhile.ts:104`, `apps/desktop/src/daemon/daemon-release-close.ts:357`
```

Why it matters: each sentence tells an agent where every read or store stands, and the inspection withheld on a sentence of that kind. The code differs in three cases.

- **The comments reads are not told of a merge this work stores.** The header of `daemon-pull-request.ts` says that this subject tells the comments reads "of each pull request it stores", and the header of `daemon-pull-request-comments.ts` says the same of each read it stored. The search shows three calls: after the stage's store, the watch's and the look's. The store of a merge (`merged-meanwhile.ts`, `storeRead`) makes none, which the phase record states as a choice. This work made both sentences false. No behaviour is wrong: the watch follows no merged pull request.
- **This subject does not keep "each other read of a pull request".** This work amended that sentence with the word "other". A person's press reads through `pull-request-send.ts:160`, a press of "Merge" in `daemon-merge-pull-request.ts:188` and `:230`, and the close of a release in `daemon-release-close.ts:463`. The sentence claimed too much before this work too.
- **A merge made while a chain runs reaches the daemon by one more way.** The header of `merged-meanwhile.ts` says that it "reaches the daemon through these reads". The close of a release also stores a merge from GitHub's list, for a pull request stored closed, whatever the chain does (`daemon-release-close.ts:357`). S10 and G11 of the frame rest on that.

```ts
// apps/desktop/src/daemon/daemon-pull-request.ts, the header, from "`daemon-pull-request-comments.ts`, a subject this one makes"
// `daemon-pull-request-comments.ts`, a subject this one makes and tells of
// each pull request its stage, the watch or the look stored; and the reads
// that find a merge made on GitHub while the watch does not read, in
// `merged-meanwhile.ts`. This subject keeps the watch's and the look's reads
// of a pull request, the stage's sending of one, the reads of a failure's
// output, the stores and logs of those, and their order. The root

// apps/desktop/src/daemon/daemon-pull-request-comments.ts, the header
// (`daemon-pull-request.ts#PullRequestSubject`) makes it, tells it of each
// read of a pull request the watch or the look stored and of each pull request its stage stored
// in place of the one it held, and starts the reads owed at its turn's end;

// apps/desktop/src/daemon/merged-meanwhile.ts, the header
// request of a work item whose chain runs, so the daemon looks for a merge a
// person makes on GitHub meanwhile with these reads: the one the chain's run
```

The search on the calls is whole for `apps/desktop/src/daemon`. The search on the headers' words is a sample.

```aicd
verdict: fixed c8def8b0e
answer: each of the three headers takes the round's wording
```

## Confirmations

What matched: the comment the inspection withheld on now holds (`apps/desktop/src/daemon/daemon-chain-run.ts:483`). The watch and the look both leave out a work item whose chain runs (`pull-request-watch.ts:65`, `pull-request-find.ts:41`). The turns and the later stages read the stored pull request for a merge through `merged-meanwhile.ts`. The pull request stage stores the one its sending opened or tied (`daemon-pull-request.ts:323`). It agrees with the comment on `watches` in `pull-request-watch.ts`.

What matched: the other absolute sentences of the change hold in each case looked for.

- "Nothing between it and `gh pr create`" of `sendHead`: the call of `beforeCreate` stands directly before the create.
- "It throws nothing" of `atTurn`: the read, the search for `gh` and the store stand inside its `try`.
- "A read that finds none stores nothing": the store is reached only for a merged answer.
- "The stored pull request is as it was, but for that merge" of the stage: a stage that throws passes no other store.
- "Lists no stage" of `runStage` and `gateRun`: both throw before the chain's list changes.
- "Each read ... that the pull request stage, the watch or the press stores" of both editions of the architecture document, and the sentences of its two rules, "opens none" and "reads nothing" among them.
- Each sentence of `changelog.md` and `pr.md`. What "opens none" leaves out stands under *What this does not cover*.
- The comments and names of the changed cases, "alone" and "nothing but the pull request" among them, each against its assertion.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The lint and the typecheck after the changed comments | the changed files | the broad run |

## Probes

| Command | Result |
|---|---|
