# Review round 14: 1798752123-what-a-session-wrote-stays-where-it-belongs

```aicd
target: 341f7e7e8a178735468c23a251eced722da90dab, fixes 1dfdea203cce1b0b50f2134bbfe238a0e1859da3..341f7e7e8a178735468c23a251eced722da90dab
```

The round reads the mend of the stand-in for `gh` in `test/chain-run.ts`, which the broad gate's failure in `merge-pull-request-view.test.ts` led to. The cause is the one the phase record names, the mend holds for that file, and the app is right. Two findings are left, both in stand-ins of the suite: the told number still gives another work item's head in some orders without a word, and two more stand-ins guess where a worktree is gone.

## Findings

### 1. The stand-in for `gh` still answers with another work item's head, and says nothing, where two work items have one number or the told worktree is gone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/chain-run.ts:241-243`, `apps/desktop/test/chain-run.ts:285`, `apps/desktop/test/chain-run.ts:354-363`, `apps/desktop/test/daemon-wait-cases.ts:59-60`
evidence: executed `test_tmp_guess.test.ts` in the clone, and `daemon-wait-word.test.ts` with each telling and each read noted
```

Why it matters: the mend says that a read answers with its own work item's head or fails. These orders do neither:

| Order | The read of #1 gives |
|---|---|
| #1 told to be of one worktree, then of another | the last one told |
| #1 told to be of the first, then `pr create` for the second | `pr create` prints #1 again, and the first's head is read for the second |
| #1 of the first not told, the first archived, the second made | the second's head |
| #1 told to be of the first, which is archived before any read | the second's head |

The first of them happens in the tree. `daemon-wait-word.test.ts:126` stores an open #1 for the first work item, and `waiting` gives the second the merged #1. So `waiting` tells #1 twice, and both reads of the first work item's pull request in that case answered with the second's head. The case passes, since it judges no head, as the view's file did until the gate.

The fix, which passed in the clone over the files of *Probes*. In `tellsPullRequestOf`:

```ts
  const file = join(gh, `of-${String(number)}`);
  const told = existsSync(file) ? readFileSync(file, "utf8").trim() : worktree;
  if (told !== worktree) throw new Error(`pull request #${String(number)} is told to be of ${told} and of ${worktree}: give each work item's its own number`);
  writeFileSync(file, `${worktree}\n`);
```

`ONLY_HEAD` becomes `ONLY_WORKTREE`, which prints the folder, and its comment says "the folder" for "the head":

```ts
const ONLY_WORKTREE = '/^worktree /{n++; w=substr($0, 10); if (n==1) m=w; else {l++; a=w}} /^branch /{if (n>1) {b++; o=w}} END{if (n<2) print m; else if (b==1) print o; else if (!b && l==1) print a}';
```

The `view` branch guesses only where nothing was told or opened, and keeps whose the number was. Its first line becomes these three, and the line that runs `ONLY_HEAD` goes:

```ts
      `elif [ "$k" = view ]; then d_only='${ONLY_WORKTREE}'`,
      '  number=${3##*/}; w=""; b=""; h=""; if [ -e "$d/of-$number" ]; then read -r w < "$d/of-$number"; elif [ -e "$d/opened" ]; then b=$(sed -n "${number}p" "$d/opened"); fi',
      '  if [ -z "$w$b" ]; then if [ -e "$d/only-$number" ]; then read -r w < "$d/only-$number"; else w=$(git worktree list --porcelain | awk "$d_only"); [ -z "$w" ] || [ -d "$w/.git" ] || echo "$w" > "$d/only-$number"; fi; fi',
```

In the `create` branch, for `|| echo "$arg" >> "$d/opened";`, so that it passes over a told number:

```sh
|| { while [ -e "$d/of-$(($(cat "$d/opened" 2>/dev/null | wc -l) + 1))" ]; do echo >> "$d/opened"; done; echo "$arg" >> "$d/opened"; };
```

In `daemon-wait-cases.ts`, with `pullRequestUrl` imported:

```ts
    else item.pullRequest = options.pullRequest ?? (options.own?.number === MERGED.number ? { ...MERGED, number: 2, url: pullRequestUrl(2) } : MERGED);
