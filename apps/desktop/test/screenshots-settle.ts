// The views of the screenshot run that show the dialog of the scene
// repository's settle (issue #139), with a directory the commit removes, one it
// keeps for an open question, a reversed decision, a step that files an
// issue, which "Mark taken" ends (issue #2023), a decision whose reversal the
// fix pass did not carry out, whose row offers both presses (issue #2048), and
// an open phase of its plan, and one it keeps for a closing memo that does not read, whose row says what
// ends it, the dialog that carries the first decision to an issue, with its draft,
// the same dialog for the open phase, and the dialog that takes the answer to
// that question, with words typed, apart from
// ./screenshots-views.ts, which stands near its limit of lines. Each view
// commits the three directories to the scene repository's `main`, opens the
// settle's dialog from the repository's menu and waits until it has read the
// plan, and those of a carry press the row's "Carry to an issue…" and wait for the
// draft, whose repository the stand-in for `gh` answers for the remote `origin`
// the view adds and its leave removes, and the last presses the question's
// "Answer…" and types the person's own words. Nothing is pressed that makes a commit
// or reaches GitHub, and each leave closes the dialogs and takes the view's
// commit back, so every other view draws the branch as the scene made it.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { CLOSING_MEMO_FILE } from "../src/daemon/closing-memo";
import { RECORD_FILE } from "../src/daemon/decision-record";
import { FILES_OUTSIDE_OPENS } from "../src/shared/finding-step";
import { returnedGrounds } from "../src/shared/returned-step";
import { app, made } from "./screenshots-app";
import { pressRefresh } from "./refresh-press";
import { OWN_ORIGIN } from "./screenshots-scene";
import { git } from "./repositories";

/** The views this file draws. */
type SettleView = "settle" | "carry" | "carry-phases" | "answer";

const F = "```";
/** The directory of a released work item no row keeps, which the commit removes, and the one it keeps, whose question is open, whose decision a person reversed, whose step is left, whose other reversal the fix pass did not carry out and whose plan leaves a phase open. */
const SETTLED = "agentory/threads/1781000000-export-the-ledger";
const KEPT = "agentory/threads/1781000100-group-the-history-by-week";
/** The directory it keeps for a closing memo of the form before the blocks, which no press ends. */
const UNREAD = "agentory/threads/1781000200-name-the-export-by-its-month";
const SUBJECT = "chore: the records of the released work items";
const FILES: Record<string, string> = {
  [`${SETTLED}/routing.md`]: ["# Routing: 1781000000-export-the-ledger", "", "| Axis | Answer |", "|---|---|", "| Review | through the review chain |", "| Branch | feat/export-the-ledger |", ""].join("\n"),
  [`${SETTLED}/${RECORD_FILE}`]: ["# Decisions and questions", "", `${F}aicd`, "decision: 1 scope", "decided: The ledger exports as CSV alone.", "grounds: No reader asked for another format.", "state: decided", F, ""].join("\n"),
  [`${KEPT}/${RECORD_FILE}`]: ["# Decisions and questions", "", `${F}aicd`, "question: 1", "asks: Does a week start on Monday or on Sunday?", "grounds: The issue names neither.", "option: `On Monday` The week matches the usage panel's.", "option: `On Sunday` The week matches the system calendar's.", "default: `On Monday`", "state: open", F, "", `${F}aicd`, "decision: 2 scope", "decided: The history groups by the week of a session's start.", "grounds: The ledger already keeps the start of each session.", "state: reversed", "reversal: Group by the week a session ended, as the usage panel does.", F, "", `${F}aicd`, "step: 3", `does: ${FILES_OUTSIDE_OPENS}The history keeps a session of a removed account.`, "how: Remove an account, then open the history.", "grounds: Owlery sorted it to an issue.", "by: proofer", "state: left", F, "", `${F}aicd`, "decision: 4 default", "decided: The commits carry no signature.", "grounds: The repository asks for none.", "state: returned", "reversal: Sign them with my key.", "answer: This session holds no key of yours.", F, "", `${F}aicd`, "step: 5", "does: Say what becomes of your reversal of decision 4, which was not carried out.", "how: Press \"Reverse\" on the decision, or \"Mark taken\" on this step.", `grounds: ${returnedGrounds(4, "This session holds no key of yours.")}`, "by: owlery", "state: left", F, ""].join("\n"),
  [`${KEPT}/frame/plan.md`]: ["# Plan", "", "## Phases", "", "| Phase | Delivers | Verified by | Status |", "|---|---|---|---|", "| 1 | The history groups by the week | The suites | `831c70062` |", "| 2 | Each week says what it cost | The suites | |", ""].join("\n"),
  [`${UNREAD}/${CLOSING_MEMO_FILE}`]: ["# Closing memo: 1781000200-name-the-export-by-its-month", "", "## Not verified", "", "| Item | Who must answer |", "|---|---|", "| closed The screenshot run | seen |", ""].join("\n"),
};

