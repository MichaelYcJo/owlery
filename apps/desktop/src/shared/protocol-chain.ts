// A work item's chain as its clients read it: the kinds of stage it runs,
// each stage with the run of a check, the chain's state, and what the
// work item's records, the work its branch took and its inspection say.

/**
 * The kinds of stage a work item's chain runs. Each of these is one role
 * session: the orchestrator's judgment of a route the person left to it, the
 * framer's frame of the work, the crafter's build of one phase of the
 * frame's plan, a review round, a fix pass, the orchestrator's weighing of a
 * round's open `should` findings, its judgment of whether the rounds are
 * converging, its settlement of a round's open findings and its fold, each of
 * these judgments stored as a `judgment` of the round, its ruling on the
 * questions a stage asked, and the
 * inspection, an inspector's session that gives its verdict on the
 * newest commit that only the closing records follow, at whose input the
 * newest run of each check of the work item's inspector module holds. Two
 * are no session: the gate, where the daemon runs one check of that module,
 * the repository's broad gate or another, and the pull request
 * stage, where the daemon pushes the cleared branch and opens or updates its pull
 * request through the person's `gh`.
 */
export const CHAIN_STAGE_KINDS = ["route", "frame", "build", "round", "fix-pass", "judgment", "ruling", "gate", "inspection", "pull-request"] as const;

/** One of `CHAIN_STAGE_KINDS`. */
export type ChainStageKind = (typeof CHAIN_STAGE_KINDS)[number];

/** The name of the broad gate's check in an inspector module's `checks`, and in a gate's run (`GateRun.check`). */
export const BROAD_GATE = "broad gate";

/** One run of a check of the work item's inspector module, the broad gate or another, as a chain's stage of the kind `gate` holds it. */
export interface GateRun {
  /** The command, as the key of the worktree's `config.json` the check names, `Broad gate` or an entry of `Heavy commands`, held it when the run started: 2,000 characters of it at most. */
  command: string;
  /** The name of the check the run is of, as the inspector module spells it, `BROAD_GATE` for the broad gate. A stage a daemon of an earlier build stored or sent holds none, and is read as the broad gate's. */
  check?: string;
  /** The code the command exited with, and null while it runs, where a signal ended it and where no process started. */
  exitCode: number | null;
  /** Whether a `readGateOutput` of the work item has text to answer with: the run has ended and the command printed something the daemon kept. */
  output: boolean;
  /** True while the gate waits for its turn on the machine and its command has not started, and absent once it starts or the wait ends without a start. The store does not keep it. A daemon of an earlier build sends no such field. */
  waits?: true;
}

