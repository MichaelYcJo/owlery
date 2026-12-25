# Review round 2: 1798157579-a-later-release-merges-from-the-integration-branch

```aicd
target: 87e7537bf, fixes 688384761..87e7537bf
```

## Findings

### 1. A clone made shallow by another remote's branch holds every later release, and the command the row gives does not end the hold

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-adds-nothing.ts:62`, `apps/desktop/src/daemon/base-adds-nothing.ts:46`, `apps/desktop/test/base-adds-nothing.test.ts:143`, `docs/architecture.md:601`, `docs/architecture.ko.md:601`
evidence: executed the probe of `## Probes` row 1, its lines D, and `git grep -n -i -E 'shallow|whole history|the rest of the history|역사를 모두' -- docs/architecture.md docs/architecture.ko.md docs/aicd.md docs/aicd.ko.md apps/desktop/src/daemon/base-adds-nothing.ts apps/desktop/test/base-adds-nothing.test.ts agentory/threads/1798157579-a-later-release-merges-from-the-integration-branch`
regression: round-1#2
recurs: round-1#1
```

Why it matters: the unit is `baseChangeSays`, whose shallow test `9660fe033` added. The frame's S5 asks that a shallow clone "which can hide the commits the two share" is held with the command that brings the rest. The fix asks `git rev-parse --is-shallow-repository`, which speaks of the whole repository and not of the two histories the judgment reads. So the defect comes from the fix, and S5's last words, "whatever the commits it holds would tell", were written with it.

One `git fetch --depth 1 <another remote> <branch>`, as a person runs to look at a fork's branch, makes a whole clone read as shallow. In the probe such a clone still held the full history of `main` and `release/next`. Before the fetch the judgment let the ordinary second release go. After it, the merge was held. The person then runs `git fetch --unshallow origin`, as the row says, and git exits with 0. The repository still reads as shallow, because `origin` does not hold the cut commit of the other remote. The row shows the same sentence again, and does so at each read. The sentence says that git cannot tell what `main` changed, which is false there, and that the command leads on, which it does not.

This is no `must`: the state takes an act few people take, and the row's other way, the person's own merge on GitHub, does end the hold. It then costs that merge by hand at every later release.

The hold is right only where the history of the head or of the tip is itself cut. Git tells that exactly. It walks a cut commit as one with no parent, and the raw form of the commit still names its parents. Such a cut is in a history `origin` holds, so the command brings the rest and the hold ends. The test then has to come after the fetch, since it names the tip.

```ts
// baseChangeSays, in place of lines 61 to 64: the two lines of the fetch come first, unchanged, then
// A shallow clone can hide the commits the two share, or show an older one as the newest, where the history of either is cut. Git walks a commit it cut as one with no parent, and its raw form still names its parents. A cut in another branch's history alone hides nothing here, and no fetch from this remote need end it.
if ((await git(["rev-parse", "--is-shallow-repository"])).trim() !== "false" && /^parent /mu.test(await git(["rev-list", "--max-parents=0", "--format=raw", head, tip, "--"]))) return /* the sentence as it stands */;
```

The round tried this in a clone. The probe's D lines then let the release go before and after the command, a clone of depth 1 stayed held until its command, and the cases of `base-adds-nothing.test.ts` passed. The fix keeps what the present line handles, a cut in either history, and drops the cut elsewhere alone. A case on the D state belongs beside the one at `apps/desktop/test/base-adds-nothing.test.ts:143`.

The grep above lists the statements of the fact, and is a sample, since other words escape it. These need the change too:

- the docstring at line 46: "The merge is held where the clone holds only a part of the history of `head` or of the tip, with the command that brings the rest."
- `docs/architecture.md:601`, and its copy in `frame/design.md` *Rule changes*: "git finds, in a clone that holds the whole history of the head and of that tip, one newest commit that the two share, and the tip's tree is that commit's tree" in place of "git finds in a clone of the whole history one newest commit that the head and that tip share, and the tip's tree is that commit's tree"
- `docs/architecture.ko.md:601`, and its copy in `frame/design.md` *Rule changes*: "head와 그 끝 커밋의 역사를 모두 품은 클론에서 그 둘이 함께 품은 가장 새 커밋을" in place of "역사를 모두 품은 클론에서 head와 그 끝 커밋이 함께 품은 가장 새 커밋을"
- `frame/design.md` S5: "Given a shallow clone that holds only a part of the history of the head or of the tip" in place of "Given a shallow clone, which can hide the commits the two share"
- `changelog.md`: "If the repository's folder holds only a part of the two branches' history, as a shallow clone does, the row gives the command that brings the rest." in place of its last sentence on a shallow clone

```aicd
verdict: fixed 26823d077
answer: The question about the whole repository is gone. The judgment asks whether the history of the head and the tip above the commits git finds them to share holds a cut commit, which git walks with no parent and whose raw form names its parents. Where it holds none, every commit the two share is known. The round's form is narrowed by the shared commits, since a cut below them hides nothing either. The case "is held in a shallow clone that lacks the history of either branch" keeps four cuts held: in the head's history, in the tip's, in both, and one that leaves an older shared commit in sight. In each it runs the command the sentence gives, and the next read lets the release go. The case "is nothing in a clone whose cut hides nothing" holds the finding's state and a cut below the shared commit, and is red against `e57c725bb`. `agentic mutate` turned 5 of 5 breaks red. The sentence now says that the clone lacks a part of the history of the two branches.
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: git judges only the commit GitHub's comparison names (`apps/desktop/src/daemon/base-adds-nothing.ts:64`), so the lagging mirror is held, and `AS_MADE` reads past a replacement ref and a grafts file. Comparing names is stronger than the count the round proposed.

