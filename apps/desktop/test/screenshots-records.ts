// The view of the screenshot run that shows the dialog of the records place
// a repository whose records stand in the earlier form opens at its
// registration, with the move of its records (issue #1601, `frame/design.md`
// *Scope* item 4), apart from ./screenshots-views.ts, which stands near its
// limit of lines. The view makes a second repository under the scene's
// folder, with a record whose path is wider than the dialog, registers it
// from the "New work item" form as a person does, and waits until the
// dialog has drawn the plan with each path whole. Nothing is pressed that
// makes the commit. The leave closes the dialog and removes the repository
// from the app, and waits until the sidebar lists the scene's one repository
// again, so every later view draws the scene as it stood.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { app, held, listed } from "./screenshots-app";
import { git, temporaryRepository } from "./repositories";

/** The view this file draws. */
type RecordsView = "records-earlier";

/** The record of a work item in the earlier form whose name holds no hyphen, so the path runs past the dialog's width and wraps only where the dialog breaks it. */
const WIDE = "seal/threads/1781000200-group-the-history-by-week/trail/notes/theledgerexportedasonefileforeachweekwitheveryrowthemonthholdsandthetotalsthatclosethemonthatitsendinthecurrencytheledgerkeeps.md";
const FILES: Record<string, string> = {
  "seal/README.md": "# What AgenticSeal maintains in seal/\n",
  "seal/config.json": `${JSON.stringify({ "Broad gate": "make check" })}\n`,
  [WIDE]: "A note of the round.\n",
  ".github/workflows/owlery-seal.yml": "name: seal\n",
};
/** The sentence the dialog says of the wide record. */
const WIDE_SAYS = `\`${WIDE}\` moves to \`agentory/${WIDE.slice("seal/".length)}\` as it stands.`;
/** Each path and each sentence of the dialog, and the dialog itself, whose text runs past its box, by its id or its class and its two widths: none, once the dialog draws each path whole. */
const OVER = `(() => { const dialog = document.getElementById("records-dialog"); return [...dialog.querySelectorAll("#records-files .path"), ...dialog.querySelectorAll(".says:not([hidden])"), dialog].filter((box) => box.scrollWidth > box.clientWidth).map((box) => (box.id || box.className) + " " + box.scrollWidth + " in " + box.clientWidth); })()`;
/** The second repository's id, as its row in the sidebar holds it. */
const SECOND = `[...document.querySelectorAll("#repositories section[data-repository]")].map((section) => Number(section.dataset.repository)).find((id) => id !== 1)`;

/** The second repository's folder, made at the view's first show. The run draws the view once in each appearance, and each show registers the same folder again. */
let earlier: string | undefined;

/** Makes the second repository under the scene's folder, with its records in the earlier form committed, and gives its folder. */
function earlierRepository(): string {
  const repository = temporaryRepository("ledger", join(held.folder, "earlier"));
  for (const [path, text] of Object.entries(FILES)) {
    mkdirSync(dirname(join(repository.repo, path)), { recursive: true });
    writeFileSync(join(repository.repo, path), text);
  }
  git(repository.repo, "add", ...Object.keys(FILES));
  git(repository.repo, "commit", "--quiet", "-m", "chore: the plugin's records");
  return repository.repo;
}

/** The ways to the front and back of the view. `inbox` is the view that puts the inbox in front, which ./screenshots-views.ts passes in. */
export function recordsViews(inbox: () => Promise<void>): { show: Record<RecordsView, () => Promise<void>>; leave: Partial<Record<RecordsView, () => Promise<void>>> } {
  return {
    show: {
      "records-earlier": async () => {
        earlier ??= earlierRepository();
        await inbox();
        // The repository is registered from the form, and the registration's answer opens the dialog with the plan of the move.
        await app.click("#new-work-item");
        await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
        await app.click("#work-item-register-only");
        await app.evaluate(`(() => { const field = document.getElementById("work-item-repo"); field.value = ${JSON.stringify(earlier)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        await app.click("#work-item-create");
        await app.until(`!document.getElementById("work-item-dialog").open`, 'the "New work item" form closed');
        await app.until(`document.getElementById("records-dialog").open && !document.getElementById("records-submit").disabled && document.getElementById("records-submit").textContent === "Move and commit" && [...document.querySelectorAll("#records-files .says")].some((says) => says.textContent === ${JSON.stringify(WIDE_SAYS)}) && ${OVER}.length === 0`, "the dialog of the move of the records from the earlier form, with each path whole and the wide one wrapped");
      },
    },
    leave: {
      "records-earlier": async () => {
        // Not now commits nothing. The repository leaves the app, and the sidebar lists the scene's one repository again.
        await app.click("#records-cancel");
        await app.until(`!document.getElementById("records-dialog").open`, "the dialog of the records place closed");
        const id = await app.evaluate<number | undefined>(SECOND);
        if (id !== undefined) await listed({ type: "removeRepository", requestId: 1601, id, workItems: [], running: { panes: [], headless: [] } });
        await app.until(`document.querySelectorAll("#repositories section[data-repository]").length === 1 && document.querySelector('#repositories section[data-repository="1"]')`, "the sidebar listing the scene's one repository again");
      },
    },
  };
}
