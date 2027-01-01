# Review round 31: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 8634e05c2098d6acee1ebe80373fd8e914ef1f63 against origin/release/next
```

The round reviews phase 8, the work items that wait for each other. Three findings are open: one `must` and two `should`.

## Findings

### 1. A ring is told again at each start of the daemon where one work item stands on two rings

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-rings.ts:65`, `apps/desktop/src/daemon/daemon-rings.ts:69`, `docs/architecture.md:738`, `docs/architecture.ko.md:738`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rings_logic.test.ts test/test_tmp_rings_daemon.test.ts`, the cases P1 and D1 of `## Probes`; executed `git grep -n -F 'keeps the wait' -- docs apps/desktop/src`
```

Why it matters: `RingsSubject.itemOf` gives a work item whose plan is not read yet one wait, the second issue of its own ring. A work item whose plan names two others can stand on two rings, and its own `ring` holds one of them alone.

Take "Keep the sort" built after "Save the filter" and "Third work", and each of those two built after it. Both rings were told. The daemon starts again and makes its first lists before it read the branches, as it does where that read outlasts the 500 ms a `ready` waits (`daemon-clients.ts:351`). "Keep the sort" then waits for "Save the filter" alone, so "Third work" stands on no ring in those lists. `NoticesSubject.take` takes the ring out of the store. The next lists hold it again, and the person is told "Third work and 1 more: These work items wait for each other" once more. The probe shows this at the second start and at the third. One failed read of the branch while the daemon runs does the same.

This breaks the rule the change writes: "A ring is told once, over a start of the daemon too: the store keeps the ring each work item was told of until the lists show that it ended." The changelog says it too: "You hear of such a ring once, and again only if it ended and came back". A ring of three in which one plan also names the work before it has the same form.

The rings of the other work items name the waits that are lost, so no new field is needed. With the code below the probe told nothing at the second and the third start, and the 29 cases of the four files passed. It replaces how the wait of an unread plan is found. It keeps what the replaced line handled: the wait on its own ring, which stays first, and no wait for a work item that stood on none. The search for the sentence on the wait is a sample. It printed the header of `daemon-rings.ts` and the sentence of `docs/architecture.md`; the Korean edition holds the same sentence.

```ts
// daemon-rings.ts, with sameBase imported from "../shared/protocol-release"
  now(): ReadonlyMap<number, readonly number[]> {
    const all = this.uses.store.workItems();
    this.held = ringsOf(all.map((held) => this.itemOf(held, all)));
    return this.held;
  }

  /** The issues the rings held before have the work item wait for, its own ring's first: the one after its issue on each ring of its repository and base that goes through it, since a ring of another work item can go through it beside its own. None where it stood on none. */
  private waitedBefore({ item, repository }: Held, all: readonly Held[]): number[] {
    const own = this.held.get(item.id);
    if (own === undefined) return [];
    const rings = [own, ...all.flatMap((other) => (other.repository.id === repository.id && sameBase(other.item.baseBranch, item.baseBranch) ? [this.held.get(other.item.id) ?? []] : []))];
    return [...new Set(rings.flatMap((ring) => { const at = ring.indexOf(own[0] ?? NaN); return at === -1 ? [] : ring.slice(at + 1).concat(ring).slice(0, 1); }))];
  }

  // itemOf takes `all` beside the work item, and reads:
    const [ownBefore = null] = this.held.get(id) ?? [];
    const named = read ?? this.waitedBefore({ item, repository }, all);

// The header of daemon-rings.ts:
// A work item whose plan is not known keeps each wait the rings gave it before: at

// docs/architecture.md:
// Where git could not read a branch, its work item keeps each wait the rings gave it.
// docs/architecture.ko.md:
// git이 브랜치를 읽지 못하면 그 작업은 고리들이 준 기다림을 모두 그대로 지닙니다.

