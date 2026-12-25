# Design: a later release merges from the integration branch

The tree as read at `fefd26a74`.

Words used below. The **head** is the head commit of a release's pull request, and the **tip** is the newest commit of the release's default branch as GitHub names it in its comparison of the two (`base_commit`). The **shared commit** is the one commit `git merge-base --all <head> <tip>` prints, where it prints one alone. The tip **adds nothing** where its tree is the shared commit's tree.

## Scope

1. **Owlery's merge of a release's pull request goes on where the head holds the tip, or where the tip adds nothing** (S1 to S8, S10). GitHub's comparison answers the first half, as today. Where that comparison says the head lacks commits, git in the repository's folder answers the second, in the merge's turn, on the tip GitHub names, which a fetch in that turn has to bring under the same name. The judgment and its reads are a new module, `apps/desktop/src/daemon/base-adds-nothing.ts`. `apps/desktop/src/daemon/release-merge.ts` takes it for the merge of the release's pull request alone, which `apps/desktop/src/daemon/daemon-release-close.ts` asks.
2. **A release that is held says what the default branch holds and how it goes on** (S3, S4, S5, S7, S10), in the release's row, where every sentence of the close stands.
3. **The texts that state the old condition are rewritten in place**: the items of `## Rule changes`, and the rows of `## Statements of a rewritten fact`.

Why the condition keeps the promise. Git merges two commits by what each changed since the commit they share. Where the tip's tree is the shared commit's tree, the default branch changed nothing, so the merge's tree is the head's tree, which is the tree the checks ran on. That holds for any merge algorithm, and git tells it by comparing two ids. It reads the commits as they were made, with no replacement ref and no grafts file of the clone, which show another tree or other parents under a commit's own name. So the commits the head lacks change nothing exactly where the tip adds nothing: the merge commits of earlier releases, each of which has the tree of the release it merged, and a change that was taken back on the default branch.

What refuses the three cases the issue asks about is that same comparison:

- **A change made on the default branch alone, a hotfix among them**, is in the tip's tree and not in the shared commit's.
- **A release squashed or rebased into the default branch** leaves the head and the tip sharing only the commit before that release, so the tip's tree holds the release's changes and the shared commit's does not.

GitHub's `behind_by` counts as git does, by the facts in `frame/grounding.md`. It says how many commits the head lacks and nothing of what they change, so it cannot be the condition alone. Nor does the count hold the clone's fetch to GitHub's tip, since two tips can lack the same number of commits. The comparison also names the tip it counted to, and two equal names are one commit, so the name is what is compared.

Out, with why:

- **A work item's merge, by the watch or by a press of "Merge", and the merge of a settle's pull request.** Each goes into a branch whose merges bring changes, so a head that lacks its base's tip was not tested on what it merges into. They keep today's condition.
- **Bringing the default branch into the release's branch by Owlery.** `docs/roadmap.md` *Releases and the tracker* says the integration branch takes no merge of `main` back, and a repository's rules may allow only squash merges there.
- **A rule on GitHub that requires a branch to be up to date before it merges.** GitHub then refuses the merge and the release keeps GitHub's words, as it does for every refusal today.
- **A sentence at a release's opening that the default branch holds a change of its own**, which a comment on the issue offers. No *Done when* item asks for it, and *What the daemon could do beyond the issue* gives its cost.

## User scenarios & acceptance *(mandatory)*

