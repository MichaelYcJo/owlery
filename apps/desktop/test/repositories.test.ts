// layer: logic
import { existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import type { PersonSetupChange } from "../src/daemon/person-setup";
import { RepositoryStore } from "../src/daemon/repositories";
import type { Chain } from "../src/shared/protocol-chain";
import type { PullRequest } from "../src/shared/protocol-github";
import type { WorktreeSetup } from "../src/shared/protocol-work-item";
import { cleanups, counts, file, OWN, PLACE, PLAIN, runDir, SETUP, UNSET, whole } from "./repositories-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

describe("RepositoryStore", () => {
  it("gives each work item the next id and the time it was made, under the repository of its folder, which it adds first", () => {
    const store = new RepositoryStore(runDir(), () => 1234);
    const first = store.addWorkItem(PLACE);
    const second = store.addWorkItem({ ...PLACE, title: "Another" });
    expect(first.item).toEqual({ id: 1, ...OWN, createdAt: 1234, ...UNSET });
    expect(second.item.id).toBe(2);
    expect(store.repositories()).toEqual([{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1234, workItems: [first.item, second.item] }]);
    expect(first.repository).toBe(store.repositories()[0]);
    expect(store.workItems()).toEqual([first, second]);
    expect(store.workItem(2)).toEqual(second);
    expect(store.workItem(3)).toBeUndefined();
  });

  it("gives a work item an id no work item of another repository bears, and each repository an id of its own", () => {
    const store = new RepositoryStore(runDir(), () => 1);
    store.addWorkItem(PLACE);
    const elsewhere = store.addWorkItem({ ...PLACE, repo: "/r/docs" });
    const back = store.addWorkItem(PLACE);
    expect([elsewhere.item.id, back.item.id]).toEqual([2, 3]);
    expect(store.repositories().map(({ id, folder, workItems }) => [id, folder, workItems.map((item) => item.id)])).toEqual([
      [1, "/r/project", [1, 3]],
      [2, "/r/docs", [2]],
    ]);
  });

  it("adds a repository with no work item, once: a second add of its folder adds none and changes nothing", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 7);
    const added = store.addRepository("/r/project");
    expect(added).toEqual({ repository: { id: 1, folder: "/r/project", ...PLAIN, addedAt: 7, workItems: [] }, changed: true });
    expect(file(dir)).toEqual([added.repository]);
    const written = statSync(join(dir, "repositories.json")).ino;
    expect(store.addRepository("/r/project")).toEqual({ repository: added.repository, changed: false });
    expect(store.repositories()).toHaveLength(1);
    // Nothing changed, so nothing was written: a write replaces the file by a new one.
    expect(statSync(join(dir, "repositories.json")).ino).toBe(written);
  });

  it("shows a hidden repository again when its folder is added, and when a work item is made in it", () => {
    const dir = runDir();
    const hidden = { id: 1, folder: "/r/project", ...PLAIN, hidden: true, addedAt: 1, workItems: [] };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify([hidden]));
    expect(new RepositoryStore(dir).repositories()[0]?.hidden).toBe(true);
    const added = new RepositoryStore(dir).addRepository("/r/project");
    expect(added).toMatchObject({ repository: { id: 1, hidden: false }, changed: true });
    expect(file(dir)).toEqual([{ ...hidden, hidden: false }]);
    writeFileSync(join(dir, "repositories.json"), JSON.stringify([hidden]));
    const made = new RepositoryStore(dir, () => 2).addWorkItem(PLACE);
    expect(made.repository).toMatchObject({ id: 1, hidden: false });
    expect(file(dir)).toEqual([{ ...hidden, hidden: false, workItems: [made.item] }]);
  });

  it("sets what a person sets on a work item, its title and its branch among it, writes the store, and says whether anything is another than it was", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(store.setWorkItem(item.id, { pinned: true })).toBe(true);
    expect(store.setWorkItem(item.id, { pinned: true })).toBe(false);
    expect(store.setWorkItem(item.id, { muted: true, title: "Another name", branch: "owlery/another-name" })).toBe(true);
    expect(store.workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, pinned: true, muted: true, title: "Another name", branch: "owlery/another-name" });
    expect(store.setWorkItem(item.id, { pinned: false })).toBe(true);
    expect(store.setWorkItem(item.id, {})).toBe(false);
    // Each change was written: a store read from the file holds the last of them.
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, muted: true, title: "Another name", branch: "owlery/another-name" });
    expect(store.setWorkItem(9, { pinned: true })).toBeUndefined();
    // A set that changes nothing writes nothing.
    rmSync(join(dir, "repositories.json"));
    expect(store.setWorkItem(item.id, { muted: true })).toBe(false);
    expect(existsSync(join(dir, "repositories.json"))).toBe(false);
  });

  it("archives a work item by setting the time of its archive, restores it by setting none, and writes each", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(store.setWorkItem(item.id, { archivedAt: 50 })).toBe(true);
    expect(store.setWorkItem(item.id, { archivedAt: 50 })).toBe(false);
    expect(store.workItem(item.id)?.item.archivedAt).toBe(50);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, archivedAt: 50 });
    // A set that names no archive leaves the one the work item has, and null takes it away.
    expect(store.setWorkItem(item.id, { pinned: true })).toBe(true);
    expect(store.workItem(item.id)?.item.archivedAt).toBe(50);
    expect(store.setWorkItem(item.id, { archivedAt: null })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, pinned: true });
  });

  it("keeps the setup of a work item's worktree, writes it, and reads a work item written before the setup was recorded with none", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(store.setWorkItem(item.id, { setup: SETUP })).toBe(true);
    expect(store.setWorkItem(item.id, { setup: store.workItem(item.id)?.item.setup ?? null })).toBe(false);
    // The pane did not outlive the daemon that started it, so the next daemon reads none.
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, setup: { ...SETUP, paneId: null } });
    const { setup: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [before] }] }));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, setup: null });
  });

  it("reads back a setup that ran no command for want of an approval, its mark kept (#1094), with the keep-out lines that kept nothing out (#2036)", () => {
    const dir = runDir();
    const setup: WorktreeSetup = { ...SETUP, failedCopies: [], paneId: null, state: "succeeded", exitCode: null, unapproved: true, idleKeepOuts: ["!config/prod.env", "! "] };
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    store.setWorkItem(item.id, { setup });
    expect(new RepositoryStore(dir).workItems()[0]?.item.setup).toEqual(setup);
  });

  it("keeps the size of a work item's worktree in kilobytes with the time it was measured, writes it, and reads a work item written before sizes were kept with none (scenario 13)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(item.worktreeSize).toBeNull();
    const size = { kilobytes: 429_688, measuredAt: 5 };
    expect(store.setWorkItem(item.id, { worktreeSize: size })).toBe(true);
    expect(store.setWorkItem(item.id, { worktreeSize: store.workItem(item.id)?.item.worktreeSize ?? null })).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, worktreeSize: size });
    const { worktreeSize: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [before] }] }));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, worktreeSize: null });
    // A size that is no number of kilobytes with its time is no store's.
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [{ ...before, worktreeSize: { kilobytes: "429688", measuredAt: 5 } }] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("keeps the ports a creation hands a work item and the ports the daemon sets on it, writes them, reads a work item written before ports were kept with none, and refuses a file whose ports do not read (H2, S7)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const block = { first: 41000, count: 10 };
    const { item } = store.addWorkItem(PLACE, null, null, block);
    expect(item.ports).toEqual(block);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, ports: block });
    const other = store.addWorkItem({ ...PLACE, title: "Another" });
    expect(other.item.ports).toBeNull();
    expect(store.setWorkItem(other.item.id, { ports: { first: 41010, count: 10 } })).toBe(true);
    expect(store.setWorkItem(other.item.id, { ports: store.workItem(other.item.id)?.item.ports ?? null })).toBe(false);
    expect(new RepositoryStore(dir).workItem(other.item.id)?.item.ports).toEqual({ first: 41010, count: 10 });
    // A change of another field keeps the block.
    store.setWorkItem(other.item.id, { pinned: true });
    expect(new RepositoryStore(dir).workItem(other.item.id)?.item.ports).toEqual({ first: 41010, count: 10 });
    const { ports: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [before] }] }));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, ports: null });
    // Ports that are no whole ports are no store's.
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [{ ...before, ports: { first: "41000", count: 10 } }] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("keeps the route a creation carried with the store's clock, writes it, reads a work item written before routes were offered with none, and refuses a file whose route does not read (scenario 6)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 7);
    const { item } = store.addWorkItem(PLACE, { route: "review", destination: "stop" });
    expect(item.route).toEqual({ route: "review", destination: "stop", answeredAt: 7 });
    expect(store.addWorkItem(PLACE).item.route).toBeNull();
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 7, ...UNSET, route: { route: "review", destination: "stop", answeredAt: 7 } });
    const { route: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file(before));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, route: null });
    // Only a route's fields are read, and the direct route keeps its null destination.
    writeFileSync(join(dir, "repositories.json"), file({ ...before, route: { route: "direct", destination: null, answeredAt: 3, extra: 1 } }));
    expect(new RepositoryStore(dir).workItem(1)?.item.route).toEqual({ route: "direct", destination: null, answeredAt: 3 });
    for (const wrong of ["review", { route: "review", destination: "pull-request", answeredAt: 3 }, { route: "direct", destination: "stop", answeredAt: 3 }, { route: "whole", destination: "merge" }, { route: "chain", destination: "stop", answeredAt: 3 }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, route: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps a pane's answer as the route of a work item that stores none, once, with the store's clock and `in` `pane`, writes it, and keeps nothing for a work item that stores a route, a choice that is no route, the merge or an id of no work item (scenarios 4 and 5)", () => {
    const dir = runDir();
    let now = 7;
    const store = new RepositoryStore(dir, () => now);
    const { item } = store.addWorkItem(PLACE);
    const formed = store.addWorkItem(PLACE, { route: "whole", destination: "pull-request" }).item;
    now = 9;
    expect(store.answerRoute(item.id, { route: "inspection", destination: "merge" }, "pane")).toBe(false);
    expect(store.answerRoute(item.id, { route: "review", destination: "pull-request" }, "pane")).toBe(false);
    expect(store.answerRoute(formed.id, { route: "inspection", destination: "stop" }, "pane")).toBe(false);
    expect(store.answerRoute(99, { route: "inspection", destination: "stop" }, "pane")).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.route).toBeNull();
    expect(store.answerRoute(item.id, { route: "inspection", destination: "stop" }, "pane")).toBe(true);
    expect(store.answerRoute(item.id, { route: "whole", destination: "stop" }, "pane")).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.route).toEqual({ route: "inspection", destination: "stop", answeredAt: 9, in: "pane" });
    expect(new RepositoryStore(dir).workItem(formed.id)?.item.route).toStrictEqual({ route: "whole", destination: "pull-request", answeredAt: 7 });
    // The direct route a pane answers is kept, with its null destination.
    const direct = store.addWorkItem(PLACE).item;
    expect(store.answerRoute(direct.id, { route: "direct", destination: null }, "pane")).toBe(true);
    expect(new RepositoryStore(dir).workItem(direct.id)?.item.route).toEqual({ route: "direct", destination: null, answeredAt: 9, in: "pane" });
    // A file's `in` reads as `pane` alone; any other value refuses the file.
    const { route: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    for (const by of ["form", "window", null, 1]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, route: { route: "review", destination: "stop", answeredAt: 3, in: by } }));
      expect(new RepositoryStore(dir).repositories(), String(by)).toEqual([]);
    }
  });

  it("keeps the person's change in the work item's view as its route, with the store's clock and no `in`, and the change no commit holds yet beside it; a second change replaces both, with why a try of it was refused, a write or a refusal of an earlier change clears nothing, and a store an earlier build wrote reads no change (scenario 2)", () => {
    const dir = runDir();
    let now = 7;
    const store = new RepositoryStore(dir, () => now);
    const { item } = store.addWorkItem(PLACE, { route: "whole", destination: "pull-request" });
    const paned = store.addWorkItem(PLACE).item;
    expect(store.answerRoute(paned.id, { route: "review", destination: "stop" }, "pane")).toBe(true);
    expect(item.routeChange).toBeNull();
    now = 9;
    expect(store.setRoute(item.id, { route: "whole", destination: "merge" }, "Merge it once it is green.")?.item).toMatchObject({ route: { route: "whole", destination: "merge", answeredAt: 9 }, routeChange: { grounds: "Merge it once it is green.", at: 9 } });
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toMatchObject({ route: { route: "whole", destination: "merge", answeredAt: 9 }, routeChange: { grounds: "Merge it once it is green.", at: 9 } });
    expect(store.workItem(item.id)?.item.route).toStrictEqual({ route: "whole", destination: "merge", answeredAt: 9 });
    // A pane's answer changed in the view is the view's, with no `in`.
    store.setRoute(paned.id, { route: "inspection", destination: "stop" }, "No rounds.");
    expect(new RepositoryStore(dir).workItem(paned.id)?.item.route).toStrictEqual({ route: "inspection", destination: "stop", answeredAt: 9 });
    now = 11;
    store.setRoute(item.id, { route: "inspection", destination: "pull-request" }, "One file.");
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toMatchObject({ route: { route: "inspection", destination: "pull-request", answeredAt: 11 }, routeChange: { grounds: "One file.", at: 11 } });
    store.routeWritten(item.id, 9);
    // A try of the change before it, which ended after this one was made, says nothing of this one, and none of a change that no work item holds.
    for (const [id, at] of [[item.id, 9], [99, 11]] as const) store.routeRefused(id, at, "a hook refused it");
    expect(new RepositoryStore(dir).workItem(item.id)?.item.routeChange).toEqual({ grounds: "One file.", at: 11 });
    store.routeRefused(item.id, 11, "a hook refused it");
    expect(new RepositoryStore(dir).workItem(item.id)?.item.routeChange).toEqual({ grounds: "One file.", at: 11, refused: "a hook refused it" });
    // A later try refused with the same words writes nothing.
    let writes = 0;
    store.onWrite(() => (writes += 1));
    for (const why of ["a hook refused it", "another hook did", "another hook did"]) store.routeRefused(item.id, 11, why);
    expect(writes).toBe(1);
    store.setRoute(item.id, { route: "inspection", destination: "pull-request" }, "One file.");
    expect(new RepositoryStore(dir).workItem(item.id)?.item.routeChange).toEqual({ grounds: "One file.", at: 11 });
    store.routeWritten(item.id, 11);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toMatchObject({ route: { route: "inspection", destination: "pull-request", answeredAt: 11 }, routeChange: null });
    expect(store.setRoute(99, { route: "whole", destination: "stop" }, "None.")).toBeUndefined();
    // A store an earlier build wrote holds no change, and one that holds a change that does not read is refused.
    const { routeChange: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file(before));
    expect(new RepositoryStore(dir).workItem(1)?.item.routeChange).toBeNull();
    for (const wrong of ["grounds", { grounds: "x" }, { grounds: 1, at: 1 }, { at: 1 }, { grounds: "x", at: 1, refused: 1 }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, routeChange: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps the last hold told of a work item's merge, writes the store where it is another, and refuses one that is no text (#2016, S3)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir);
    const { item } = store.addWorkItem(PLACE);
    let writes = 0;
    store.onWrite(() => (writes += 1));
    for (const [id, hold] of [[item.id, "one"], [item.id, "one"], [item.id, "two"], [99, "one"]] as const) store.toldMerge(id, hold);
    expect(writes).toBe(2);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.mergeTold).toBe("two");
    writeFileSync(join(dir, "repositories.json"), readFileSync(join(dir, "repositories.json"), "utf8").replace('"mergeTold":"two"', '"mergeTold":2'));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("keeps what is known of the push hook's run elsewhere beside the work item, writes the store where it is another, drops it once nothing is to say, and refuses one of another kind (#2086, S52)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir);
    const { item } = store.addWorkItem(PLACE);
    const ran = { commit: "a".repeat(40), says: "It ran elsewhere." };
    let writes = 0;
    store.onWrite(() => (writes += 1));
    for (const [id, given] of [[item.id, null], [item.id, ran], [item.id, { ...ran }], [99, ran]] as const) store.hookRan(id, given);
    expect([writes, new RepositoryStore(dir).workItem(item.id)?.item.hookRan]).toEqual([1, ran]);
    const held = readFileSync(join(dir, "repositories.json"), "utf8");
    store.hookRan(item.id, null);
    expect([writes, new RepositoryStore(dir).workItem(item.id)?.item.hookRan]).toEqual([2, undefined]);
    writeFileSync(join(dir, "repositories.json"), held.replace('"says":"It ran elsewhere."', '"says":2'));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("keeps the ring of a work item that was told until it stands on none, writes the store where it is another, and refuses one that is no list of issues (#1004)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir);
    const { item } = store.addWorkItem(PLACE);
    let writes = 0;
    store.onWrite(() => (writes += 1));
    const told = () => new RepositoryStore(dir).workItem(item.id)?.item.ringTold;
    for (const [id, ring] of [[item.id, null], [item.id, [7, 8]], [item.id, [7, 8]], [99, [7, 8]]] as const) store.toldRing(id, ring);
    expect([writes, told()]).toEqual([1, [7, 8]]);
    store.toldRing(item.id, null);
    expect([writes, told()]).toEqual([2, undefined]);
    store.toldRing(item.id, [7, 9]);
    const file = join(dir, "repositories.json");
    const stored = JSON.parse(readFileSync(file, "utf8")) as { repositories: { workItems: { ringTold: unknown }[] }[] };
    for (const wrong of [7, ["7"]]) {
      stored.repositories[0]!.workItems[0]!.ringTold = wrong;
      writeFileSync(file, JSON.stringify(stored));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("reads a setup that was running when the daemon stopped as failed, and says why, keeps one that ended as it ended, and names the pane of neither", () => {
    const dir = runDir();
    const running: WorktreeSetup = { ...SETUP, state: "running", exitCode: null, endedAt: null };
    const workItems = [{ id: 1, ...OWN, createdAt: 1, ...UNSET, setup: running }, { id: 2, ...OWN, createdAt: 1, ...UNSET, setup: SETUP }];
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 3, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems }] }));
    const store = new RepositoryStore(dir);
    expect(store.workItem(1)?.item.setup).toEqual({ ...running, paneId: null, state: "failed", failure: "The daemon stopped before the setup command ended." });
    expect(store.workItem(2)?.item.setup).toEqual({ ...SETUP, paneId: null });
  });

  it("keeps a work item's chain: a second store reads it with each stage naming no headless session, reads a work item a build before the chain wrote with none, reads a chain that was running when the daemon ended as stopped, and reads a chain an earlier build stored as reviewed or as sealed as none, with every repository and work item of the file kept and the pull request beside a sealed chain read as it was stored", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const stage = { kind: "round", round: 1, state: "finished", failure: null, startedAt: 1, endedAt: 2, headlessId: 4, refusals: 0, gate: null } as const;
    const chain: Chain = { state: "rested", says: "The inspector cleared ccccccc, after round 1.", stages: [stage], since: 3 };
    expect(store.setWorkItem(item.id, { chain })).toBe(true);
    expect(store.setWorkItem(item.id, { chain })).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, chain: { ...chain, stages: [{ ...stage, headlessId: null }] } });
    // A chain that rests on its request's hold keeps that in the file (#55, Scope item 4).
    const held: Chain = { ...chain, says: "The work item waits for its request's answers: Second work.", waits: "request" };
    expect(store.setWorkItem(item.id, { chain: held })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.chain).toEqual({ ...held, stages: [{ ...stage, headlessId: null }] });
    expect(store.setWorkItem(item.id, { chain })).toBe(true);
    const { chain: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file(before));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, chain: null });
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: { state: "running", says: "Review round 1 is running.", reviewedAt: null, since: 3, stages: [{ ...stage, state: "working", endedAt: null }] } }));
    expect(new RepositoryStore(dir, () => 7).workItem(1)?.item.chain).toEqual({ state: "stopped", says: "The daemon ended while review round 1 ran.", since: 7, stages: [{ ...stage, state: "failed", failure: "the daemon ended while the stage ran", endedAt: null, headlessId: null }] });
    // A build before the seal rested a chain `reviewed`, with the head it rested at or, in a file written by hand, without, and an earlier build of this release rested one `sealed`: the file's guard takes each, so the store holds the file's repository and its work item, and the chain is read as none.
    for (const reviewed of [{ state: "reviewed", says: "The review rounds settled at ccccccc, after round 1.", reviewedAt: "c".repeat(40), since: 3, stages: [stage] }, { state: "reviewed", says: "The review rounds settled.", stages: [] }, { state: "sealed", says: "The sealer sealed ccccccc, after round 1.", since: 3, stages: [stage] }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: reviewed }));
      const read = new RepositoryStore(dir);
      expect([read.repositories().map(({ folder }) => folder), read.workItem(1)?.item], JSON.stringify(reviewed)).toEqual([["/r/project"], { ...before, chain: null }]);
    }
    // The pull request a chain stored sealed had opened stands beside it in the file, and is read as it was stored.
    const opened: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "passed", list: [{ name: "inspection", state: "passed", link: null }], listCount: 1, readAt: 5, failure: null };
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: { state: "sealed", says: "The sealer sealed ccccccc, after round 1.", since: 3, stages: [stage] }, pullRequest: opened }));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, chain: null, pullRequest: opened });
    // A pull request whose list holds a check GitHub skipped is read back as stored (#1375, S8), and a check whose state is none of the four refuses the file.
    const skippedList: PullRequest = { ...opened, list: [{ name: "unit", state: "skipped", link: null }, { name: "inspection", state: "passed", link: null }], listCount: 2 };
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: null, pullRequest: skippedList }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(skippedList);
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: null, pullRequest: { ...opened, list: [{ name: "unit", state: "ignored", link: null }] } }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
    // A chain a build before the time of its state wrote is read as in its state since its newest stage ended.
    const { since: _since, ...written } = chain;
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: written }));
    expect(new RepositoryStore(dir).workItem(1)?.item.chain).toEqual({ ...chain, since: 2, stages: [{ ...stage, headlessId: null }] });
    // A stage a build before the broad gate wrote holds no run of one, and a gate's stage is read with its run.
    const { gate: _gate, ...old } = stage;
    const gate = { ...stage, kind: "gate", headlessId: null, gate: { command: "pnpm -r run check", exitCode: 3, output: true } };
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: { ...chain, stages: [old, gate] } }));
    expect(new RepositoryStore(dir).workItem(1)?.item.chain).toEqual({ ...chain, stages: [{ ...stage, headlessId: null }, gate] });
    expect(new RepositoryStore(dir).repositories()).toHaveLength(1);
    // A file whose chain is none of a chain's states is refused, and its store starts with no repository, as a file whose setup is none is.
    writeFileSync(join(dir, "repositories.json"), file({ ...before, chain: { ...chain, state: "reviewing" } }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("names the work items whose chain the load read running, and no other, and keeps the process id of a working stage, which a stage stored with none or with no whole positive number holds none of (#55, Scope item 8, scenario 7)", () => {
    const dir = runDir();
    const working = { kind: "build", round: 1, state: "working", failure: null, startedAt: 1, endedAt: null, headlessId: 4, refusals: 0, gate: null } as const;
    const ended = { ...working, kind: "frame", round: 0, state: "finished", endedAt: 2 } as const;
    const item = (id: number, chain: object | null): object => ({ id, ...OWN, createdAt: 1, ...UNSET, chain });
    const chains = [item(1, { state: "running", says: "The build of phase 1 is running.", since: 1, stages: [ended, { ...working, pid: 4321 }] }), item(2, { state: "stopped", says: "The chain stopped.", since: 1, stages: [ended] }), item(3, { state: "parked", says: "The work item waits.", since: 1, stages: [ended] }), item(4, null), item(5, { state: "running", says: "The build of phase 1 is running.", since: 1, stages: [{ ...working, pid: 0 }] }), item(6, { state: "running", says: "Owlery is reading the work item's records.", since: 1, stages: [ended] })];
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 7, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: chains }] }));
    const store = new RepositoryStore(dir, () => 7);
    expect(store.cutAtLoad()).toEqual([1, 5, 6]);
    expect(store.workItem(1)?.item.chain?.stages[1]).toEqual({ ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null, pid: 4321 });
    expect(store.workItem(5)?.item.chain?.stages[0]).toEqual({ ...working, state: "failed", failure: "the daemon ended while the stage ran", headlessId: null });
    for (const pid of [-3, 1.5, "4321", null]) {
      writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [item(1, { state: "running", says: "The build of phase 1 is running.", since: 1, stages: [{ ...working, pid }] })] }] }));
      expect(new RepositoryStore(dir).workItem(1)?.item.chain?.stages[0], JSON.stringify(pid)).not.toHaveProperty("pid");
    }
    // A store the daemon writes and reads again names no work item it did not read running at its load.
    expect(store.setWorkItem(1, { chain: { state: "running", says: "The build of phase 1 is running.", since: 8, stages: [{ ...working, pid: 4321 }] } })).toBe(true);
    expect(store.cutAtLoad()).toEqual([1, 5, 6]);
    expect(new RepositoryStore(runDir()).cutAtLoad()).toEqual([]);
    expect(new RepositoryStore(undefined).cutAtLoad()).toEqual([]);
  });

  it("keeps a work item's pull request: a second store reads it with only a pull request's fields, reads a work item a build before the pull request wrote with none, and refuses a file whose pull request is none", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(item.pullRequest).toBeNull();
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "failed", list: [{ name: "build", state: "failed", link: "https://github.com/owner/project/actions/runs/1" }], listCount: 1, readAt: 5, failure: null };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, pullRequest });
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file(before));
    expect(new RepositoryStore(dir).workItem(1)?.item).toEqual({ ...before, pullRequest: null });
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: { ...pullRequest, extra: 1, list: [{ ...pullRequest.list[0], extra: 1 }] } }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(pullRequest);
    // A check stored as neutral is read back as neutral (#1383, S9).
    const neutral: PullRequest = { ...pullRequest, checks: "passed", list: [{ name: "inspection", state: "neutral", link: null }] };
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: neutral }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(neutral);
    for (const wrong of ["open", { ...pullRequest, state: "draft" }, { ...pullRequest, checks: "skipped" }, { ...pullRequest, pushed: null }, { ...pullRequest, list: [{ name: "build", state: "cancelled", link: null }] }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps a pull request's base, whether it is a draft, why Owlery holds its merge and whose request for changes holds it, reads one held by nothing as holding no sentence and no author, and refuses a file where one of them is of another kind (scenario 9, #1359 H1)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, base: "release/x", draft: true, held: "The pull request is a draft, and Owlery merges none." };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    const requested: PullRequest = { ...pullRequest, held: "The changes dana and a deleted account requested hold the merge.", changesHold: ["dana", null] };
    expect(store.setWorkItem(item.id, { pullRequest: requested })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(requested);
    const { held: _held, ...unheld } = pullRequest;
    expect(store.setWorkItem(item.id, { pullRequest: { ...unheld, held: null, changesHold: [] } })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(unheld);
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    for (const wrong of [{ ...pullRequest, base: 3 }, { ...pullRequest, draft: "no" }, { ...pullRequest, held: 1 }, { ...pullRequest, changesHold: "dana" }, { ...pullRequest, changesHold: ["dana", 3] }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps the release that holds a pull request's merge, and drops a value of another kind while it reads the rest (#1739, H3)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, held: "Release 0.8.0 is closing." };
    expect(store.setWorkItem(item.id, { pullRequest: { ...pullRequest, releaseHold: "0.8.0" } })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, releaseHold: "0.8.0" });
    const path = join(dir, "repositories.json");
    writeFileSync(path, readFileSync(path, "utf8").replace('"releaseHold":"0.8.0"', '"releaseHold":8'));
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
  });

  it("keeps whether a pull request's hold is the person's, and drops a value it does not know while it reads the rest (#1641, H1)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, held: "Owlery's merge did not go through: no." };
    // What a hold on the record keeps beside its sentence stands too, and a store of an earlier build holds none (#548, round 1).
    const recordHold = { marked: 1, reversed: 2, unanswered: 3, apart: "The head's." };
    for (const kept of [recordHold, {}]) {
      store.setWorkItem(item.id, { pullRequest: { ...pullRequest, personHold: "call", recordHold: kept } });
      expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest?.recordHold).toEqual(kept);
    }
    // A count that is no number is of no build, so the pull request it stands in is not taken.
    const [file, text] = [join(dir, "repositories.json"), readFileSync(join(dir, "repositories.json"), "utf8")];
    store.setWorkItem(item.id, { pullRequest: { ...pullRequest, personHold: "call", recordHold } });
    writeFileSync(file, readFileSync(file, "utf8").replace(/"unanswered":\s*3/u, '"unanswered":"3"'));
    expect(readFileSync(file, "utf8")).toContain('"unanswered":"3"');
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest ?? null).toBeNull();
    writeFileSync(file, text);
    for (const personHold of ["base", "read", "record", "reversal", "step", "into", "draft", "local", "method", "folder", "branch", "route", "unread", "call"] as const) {
      expect(store.setWorkItem(item.id, { pullRequest: { ...pullRequest, personHold } })).toBe(true);
      expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, personHold });
    }
    const path = join(dir, "repositories.json");
    // That marks wait to be sent stands beside any hold, and any other value there is none, as in a store of an earlier build (#2097, S19).
    expect(store.setWorkItem(item.id, { pullRequest: { ...pullRequest, marksUnsent: true } })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, marksUnsent: true });
    writeFileSync(path, readFileSync(path, "utf8").replace('"marksUnsent":true', '"marksUnsent":"later"'));
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    // The mark of a hold only a person's act ends (#2017, round 2), and any other value there, which is none.
    expect(store.setWorkItem(item.id, { pullRequest: { ...pullRequest, personHold: "call", heldForPerson: true } })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, personHold: "call", heldForPerson: true });
    // The time of the first failed read of an hour stands beside `unread` alone, and a value there that is no time is none (#2016, H7).
    const hour = { ...pullRequest, personHold: "unread", unreadSince: 7 } as const;
    expect(store.setWorkItem(item.id, { pullRequest: hour })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(hour);
    writeFileSync(path, readFileSync(path, "utf8").replace('"unreadSince":7', '"unreadSince":"later"'));
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, personHold: "unread" });
    expect(store.setWorkItem(item.id, { pullRequest: { ...hour, personHold: "call", heldForPerson: true } })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual({ ...pullRequest, personHold: "call", heldForPerson: true });
    writeFileSync(path, readFileSync(path, "utf8").replace('"heldForPerson":true', '"heldForPerson":"later"'));
    writeFileSync(path, readFileSync(path, "utf8").replace('"personHold":"call"', '"personHold":"later"'));
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
  });

  it("keeps why Owlery did not rewrite a pull request's body, reads a store of an earlier build or a null as holding no sentence, and refuses a file where it is of another kind (#1435 S8)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "a".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, rewriteFailure: "Owlery did not rewrite the pull request's body for its head on GitHub, `ccccccc`: gh pr edit exited with code 1: HTTP 403." };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    const { rewriteFailure: _said, ...older } = pullRequest;
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    for (const written of [older, { ...older, rewriteFailure: null }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: written }));
      expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest, JSON.stringify(written)).toEqual(older);
    }
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: { ...pullRequest, rewriteFailure: 1 } }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("keeps what GitHub says of a pull request's merge, reads a store of an earlier build as saying nothing of it, and refuses a file where it is of another kind (#67, scenario 11)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, base: "main", draft: false, mergeState: { mergeable: "CONFLICTING", status: "DIRTY" } };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    const { mergeState: _said, ...older } = pullRequest;
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: older }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(older);
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: { ...pullRequest, mergeState: { ...pullRequest.mergeState, extra: 1 } } }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(pullRequest);
    for (const wrong of [{ ...pullRequest, mergeState: "CONFLICTING" }, { ...pullRequest, mergeState: { mergeable: "MAYBE", status: "DIRTY" } }, { ...pullRequest, mergeState: { mergeable: "MERGEABLE" } }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps a pull request's failed-check events with only their fields, reads a store of an earlier build as holding none, and refuses a file where they are of another kind (#70, H1)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const build = { name: "build", link: "https://github.com/owner/project/actions/runs/7/job/21", head: "c".repeat(40), since: 5, output: "kept" as const };
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "open", head: "c".repeat(40), pushed: "c".repeat(40), checks: "failed", list: [{ name: "build", state: "failed", link: build.link }], listCount: 1, readAt: 5, failure: null, failedChecks: [build, { ...build, name: "lint", link: null, output: "unread" }] };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    const { failedChecks: _events, ...older } = pullRequest;
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: older }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(older);
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: { ...pullRequest, failedChecks: [{ ...build, extra: 1 }] } }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual({ ...pullRequest, failedChecks: [build] });
    for (const wrong of [{ ...pullRequest, failedChecks: build }, { ...pullRequest, failedChecks: [{ ...build, output: "read" }] }, { ...pullRequest, failedChecks: [{ ...build, since: null }] }]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps the merge commit of a merged pull request, reads a store of an earlier build as holding none, and refuses a file where it is no text (#917, H4)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const pullRequest: PullRequest = { number: 12, url: "https://github.com/owner/project/pull/12", state: "merged", head: "c".repeat(40), pushed: "c".repeat(40), checks: "none", list: [], listCount: 0, readAt: 5, failure: null, base: "main", draft: false, mergeCommit: "e".repeat(40) };
    expect(store.setWorkItem(item.id, { pullRequest })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item.pullRequest).toEqual(pullRequest);
    const { mergeCommit: _merged, ...older } = pullRequest;
    const { pullRequest: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const file = (workItem: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [workItem] }] });
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: older }));
    expect(new RepositoryStore(dir).workItem(1)?.item.pullRequest).toEqual(older);
    writeFileSync(join(dir, "repositories.json"), file({ ...before, pullRequest: { ...pullRequest, mergeCommit: 7 } }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("adds a group to a repository under an id no group bears, after the groups it has, writes the store, and gives a group's id to no group made after, though its repository was removed", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addRepository("/r/project");
    store.addRepository("/r/docs");
    expect(store.addGroup(1, "Later")).toEqual({ id: 1, name: "Later" });
    expect(store.addGroup(2, "Drafts")).toEqual({ id: 2, name: "Drafts" });
    // Two groups of one repository may bear one name: each has its own id.
    expect(store.addGroup(1, "Later")).toEqual({ id: 3, name: "Later" });
    expect(store.addGroup(9, "Nowhere")).toBeUndefined();
    expect(store.repositories().map(({ id, groups }) => [id, groups])).toEqual([
      [1, [{ id: 1, name: "Later" }, { id: 3, name: "Later" }]],
      [2, [{ id: 2, name: "Drafts" }]],
    ]);
    expect(counts(dir)).toEqual([1, 3, 4]);
    expect(new RepositoryStore(dir).repositories().map(({ groups }) => groups)).toEqual(store.repositories().map(({ groups }) => groups));
    // The repository with the highest group's id leaves the store, and a store read from the file goes on from the count.
    store.removeRepository(1);
    expect(new RepositoryStore(dir).addGroup(2, "Next")).toEqual({ id: 4, name: "Next" });
  });

  it("sets the group a work item stands in, and none at null, writes each, and leaves the group at a set that names none", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const group = store.addGroup(1, "Later");
    expect(store.setWorkItem(item.id, { groupId: group?.id })).toBe(true);
    expect(store.setWorkItem(item.id, { groupId: 1 })).toBe(false);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, groupId: 1 });
    expect(store.setWorkItem(item.id, { pinned: true })).toBe(true);
    expect(store.workItem(item.id)?.item.groupId).toBe(1);
    expect(store.setWorkItem(item.id, { groupId: null })).toBe(true);
    expect(new RepositoryStore(dir).workItem(item.id)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, pinned: true });
  });

  it("keeps the patterns of the branches the person merges a setting sets, null for none, writes them, reads a repository written before they were kept with none, and refuses a file whose list is empty or holds no text (scenario 6)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addRepository("/r/project");
    expect(store.setRepository(1, { personMerges: ["main", "release/*"] })).toBe(true);
    expect(store.setRepository(1, { personMerges: ["main", "release/*"] })).toBe(false);
    expect(new RepositoryStore(dir).repository(1)?.personMerges).toEqual(["main", "release/*"]);
    expect(store.setRepository(1, { personMerges: null })).toBe(true);
    expect(new RepositoryStore(dir).repository(1)?.personMerges).toBeNull();
    const { personMerges: _none, ...before } = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [] };
    const file = (repository: object): string => JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] });
    writeFileSync(join(dir, "repositories.json"), file(before));
    expect(new RepositoryStore(dir).repository(1)?.personMerges).toBeNull();
    for (const wrong of [[], ["main", ""], ["main", 3], "main"]) {
      writeFileSync(join(dir, "repositories.json"), file({ ...before, personMerges: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps the setup command the person approved for a repository, whole and with that repository alone, writes no field once it is taken back, reads a repository written before approvals as holding none, and refuses a file whose approval is no text (#1094)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addRepository("/r/project");
    store.addRepository("/r/docs");
    expect([store.setRepository(1, { setupApproved: "pnpm install\n" }), store.setRepository(1, { setupApproved: "pnpm install\n" }), store.setRepository(1, { setupApproved: "pnpm install" })]).toEqual([true, false, true]);
    // A field that is not given leaves the approval as it is.
    store.setRepository(1, { name: "The project" });
    expect(new RepositoryStore(dir).repositories().map(({ setupApproved }) => setupApproved)).toEqual(["pnpm install", undefined]);
    expect([store.setRepository(1, { setupApproved: null }), store.setRepository(1, { setupApproved: null })]).toEqual([true, false]);
    expect((file(dir) as object[])[0]).not.toHaveProperty("setupApproved");
    for (const wrong of [7, true, null, ["pnpm install"]]) {
      writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [], setupApproved: wrong }] }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps the setup the person set for a repository, each text whole and with that repository alone, writes no key once it is cleared and no field once both are, reads a store of an earlier build and a text of white space as none, and refuses a file of another form (#1094)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addRepository("/r/project");
    store.addRepository("/r/docs");
    const set = (setupOwn: PersonSetupChange) => store.setRepository(1, { setupOwn });
    const held = () => (file(dir) as { setupOwn?: unknown }[]).map(({ setupOwn }) => setupOwn);
    expect([set({ command: " make\n" }), set({ command: " make\n" }), set({ command: undefined, patterns: ".env\n" })]).toEqual([true, false, true]);
    // A field that is not given leaves the person's setup as it is.
    store.setRepository(1, { name: "The project", setupApproved: "pnpm install" });
    expect([held(), new RepositoryStore(dir).repositories().map(({ setupOwn }) => setupOwn)]).toEqual([[{ command: " make\n", patterns: ".env\n" }, undefined], [{ command: " make\n", patterns: ".env\n" }, undefined]]);
    expect([set({ command: " \n" }), held()[0], set({ patterns: null }), set({ patterns: "" })]).toEqual([true, { patterns: ".env\n" }, true, false]);
    expect((file(dir) as object[])[0]).not.toHaveProperty("setupOwn");
    const read = (setupOwn: unknown) => {
      writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [], setupOwn }] }));
      return new RepositoryStore(dir);
    };
    expect(read({ command: "\n", patterns: ".env" }).repository(1)?.setupOwn).toEqual({ patterns: ".env" });
    for (const wrong of [7, null, "make", ["make"], { command: null }, { patterns: [".env"] }]) expect(read(wrong).repositories(), JSON.stringify(wrong)).toEqual([]);
    // What a later build keeps inside it is written back while the person changes neither text.
    read({ command: "make", shell: "fish" }).setRepository(1, { name: "Renamed" });
    expect(held()).toEqual([{ command: "make", shell: "fish" }]);
  });

  it("keeps whether Owlery settles a repository's releases, writes the field true where it is on and no field where it is off, reads a repository written before it was kept and a file's false as off, and refuses a file whose value is no boolean (H1, A3 of #239)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addRepository("/r/project");
    expect(store.setRepository(1, { settlesReleases: true })).toBe(true);
    expect(store.setRepository(1, { settlesReleases: true })).toBe(false);
    expect((file(dir) as object[])[0]).toMatchObject({ settlesReleases: true });
    expect(new RepositoryStore(dir).repository(1)?.settlesReleases).toBe(true);
    // A field that is not given leaves the setting as it is.
    expect(store.setRepository(1, { name: "The project" })).toBe(true);
    expect(new RepositoryStore(dir).repository(1)?.settlesReleases).toBe(true);
    expect(store.setRepository(1, { settlesReleases: false })).toBe(true);
    expect(store.setRepository(1, { settlesReleases: false })).toBe(false);
    expect((file(dir) as object[])[0]).not.toHaveProperty("settlesReleases");
    expect(new RepositoryStore(dir).repositories()).toEqual([{ id: 1, folder: "/r/project", ...PLAIN, name: "The project", addedAt: 1, workItems: [] }]);
    const before = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [] };
    const written = (repository: object): string => JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] });
    for (const off of [before, { ...before, settlesReleases: false }]) {
      writeFileSync(join(dir, "repositories.json"), written(off));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(off)).toEqual([before]);
    }
    for (const wrong of ["true", 1, null]) {
      writeFileSync(join(dir, "repositories.json"), written({ ...before, settlesReleases: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps each pull request a press opened under the hotfix exception with its repository, once by its number, after its work item is gone, writes them, and reads a repository written before they were kept as holding none and refuses a list that does not read (H6 of #64)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const entry = { workItemId: item.id, branch: "hotfix/login", number: 7, url: "https://github.com/owner/project/pull/7", at: 5 };
    const second = { ...entry, number: 8, url: "https://github.com/owner/project/pull/8", at: 9 };
    expect(store.repository(1)?.hotfixPullRequests).toBeUndefined();
    expect(store.addHotfixPullRequest(1, entry)).toBe(true);
    expect(store.addHotfixPullRequest(1, { ...entry, at: 6 })).toBe(false);
    expect(store.addHotfixPullRequest(1, second)).toBe(true);
    expect(store.addHotfixPullRequest(9, entry)).toBeUndefined();
    // Each entry is written as it is kept, before anything else writes the store.
    expect(new RepositoryStore(dir).repository(1)?.hotfixPullRequests).toEqual([entry, second]);
    store.removeWorkItem(item.id);
    expect(new RepositoryStore(dir).repository(1)?.hotfixPullRequests).toEqual([entry, second]);
    const before = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [] };
    const written = (repository: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] });
    writeFileSync(join(dir, "repositories.json"), written(before));
    expect(new RepositoryStore(dir).repository(1)?.hotfixPullRequests).toBeUndefined();
    for (const wrong of [{}, [{ ...entry, number: "7" }], [{ ...entry, branch: null }], "7"]) {
      writeFileSync(join(dir, "repositories.json"), written({ ...before, hotfixPullRequests: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("keeps each pull request a press of Merge merged under the hotfix exception with its repository, apart from those opened under it, once by its number, after its work item is archived and gone, writes them, and reads a repository written before they were kept as holding none and refuses a list that does not read (H5, acceptance rows 11 and 14)", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    const entry = { workItemId: item.id, branch: "hotfix/login", number: 7, url: "https://github.com/owner/project/pull/7", at: 5 };
    const second = { ...entry, number: 8, url: "https://github.com/owner/project/pull/8", at: 9 };
    expect(store.repository(1)?.hotfixMerges).toBeUndefined();
    expect(store.addHotfixMerge(1, entry)).toBe(true);
    expect(store.addHotfixMerge(1, { ...entry, at: 6 })).toBe(false);
    expect(store.addHotfixMerge(9, entry)).toBeUndefined();
    // Each entry is written as it is kept, before anything else writes the store.
    expect(new RepositoryStore(dir).repository(1)?.hotfixMerges).toEqual([entry]);
    // The pull requests opened under the exception are another list, which a merge does not grow.
    expect(store.repository(1)?.hotfixPullRequests).toBeUndefined();
    store.setWorkItem(item.id, { archivedAt: 7 });
    expect(store.addHotfixMerge(1, second)).toBe(true);
    store.removeWorkItem(item.id);
    expect(new RepositoryStore(dir).repository(1)?.hotfixMerges).toEqual([entry, second]);
    const before = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems: [] };
    const written = (repository: object): string => JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [repository] });
    writeFileSync(join(dir, "repositories.json"), written(before));
    expect(new RepositoryStore(dir).repository(1)?.hotfixMerges).toBeUndefined();
    for (const wrong of [{}, [{ ...entry, number: "7" }], [{ ...entry, at: null }], "7"]) {
      writeFileSync(join(dir, "repositories.json"), written({ ...before, hotfixMerges: wrong }));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("sets what a person sets on a repository, its name, its icon, its base and whether it is hidden, writes the store, and says whether anything is another than it was", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { repository } = store.addRepository("/r/project");
    expect(store.repository(repository.id)).toBe(repository);
    expect(store.repository(9)).toBeUndefined();
    expect(store.setRepository(1, { name: "The project" })).toBe(true);
    expect(store.setRepository(1, { name: "The project" })).toBe(false);
    expect(store.setRepository(1, { icon: "P", defaultBase: "develop", hidden: true })).toBe(true);
    expect(store.repositories()).toEqual([{ id: 1, folder: "/r/project", name: "The project", icon: "P", defaultBase: "develop", hidden: true, addedAt: 1, groups: [], workItems: [], accountId: null, personMerges: null }]);
    // A field that is not given is left, and null takes a name, an icon and a base away.
    expect(store.setRepository(1, { name: null, icon: null, defaultBase: null })).toBe(true);
    expect(store.setRepository(1, {})).toBe(false);
    expect(new RepositoryStore(dir).repositories()).toEqual([{ id: 1, folder: "/r/project", ...PLAIN, hidden: true, addedAt: 1, workItems: [] }]);
    expect(store.setRepository(9, { hidden: false })).toBeUndefined();
    // A set that changes nothing writes nothing.
    rmSync(join(dir, "repositories.json"));
    expect(store.setRepository(1, { hidden: true })).toBe(false);
    expect(existsSync(join(dir, "repositories.json"))).toBe(false);
  });

  it("keeps the account set on a repository and on a work item, null for none, writes each, says whether anything is another than it was, and reads a repository and a work item written before accounts were kept with none", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const { item } = store.addWorkItem(PLACE);
    expect(store.setRepository(1, { accountId: 2 })).toBe(true);
    expect(store.setRepository(1, { accountId: 2 })).toBe(false);
    expect(store.setWorkItem(item.id, { accountId: 0 })).toBe(true);
    expect(store.setWorkItem(item.id, { accountId: 0 })).toBe(false);
    const read = new RepositoryStore(dir);
    expect(read.repository(1)?.accountId).toBe(2);
    expect(read.workItem(item.id)?.item.accountId).toBe(0);
    // A field that is not given is left, and null clears the setting.
    expect(store.setRepository(1, { name: "The project" })).toBe(true);
    expect(store.setWorkItem(item.id, { pinned: true })).toBe(true);
    expect(store.repository(1)?.accountId).toBe(2);
    expect(store.workItem(item.id)?.item.accountId).toBe(0);
    expect(store.setRepository(1, { accountId: null })).toBe(true);
    expect(store.setWorkItem(item.id, { accountId: null })).toBe(true);
    expect(new RepositoryStore(dir).repositories()).toEqual([{ id: 1, folder: "/r/project", ...PLAIN, name: "The project", addedAt: 1, workItems: [{ id: 1, ...OWN, createdAt: 1, ...UNSET, pinned: true }] }]);
    const { accountId: _repositoryAccount, ...repositoryBefore } = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1 };
    const { accountId: _itemAccount, ...itemBefore } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repositoryBefore, workItems: [itemBefore] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([{ ...repositoryBefore, accountId: null, workItems: [{ ...itemBefore, accountId: null }] }]);
    // A setting that is no id and not null is no store's.
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repositoryBefore, accountId: "2", workItems: [] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repositoryBefore, workItems: [{ ...itemBefore, accountId: "0" }] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([]);
  });

  it("reads a file an earlier build wrote with the chain a person chose for a repository's Claude Code panes as a repository with no such field, whatever the value, keeps no file aside for it, and writes no such field again", () => {
    const dir = runDir();
    const repository = { id: 1, folder: "/r/project", ...PLAIN, name: "Earlier", addedAt: 1, workItems: [] };
    for (const paneChain of ["owlery", "plugin", null, "both"]) {
      writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repository, paneChain }] }));
      const store = new RepositoryStore(dir, () => 1);
      expect(store.repositories(), String(paneChain)).toEqual([repository]);
      expect(readdirSync(dir), String(paneChain)).toEqual(["repositories.json"]);
      // The next write holds no such field.
      expect(store.setRepository(1, { name: "Named" })).toBe(true);
      expect(JSON.parse(readFileSync(join(dir, "repositories.json"), "utf8")).repositories[0], String(paneChain)).not.toHaveProperty("paneChain");
    }
  });

  it("removes a repository with its work items, the others left as they were, and writes the store", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addWorkItem(PLACE);
    const kept = store.addWorkItem({ ...PLACE, repo: "/r/docs" });
    store.addWorkItem(PLACE);
    expect(store.removeRepository(9)).toBeUndefined();
    const removed = store.removeRepository(1);
    expect([removed?.folder, removed?.workItems.map((item) => item.id)]).toEqual(["/r/project", [1, 3]]);
    expect(store.repositories()).toEqual([kept.repository]);
    expect(store.workItems()).toEqual([kept]);
    expect([store.workItem(1), store.workItem(3), store.repository(1)]).toEqual([undefined, undefined, undefined]);
    expect(file(dir)).toEqual([kept.repository]);
    expect(new RepositoryStore(dir).repositories()).toEqual([kept.repository]);
  });

  it("removes one work item and leaves its repository, the repository's other work items and every other repository as they were, writes the store, and gives the removed id to no work item made after", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addWorkItem(PLACE);
    const other = store.addWorkItem({ ...PLACE, repo: "/r/docs" });
    const last = store.addWorkItem({ ...PLACE, title: "Another" });
    const first = { ...store.workItem(1)?.item };
    expect(store.removeWorkItem(9)).toBeUndefined();
    expect(file(dir)).toMatchObject([{ workItems: [{ id: 1 }, { id: 3 }] }, { workItems: [{ id: 2 }] }]);
    expect(store.removeWorkItem(1)).toEqual(first);
    expect(store.workItems().map(({ repository, item }) => [repository.id, item.id])).toEqual([[1, 3], [2, 2]]);
    expect(store.workItem(1)).toBeUndefined();
    expect(file(dir)).toMatchObject([{ id: 1, workItems: [last.item] }, { id: 2, workItems: [other.item] }]);
    // A repository whose last work item is removed stays, with none.
    store.removeWorkItem(2);
    expect(new RepositoryStore(dir).repositories().map((repository) => [repository.id, repository.workItems.map((item) => item.id)])).toEqual([[1, [3]], [2, []]]);
    expect(new RepositoryStore(dir).addWorkItem(PLACE).item.id).toBe(4);
  });

  it("keeps the request a creation hands a work item, gives each request an id no request bore from a count it keeps beside the others, reads a work item written before requests were kept with none, and refuses a file whose request is no number", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    const request = store.newRequest();
    const first = store.addWorkItem(PLACE, null, request);
    const second = store.addWorkItem({ ...PLACE, repo: "/r/docs" }, { route: "left", destination: "pull-request" }, request);
    const alone = store.addWorkItem(PLACE);
    expect([request, first.item.request, second.item.request, alone.item.request]).toEqual([1, 1, 1, null]);
    expect(store.newRequest()).toBe(2);
    expect(whole(dir)).toMatchObject({ nextRequestId: 2 });
    const later = new RepositoryStore(dir, () => 2);
    expect([1, 2, 3].map((id) => later.workItem(id)?.item.request)).toEqual([1, 1, null]);
    expect(later.workItem(1)?.item).toEqual({ id: 1, ...OWN, createdAt: 1, ...UNSET, request: 1 });
    expect(later.newRequest()).toBe(2);

    const { request: _none, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    const stored = (workItems: object[], count?: number): string => JSON.stringify({ nextWorkItemId: 9, nextRepositoryId: 2, nextGroupId: 1, ...(count === undefined ? {} : { nextRequestId: count }), repositories: [{ id: 1, folder: "/r/project", ...PLAIN, addedAt: 1, workItems }] });
    writeFileSync(join(dir, "repositories.json"), stored([before]));
    const earlier = new RepositoryStore(dir, () => 3);
    expect([earlier.workItem(1)?.item.request, earlier.newRequest()]).toEqual([null, 1]);
    // A file with no count of requests, as an earlier build writes one, goes on from one past the highest request it holds, and a count below it gives none twice either.
    for (const count of [undefined, 2]) {
      writeFileSync(join(dir, "repositories.json"), stored([{ ...before, request: 5 }, { ...before, id: 2, request: 3 }], count));
      expect(new RepositoryStore(dir, () => 3).newRequest(), String(count)).toBe(6);
    }
    // A count above every request the file holds stands, since the requests that bore the ids below it were removed; a count that is no id reads as none.
    writeFileSync(join(dir, "repositories.json"), stored([{ ...before, request: 3 }], 9));
    expect(new RepositoryStore(dir, () => 3).newRequest()).toBe(9);
    writeFileSync(join(dir, "repositories.json"), stored([before], 2.5));
    expect(new RepositoryStore(dir, () => 3).newRequest()).toBe(1);
    for (const wrong of ["1", 1.5, 0, -1]) {
      writeFileSync(join(dir, "repositories.json"), stored([{ ...before, request: wrong }]));
      expect(new RepositoryStore(dir).repositories(), JSON.stringify(wrong)).toEqual([]);
    }
  });

  it("gives no id twice, to a work item or to a repository, though the one that bore it was removed, and keeps the next id of each kind in its file", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addWorkItem(PLACE);
    store.addWorkItem({ ...PLACE, repo: "/r/docs" });
    expect(counts(dir)).toEqual([3, 3, 1]);
    // The repository and the work item with the highest ids leave the store.
    store.removeRepository(2);
    expect(counts(dir)).toEqual([3, 3, 1]);
    const again = store.addWorkItem({ ...PLACE, repo: "/r/docs" });
    expect([again.repository.id, again.item.id]).toEqual([3, 3]);
    store.removeRepository(3);
    store.removeRepository(1);
    expect(file(dir)).toEqual([]);
    // A store read from the file goes on from the counts, and not from the ids it holds, which are none.
    const later = new RepositoryStore(dir, () => 2);
    const made = later.addWorkItem(PLACE);
    expect([made.repository.id, made.item.id]).toEqual([4, 4]);
    expect(later.addRepository("/r/third").repository.id).toBe(5);
    expect(counts(dir)).toEqual([5, 6, 1]);
  });

  it("reads a file that holds the list of repositories alone, as a build before the counts wrote it, with each count one past the highest id of its kind, and reads no count as lower than an id the file holds", () => {
    const dir = runDir();
    const item = { id: 7, ...OWN, createdAt: 1, ...UNSET };
    const repository = { id: 4, folder: "/r/project", ...PLAIN, groups: [{ id: 9, name: "Later" }], addedAt: 1, workItems: [item] };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify([repository, { ...repository, id: 2, folder: "/r/docs", groups: [], workItems: [] }]));
    const store = new RepositoryStore(dir, () => 1);
    expect(store.repositories().map(({ id }) => id)).toEqual([4, 2]);
    expect(store.addWorkItem(PLACE).item.id).toBe(8);
    expect(store.addRepository("/r/third").repository.id).toBe(5);
    expect(counts(dir)).toEqual([9, 6, 10]);
    // Counts a hand wrote below the ids beside them give no id twice either.
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 1, nextRepositoryId: 1, nextGroupId: 1, repositories: [repository] }));
    const lowered = new RepositoryStore(dir, () => 1);
    expect(lowered.addWorkItem(PLACE).item.id).toBe(8);
    expect(lowered.addRepository("/r/third").repository.id).toBe(5);
    expect(counts(dir)).toEqual([9, 6, 10]);
  });

  it("keeps a work item with no branch and whether Owlery made a work item's branch, writes both, sets both where a branch is made for a work item that had none, and reads a work item written before that was kept as one whose branch Owlery made", () => {
    const dir = runDir();
    const store = new RepositoryStore(dir, () => 1);
    store.addWorkItem({ ...PLACE, branch: null, ownsBranch: false });
    store.addWorkItem({ ...PLACE, branch: "feature", ownsBranch: false });
    store.addWorkItem(PLACE);
    const made = store.addWorkItem({ ...PLACE, branch: null, ownsBranch: false }).item.id;
    expect(store.setWorkItem(made, { branch: "owlery/made", ownsBranch: true })).toBe(true);
    expect(store.setWorkItem(made, { branch: "owlery/made", ownsBranch: true })).toBe(false);
    expect(store.setWorkItem(made, { ownsBranch: false })).toBe(true);
    expect(store.setWorkItem(made, { ownsBranch: true })).toBe(true);
    expect(new RepositoryStore(dir).workItems().map(({ item }) => [item.branch, item.ownsBranch])).toEqual([
      [null, false],
      ["feature", false],
      [PLACE.branch, true],
      ["owlery/made", true],
    ]);
    const repository = { id: 1, folder: "/r/project", ...PLAIN, addedAt: 1 };
    const { ownsBranch: _kept, ...before } = { id: 1, ...OWN, createdAt: 1, ...UNSET };
    writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repository, workItems: [before] }] }));
    expect(new RepositoryStore(dir).repositories()).toEqual([{ ...repository, workItems: [{ ...before, ownsBranch: true }] }]);
    // A branch that is no name and not null, and an answer that is no boolean, is no store's.
    for (const written of [{ ...before, branch: 3 }, { ...before, ownsBranch: "yes" }]) {
      writeFileSync(join(dir, "repositories.json"), JSON.stringify({ nextWorkItemId: 2, nextRepositoryId: 2, nextGroupId: 1, repositories: [{ ...repository, workItems: [written] }] }));
      expect(new RepositoryStore(dir).repositories()).toEqual([]);
    }
  });
});