```

The case of `gh-stand-in.test.ts` takes the four orders of the table. What the stand-in cannot know stays so, and the comment of `pullRequestOf` says it: a number no case told is taken for the only work item's, a release's own pull request among them, and for the main checkout's where no worktree is linked.

```aicd
verdict: fixed 30b5fdafc
answer: The stand-in of `chain-run.ts` takes the round's fix, with four differences, each toward refusing more. A number nobody told is kept for its first work item in the same file `of-<number>` that a telling writes, and not in a second kind of file, so `pr create` passes over it and a telling for another work item is refused too. A telling of a number that the stand-in's own `pr create` gave is refused. Neither the main checkout nor a worktree on no branch is taken for a work item's: such a read fails. The one guess left, the only linked worktree on a branch, is stated at `pullRequestOf`. Of the files that read the helpers, `gh-stand-in.test.ts`, `merge-pull-request-cases.ts` and `pull-request-send-head.test.ts` had passed on the main checkout's head or on a detached worktree's, and now tell the stand-in (the last two in a0d70a1b4). A case of `daemon-pull-request.test.ts`, whose worktree is gone before the daemon starts, gives the answer itself. `daemon-wait-cases.ts` takes the round's second number. Each refusal was seen red with its guard out. Cases that drive another program: none in `gh-stand-in.test.ts`, `daemon-pull-request.test.ts`, `pull-request-send-head.test.ts`, `chain-run.ts`, `daemon-wait-cases.ts` and `merge-pull-request-cases.ts`, whose changed cases start stand-ins of their own and wait out each call.
location: `apps/desktop/test/chain-run.ts`, `apps/desktop/test/gh-stand-in.test.ts`
```

### 2. Two more stand-ins answer a pull request's read with the main checkout's head where its worktree is gone

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/watch-merge-cases.ts:181`, `apps/desktop/test/bring-up-world.ts:154`, `apps/desktop/test/watch-merge.test.ts:149`
evidence: executed `watch-merge.test.ts` and `daemon-bring-up.test.ts` with each call noted that `GOES_TO_THE_WORK` leaves where it started
```

Why it matters: the sweep judged these two as going to the work a call names. They do so while the worktree stands. `GOES_TO_THE_WORK` leaves a call where it started once the worktree is gone, and the text then reads `git rev-parse HEAD`, or the remote's commit of the branch that stands there. Since H1 that is the main checkout. So in both cases of `watch-merge.test.ts:145`, whose subject is a worktree that is gone, the daemon reads a head of `main` for the work item's pull request, where GitHub keeps the head it had. The cases pass on either head. The view of the release's pull request #80 in the same file answers `main`'s head too.

The fix for `mergeGh`, which passed in the clone: before the line that opens `b=${BASE};`, and with `"$o"` in the place of the head's expression in the `printf`:

```ts
      '    o=$(cat "$d/head-$n" 2>/dev/null || { [ -d "$of_w" ] && { { [ -e "$d/remote" ] && git ls-remote origin "refs/heads/$(git rev-parse --abbrev-ref HEAD)" | cut -f1; } || git rev-parse HEAD; } | tee "$d/last-$n"; } || cat "$d/last-$n" 2>/dev/null)',
      '    [ -n "$o" ] || { echo "the stand-in for gh is not told whose pull request $3 is" >&2; exit 97; }',
```

and `gh.set("head-80", "e".repeat(40));` beside each `gh.set("view-held-80");` of `watch-merge.test.ts`.

For `turnGh`, in the place of the line that sets `h`:

```ts
      'if [ -n "$of_w" ] && [ ! -d "$of_w" ]; then h=$(cat "$d/last-$of_n" 2>/dev/null); else h=$(git ls-remote origin "refs/heads/$(git symbolic-ref --short HEAD)" | cut -f1); [ -z "$of_n" ] || echo "$h" > "$d/last-$of_n"; fi',