// A case of prerequisite-rings.test.ts beside "holds the ring told before a start": three work items,
// the first built after the two others and each of those after it. The rings a new subject gives from
// the rings told, with no branch read, are the ones it gives once all three were read.
```

```aicd
verdict: fixed 47c9d203a
answer: A work item whose plan is not known keeps each wait the rings gave it (`RingsSubject.waitedBefore`): over every ring of its repository and base that goes through its issue, the issue after it. That keeps what the replaced line handled, the wait on its own ring and no wait for a work item that stood on none. The round's code put the own ring first. Tried over 150,608 random states, that order gave another ring in 288 where several rings share work items, so `prerequisite-rings.ts#ringOf` now follows the lowest issue at each step, and the same states gave none. Seen red, in `prerequisite-rings.test.ts`: the waits limited to the own ring, the sort taken out, and, since `a352f67a7`, the repository and the base each taken out of `waitedBefore`. The round's D1, run again over a running daemon with `readyWaitMs: 0`, told nothing at three later starts. The evidence's `git grep -n -F 'keeps the wait' -- docs apps/desktop/src`, run again at `e9ec22d67`, prints nothing (exit 1). Both editions of the rule say "each wait the rings gave it". The row of `trail/phases/phase-8.md` *How a ring is judged* on a read git failed still says the one wait. Cases that drive another program: none in `prerequisite-rings.test.ts`, whose calls are made in the case's own process.
```

### 2. A work item whose build a pane's session makes is named on a ring, though nothing holds that build

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-rings.ts:71`, `docs/architecture.md:738`, `docs/architecture.ko.md:738`, `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:123`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_rings_daemon.test.ts`, the case D2 of `## Probes`; read `apps/desktop/src/daemon/chain/step.ts:520`, `apps/desktop/src/daemon/chain-turn.ts:258`
```

Why it matters: the hold of a build stands at the step `build`, and a chain comes to that step only where the routing's `Implementation` reads `crafter` (`step.ts:520`). Where it reads `the session`, the person starts the build in a pane whenever they like. The ring reads the plan and not the routing. So two plans that name each other, one of them on such a route, give both work items "Waits for", and the notification says "so none can start". One of them can start at once, and once it merges the other one starts too.

`gaps.md` names the state after that start: "A build that a pane's session runs is not read as begun, so its work item can be named on a ring while it works." The sentence is false before the start as well. The daemon holds the answer already, as `BranchReading.roles`, which the approval line reads for the same question (`renderer/view/approval-line.ts:109`). A routing with no answer stays held, since a route the orchestrator still has to judge can name a crafter.

With the two lines below the probe gave no ring there, and the cases of `daemon-rings.test.ts` passed. The fix pass owes both editions of the rule and the limit too.

```ts
// daemon-rings.ts: RingsUses.branches picks "buildAfter" | "roles", and itemOf reads:
    // A build the routing gives to the session passes no hold: the person starts it in a pane at any time.
    const bySession = reading?.roles?.implementation === "the session";
    const waitsFor = issue === null || bySession || named.includes(issue) ? [] : stillWaited(named, chain);

// docs/architecture.md, in "A plan counts while ...":
// A plan counts while the work item is not archived, its pull request has not merged, its routing does not give the build to the session, its branch holds ...
// docs/architecture.ko.md, in the same place:
// 작업이 보관되지 않았고, PR이 머지되지 않았고, 라우팅이 구현을 세션에 맡기지 않았고, 브랜치에 ...

