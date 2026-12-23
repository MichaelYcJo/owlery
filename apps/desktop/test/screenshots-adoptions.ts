// The views of the screenshot run that show the dialog of the scene
// repository's shared workflows (`adoptions`, `adoptions-plan`,
// `adoptions-listed`, `adoptions-search`, `adoptions-counted` and
// `adoptions-mark`), apart from ./screenshots-views.ts, which stands near its
// limit of lines. The scene's source repository stands under the scene's one
// folder (./screenshots-folder.ts) and is made at the first view of the dialog. The views commit to the scene
// repository what the dialog reads, each leave closes the dialog, and the
// leaves take each such commit back, so every other view draws the branch as
// the scene made it.
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { pressRefresh } from "./refresh-press";
import { git } from "./repositories";
import { app, held, made } from "./screenshots-app";
import { askedUntilKept, type Said } from "./screenshots-kept";
import { OWN_MODULE, OWN_ORIGIN, SHARED_COPY_SUBJECT, SHARED_MODULE, SHARED_ON_GITHUB, SHARED_ON_GITHUB_FOLDER, SHARED_WORDS, SHARED_WORKFLOW, sharedSource } from "./screenshots-scene";

/** The views this file draws. */
export type AdoptionView = "adoptions" | "adoptions-plan" | "adoptions-listed" | "adoptions-search" | "adoptions-counted" | "adoptions-mark";

const MENU = `[role="menu"]`;
const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);

/**
 * The ways to the front and back of the views. `inbox` is the view that puts
 * the inbox in front, and `writeAccepted` writes the scene's list of accepted
 * inspectors into its `config.json` and stages it, which
 * ./screenshots-views.ts passes in.
 */
