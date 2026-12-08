// layer: process
// The chain command's `ask`, which the bundle's hook on `AskUserQuestion`
// runs (`src/daemon/chain-command-own-ends.ts`). Each case calls it in a
// temporary repository, in the case's own process, with the hook's event on
// its input. No case starts an agent or reaches a remote. The cases of
// `run`, the other subcommand of that module, stand in `heavy-run.test.ts`
// against a daemon and in `heavy-run-command.test.ts` where none answers.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NO_DEFAULT } from "../src/daemon/chain-command-own-ends";
import { head, status, write } from "./chain-work-item";
import { BRANCH, commandOn, commandWorld } from "./chain-command-run";
import { DIRECTORY, cleanups, read, routesKept } from "./chain-command-cases";
import { sharedWorld } from "./worlds";
import { git } from "./repositories";

/** The repository on `BRANCH` every case starts from, built once for a run and shared by its files (`worlds.ts#sharedWorld`), whose broad gate is `true`. A case that names a gate of its own builds its repository. */
const greetWork = sharedWorld("chain-command-run.ts", commandWorld);
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The JSON a `PreToolUse` hook's command is handed on its input for an `AskUserQuestion` call that asks these questions. */
const asked = (...questions: string[]): string =>
  JSON.stringify({ hook_event_name: "PreToolUse", tool_name: "AskUserQuestion", tool_input: { questions: questions.map((question) => ({ question, header: "Choice", options: [{ label: "One", description: "The first." }, { label: "Other", description: "The second." }], multiSelect: false })) } });

/** How `ask` ends where it lets the call through. */
const LET_THROUGH = { code: 0, out: "", err: "" };

describe("the chain command", () => {
  it("refuses an `AskUserQuestion` call where the work item's routing answers `Automation` `yes`, with exit code 2 and the reason on its error output, lets a call through where one of its questions opens with `No default can be taken: ` and a reason, and decides nothing on an input it cannot read", async () => {
    const on = await commandOn(cleanups, { world: greetWork });
    await on.said(["start", "--automation", "yes"]);
    const before = head(on.repo);
    const refused = {
      code: 2,
      out: "",
      err: `${DIRECTORY}/routing.md answers \`Automation\` \`yes\`, so this run does not stop for a question. Go on with the question's default, and write the question with that default as a row of ${DIRECTORY}/frame/questions.md. Where no default can be taken, ask again with the question opening \`${NO_DEFAULT}\` and the reason after those words.\n`,
    };
    expect(await on.run(["ask"], {}, asked("Which base does the round read the branch against?"))).toEqual(refused);
    expect(await on.run(["ask"], {}, asked("Which base?", "Which model judges?"))).toEqual(refused);
    // The form: one question of the call that opens with the words and gives a reason.
    expect(NO_DEFAULT).toBe("No default can be taken: ");
    expect(await on.run(["ask"], {}, asked("Which base?", `${NO_DEFAULT}a push needs the person's approval, and no document gives it. May the branch be pushed?`))).toEqual(LET_THROUGH);
    // The words with no reason after them, and the words after the question's opening, are not the form.
    expect(await on.run(["ask"], {}, asked(`${NO_DEFAULT} `))).toEqual(refused);
    expect(await on.run(["ask"], {}, asked(`May the branch be pushed? ${NO_DEFAULT}a push needs the person's approval.`))).toEqual(refused);
    // An input that is no event of the call is named as not read, with a code that refuses nothing.
    for (const input of ["", "not JSON", JSON.stringify({ tool_name: "AskUserQuestion", tool_input: { questions: "Which base?" } }), JSON.stringify({ tool_input: { questions: [{ header: "Choice" }] } })]) {
      expect(await on.run(["ask"], {}, input), input).toEqual({ code: 1, out: "", err: "The input of `ask` is not the event of an `AskUserQuestion` call, a JSON object whose `tool_input.questions` holds each question's text, so `ask` decides nothing on it.\n" });
    }
    expect(head(on.repo)).toBe(before);
    expect(status(on.repo)).toEqual([]);
  });

  it("lets an `AskUserQuestion` call through where no directory names the branch, where the routing holds no `Automation` row, where the row reads `no`, where two directories name the branch, where the worktree's HEAD names no branch, and outside every worktree", async () => {
    const question = asked("Which base does the round read the branch against?");
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    await on.said(["start"]);
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);

    const no = await commandOn(cleanups, { world: greetWork });
    await no.said(["start", "--automation", "no"]);
    expect(await no.run(["ask"], {}, question)).toEqual(LET_THROUGH);

    const yes = await commandOn(cleanups, { world: greetWork });
    await yes.said(["start", "--automation", "yes"]);
    expect((await yes.run(["ask"], {}, question)).code).toBe(2);
    expect(await yes.run(["ask"], {}, question, yes.folder)).toEqual(LET_THROUGH);
    git(yes.repo, "checkout", "--quiet", "--detach");
    expect(await yes.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    git(yes.repo, "checkout", "--quiet", BRANCH);
    write(yes.repo, "agentory/threads/2-twin/routing.md", read(join(yes.repo, DIRECTORY, "routing.md")));
    expect(await yes.run(["ask"], {}, question)).toEqual(LET_THROUGH);
  });

  it("refuses an `AskUserQuestion` call before `start` where the person left the route to the orchestrator, in the daemon's store or in `OWLERY_ROUTE`, in a worktree on its branch or one whose HEAD names no branch, saying where the question's row goes once the directory stands, and lets through a call that opens with `No default can be taken: `, and every call under another route, under none and with no daemon (scenario 8)", async () => {
    const question = asked("Which file holds the greeting?");
    const refused = {
      code: 2,
      out: "",
      err: "The person left this work item's route to the orchestrator, so this run does not stop for a question. Go on with the question's default, and once `start` has made the work item's directory, write the question with that default as a row of its frame/questions.md. Where no default can be taken, ask again with the question opening `No default can be taken: ` and the reason after those words.\n",
    };
    const on = await commandOn(cleanups, { world: greetWork });
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    const { keeper } = await routesKept(on);
    expect(await on.run(["ask"], {}, question)).toEqual(LET_THROUGH);
    keeper.stored = { route: "left", destination: "pull-request", answered: "2026-11-29", in: "pane" };
    expect(await on.run(["ask"], {}, question)).toEqual(refused);
    expect(await on.run(["ask"], {}, asked(`${NO_DEFAULT}the person alone names the greeting.`))).toEqual(LET_THROUGH);
    git(on.repo, "checkout", "--quiet", "--detach");
    expect(await on.run(["ask"], {}, question)).toEqual(refused);
    git(on.repo, "checkout", "--quiet", BRANCH);
    for (const route of ["whole", "inspection"] as const) {
      keeper.stored = { route, destination: "pull-request", answered: "2026-11-29", in: "pane" };
      expect(await on.run(["ask"], {}, question), route).toEqual(LET_THROUGH);
    }
    keeper.stored = null;
    expect(await on.run(["ask"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' }, question)).toEqual(refused);
    expect(await on.run(["ask"], { OWLERY_ROUTE: '{"route":"review","destination":"stop","answered":"2026-11-29"}' }, question)).toEqual(LET_THROUGH);
    // Once a routing names the branch, its `Automation` row decides, as before.
    await on.said(["start"], { OWLERY_ROUTE: '{"route":"left","destination":"stop","answered":"2026-11-29"}' });
    expect((await on.run(["ask"], {}, question)).err).toContain(`${DIRECTORY}/routing.md answers \`Automation\` \`yes\``);
  });
});