/** Closes the settle's dialog, and takes the view's commit back, which no other view draws. */
async function leaveSettle(): Promise<void> {
  await app.click("#settle-close");
  await app.until(`!document.getElementById("settle-dialog").open`, "the dialog of the settle closed");
  if (git(made.repo, "log", "-1", "--format=%s").trim() === SUBJECT) git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
  // The inbox behind the next view's dialog counts the branch without the commit.
  await pressRefresh(app);
}

/** The ways to the front and back of the views. `inbox` is the view that puts the inbox in front, which ./screenshots-views.ts passes in. */
export function settleViews(inbox: () => Promise<void>): { show: Record<SettleView, () => Promise<void>>; leave: Partial<Record<SettleView, () => Promise<void>>> } {
  const settle = async (): Promise<void> => {
    for (const [path, text] of Object.entries(FILES)) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", ...Object.keys(FILES));
    git(made.repo, "commit", "--quiet", "-m", SUBJECT);
    await inbox();
    // The inbox behind the dialog counts the commit, once the daemon read git again.
    await pressRefresh(app);
    // The list of work items is scrolled to its top, since a row that stands under the repository's menu takes its press.
    await app.evaluate(`document.getElementById("repositories").scrollTop = 0`);
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('[role="menu"]')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('[role="menu"] [role="menuitem"]')].find((item) => item.textContent === "Settle the records…").click()`);
    await app.until(`document.getElementById("settle-dialog").open && !document.getElementById("settle-submit").disabled && [...document.querySelectorAll("#settle-parts .path")].map((path) => path.textContent).join() === ${JSON.stringify(`${SETTLED},${KEPT},${UNREAD}`)}`, "the dialog of the settle with the directory it removes and the two it keeps");
  };
  /** Opens the dialog of a carry from the row whose press the selector finds. */
  const carryFrom = async (press: string): Promise<void> => {
    await settle();
    git(made.repo, "remote", "add", "origin", OWN_ORIGIN);
    await app.click(`#settle-parts button${press}`);
    await app.until(`document.getElementById("carry-dialog").open && !document.getElementById("carry-submit").disabled`, "the dialog of the carry with its draft");
  };
  const leaveCarry = async (): Promise<void> => {
    await app.click("#carry-cancel");
    git(made.repo, "remote", "remove", "origin");
    await app.until(`document.getElementById("settle-dialog").open`, "the dialog of the settle, which stands again once the carry's closed");
    await leaveSettle();
  };
  return {
    show: {
      settle,
      carry: () => carryFrom("[data-decision]"),
      "carry-phases": () => carryFrom('[data-carries="plan"]'),
      answer: async () => {
        await settle();
        await app.click("#settle-parts button[data-answers]");
        await app.until(`document.getElementById("answer-dialog").open`, "the dialog of the answer to the question");
        // The window keeps what an earlier shot typed for the row, which this one writes over.
        await app.click("#answer-words");
        await app.evaluate(`document.getElementById("answer-words").select()`);
        await app.type("#answer-words", "On the day the person's system calendar starts its week.");
        await app.until(`!document.getElementById("answer-submit").disabled`, "the press that sends the answer");
      },
    },
    leave: {
      settle: leaveSettle,
      carry: leaveCarry,
      "carry-phases": leaveCarry,
      answer: async () => {
        await app.click("#answer-cancel");
        await app.until(`document.getElementById("settle-dialog").open`, "the dialog of the settle, which stands again once the answer's closed");
        await leaveSettle();
      },
    },
  };
}
