// layer: logic
import { describe, expect, it } from "vitest";
import { ANSWER_WAIT_MS, answerWaits, daemonLists, daemonNotice, daemonStatus, NOT_ANSWERED_SAYS, noticeWithout, refusalSays, statusNotice, UNKNOWN_REQUEST_SAYS } from "../src/renderer/view/connection";
import type { Machine } from "../src/shared/protocol-machine";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, MACHINE, PROJECT, SEARCH, session } from "./view-fixtures";

describe("daemonLists", () => {
  it("gives the repositories and the archived work items a `ready` or an `inbox` carries", () => {
    const archived: WorkItem = { ...SEARCH, archivedAt: 50 };
    expect(daemonLists({ repositories: [PROJECT], archived: [archived] })).toEqual({ repositories: [PROJECT], archived: [archived] });
    expect(daemonLists({ repositories: [], archived: [] })).toEqual({ repositories: [], archived: [] });
    expect(daemonLists({ repositories: [PROJECT] })).toEqual({ repositories: [PROJECT], archived: [] });
  });

  it("gives no repository and no archived work item where the daemon sends no repositories, and says nothing of that daemon", () => {
    expect(daemonLists({})).toEqual({ repositories: [], archived: [] });
    // What an earlier daemon's `ready` holds, as the window receives it.
    const lists = daemonLists(JSON.parse(JSON.stringify({ type: "ready", sessions: [], workItems: [LOGIN], paneKinds: KINDS, headless: [], lastLook: null })));
    expect(lists).toEqual({ repositories: [], archived: [] });
    expect(Object.keys(lists).sort()).toEqual(["archived", "repositories"]);
  });
});

describe("daemonNotice", () => {
  it("names the menu's entry that replaces a daemon of another build, and says nothing of a daemon of the running build", () => {
    expect(daemonNotice(true)).toBe(`Owlery's background process is from another build. Choose "Restart Daemon…" from the menu to replace it.`);
    expect(daemonNotice(false)).toBe("");
  });
});

describe("refusalSays", () => {
  it("names the menu's entry that replaces the daemon where the daemon does not know the request, whatever its own sentence says", () => {
    expect(refusalSays({ message: `This daemon does not know the request "readLists".`, unknown: true })).toBe(`Owlery's background process is from another build and does not know this request. Choose "Restart Daemon…" from the menu to replace it.`);
    expect(refusalSays({ message: "", unknown: true })).toBe(UNKNOWN_REQUEST_SAYS);
  });

  it("gives the daemon's own sentence for every other refusal", () => {
    expect(refusalSays({ message: "no work item 3" })).toBe("no work item 3");
  });
});

describe("answerWaits", () => {
  /** The unit against a stand-in for the window: each wait it was asked for, which runs only when the case runs it, and each refusal it made. */
  function waitsLike() {
    const waits: { ms: number; run: () => void; stopped: boolean }[] = [];
    const refused: unknown[] = [];
    const unit = answerWaits({
      after(ms, run) {
        const wait = { ms, run, stopped: false };
        waits.push(wait);
        return () => {
          wait.stopped = true;
        };
      },
      refuse: (error) => refused.push(error),
    });
    return { unit, waits, refused };
  }

  it("ends a request a daemon without `answersUnknown` has not answered after 10 seconds, once, as a refusal that names the menu's entry, and takes a late answer as nothing of its own", () => {
    const { unit, waits, refused } = waitsLike();
    unit.ready({});
    unit.sent({ type: "readLists", requestId: 4 });
    expect(ANSWER_WAIT_MS).toBe(10_000);
    expect(waits.map(({ ms }) => ms)).toEqual([10_000]);
    for (const { run } of waits) run();
    expect(refused).toEqual([{ type: "error", requestId: 4, message: `Owlery's background process is from another build and has not answered. Choose "Restart Daemon…" from the menu to replace it.` }]);
    expect(NOT_ANSWERED_SAYS).toBe((refused[0] as { message: string }).message);
    // The answer that comes after the wait, and the wait run again, make no second refusal.
    unit.answered({ type: "done", requestId: 4 });
    for (const { run } of waits) run();
    expect(refused).toHaveLength(1);
  });

  it("stops the wait of a request at an answer that names it before the wait is over, arms none for a message that is no request, and keeps the wait of another request", () => {
    const { unit, waits, refused } = waitsLike();
    unit.ready({});
    unit.sent({ type: "readLists", requestId: 4 });
    unit.sent({ type: "readMachine" });
    unit.sent({ type: "stopHeadless", requestId: 5, id: 3 });
    // A message that names no request, and one of another request, end nothing.
    unit.answered({ type: "inbox", sessions: [], workItems: [], repositories: [], archived: [] });
    unit.answered({ type: "error", requestId: 9, message: "no work item 9" });
    expect(waits.map(({ stopped }) => stopped)).toEqual([false, false]);
    unit.answered({ type: "error", requestId: 4, message: "The work items were not read again: no git." });
    expect(waits.map(({ stopped }) => stopped)).toEqual([true, false]);
    for (const { run } of waits) run();
    expect(refused).toEqual([{ type: "error", requestId: 5, message: NOT_ANSWERED_SAYS }]);
  });

  it("arms no wait against a daemon whose `ready` holds `answersUnknown`, and none before the daemon's `ready`", () => {
    const { unit, waits } = waitsLike();
    unit.sent({ type: "readLists", requestId: 1 });
    unit.ready({ answersUnknown: true });
    unit.sent({ type: "readLists", requestId: 2 });
    expect(waits).toEqual([]);
  });

  it("arms no wait for a creation, which every daemon from 0.0.2 on answers by its id after work that can outlast the wait", () => {
    const { unit, waits } = waitsLike();
    unit.ready({});
    unit.sent({ type: "createWorkItem", requestId: 3, repo: "/r", title: "T", kind: "shell", cols: 80, rows: 24 });
    unit.sent({ type: "readLists", requestId: 4 });
    expect(waits.map(({ ms }) => ms)).toEqual([10_000]);
  });
});