// gaps.md:
// - A build that a session makes by hand though the routing does not give it the build is not read as begun, so its work item can be named on a ring while it works.
```

```aicd
verdict: fixed 47c9d203a
answer: `RingsSubject.itemOf` has a work item wait for nothing while the routing at its branch's head gives the build to `the session`, and counts one with no answer as before. A work item created without a hand-over carries that routing, so it stands on no ring until its routing names a crafter. The case of `daemon-prerequisites.test.ts` that commits the second frame by hand had expected the ring under that routing: it now holds that there is none, then commits the row `crafter` and reads the ring. Both editions of the rule, `changelog.md` and the limit in `gaps.md` say so, with one limit more: git that gives the plan and fails at the routing in the same read. The line taken out was red in `prerequisite-rings.test.ts` and, over a running daemon, in that case, which then read the ring [7, 8]. In `trail/phases/phase-8.md`, the limit on a build a pane's session runs by hand now holds only where the routing does not give it the build. Cases that drive another program: `apps/desktop/test/daemon-prerequisites.test.ts` "names the ring of a frame the chain committed and one committed by hand": each read of a ring stands on the daemon's read of the commit, shown reached by the `until` for `branchHead`, and each sentence on the turn of the hold, shown reached by `restsOn`.
location: `apps/desktop/src/daemon/daemon-rings.ts`, `apps/desktop/test/prerequisite-rings.test.ts`, `apps/desktop/test/daemon-prerequisites.test.ts`
```

### 3. No case fails where a merge or a started build no longer ends a ring

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/daemon-rings.ts:72`, `apps/desktop/test/prerequisite-rings.test.ts`
evidence: executed `agentic mutate src/daemon/daemon-rings.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/prerequisite-rings.test.ts test/daemon-rings.test.ts test/daemon-prerequisites.test.ts -t '1004|each other'" --replace 'stillWaited(named, chain)' 'stillWaited(named, null)' --replace 'pullRequest?.state === "merged"' 'false'`
```

Why it matters: `itemOf` hands the judgment what the store holds of a work item's chain and of its pull request. Both wires were broken, and both mutants survived. `stillWaited` has cases of its own and `ringsOf` has one for a work item that merged, but no case gives the subject a chain or a merged pull request. With either wire lost, a work item that merged or is being built stays named as one that cannot start, for as long as its branch holds no round. The rule of `docs/architecture.md:738` names both ends.

The case below was red against each of the two breaks, and against finding 2's line taken out. Its last part holds finding 2.

```ts
// prerequisite-rings.test.ts: `held()` also gives back `items` and `branches`, and its `read` sets
// { buildAfter, roles: null }, where the map's type gains `roles: { implementation: string } | null`.
  it("names none once the chain of one started its build, its pull request merged, or its routing gives the build to the session", () => {
    const both = { 1: [10, 20], 2: [20, 10] };
    const s = held();
    const other = s.items[1] as { chain: unknown; pullRequest: unknown };
    s.read(1, [20]);
    s.read(2, [10]);
    expect(s.now()).toEqual(both);
    other.chain = chain({ stages: [stage("frame"), stage("build")] });
    expect(s.now()).toEqual({});
    other.chain = null;
    expect(s.now()).toEqual(both);
    other.pullRequest = { state: "merged" };
    expect(s.now()).toEqual({});
    other.pullRequest = { state: "open" };
    expect(s.now()).toEqual(both);
    s.branches.set(2, { buildAfter: [10], roles: { implementation: "the session" } });
    expect(s.now()).toEqual({});
  });