In each scenario the person gave Owlery the release's merge, and every other condition of the close holds.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 a second release | Given a release closed from `release/next` by a merge commit on `main`, and a second release on the same branch, when the daemon reads the second's close, then it merges the pull request, whose merge commit has the tree of the head, tags it and reads the release `closed` | a case of the layer `daemon` on a bare remote |
| S2 several earlier releases | Given that `main` holds the merge commits of more than one earlier release, then S1 holds the same | a case on real git |
| S3 a change on the default branch alone | Given S1 where `main` also took a commit of its own, when the daemon reads the close, then it asks GitHub for no merge, pushes no tag, and the row's sentence says that `main` holds commits the release's branch lacks and names both branches, the files those commits changed since the shared commit, cut short where they are many, and the two ways on: a merge of `main` into the release's branch that keeps `main`'s commits, or the person's own merge on GitHub | a case of the layer `daemon` on a bare remote |
| S4 a squashed release | Given that the first release was squashed into `main`, then the second is held as in S3, also where git would merge the two without a conflict. The sentence is the same and true there, and where a fix on `main` was written again on the release's branch: it says nothing of what the branch holds or was checked with | a case of the layer `daemon` on a bare remote, or a case on real git beside S3's |
| S5 no one shared commit | Given that the head and the tip share no commit, or more than one newest commit, then the merge is held with a sentence that says git cannot tell what `main` changed, with the same two ways on. Given a shallow clone that lacks a part of the history of the head or the tip above the commits it finds them to share, then the merge is held with a sentence that says so and gives the command that brings the rest, after which the next read judges. A cut in the history of another branch holds nothing. A cut at or below the shared commits can leave two of them standing as newest, and the merge is then held with the first sentence of this row | a case on real git for each |
| S6 a change that is gone or came over | Given S3, when the change is taken back on `main`, or `main` is merged into the release's branch by a merge commit, then a later read of the close merges the release with no press | a case on real git for the first; the second is a head that holds the tip, which a case holds today |
| S7 a read that fails | Given that the fetch or a call of git fails, then the merge is held with a sentence that carries git's words, the turn ends, and the next read of the close tries again. Where GitHub's comparison does not read, the sentence is today's | a case with a git that fails |
| S8 the daemon ends | Given a fetch or a call of git of this judgment under way, when the daemon closes, then the call is ended, no merge is asked, and nothing of the read is kept | a case, or the one that holds it for the close's other calls where it reaches this one |
| S9 other merges | Given a work item's pull request, or a settle's, whose head lacks a commit of its base, then the merge is held as today, whatever that commit changes | the cases that stand |
| S10 the fetch brings another tip | Given that the fetch brings another tip than GitHub names, as from a mirror that lags, or that GitHub names none, then the merge is held with a sentence that names both tips or says that GitHub named none, and the next read of the close tries again. Given a replacement ref or a grafts file in the clone, the judgment is as without them | a case on real git with a mirror, and one with each of the two |

## User flow

No flow of steps changes, so no `user-flow.md` is owed. The dialog "Open a release" already says that Owlery merges the release, and from the second release on it now does.

## Data & interfaces

The work has no handover: it has one phase, stores nothing new and sends clients no new field. The sentence of a held release stands in the field that holds one today.

## Rule changes

- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: that head holds the default branch's tip and reads settled
  to: that head holds the default branch's tip or lacks only commits of it that change nothing, that head reads settled
- change
  file: docs/architecture.md
  section: Code runs the order, the orchestrator judges
  from: In that turn, as its last read of GitHub, it reads the pull request's base once more, and it merges nothing
  to: The commits the head lacks change nothing where GitHub's comparison and the daemon's fetch name one commit as the default branch's tip, git finds one newest commit that the head and that tip share, the clone holds the whole history of the two above it, and the tip's tree is that commit's tree, as after earlier releases closed from the branch by merge commits, so the merge leaves the tree the checks ran on. A change made on the default branch alone and a release squashed into it hold the merge, and the release's row says how it goes on. In that turn, as its last read of GitHub, it reads the pull request's base once more, and it merges nothing
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 head가 기본 브랜치의 끝 커밋을 품고 settle된 것으로 읽히며
  to: 그 head가 기본 브랜치의 끝 커밋을 품거나 품지 않은 기본 브랜치의 커밋이 바꾸는 것이 없고, 그 head가 settle된 것으로 읽히며
- change
  file: docs/architecture.ko.md
  section: 순서는 코드가, 판단은 orchestrator가
  from: 그 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고,
  to: GitHub의 비교와 데몬의 fetch가 같은 커밋을 기본 브랜치의 끝 커밋으로 대고, head와 그 끝 커밋이 함께 품은 가장 새 커밋을 git이 하나만 찾고, 클론이 그 커밋 위로 둘의 역사를 모두 품고, 끝 커밋의 트리가 그 커밋의 트리와 같으면, head가 품지 않은 커밋은 바꾸는 것이 없습니다. 앞선 릴리스들이 그 브랜치에서 머지 커밋으로 닫힌 뒤가 그렇고, 그때 머지는 검사가 돈 트리를 그대로 남깁니다. 기본 브랜치에서만 한 변경과 기본 브랜치에 squash된 릴리스는 머지를 막고, 릴리스의 행이 어떻게 이어지는지 말합니다. 그 차례에서 GitHub에서 하는 마지막 읽기로 PR의 base를 한 번 더 읽고,