describe("statusNotice", () => {
  const OWN = "The theme could not be saved.";
  const DAEMON = daemonNotice(true);
  const STORE = "Owlery could not read its list of repositories, so it kept the file as /run/repositories-unread-20261126T123005Z.json and started with none. Nothing in that file was changed.";
  const AGENT = `Claude Code 2.1.300 is older than 2.1.329, the oldest version Owlery's role sessions were checked on. Run "claude update" in a terminal.`;

  it("says the agent's notice where the window, the daemon and the store have none", () => {
    expect(statusNotice("", "", null, AGENT)).toBe(AGENT);
  });

  it("says the window's own notice first, then the daemon's, then the store's, then the agent's", () => {
    expect(statusNotice(OWN, DAEMON, STORE, AGENT)).toBe(OWN);
    expect(statusNotice(OWN, "", STORE, AGENT)).toBe(OWN);
    expect(statusNotice("", DAEMON, STORE, AGENT)).toBe(DAEMON);
    expect(statusNotice("", DAEMON, null, null)).toBe(DAEMON);
    expect(statusNotice("", "", STORE, AGENT)).toBe(STORE);
  });

  it("says nothing where none of the four has a notice, so the line shows the daemon's state", () => {
    expect(statusNotice("", "", null, null)).toBe("");
  });
});

describe("daemonStatus", () => {
  it("says that the daemon runs and how many agents run: the live panes of a kind that reports its state", () => {
    const sessions = [session(1), session(2, { state: "working" }), session(3, { kind: "shell" }), session(4, { alive: false, state: "finished" })];
    expect(daemonStatus(sessions, KINDS, false)).toBe("Daemon running, 2 agents");
    expect(daemonStatus([session(1)], KINDS, false)).toBe("Daemon running, 1 agent");
  });

  it("says that no agent runs where none does", () => {
    expect(daemonStatus([session(3, { kind: "shell" }), session(4, { alive: false })], KINDS, false)).toBe("Daemon running, no agent");
    expect(daemonStatus([], KINDS, false)).toBe("Daemon running, no agent");
  });

  it("says after the agents' count that the daemon keeps the Mac awake, where it does", () => {
    const sessions = [session(1), session(2, { state: "working" })];
    expect(daemonStatus(sessions, KINDS, true)).toBe("Daemon running, 2 agents, keeping the Mac awake");
    expect(daemonStatus(sessions, KINDS, false)).toBe("Daemon running, 2 agents");
    expect(daemonStatus([], KINDS, true)).toBe("Daemon running, no agent, keeping the Mac awake");
  });

  it("counts against the cap, where the daemon keeps one, the agents it counts, its working headless sessions among them, and the sessions that wait (scenarios 4 and 8)", () => {
    const agents = (running: number, queue: number[], set: number | null = null): Machine => ({ ...MACHINE, agents: { ...MACHINE.agents, running, queue, set } });
    expect(daemonStatus([], KINDS, false, agents(6, [7, 8]))).toBe("Daemon running, 6 agents of 6, 2 waiting");
    expect(daemonStatus([session(1)], KINDS, false, agents(1, [7], 1))).toBe("Daemon running, 1 agent of 1, 1 waiting");
    expect(daemonStatus([session(1), session(2)], KINDS, true, agents(2, [], 1))).toBe("Daemon running, 2 agents of 1, keeping the Mac awake");
    // Where nothing runs and nothing waits, the line says so as a daemon without a cap does, and a session that waits is counted where none runs.
    expect(daemonStatus([], KINDS, false, agents(0, []))).toBe("Daemon running, no agent");
    expect(daemonStatus([], KINDS, false, agents(0, [7]))).toBe("Daemon running, 0 agents of 6, 1 waiting");
  });
});

describe("noticeWithout", () => {
  it("takes a notice back where the status line still tells it, and leaves any other as it stands", () => {
    expect(noticeWithout("The theme could not be saved.", "The theme could not be saved.")).toBe("");
    // A request the daemon refused since then stays.
    expect(noticeWithout("The repository is not a git repository.", "The theme could not be saved.")).toBe("The repository is not a git repository.");
    expect(noticeWithout("", "The theme could not be saved.")).toBe("");
  });
});