```

```aicd
verdict: fixed 47c9d203a
answer: The round's case stands in `prerequisite-rings.test.ts`, "names none once the chain of one started its build, its pull request merged, or its routing gives the build to the session, and one again under a routing that names a crafter". The round's two breaks were run again over the new code, the chain handed on as `null` and the merged state as `false`, and both are red. No source changed for this finding. Cases that drive another program: none, the calls are made in the case's own process.
location: `apps/desktop/test/prerequisite-rings.test.ts`
```

## Confirmations

What matched: whether the change does what the issue asks, "A ring of work items that name each other is named as one at the commit of the frame that closes the ring, not first at a build's step". It was answered for a frame the chain committed and one committed by hand, both committed while the daemon was closed, two and three work items, two rings through one work item, two work items of one issue, another repository, another base, an archive and a restore, a merge, a work item that waits for a ring and stands on none, and a wait for an issue nobody has a work item of. The judgment of `prerequisite-rings.ts` was compared with a run of every merge the holds let through, over 20,000 sets of up to seven work items: no ring named a work item that could start, and none was left out. Findings 1 and 2 stand in what the daemon hands that judgment. A plan that names its own issue does not read, so it stands on no ring and the hold of its build says why.

What matched: whether what worked before still works. `ringOf` moved with no change of a line, `frameAt` starts the git processes it started before, and `saysOf` gives what it gave. The judgment asks neither git nor GitHub anything. For 200 work items of which ten wait it took 0.02 ms, and 1.1 ms for 100 pairs that wait for each other. One ring of all 200 took 54 ms. 1,000 work items of which 50 wait took 0.14 ms.

What matched: whether the tests protect the change, but for finding 3. The round read the build's breaks of the other seams as claims: the read of a branch, the lists, the store behind the notices, the window's comparison and the end of the path.

What matched: once for a ring, but for finding 1. A daemon that ends before the notice goes out leaves the ring untold, and the next one tells it. One that ends between the write and the start of the program that shows the notice tells nobody, as with the merges left to the person. A ring found with no window connected goes to the first window that connects within the five seconds, and to macOS after them. A store of an earlier build holds no ring told, so its first ring is told.

What matched: an older window beside a newer daemon reads no `ring` and draws the path as it did, and raises the notices its `ready` carries. It tells nobody of a ring the daemon finds while that window is connected, as with each kind of notice a window does not know. A newer window beside an older daemon finds no `ring` and draws none.

What matched: the words of the notification are those of H8, and the two editions of `docs/architecture.md`, `docs/design.md` and `docs/product.md` say one thing each.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed no line and exited 0, so there is no candidate to judge.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named four files. `daemon-work-items.ts` grew by the one field of a reading and is still the subject of what the lists say of a work item. `repositories.ts` grew by the ring told and is still the store's file. `daemon-prerequisites.test.ts` grew by one case over its own daemon and stand-ins, and is still the hold of a build. `repositories.test.ts` grew by the ring's read and write and is still the store's cases.

Cases that drive another program:
- `apps/desktop/test/daemon-rings.test.ts` "are named on both, and told once": each read of the rings and of what was told stands on the daemon's read of git after the case's commit, shown reached by the `done` of the `readLists` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "are told once where both plans were committed while the daemon was closed": the commits stand on the daemon's end, shown reached by `await at.close()`; each read stands on the next daemon's read of git, shown reached by `ready` and then the `done` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "stay named, and are told no second time": the removal and the stand-in stand on the daemon's end, shown reached by `await at.close()`; each read stands on a read of git begun after the stand-in was set, shown reached by the `done` in `listsRead`
- `apps/desktop/test/daemon-rings.test.ts` "are named no more once one of them was archived": the read after the archive and the one after the restore stand on each act's end, shown reached by its `done`, and then by the one in `listsRead`
- `apps/desktop/test/daemon-prerequisites.test.ts` "holds each of two work items whose plans name each other": the rings stand on the daemon's read of both branches, shown reached by the `until` for the first's ring, whose list carries the second's too
- `apps/desktop/test/daemon-prerequisites.test.ts` "names the ring of a frame the chain committed and one committed by hand": the absent ring stands on the first's chain at rest on the hold, shown reached by the `until` before it; the commit by hand stands on the worktree, shown reached by the answer `workItemCreated`; the rings stand on the read of the second's branch, shown reached by the `until` for its ring
- none in `apps/desktop/test/prerequisite-rings.test.ts`, `apps/desktop/test/daemon-notices.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/path-live.test.ts`, `apps/desktop/test/repositories.test.ts`: calls in the case's own process; `apps/desktop/test/chain-standing.test.ts`: git runs to its end in the case

## Nits

| What differs | Location |
|---|---|
| The handover says that the daemon sets the ring at each read of a branch whose plan changed and at its start. It is judged each time the lists are made, so that a merge and an archive end a ring too | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/design.md` *Data & interfaces*, H8 |
| The `chosen` row has the ring judged at each read of a branch whose plan changed, as H8 has | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/frame/plan.md` *Alternatives considered* |
| The limit on an issue finished outside Owlery ends once GitHub is read. Where the chain then waited for another issue too, the ring comes back from that chain's next start to its build's stage and is told once more (P5 of `## Probes`). The phase's record says half of this, and this list says none | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:121` |
| The `Branch` row and the last paragraph name the branch and the content of phase 6's part. `chain_check.py` therefore finds no declaration of this branch, so the round read its own record by that check in its clone, with the row corrected there | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/routing.md` *Why this way* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite of `apps/desktop`, which the phase hands over as `unverified` | `agentory/threads/1798642573-the-window-draws-the-path-of-each-work-item/gaps.md:86` | the orchestrator, by the broad run |

