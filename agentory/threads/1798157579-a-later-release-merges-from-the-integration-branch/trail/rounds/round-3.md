# Review round 3: 1798157579-a-later-release-merges-from-the-integration-branch

```aicd
target: 195948780, fixes 87e7537bf..195948780
```

## Findings

### 1. A shallow clone cut below the newest shared commit is told that the two branches share more than one newest commit, which is false, and is not given the command that ends the hold

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/base-adds-nothing.ts:67`, `apps/desktop/src/daemon/base-adds-nothing.ts:66`, `apps/desktop/src/daemon/base-adds-nothing.ts:48`, `apps/desktop/test/base-adds-nothing.test.ts:167`, `agentory/threads/1798157579-a-later-release-merges-from-the-integration-branch/frame/design.md:39`
evidence: executed the probe of `## Probes` row 1, its lines F and I, the case of `## Probes` row 2, and `git grep -n -E 'cut below|cut anywhere|above the commits|hides nothing' -- docs apps/desktop/src/daemon/base-adds-nothing.ts apps/desktop/test/base-adds-nothing.test.ts agentory/threads/1798157579-a-later-release-merges-from-the-integration-branch/frame agentory/threads/1798157579-a-later-release-merges-from-the-integration-branch/changelog.md`
regression: round-2#1
recurs: round-2#1
```

Why it matters: the unit is `baseChangeSays`, whose cut test `26823d077` wrote. The frame's S5 says "A cut anywhere else hides nothing the judgment reads and holds nothing", and the comment on line 66 says the same of a cut below the shared commits. Both came with the fix, and before it every such clone got the sentence with `git fetch --unshallow`. So the defect comes from the fix.

The fix's claim holds for which commits are shared: every commit the two truly share is among those the clone shows as shared, or a cut above them is found. It does not hold for which of them is the newest. Where the newest shared commit is itself cut, or one below it is, the clone does not see that an older shared commit is its ancestor. Git then names both as newest. The cut lies below a shared commit, so the test leaves it out, and the row says "the two share more than one newest commit".

A person meets it with a shallow clone and a branch cut before an earlier release and merged into `release/next` after a later one. In the probe's history of that kind the depths 3 to 7 all gave the false sentence, the depths 1 and 2 gave the right one, and from 8 on the clone was whole. The whole clone lets the release go, and so did each shallow one after `git fetch --unshallow origin`, a command this sentence does not name. The world of the fix pass's own case shows it too, with `--depth 4` in place of 3.

This is no `must`. No wrong merge follows, and the two ways the sentence gives do end the hold. They cost the person a merge by hand, or a merge of `main` into the release's branch, for a reason that is not true.

The history below the shared commits may be left out only where the clone shows one of them. Where it shows several, a cut anywhere in the two histories can be what makes them look unrelated. `origin` holds those histories, so the command ends the hold, and the next read tells two truly separate ones from this.

```ts
// baseChangeSays, in place of lines 66 and 67; the sentence it returns stays as it stands
// Every commit the two truly share is known once their history above the ones git found is whole. Git walks a commit a shallow clone cut as one with no parent, and its raw form still names its parents. A cut below the one shared commit, or in the history of another branch, hides nothing here. Where git found more than one, a cut below them can hide that one stands on another, so the whole history of the two is asked.
if (/^parent /mu.test(await git(["rev-list", "--max-parents=0", "--format=raw", head, tip, ...(shared.length > 1 ? [] : shared.map((commit) => `^${commit}`)), "--"]))) return /* the sentence as it stands */;
```

```ts
// base-adds-nothing.test.ts, one more entry of `cut`, after the one of --depth 3
// One commit deeper the second is in sight and cut, so the first, which it stands on, looks like another newest one.
"the shared commit's own history, with an older shared commit in sight": (folder) => git(w.base, "clone", "--quiet", "--depth", "4", "--branch", "release/next", url, folder),
```

The round ran the two in a clone. The entry is red at the target and passes with the fix, as do the file's other cases, among them the clone whose cut stands below its one shared commit. The probe's F lines then all give the command, and in I no shallow clone gives another reason than the whole one. The fix keeps what the present line handles: a cut above the shared commits, and a cut in another branch's history or below the one shared commit, which holds nothing.

The search above is a sample, since other words escape it. These statements need the change too:

- the docstring at line 48: "where the clone lacks a part of the history of `head` or `tip` above the one commit they share in it, or any part of it where they share none or more than one there, with the command that brings the rest" in place of "where the clone lacks a part of the history of `head` or `tip` above the commits they share in it, with the command that brings the rest"
- `frame/design.md` S5: "Given a shallow clone that lacks a part of the history of the head or the tip above the one commit it finds them to share, or any part of it where it finds none or more than one" in place of "Given a shallow clone that lacks a part of the history of the head or the tip above the commits it finds them to share". Its last sentence is then true as it stands.
- the name of the case at `apps/desktop/test/base-adds-nothing.test.ts:143`: "is held in a shallow clone that lacks a part of the history of either branch that hides which commit is the newest the two share, and is nothing once the command the sentence gives brought the rest (S5)"

`docs/architecture.md`, its Korean edition and `changelog.md` hold with the fix and need no change.

```aicd
verdict: deferred the orchestrator's report
answer: The chain's third finding, so by the repository's rule a `should` is put off. The merge is only held, no merge goes wrong, and both ways the sentence gives end the hold; the person merges by hand for a reason that is not the true one, in a shallow clone alone. No issue is filed, since nobody has met it. The comment of `base-adds-nothing.ts` and S5 of `frame/design.md` said that such a cut hides nothing, and now say what it does.
```

## Confirmations

What holds of round 2's finding 1: the state it named is gone. A whole clone that fetched another remote's branch with a depth lets the release go, held by the case at `apps/desktop/test/base-adds-nothing.test.ts:179`. The close is not confirmed whole, since its answer says that a cut below the shared commits hides nothing, which finding 1 answers.

What matched: whether a cut can lead to a wrong merge. It cannot. A truly shared commit that the clone does not show as shared lies behind a cut commit on the way from the head or the tip. Where that cut commit is no ancestor of a shared one, the test finds it. Where it is one, the hidden commit is an ancestor of that shared commit too, and so not newer. In the probe's 225 clones of random histories, each made with a depth, no release went that the whole clone holds.

What matched: whether each hold with the command ends by it. Each clone the probe held with that sentence gave the whole clone's answer after `git fetch --unshallow origin`. The head and the tip are both `origin`'s, so `origin` holds what was cut of them.

What matched: the other histories asked about. A branch with a root commit of its own goes, also where the message of that root holds a line that opens with `parent `, since git prints the message indented. Clones made with `--filter=blob:none` and `--filter=tree:0` go. A clone that lacks a parent's object with no cut is held with git's own words, as S7 says.

What matched: whether the tests protect the fix. The fix diff touches no seam: the change stands within `baseChangeSays`, and what it takes and gives is as before. Finding 1 names the state no case holds.

What matched: whether the work holds in the merged tree. The merge of the base has no resolution of its own, and it brought nothing that reads or states the condition of a release's merge otherwise.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file, and `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no case.