```

```aicd
verdict: fixed 30b5fdafc
answer: Both stand-ins give the head the pull request last had once the worktree is not to be read, and refuse a read that has none, where the round's `turnGh` gave an empty one. "Not to be read" holds a folder whose `.git` leads nowhere too, which a case of `daemon-bring-up.test.ts` makes. `turnGh` also refuses the merge of a pull request whose worktree is gone, which pushed the main checkout's head, and a list whose head it cannot read. A daemon takes exit 97 for a read that failed and goes on, so a refusal also fails the case at its end, as it does in `chain-run.ts` (`stand-ins.ts#nothingUntold`). The head of the release's pull request #80 is set once, in `watch-merge-cases.ts#delegated`, since `wait-merge.test.ts` read it as well. `watch-merge.test.ts` now asserts that the work item keeps its head once its folder is gone. Both stand-ins have a case in `gh-stand-in.test.ts`, and each refusal was seen red with its guard out. Cases that drive another program: none in `gh-stand-in.test.ts`, `watch-merge.test.ts`, `watch-merge-cases.ts`, `bring-up-world.ts` and `stand-ins.ts`, and none in the files whose call of `turnGh` alone changed.
location: `apps/desktop/test/bring-up-world.ts`, `apps/desktop/test/watch-merge-cases.ts`, `apps/desktop/test/stand-ins.ts`
```

## Confirmations

What holds, the gate's failure: each work item of `merge-pull-request-view.test.ts` has a number of its own now, and each is told. Both stored #1 before, and a read of either gave the second's head.

What matched, the five files that had passed on the guess:

- `archived-pull-request.test.ts` answers at `AT`, the head its stored pull request has, so "one still open" is read as one that did not move.
- `daemon-pull-request.test.ts` tells each of its two work items before the daemon starts.
- `open-pull-request-view.test.ts` waits for "Pull request #1", "#2" and "#3", so a view that showed another work item's pull request fails it now. That is more than it held.
- `daemon-notices-run.test.ts` tells both. Its `checks` then answers every read with the first work item's head and #1, "whichever pull request is asked for", as it says of itself, and its cases judge the checks alone.
- `daemon-wait-stop.test.ts` stores #12 beside #1, so both are told apart. Its neighbour `daemon-wait-word.test.ts` is finding 1.

What matched, the orders of the question: a branch renamed after a read keeps the head it had, and one renamed before any read fails beside a second work item. A pull request that a case's own `pr create` opens is its branch's. A second work item made later makes a read of an untold number fail while both stand.

What matched, the claim that the app is right, read at each start of `gh` in `apps/desktop/src`. `pr view`, `pr edit` and `pr merge` take the pull request's address. `pr create` takes `--head <branch>`. `pr list` takes `--head`, or lists the repository's. `run view` takes the job and the repository, `issue create` and `repo edit` the repository. The calls of the API name the commit, the branch, the number or the address. They, `issue list` and `repo view` take the repository from the folder, which is the main checkout's. `release edit` takes the tag. None reads the branch of the folder it starts in, and none asks for a pull request without naming it.

What matched, the sweep's method. It lists the makers of a stand-in from the syntax tree, and the values of the option `gh`, so a stand-in that a shell runs as text (`daemon-carry.test.ts:385`) is in it. Three kinds stand outside what its run noted, and each was searched here: a text that reads `$PWD` and not `pwd`, which `bring-up-world.ts`, a gate's command and some stand-ins for `git` do; a program in Node that reads `process.cwd()`, which `claude-look-cases.ts` does and is about the folder; and the nine files that skip themselves. Their stand-ins for `gh` are `fixtures/sample-gh/gh`, which is told by `sample-gh.of-<number>`, and the one of `role-session-settle.test.ts`. None of them is a further guess. What the sweep did miss is a matter of judgment and not of the list: finding 2.

Cases that drive another program: none in `apps/desktop/test/archived-pull-request.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts`, `apps/desktop/test/gh-stand-in.test.ts`, `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/daemon-wait-cases.ts` and `apps/desktop/test/open-pull-request-world.ts`. The new case waits out each call, and the others change an answer or a number.

What matched, the candidates of `case-candidates.mjs --new origin/release/next`: the four lines of round 10, which stand for its reasons, and none of the new case.

One subject: `apps/desktop/test/daemon-pull-request.test.ts` the range adds two lines to it, and it still holds the watch of an open pull request.

## Nits

| What | Location |
|---|---|
| "Where more than one could be meant, the call fails" and "the one above was the only one that took from it what the call was about" do not hold, as findings 1 and 2 say | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/trail/phases/phase-1.md:41-42` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at this tree is `unverified`, as `gaps.md` labels it | `agentory/threads/1798752123-what-a-session-wrote-stays-where-it-belongs/gaps.md` *Not verified* | the orchestrator, by the broad run |
| The built-app files of the range were read and not run here | `apps/desktop/test/merge-pull-request-view.test.ts`, `apps/desktop/test/open-pull-request-view.test.ts` | the orchestrator, by the broad run |

## Probes

| Probe | Result |
|---|---|
| `test_tmp_guess.test.ts`, the stand-in alone in nine orders of telling, opening, renaming and archiving | the four orders of finding 1 give another's head with no failure said; a release's #80 that no case told gives the only work item's |
| `daemon-wait-word.test.ts` and `daemon-wait-stop.test.ts`, each telling and each read noted | #1 told twice in two worlds, and in one of them both reads of the first work item's #1 answered from the second's worktree |
| The same notes over `daemon-prerequisites`, `chain-merged-by-hand`, `chain-merged-meanwhile`, `daemon-open-pull-request`, `daemon-new-inspection`, `daemon-open-taken-away`, `daemon-archived-record`, `daemon-pull-request-comments` and `pull-request-send-head` | no read answered from another work item's worktree. Two reads in `chain-merged-by-hand` of a pull request whose work item was archived gave `main`'s head, which no case judges. One case of `daemon-open-pull-request` failed on the notes' own calls of git, and passes without them |
| `watch-merge`, `watch-merge-persons`, `daemon-bring-up` and `daemon-release-hold`, each call noted that stays where it started | finding 2; the other calls that stay name a release's or a settle's branch or a commit, and read nothing of the folder |
| The fix of finding 1 and of `mergeGh` in the clone: the probe, `gh-stand-in`, `daemon-wait-word`, `daemon-wait-stop`, `watch-merge`, `chain-merged-by-hand`, `daemon-new-inspection` and `daemon-open-pull-request` | each order gives the right head or fails, and every file passes |
| The fix of `turnGh` in the clone: `daemon-bring-up` | the file passes |