## Probes

Each probe file stood in the round's clone, in `apps/desktop/test`, and ran by `node scripts/test-in-electron.mjs`.

| Command | Result |
|---|---|
| `test_tmp_rings_logic.test.ts` P1: `RingsSubject` with three work items whose plans name #20 and #30, #10, and #10, then a second subject on the rings told, with no branch read | first lists of the second: rings for the first two alone. After the read: the third's ring is back, and `ringNotifications` gives "Work 3 and 1 more" again. The same after one reading of the first with `buildAfter` null |
| `test_tmp_rings_daemon.test.ts` D1: the same three over a running daemon, started three times with no change of a plan, the second and the third time with `readyWaitMs: 0` | the second and the third start each told "Third work and 1 more" again. With the default wait, where the read of git ended within it, neither told anything. With the code of finding 1 neither told anything at a wait of 0 |
| `test_tmp_rings_daemon.test.ts` D2: two plans that name each other, the second's routing with `Implementation` `the session` | `ring` on both, beside `roles.implementation: "the session"` on the second. With the code of finding 2, on neither |
| `test_tmp_rings_logic.test.ts` P2: `ringsOf` against a run of every merge the holds let through, 20,000 random sets | 412 work items on rings, none that could start, and no difference from the work items the run leaves waiting for each other |
| `test_tmp_rings_logic.test.ts` P3: the time of `ringsOf` | 200 work items: 0.02 ms with ten waits, 1.12 ms as pairs, 12 ms as one line, 54 ms as one ring, 155 ms with five waits each. 1,000 with 50 waits: 0.14 ms |
| `test_tmp_rings_logic.test.ts` P4: `prerequisiteHold` of a work item of #10 that waits for #20, where #20 has a work item that waits for #10 and another that waits for nothing | the hold says "so none of #10 and #20 can start" and marks #20 as the person's, while `ringsOf` gives no ring. The same where the one work item of #20 was archived. The sentence is the base's, which this phase did not change |
| `test_tmp_rings_logic.test.ts` P5: a chain that waited for #20 and #30, whose hold then held #30 alone since GitHub closed #20, and which starts again | the ring ends at the rest, and stands again and is told once more while the chain runs before its stage `build` |
| `agentic mutate src/daemon/daemon-rings.ts`, the command of finding 3 | 2 mutants, both survived. With the case of finding 3, and the line of finding 2 as a third mutant: 3 red |
| `agentic mutate src/daemon/daemon-rings.ts --tests "node scripts/test-in-electron.mjs --bail 1 test/prerequisite-rings.test.ts test/daemon-rings.test.ts" --replace 'archived: item.archivedAt !== null' 'archived: false'` | red |
| `test_tmp_board_reads.test.ts`: the case "begins no board's read that still waits for its turn once the daemon closes" of `daemon-work-path.test.ts`, with the head of each `rev-list` noted | two in a run where nothing else moved. Four in a run beside other files, and four where the case adds an entry to the two folders above the worktrees while the reads run: the heads of the first two work items, each twice, and never the third's |