Carried from the earlier rounds and not established again: that GitHub's three merge methods give the head's tree where the tip adds nothing, and the seams round 2 broke, which the range does not touch.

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
| `node test_tmp_probe.mjs <clone>`, which bundles the target's `baseChangeSays` and asks it in new repositories with a bare remote | F, two earlier releases closed by merge commits, the second four commits after the first, and a topic cut before the first and merged after the second, in clones of `release/next` at each `--depth` from 1 to 9: held with the command at 1 and 2, held as "more than one newest commit" at 3 to 7, and not shallow and going at 8 and 9; each shallow one goes after `git fetch --unshallow origin`. G, a root of the branch's own: goes. H, partial clones: go. I, 25 random histories of commits, releases, topics, hotfixes and merges of `main`, at each of the 9 depths, against the whole clone: 0 of 225 wrong merges, 0 holds the command did not end, 4 with the false sentence. J, a parent's object deleted: held with git's words |
| `node scripts/test-in-electron.mjs test/base-adds-nothing.test.ts` in the clone, with finding 1's new entry of `cut` and the target's code | red on that entry alone: the sentence on more than one newest commit in place of the one with the command |
| both again, with finding 1's fix | the file's cases pass; F gives the command at depths 1 to 7 and goes after it; I gives 0 false sentences, 0 wrong merges and 0 holds that stay; G, H and J as before |
