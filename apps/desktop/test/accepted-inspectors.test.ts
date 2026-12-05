// layer: process
// Which inspector modules a repository accepts, in Owlery's chain
// (`src/daemon/accepted-inspectors.ts`): the key `Accepted inspectors` of the
// records root's `config.json`, read by the daemon's reader to the same
// answer as the pull request check's for each input of
// `./accepted-inspectors-cases.ts`, the sentence a step is refused with, and
// the read of the list as the base holds it and never at the branch's head.
// The note of a listed entry of a shared workflow's source whose module the
// list leaves out, and the read of the list at a checkout's commit, are
// #793's. The cases of the reader, the sentence and the note call them with
// their input, and the cases of the reads read a repository's commits with
// git.
import { afterEach, describe, expect, it } from "vitest";
import { ACCEPTED_KEY, acceptedAt, acceptedInspectors, acceptedNote, acceptedRefusal, refusalSays } from "../src/daemon/accepted-inspectors";
import { LIST_INPUTS, configWith } from "./accepted-inspectors-cases";
import { commitNamed } from "../src/daemon/commit-reads";
import { type Cleanups, commitAll, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository whose `main` holds a `config.json` that names the Owl Chain alone, and a branch `work` whose own commit adds `m`. */
const listWorld = world(() => {
  const made = temporaryRepository();
  write(made.repo, "agentory/config.json", configWith({ [ACCEPTED_KEY]: ["owl-chain"] }));
  commitAll(made.repo, "chore: accept the Owl Chain alone");
  git(made.repo, "checkout", "--quiet", "-b", "work");
  write(made.repo, "agentory/config.json", configWith({ [ACCEPTED_KEY]: ["owl-chain", "m"] }));
  commitAll(made.repo, "chore: accept m on the branch");
  return { base: made.base, repo: made.repo };
});

describe("the list of accepted inspectors in Owlery's chain", () => {
  it("reads each input to the answer the pull request check's reader gives: the names in their order each once, no list, or which case of a list that does not read it is, each named with the file and the key (acceptance rows 1, 2, 6 and 14 of #352, H1)", () => {
    const read = LIST_INPUTS.map(({ text }) => acceptedInspectors(text));
    expect(read.map((answer) => ({ names: answer.is === "listed" ? answer.names : null, unread: answer.is === "unread" ? answer.unread : null }))).toEqual(LIST_INPUTS.map(({ names, unread }) => ({ names, unread })));
    for (const answer of read) if (answer.is === "unread") expect(answer.says).toMatch(/`(agentory\/config\.json|Accepted inspectors)`.*`(agentory\/config\.json|Accepted inspectors)`/u);
    expect(read.filter((answer) => answer.is === "unset").length).toBe(LIST_INPUTS.filter(({ names, unread }) => names === null && unread === null).length);
    // A key of the same name inside another key's object is not the list's, and writes it no second time.
    expect(acceptedInspectors(`{ "Other": { "${ACCEPTED_KEY}": 1 }, "${ACCEPTED_KEY}": ["m"] }`)).toEqual({ is: "listed", names: ["m"] });
  });

  it("refuses a module the list leaves out, naming the module, the key, the file, the base it was read at and the names it accepts; refuses every module under a list that does not read, naming why; and refuses none where no list stands or the list names it (acceptance rows 1 to 4 and 6 of #352, H3 and H5)", () => {
    const at = "main at 1a2b3c4";
    expect(refusalSays({ is: "unset" }, "m", at)).toBeNull();
    expect(refusalSays({ is: "listed", names: ["owl-chain", "m"] }, "m", at)).toBeNull();
    expect(refusalSays({ is: "listed", names: ["owl-chain"] }, "m", at)).toBe("The inspector module m the work item's workflow names is not on the list `Accepted inspectors` of agentory/config.json, as main at 1a2b3c4 holds it, which accepts owl-chain. Owlery starts no stage of the work item until the list on the base names m, or the workflow names a module the list accepts.");
    expect(refusalSays({ is: "listed", names: ["m"] }, "owl-chain", at)).toContain("The inspector module owl-chain the work item's workflow names is not on the list");
    expect(refusalSays({ is: "listed", names: [] }, "owl-chain", at)).toContain("as main at 1a2b3c4 holds it, which accepts no module.");
    const unread = acceptedInspectors(configWith({ [ACCEPTED_KEY]: "m" }));
    expect(refusalSays(unread, "owl-chain", at)).toBe("The list of accepted inspectors does not read as main at 1a2b3c4 holds it: `Accepted inspectors` of `agentory/config.json` holds a JSON string, and its value is an array of module names. Owlery starts no stage of this repository's work items until the list on the base reads.");
  });

  it("notes on a listed entry that the list leaves its module out, `owl-chain` among them, or that the list does not read with its sentence, and notes nothing where no list stands, where it names the module, or where the entry's module does not read (acceptance row 6 of #793)", () => {
    expect(acceptedNote({ is: "unset" }, "m")).toBeNull();
    expect(acceptedNote({ is: "listed", names: ["owl-chain", "m"] }, "m")).toBeNull();
    expect(acceptedNote({ is: "listed", names: ["m"] }, "owl-chain")).toEqual({ is: "left-out", module: "owl-chain" });
    expect(acceptedNote({ is: "listed", names: [] }, "m")).toEqual({ is: "left-out", module: "m" });
    expect(acceptedNote({ is: "listed", names: ["owl-chain"] }, null)).toBeNull();
    expect(acceptedNote({ is: "listed", names: ["m"] }, null)).toBeNull();
    const unread = acceptedInspectors(configWith({ [ACCEPTED_KEY]: "m" }));
    expect(acceptedNote(unread, "m")).toEqual({ is: "unread", says: unread.is === "unread" ? unread.says : "" });
    expect(acceptedNote(unread, null)).toEqual(acceptedNote(unread, "m"));
  });

  it("reads the list a commit of a checkout holds, and none for a checkout with no commit (acceptance row 6 of #793)", async () => {
    const { repo } = await listWorld.copy(cleanups);
    expect(await acceptedAt(repo, git(repo, "rev-parse", "main").trim())).toEqual({ is: "listed", names: ["owl-chain"] });
    expect(await acceptedAt(repo, git(repo, "rev-parse", "work").trim())).toEqual({ is: "listed", names: ["owl-chain", "m"] });
    expect(await acceptedAt(repo, git(repo, "rev-parse", "main~1").trim())).toEqual({ is: "unset" });
    expect(await acceptedAt(repo, null)).toEqual({ is: "unset" });
  });

  it("reads the list as the base holds it and not at the branch's head, names the base by its name and commit, or by its commit where it is named by one, and asks the work item's module only where a list reads (acceptance rows 3 and 7 of #352, H2)", async () => {
    const { repo } = await listWorld.copy(cleanups);
    const onMain = git(repo, "rev-parse", "main").trim();
    const named = (name: string) => commitNamed(repo, name);
    let asked = 0;
    const module = (name: string) => () => {
      asked += 1;
      return Promise.resolve(name);
    };
    expect(await acceptedRefusal(repo, "main", named, module("m"))).toBe(refusalSays({ is: "listed", names: ["owl-chain"] }, "m", `main at ${onMain.slice(0, 7)}`));
    expect(await acceptedRefusal(repo, "work", named, module("m"))).toBeNull();
    expect(await acceptedRefusal(repo, onMain, named, module("m"))).toContain(`as ${onMain.slice(0, 7)} holds it`);
    expect(asked).toBe(3);
    expect(await acceptedRefusal(repo, "main~1", named, module("m"))).toBeNull();
    write(repo, "agentory/config.json", "{\n");
    commitAll(repo, "chore: break the list on the branch");
    git(repo, "branch", "--quiet", "broken");
    expect(await acceptedRefusal(repo, "broken", named, module("m"))).toContain("The list of accepted inspectors does not read as broken at ");
    expect(asked).toBe(3);
    await expect(acceptedRefusal(repo, "gone", named, module("m"))).rejects.toThrow("the base gone names no commit, so the list of accepted inspectors cannot be read");
  });
});