```aicd
confirms: round-1#2
```
What holds: the sentence for a squashed release and for a fix written again says only that `main`'s commits changed the named files since the shared commit, which is what git read. A clone of depth 1 no longer reads "the two share no commit". Finding 1 is on the test the fix added for it.

What matched: whether the two other holds the range adds can end. Where `main` moved between the comparison and the fetch, the probe's next read, which the close takes by its own timer, judged the new tip and let the release go. Where the remote's address lags, the release went on once `origin` fetched from the remote itself, as the sentence says, and a mirror that catches up ends the hold with no act. The person's own merge on GitHub is named in that sentence as well.

What matched: whether what worked before still works. A first release, whose head lacks nothing, returns before any of this (`apps/desktop/src/daemon/release-merge.ts:63`), in a shallow clone too, and a plain second release goes on in the probe. The settle's and a work item's merges give no `lacked` and read `baseTipOf`'s sentence as before.

What matched: whether the tests protect the fix. The round broke the three seams through which the tip's name passes, and a case failed on each (`## Probes`).

What matched: whether the corrected sentences say what the code does, but for finding 1. The two editions of `docs/architecture.md` say one thing, and both match the comparison of the names, the one newest shared commit and the equal trees.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case.

Carried from round 1 and not established again: that GitHub's three merge methods give the head's tree where the tip adds nothing.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The merge of a second release on GitHub itself, with no stand-in for `gh` | `frame/questions.md` Q1 | a person |
| The whole suite and the repository's lint | `gaps.md` *Not verified* 1 | the broad run |

## Probes

| Command | Result |
|---|---|
| `node test_tmp_probe.mjs`, which bundles the target's `baseChangeSays` and asks it in new repositories with a bare remote that holds one earlier release merged into `main` | A, a plain second release: goes. B, the tip named before `main` moved: held, and goes at the next read. C, a clone of depth 1: held, and goes after `git fetch --unshallow origin`; a clone whose `--depth` passes the history is not shallow and goes. D, a whole clone after `git fetch --depth 1 <fork> topic:refs/heads/topic`: went before, held after; `git fetch --unshallow origin` exits with 0, the repository still reads shallow and the same sentence stands. E, a mirror that lags: held, and goes once `origin` fetches from the remote |
| the same probe, and `node scripts/test-in-electron.mjs test/base-adds-nothing.test.ts`, with finding 1's fix in a clone | D goes before and after the command, C is as above, and the file's cases pass |
| `agentic mutate apps/desktop/src/daemon/release-merge.ts --replace 'await lacked(tip.tip)' 'await lacked(undefined)'` with `test/release-merge.test.ts` and `test/daemon-release-close.test.ts` | red: "asks what the commits of the base the head lacks change only where" |
| `agentic mutate apps/desktop/src/daemon/daemon-release-close.ts --replace 'head: viewed.head, tip });' 'head: viewed.head, tip: undefined });'` with `test/daemon-release-close.test.ts -t 1696.s` | red: "merges two releases of one repository into main one at a time" |
| `agentic mutate apps/desktop/src/daemon/base-tip.ts --replace '.base_commit;' '.merge_base_commit;'` with `test/base-tip.test.ts` and `test/daemon-release-close.test.ts` | red: "lacks it where the head is behind by commits" |