/** One stage a chain ran or is running. */
export interface ChainStage {
  kind: ChainStageKind;
  /** The round a round is, the round a fix pass answers, the round a judgment or a ruling follows, or the last round recorded before a gate, an inspection or a pull request stage. A frame stage's is 0: the frame is owed before any round. A build stage's is the number of the phase it builds, which runs before any round too. */
  round: number;
  /** `working` until the stage ends, then `finished` where the daemon took and committed what it left, and `failed` where its session failed or was stopped, or the daemon refused what it left. A stage whose session ended at a limit that is no failure of its work is `failed` too, with that limit as `reached`. A gate is `finished` where its check's command exited with 0 on a tree that stood still and the run's record was committed, and `failed` at every other end. An inspection is `finished` where the daemon wrote and committed the inspector's verdict, whichever of the three it reads. A pull request stage is `finished` where the branch was pushed and its pull request opened or updated and read again, and `failed` at every other end. */
  state: "working" | "finished" | "failed";
  /** Why the stage `failed`, and null in the other two states: a clause with no capital and no full stop where the daemon words it, and a session's own error as the session gave it. The daemon's sentence of the chain wraps it, and the approval line says it as a sentence. */
  failure: string | null;
  startedAt: number;
  /** When the stage ended, or null while it works and where the daemon ended before it did. */
  endedAt: number | null;
  /** The stage's headless session, by its id of this daemon's run, or null once the daemon that ran it has ended, since the next daemon gives the id to another session, for a stage whose session did not start, and for a gate and a pull request stage, which are no session. */
  headlessId: number | null;
  /** How many calls of the stage's session its role's rule refused, and 0 for a gate and a pull request stage. */
  refusals: number;
  /** The run of a gate's check, and null for every other kind of stage. */
  gate: GateRun | null;
  /** The id of the stage's process while the stage works: its session's agent, or its gate's shell, each the leader of its own process group. Set once the process has started, kept where the daemon ended while the stage worked, until nothing of that group stands, so the next daemon ends that process before it starts the chain again (`daemon-chain-start.ts#ChainStartSubject.endsCutStage`), and absent at every other time, for a pull request stage, for a session whose adapter runs no process of its own, and in a stage an earlier build stored. */
  pid?: number;
  /** The mark macOS gives of its own start (`daemon/cut-stage-end.ts#macStart`), as it stood when `pid` was stored, and kept as long: under another mark the Mac has started again since, and the id names no process of the stage. Absent beside a `pid` where macOS gave none, and in a stage an earlier build stored. */
  boot?: string;
  /** The stage's session as the ledger names it, while the stage works: its own id, and the id and the name of the account it was launched under, or null for one launched under none. Set once the session has named itself and kept where the daemon ended while the stage worked, as `pid` is, so the next daemon reads what the session used from its log (`daemon/chain-restart.ts#cutEntry`), and absent at every other time, for a gate and a pull request stage, and in a stage an earlier build stored. */
  session?: { id: string; account: { id: number; name: string } | null };
  /** The files that another program runs without being asked to run the repository's code (`daemon/run-files.ts`) and that the stage's session was allowed to write with a file tool, by their paths from the worktree's top, each once, in the order of the calls. Each stands here before the daemon answers the call that names it, and goes where the agent says that each call that named it failed. Kept where the daemon ended while the stage worked, until Owlery has told what that stage left (`daemon/cut-stage-files.ts`), and absent on a stage that ended otherwise, for a stage that named none and in a stage an earlier build stored. A daemon or a window of an earlier build drops the field. */
  runFiles?: string[];
  /** The limit the stage's session ended at, where it ended at one, and absent otherwise. `usage`: the usage limit of the account the stage ran under (`daemon/usage-hold.ts#limitEnd`), which no failure of the stage's work is: the stage is `failed`, its `failure` the clause that names the account and the time its limit resets, and the next build or fix pass takes its draft. A later limit takes a value beside `usage`. A daemon or a window of an earlier build drops the field, and reads such a stage as a failed one. */
  reached?: "usage";
  /** True where the stage's session ended and Owlery did not put back what it left in the work item's records: the worktree stood elsewhere than on the work item's branch, or a record could not be put back. The chain's next start takes it away once none of those records holds a change no commit holds, and stops until then (`daemon/cut-commit.ts#finishCut`). Until then no word of the person's and no change of the route is written into the records, and Owlery asks no merge (`daemon/session-left.ts`). Set before the stage is listed as ended, so a daemon that ends meanwhile keeps it. True too on a stage the daemon's end cut whose records' texts are kept, from the next daemon's start until it put back and told what the session changed, before the chain's next stage or a merge (`daemon/cut-session-records.ts`). Absent otherwise. A daemon of an earlier build drops the field, and holds none of these back. */
  recordsLeft?: true;
}

/** The words that open the sentence of a build that waits for other work (`daemon/prerequisite-hold.ts#prerequisiteHold`): after them come a colon and what the wait says of each issue, to the sentence's end, or, where the view lists the issues under it, a full stop (`renderer/view/wait.ts#waitPlace`). */
export const WAITS_FOR_WORK = "The build waits for the work it is built after";

/** One issue a chain's build waits for (`Chain.waitsFor`): its number, and what the wait says of it alone, as a clause with no full stop. */
export interface WaitedIssue {
  issue: number;
  says: string;
  /** True where nothing on this machine ends the wait for the issue, so the work item's line waits for the person (`line-state.ts#lineState`), and absent otherwise. The hold sets it on each issue but one that carries `workItems` (`daemon/prerequisite-hold.ts#prerequisiteHold`), and each list a client is sent sets it on one of those too while none of its `workItems` goes on (`line-state.ts#withLineStates`). A daemon of an earlier build sends no such field, and drops it at its load. */
  person?: true;
  /** The ids of the work items here whose own progress can end the wait: those of the issue that have not merged, stopped, ended, been put away or had their pull request closed, where the issue stands on no ring of plans. Whether one of them goes on is read from its own line, anew for each list. Absent on an issue with none, and from a daemon of an earlier build, which drops it at its load. */
  workItems?: number[];
}