export function adoptionViews(inbox: () => Promise<void>, writeAccepted: () => void): { show: Record<AdoptionView, () => Promise<void>>; leave: Partial<Record<AdoptionView, () => Promise<void>>> } {
  /**
   * The scene's source repository, made at the first view of the dialog of the
   * shared workflows, which every later one reads. It stands under the run's one
   * folder, at a name no run varies, because the dialog prints its `file://`
   * address, and a folder with a random name or under the system's temporary
   * folder would put this machine's own folder name, or a name that differs
   * between two runs, into a committed shot. The run's end removes it with the
   * folder.
   */
  let shared: ReturnType<typeof sharedSource> | undefined;
  /** The title of the copy's entry in that dialog, and the expression that reads the entry of a title in one of its lists. */
  /** An entry's title as the window shows it, the name drawn as code with no backtick shown. */
  const SHARED_COPY_TITLE = `Inspector module ${SHARED_MODULE}`;
  const sharedEntry = (list: string, title: string): string => `[...document.querySelectorAll("#${list} li")].find((item) => item.querySelector(".name").textContent === ${JSON.stringify(title)})`;

  /**
   * Opens the dialog of the scene repository's shared workflows from its
   * menu, once the scene's source repository stands and the repository's
   * branch holds a copy of the source's module adopted at its first commit,
   * which the source has a newer version of. It waits until the dialog has
   * read the copy's source. The leave of the last view of the dialog takes
   * the commit of the copy back.
   *
   * The inbox stands behind the dialog, and its preview counts how far the
   * work item's branch is behind this branch, so a commit here, or one a leave
   * took back, changes what the shot shows. The daemon reads git again for the
   * refresh pressed before the dialog opens, and the window draws that count
   * before the refresh ends.
   */
  const openShared = async (): Promise<void> => {
    shared ??= sharedSource(sharedFolder(), git, (path, text) => {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, text);
    });
    if (git(made.repo, "log", "-1", "--format=%s").trim() !== SHARED_COPY_SUBJECT) {
      for (const [path, text] of Object.entries(shared.copy)) {
        mkdirSync(dirname(join(made.repo, path)), { recursive: true });
        writeFileSync(join(made.repo, path), text);
      }
      git(made.repo, "add", ...Object.keys(shared.copy));
      git(made.repo, "commit", "--quiet", "-m", SHARED_COPY_SUBJECT);
    }
    await inbox();
    await pressRefresh(app);
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('${MENU}')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === "Shared workflows…").click()`);
    await app.until(`document.getElementById("adoptions-dialog").open && ${sharedEntry("adoptions-copies-list", SHARED_COPY_TITLE)}?.querySelector(".why")?.textContent === ${JSON.stringify(`A newer version at ${shared.newer}.`)} && !document.getElementById("adoptions-own-address").hidden`, "the dialog of the shared workflows with the copy's newer version");
  };
  /** The folder of the scene's source repository, under the run's one folder. */
  const sharedFolder = (): string => join(held.folder, "team-flows");
  /** Closes the dialog of the shared workflows, which commits nothing. */
  const closeShared = async (): Promise<void> => {
    await app.click("#adoptions-close");
    await dialogClosed("adoptions-dialog");
  };
  /** Opens the dialog of the scene repository's shared workflows from its menu, as the branch stands, once the inbox behind it counts that branch's commits, and waits until it has read the repository. */
  const openSharedAsItStands = async (): Promise<void> => {
    await inbox();
    await pressRefresh(app);
    await app.click(`#repositories section[data-repository="1"] .repository-menu`);
    await app.until(`document.querySelector('${MENU}')`, "the repository's menu");
    await app.evaluate(`[...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === "Shared workflows…").click()`);
    await app.until(`document.getElementById("adoptions-dialog").open && !document.getElementById("adoptions-own-address").hidden`, "the dialog of the shared workflows");
  };
  /**
   * Presses `button` and gives what the dialog says once the press has its
   * answer. A press takes the answer before it out of the dialog at once, so
   * what the dialog says next is this press's: the sentence of `says` once
   * the page reads `answered`, which holds `kept` where the daemon kept the
   * answer, or the sentence of a refusal that one of `refusals` selects.
   */
  const pressed = async (button: string, answered: string, what: string, says: string, kept: string, refusals: string): Promise<Said> => {
    const refusal = `[...document.querySelectorAll(${JSON.stringify(refusals)})].find((part) => !part.hidden && part.textContent !== "")`;
    await app.click(button);
    await app.until(`${refusal} !== undefined || (${answered})`, what);
    return await app.evaluate<Said>(`(() => { const refusal = ${refusal}; const says = (refusal ?? document.getElementById(${JSON.stringify(says)})).textContent; return { says, refused: refusal !== undefined, kept: refusal === undefined && says.includes(${JSON.stringify(kept)}) }; })()`);
  };
  /** Whether the scene's source at its GitHub address stands: the view of the count makes it at its first appearance, and every later one reads it. */
  let sharedOnGitHubMade = false;
  /** Commits each file to the scene repository's branch, as one commit the view's leave takes back. */
  const commitToScene = (files: Record<string, string>, subject: string): void => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(dirname(join(made.repo, path)), { recursive: true });
      writeFileSync(join(made.repo, path), text);
    }
    git(made.repo, "add", ...Object.keys(files));
    git(made.repo, "commit", "--quiet", "-m", subject);
  };

  return {
    show: {
      adoptions: openShared,
      "adoptions-plan": async () => {
        await openShared();
        await app.evaluate(`${sharedEntry("adoptions-copies-list", SHARED_COPY_TITLE)}.querySelector("button.offer").click()`);
        await app.until(`!document.getElementById("adoptions-plan").hidden && !document.getElementById("adoptions-submit").disabled && document.querySelectorAll("#adoptions-plan-files .removed").length > 0`, "the plan of the copy's update with the lines it removes and adds");
      },
      "adoptions-listed": async () => {
        await openShared();
        await app.evaluate(`(() => { const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(shared?.address ?? "")}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        await app.click("#adoptions-list");
        await app.until(`document.querySelectorAll("#adoptions-listed li").length === 3 && ${sharedEntry("adoptions-listed", `Workflow ${SHARED_WORKFLOW}`)}?.querySelector("button.offer")?.textContent === "Adopt…"`, "the source's listing");
        // The listing stands under the copies, so the dialog scrolls until the line of what it read is at its top.
        await app.evaluate(`document.getElementById("adoptions-read").scrollIntoView({ block: "start" })`);
      },
      "adoptions-search": async () => {
        // The answer the daemon kept, whichever appearance came before it, so every shot says the time GitHub gave it.
        await openSharedAsItStands();
        await app.evaluate(`(() => { const field = document.getElementById("adoptions-words"); field.value = ${JSON.stringify(SHARED_WORDS)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        const found = `document.querySelectorAll("#adoptions-found li").length === 3 && document.getElementById("adoptions-search-says").textContent.startsWith("GitHub's search finds 3 repositories")`;
        await askedUntilKept("the search of GitHub", () => pressed("#adoptions-search", found, "the repositories GitHub's search found", "adoptions-search-says", "GitHub gave this answer at", "#adoptions-search-refused"));
        await app.evaluate(`document.getElementById("adoptions-words-label").scrollIntoView({ block: "start" })`);
      },
      "adoptions-counted": async () => {
        // The scene's source at its GitHub address, listed under a list of accepted inspectors that leaves its module out: the count is the one the daemon kept, so the shot says the time GitHub counted the copies.
        if (!sharedOnGitHubMade) {
          sharedSource(join(made.base, SHARED_ON_GITHUB_FOLDER), git, (path, text) => {
            mkdirSync(dirname(path), { recursive: true });
            writeFileSync(path, text);
          });
          sharedOnGitHubMade = true;
        }
        writeAccepted();
        git(made.repo, "commit", "--quiet", "-m", "chore: name the inspector modules the repository accepts");
        await openSharedAsItStands();
        await app.evaluate(`(() => { const field = document.getElementById("adoptions-address"); field.value = ${JSON.stringify(SHARED_ON_GITHUB)}; field.dispatchEvent(new Event("input", { bubbles: true })); })()`);
        const counted = `document.querySelectorAll("#adoptions-listed li").length === 3 && ${sharedEntry("adoptions-listed", `Workflow ${SHARED_WORKFLOW}`)}?.textContent.includes("In ana-dev/web, kim-lab/api.") && ${sharedEntry("adoptions-listed", `Workflow ${SHARED_WORKFLOW}`)}?.textContent.includes("leaves out the inspector module ${SHARED_MODULE}")`;
        await askedUntilKept("the count of the source's copies on GitHub", () => pressed("#adoptions-list", counted, "the source's listing with each file's count and the note of the module the list leaves out", "adoptions-read", "GitHub counted these copies at", "#adoptions-refused, #adoptions-listed .failed"));
        await app.evaluate(`document.getElementById("adoptions-read").scrollIntoView({ block: "start" })`);
      },
      "adoptions-mark": async () => {
        // The repository at a GitHub address with a module of its own, whose topics the stand-in for gh reads as none, so the dialog offers the mark; the press shows what the setting does, and nothing is set.
        git(made.repo, "remote", "add", "origin", OWN_ORIGIN);
        commitToScene(OWN_MODULE, "feat: an inspector module of our own");
        await openSharedAsItStands();
        await app.until(`!document.getElementById("adoptions-mark-offer").hidden`, "the offer of the mark");
        await app.click("#adoptions-mark-offer");
        await app.until(`!document.getElementById("adoptions-mark-confirm").hidden`, "what the setting of the mark does");
        await app.evaluate(`document.getElementById("adoptions-own-head").scrollIntoView({ block: "start" })`);
      },
    },
    leave: {
      adoptions: closeShared,
      "adoptions-plan": closeShared,
      "adoptions-listed": async () => {
        // The commit of the copy is taken back, so the next appearance's first view of the dialog makes it again and every other view draws the branch as before.
        await closeShared();
        if (git(made.repo, "log", "-1", "--format=%s").trim() === SHARED_COPY_SUBJECT) git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
      },
      "adoptions-search": closeShared,
      "adoptions-counted": async () => {
        // The list of accepted inspectors is taken back with its commit.
        await closeShared();
        git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
      },
      "adoptions-mark": async () => {
        // The module of the repository's own is taken back with its commit, and so is its remote `origin`, which no other view draws.
        await closeShared();
        git(made.repo, "reset", "--quiet", "--keep", "HEAD~1");
        git(made.repo, "remote", "remove", "origin");
        await pressRefresh(app);
      },
    },
  };
}
