// layer: process
// Who uses a source on GitHub (`src/daemon/shared-users.ts`): the reader of
// the hits `gh search code` prints, called with text shaped as the frame's
// probe printed it, which counts a hit where its path is a workflow's or a
// module's file, its repository is not the source's, and a fragment holds
// the source's address between double quotes; and the call on a stand-in for
// `gh` that notes its arguments (acceptance row 5 and *Scope* item 18 of #793's frame).
// No case reaches GitHub.
import { afterEach, describe, expect, it } from "vitest";
import { HITS_READ, HIT_FIELDS, countUsers, usersOf } from "../src/daemon/shared-users";
import { githubStandIn } from "./github-stand-in";
import { temporaryRepository } from "./repositories";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const SOURCE = "https://github.com/someone/flows";
const W = "agentory/workflows/review.json";
const M = "agentory/inspectors/strict.json";

/** One hit as `gh search code --json path,repository,textMatches` prints it: its path, its repository's `nameWithOwner`, and one fragment of text with the matches the legacy engine named in it. */
function hit(path: string, repository: string, fragment: string) {
  return {
    path,
    repository: { id: "R_1", isFork: false, isPrivate: false, nameWithOwner: repository, url: `https://github.com/${repository}` },
    textMatches: [{ fragment, matches: [{ indices: [0, 6], text: "https:" }], property: "content", type: "FileContent" }],
  };
}

/** A fragment of a copy's file that names its source at `address`. */
const naming = (address: string) => `  "inspector": "strict",\n  "source": {\n    "repository": "${address}",\n    "commit": "0123456789012345678901234567890123456789"\n  }`;

describe("the reading of the hits", () => {
  it("counts a copy for its file and names its repository, once for each file, the files in the order of their paths, and leaves out the source's own file, a source whose address starts with the same text, another path, and a fragment without the address between double quotes", () => {
    const hits = [
      hit(W, "team/one", naming(SOURCE)),
      hit(W, "someone/flows", naming(SOURCE)),
      hit(W, "Someone/Flows", naming(SOURCE)),
      hit(W, "team/two", naming(`${SOURCE}-two`)),
      hit("agentory/workflows/review.md", "team/three", naming(SOURCE)),
      hit("other/agentory/workflows/review.json", "team/four", naming(SOURCE)),
      hit("agentory/workflows/Review.json", "team/five", naming(SOURCE)),
      hit(W, "team/six", `see ${SOURCE} for the source`),
      hit(M, "team/one", naming(SOURCE)),
      hit(W, "team/one", naming(SOURCE)),
      hit(M, "team/seven", naming(SOURCE)),
    ];
    expect(usersOf(JSON.stringify(hits), SOURCE)).toEqual([
      { file: M, repositories: ["team/one", "team/seven"] },
      { file: W, repositories: ["team/one"] },
    ]);
    expect(usersOf("[]", SOURCE)).toEqual([]);
    expect(usersOf(JSON.stringify([{ path: W }, { path: W, repository: {}, textMatches: [{ fragment: naming(SOURCE) }] }, "x"]), SOURCE)).toEqual([]);
    expect(() => usersOf("To get started with GitHub CLI", SOURCE)).toThrow("gh search code printed no list Owlery reads");
  });

  it("counts a hit where any of its fragments holds the address", () => {
    const two = { ...hit(W, "team/one", "no address here"), textMatches: [{ fragment: "no address here" }, { fragment: naming(SOURCE) }] };
    expect(usersOf(JSON.stringify([two]), SOURCE)).toEqual([{ file: W, repositories: ["team/one"] }]);
  });
});

describe("the call of gh search code", () => {
  /** A temporary repository and a stand-in `gh` in it. */
  function standing() {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    return githubStandIn(made.base, made.repo);
  }

  it("asks GitHub's search of code once for the source's address between double quotes in JSON files, the bound of hits at most, and says the hits filled the bound where they did", async () => {
    const gh = standing();
    gh.answer("search code", { out: JSON.stringify([hit(W, "team/one", naming(SOURCE))]) });
    expect(await countUsers(gh.cli(), SOURCE)).toEqual({ users: [{ file: W, repositories: ["team/one"] }], cut: false });
    expect(gh.calls()).toEqual([`search code --extension json --limit ${String(HITS_READ)} --json ${HIT_FIELDS} -- "${SOURCE}"`]);
    gh.answer("search code", { out: JSON.stringify(Array.from({ length: HITS_READ }, (_, at) => hit(W, `team/r${String(at)}`, naming(SOURCE)))) });
    const full = await countUsers(gh.cli(), SOURCE);
    expect(full.cut).toBe(true);
    expect(full.users[0]?.repositories).toHaveLength(HITS_READ);
  });

  it("refuses a source on another host or at a file address before gh runs, saying who uses it is counted on GitHub alone", async () => {
    const gh = standing();
    await expect(countUsers(gh.cli(), "https://gitlab.com/someone/flows")).rejects.toThrow("`https://gitlab.com/someone/flows` is no address on GitHub, and who uses a source is counted on GitHub alone");
    await expect(countUsers(gh.cli(), "file:///tmp/flows")).rejects.toThrow("is no address on GitHub");
    expect(gh.calls()).toEqual([]);
  });
});