- change
  file: docs/aicd.md
  section: What holds for every workflow
  from: A pull request whose head lacks the base's tip waits, since
  to: A pull request whose head lacks the base's tip waits, except a release's that lacks only commits that change nothing, since
- change
  file: docs/aicd.ko.md
  section: 모든 워크플로에 성립하는 것
  from: head가 base의 끝 커밋을 품지 않은 PR은 기다립니다.
  to: head가 base의 끝 커밋을 품지 않은 PR은, 바꾸는 것이 없는 커밋만 품지 않은 릴리스의 PR 말고는, 기다립니다.

## Statements of a rewritten fact

### R1 a release's merge needs a head that holds the default branch's tip

*Scope* item 1 changes the fact.

```
git grep -n -i -e "holds the base's tip" -e "holds the default branch's tip" -e "holds the first's merge" -e "기본 브랜치의 끝 커밋을 품고" -- apps docs
```

| Statement | The build |
|---|---|
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Once every work item of a release" | rewritten |
| `docs/architecture.ko.md` *순서는 코드가, 판단은 orchestrator가*, "보관하지 않은 릴리스의 작업이 모두 머지되고" | rewritten |
| `docs/architecture.md` *Code runs the order, the orchestrator judges*, "Where a work item's merge that Owlery owes waits only for the head" | stands, it is about a work item's merge |
| `apps/desktop/src/daemon/release-merge.ts`, "A delegated merge of a pull request that declares no work item" | rewritten |
| `apps/desktop/src/daemon/daemon-release-close.ts`, "Merges the release's open pull request" | rewritten |
| `apps/desktop/src/daemon/release-close.ts`, "Whether the close owes Owlery's merge of the release's pull request" | rewritten |
| `apps/desktop/src/daemon/chain/pull-request.ts`, "What the watch, for a work item's merge, and the close of a release" | rewritten |
| `apps/desktop/src/daemon/chain/pull-request.ts`, "holds the base's tip as GitHub holds it" | stands, it is about a work item's merge |
| `apps/desktop/src/daemon/base-tip.ts`, "Whether the head holds the base's tip", twice | stands, the comparison is read as before and also gives the tip it names |
| `apps/desktop/src/daemon/release-settle.ts`, "the head holds the base's tip and every newest run" | stands, it is about the settle's merge |
| `apps/desktop/test/daemon-release-close.test.ts`, "merges two releases of one repository into main one at a time" | rewritten: the second release's branch, cut before the first merged, is still held, with the new sentence |
| `apps/desktop/test/daemon-bring-up.test.ts`, "merges the base into the work item made first alone" | stands, it is about a work item's merge |
| `apps/desktop/test/daemon-release-hold.test.ts`, "holds both work items while the close fails" | stands, it is about a work item's merge |
| `apps/desktop/test/pull-request-owed.test.ts`, "merges nothing where the head holds the base's tip" | stands, it is about a work item's merge |
| `apps/desktop/test/watch-merge.test.ts`, "holds the merge while the head lacks commits of the base" | stands, it is about a work item's merge |

## Removes

- nothing
  why: the old condition stays as the first half of the new one, and GitHub's comparison is still read for it.

## What the daemon could do beyond the issue

- **Say at a release's opening that the default branch holds a change the release's branch lacks**, so a person brings it over before the cut and not at the close. The judgment is this work's module. The cost is a fetch at the press where the branch already stands, a new field of the protocol, a line in the dialog and its shots.
- **Say at a release's opening that the default branch's rules allow no merge commit**, since every release after the first is then held at its close. The cost is a read of the rules at the press and the same line in the dialog.

Framed 2026-12-25 by framer, before the build.