/**
 * What the daemon runs for one work item once its chain is started
 * (`Daemon#startChain`, which a client's `startInspection` reaches, the
 * press of "New inspection", "First inspection" or "Continue chain", or a client's
 * `startPullRequestStage`, the press of "Retry pull request", which runs the
 * pull request stage alone): its review
 * rounds, its fix passes, the orchestrator's judgments, weighings, settlements and rulings, and,
 * once the rounds settle, the gate of each check of the work item's
 * inspector module and the inspection,
 * and after an inspection the pull request stage, one stage at a time. Which stage is next is read
 * from the work item's committed records at each step, and this is what a
 * window shows of the run.
 */
export interface Chain {
  /** `running` from the start until the chain rests, and while it waits before a stage for a session of its work item, or an agent it started, that works. `parked` where the work item's record holds an open question. `stopped` where a stage failed, was stopped or left what the daemon refused, where a gate's command did not exit with 0 or the tree moved under it, where an inspector's verdict reads `withheld`, with its reason as the sentence, where the work item's pull request merged while the chain ran or before its first step, where a chain that Owlery started again by itself could not start (`daemon/chain-restart.ts#restartStopped`), except where its own open questions refused the start, which leaves it `parked`, where its request held it, which rests it on that hold (`waits`), and where nothing runs in its work item for now at its request's turn, which rests it on the hold too, where the daemon ended while a stage ran, and where a person stopped it while it rested on its request's hold or on the work its build is built after, which that hold's end then starts no more (`daemon/daemon-wait-word.ts#WaitWordSubject.stopWaiting`). `rested` where the orchestrator judged a route left to it with nothing built yet, which the next start goes on from once the work is built, where the judgment run right after a creation from an issue ended, and where that run found no judgment owed, where a run for the pull request stage alone, at a person's press of "Retry pull request", found the records owing another step, where its request's batch holds it (`waits`), where its account's usage limit holds it before a stage (`waits`), and where the run ended and owes no stage: the last round left nothing open, no commit after it is unread, the broad gate passed on a commit that differs from the branch's head in the work item's closing records alone (`daemon/chain/record-names.ts#closingRecordName`), and the newest verdict block of `inspection.md` reads `cleared` and names that commit; where the work item's `routing.md` sends the work to a pull request, the chain is `running` while the pull request stage runs on such a commit, `rested` once it ended well, and `stopped` where it failed. No state says whether an inspection holds, since a commit after the run can lapse it while the chain rests: `protocol-work-item.ts#WorkItem.inspection` says that, read from the branch's head. */
  state: "running" | "parked" | "stopped" | "rested";
  /** Where the chain stands, as a sentence the window shows as it is. */
  says: string;
  /** The stages, the oldest first: the newest of them, as many as the daemon keeps (`CHAIN_STAGES_KEPT` of `src/daemon/chain/store.ts`). */
  stages: ChainStage[];
  /** When the chain took its `state`, by the daemon's clock. A chain stops at times no stage ended at: where a start is refused after the answers, and where the read of the records between two stages fails. */
  since: number;
  /** Set by the chain's rest `rested` at the end of its route: at the step `reviewed`, and at the step `cleared` once its pull request stage, where one is owed, ended well. A start of a run takes it away, and so does a wait that refused a start Owlery made again by itself, and a stop with no run after the rest keeps it. Absent after every other rest, such as after the judgment of the route with nothing built, after a frame, or while another work item of its request holds it, and on a chain an earlier build stored. It is read on a `rested` chain alone: only such a chain that holds it starts again after a commit of the person's change of its route made outside the chain's run. */
  atEnd?: true;
  /** Set by the chain's rest `rested` on a hold, and names it. `request`: before a build, a round, a fix pass, the gate, the inspection or the pull request stage, another work item of its request held an open question of its batch or no batch yet, or that wait refused a start Owlery made again by itself, or a person's press on a chain that stopped (`daemon/chain-restart.ts#restartStopped`); once no work item of the request is framing and no question of its batch stands open, the daemon starts each such chain of the request, as it starts each `parked` one whose record holds no open question (`daemon-chain-start.ts#ChainStartSubject.startRequest`). A chain of either kind whose work item nothing runs in at that turn, as while its folder is gone, rests with this value until a later turn starts it. `prerequisites`: before a build, the plan's `build-after:` block named an issue whose work is not in the base, neither by the merged pull request of a work item of it nor by a commit that closes it on GitHub (`prerequisite-hold.ts`); once no issue the block names holds the build, as after the work of each is in the base or after a person took the others out of the block (`daemon-wait-word.ts#WaitWordSubject`), the daemon starts the chain (`daemon-prerequisites.ts#PrerequisitesSubject`). `usage`: before a stage that runs a session, a window of the account the session would run under had used the share the person's threshold names, or the agent had named its limit reached, and the window's reset time had not passed (`daemon/usage-hold.ts#usageHold`), or the stage before it ended at that account's usage limit (`ChainStage.reached`). The rest's sentence names what holds it, and the daemon writes it again as that moves. A start of a run takes it away, and so does a person's stop of a chain that rests on `request` or `prerequisites` (`stopWaiting`). It is read on a `rested` chain alone. A daemon of an earlier build sends no such field, and drops `prerequisites` and `usage` at its load. */
  waits?: "request" | "prerequisites" | "usage";
  /** Set with `waits: "usage"` alone: the daemon's clock at which every value that holds the chain has reset, the latest of their reset times. A start of a run takes it away. A daemon of an earlier build sends no such field, and drops it at its load. */
  resumesAt?: number;
  /** Set with `waits: "prerequisites"` alone: each issue of the plan's `build-after:` block that holds the build, in the block's order, with what the wait says of it (`daemon/prerequisite-hold.ts#prerequisiteHold`). The daemon writes it wherever it writes that rest's sentence. The issues a client may take out of the block with `startBuildWithout` are these. A start of a run and a stop take it away. A daemon of an earlier build sends no such field, and drops it at its load. */
  waitsFor?: WaitedIssue[];
  /** Set on a chain a person stopped while it waited (`stopWaiting`), so the notice of a chain that stopped is not sent for the person's own press (`notices.ts#chainNotifications`). A start of a run and a rest take it away. A daemon of an earlier build sends no such field, and drops it at its load. */
  stoppedByPerson?: true;
}

/** What a work item's records say of its chain, as the daemon last read them in its worktree, committed or not, but for `framed` and `verdict`, in the copy the store of an archive that removed its folder holds, or, where its folder is gone and no such store gives anything, as after a person removed it by hand, at a commit of its branch. */
export interface Recorded {
  /** Whether the commit the daemon last read as the branch's head holds `frame/design.md` in the work item's directory (`daemon/chain/standing.ts#frameAt`). False where the daemon found no such directory for that read. For an archived work item, until the daemon has read the branch and where git failed at that read, whether the work item's records hold the file, as a plain file, committed or not. */
  framed: boolean;
  /** How many round records the directory holds. */
  rounds: number;
  /** The commit the last run block of the gate's record names, or null. */
  gate: string | null;
  /** The last verdict block of the inspection the branch's head holds, or of an archived work item's records: the verdict's word, the commit it names, and the reason or the question, 2,000 characters of it at most. Null where there is none, and until the daemon has read the branch. An inspection that no commit holds gives none. */
  verdict: { is: "cleared" | "withheld" | "undecided"; commit: string; says: string | null } | null;
}

/** Another work item's commit that a work item's branch took before its base held it, as the daemon read it at the branch's head (`commit-reads.ts#takenWork`). */
export interface TakenWork {
  /** The commit of the branch's first-parent line that took it: the merge whose other side brought it, or the commit itself where it stands on that line. Whole. */
  at: string;
  /** The taken commit, the oldest of them: no merge, committed by its author, with a trailer that names another work item. Whole. */
  commit: string;
  /** The work item its `IADD-Routing:`, `AICD-Routing:` or `Seal-Routing:` trailer names. */
  workItem: string;
  /** What the line says of it, as the window shows it (`chain/standing.ts#takenWorkSays`). */
  says: string;
}

/** The inspection the branch's head commit holds, as the daemon read it from git and the committed records. */
export interface Inspection {
  /** `cleared` where the inspection holds at the head. `lapsed` where the head holds an inspection that a later commit or the base lapsed. */
  state: "cleared" | "lapsed";
  /** The cleared commit: the commit the newest verdict block's `target:` names, whole as git names it, or as the block writes it where the repository holds no commit of that name. */
  commit: string;
  /** Why the inspection lapsed, as a sentence the window shows as it is, 2,000 characters of it at most. Null where it holds. */
  why: string | null;
}
