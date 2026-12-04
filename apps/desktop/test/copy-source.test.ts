// layer: logic
// A copy's statement of its source (`src/daemon/copy-source.ts`): the address
// grammar a person gives and a copy states, the owner a GitHub address names,
// the address a repository's own files are adopted by, the key `source` the
// repository's loaders read and refuse, the role bundle's refusal of it, and
// the text of a copy's file. Every case calls the code with its input, and
// none starts a process.
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { addressOf, copyText, isStatedAddress, ownerOf, publishedAddressOf, statedSource } from "../src/daemon/copy-source";
import { repositoryModuleOf, repositoryModules } from "../src/daemon/inspector-repository";
import { WorkflowRefusal, loadWorkflow } from "../src/daemon/workflow";
import { type Held, repositoryWorkflowOf } from "../src/daemon/workflow-repository";
import { OWL_CHAIN_SKELETON as SKELETON } from "../src/shared/protocol-skeletons";
import { BUNDLE } from "./chain-command-run";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

const COMMIT = "0123456789abcdef0123456789abcdef01234567";
const SOURCE = { repository: "https://github.com/someone/flows", commit: COMMIT };
const WORKFLOW = "agentory/workflows/mine.json";
const MODULE = "agentory/inspectors/m.json";

/** The Owl Chain's workflow file as the repository's workflow `mine`, with `more` laid over its top. */
function mine(more: object = {}): string {
  const json = JSON.parse(readFileSync(join(BUNDLE, "workflows", "owl-chain.json"), "utf8")) as Record<string, unknown>;
  return JSON.stringify({ ...json, workflow: "mine", ...more });
}

/** The module `m`, the inspector's stage on sonnet and a record of the bundle's, with `more` laid over its top. */
function moduleM(more: object = {}): string {
  return JSON.stringify({ inspector: "m", checks: [{ name: "broad gate", command: { config: "Broad gate" } }], stage: { role: "inspector", agent: "agents/inspector.md", documents: ["skills/verify/SKILL.md"], provider: "claude", model: "sonnet" }, record: "templates/records/sdd-inspection.md", ...more });
}

/** What a commit holds, as the loaders read it: each plain file with its text. */
const holding = (files: Record<string, string>): Map<string, Held> => new Map(Object.entries(files).map(([path, text]) => [path, { plain: true, bytes: Buffer.byteLength(text), text }]));

const workflowRefused = (key: string, reason: string): string => `The workflow file ${WORKFLOW} is refused at \`${key}\`: ${reason}.`;

const readWorkflow = (text: string) => repositoryWorkflowOf("mine", holding({ [WORKFLOW]: text }), BUNDLE, repositoryModules(holding({ [WORKFLOW]: text })));

describe("the address of a source", () => {
  it("states <owner>/<repo> as GitHub's https address, an https address without the / or .git at its end, and a file address without the / at its end, keeping a folder named .git (row 2)", () => {
    expect(addressOf("someone/flows")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("  some.one/fl_ows-2  ")).toEqual({ address: "https://github.com/some.one/fl_ows-2" });
    expect(addressOf("someone/flows.git")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://github.com/someone/flows")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://github.com/someone/flows.git")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://github.com/someone/flows/")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://github.com/someone/flows.git/")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://git.example.com:8443/team/shared/flows")).toEqual({ address: "https://git.example.com:8443/team/shared/flows" });
    expect(addressOf("file:///Users/someone/flows")).toEqual({ address: "file:///Users/someone/flows" });
    expect(addressOf("file:///Users/someone/flows/")).toEqual({ address: "file:///Users/someone/flows" });
    expect(addressOf("file:///srv/flows.git/")).toEqual({ address: "file:///srv/flows.git" });
  });

  it("states every address it takes in the form it holds as stated, so an address that ends in `.git` or `/` more than once is stated without each of them (H2, row 2)", () => {
    expect(addressOf("https://example.com/x.git.git")).toEqual({ address: "https://example.com/x" });
    expect(addressOf("https://example.com/x.git/.git/")).toEqual({ address: "https://example.com/x" });
    expect(addressOf("someone/flows.git.git")).toEqual({ address: "https://github.com/someone/flows" });
    expect(addressOf("https://example.com/.git.git")).toMatchObject({ refusal: expect.stringContaining("names a host and no repository on it") as unknown });
    for (const given of ["someone/flows", "someone/flows.git", "someone/flows.git.git", "https://example.com/x", "https://example.com/x/", "https://example.com/x.git", "https://example.com/x.git.git", "https://example.com/x.git/.git", "https://example.com/x//.git//", "https://example.com/x.git/./", "HTTPS://Example.COM:443/a%20b.git", "https://example.com/a/b.git/../c.git", "file:///srv/flows.git", "file:///srv/flows.git.git/", "file:///srv/flows//"]) {
      const read = addressOf(given);
      expect("address" in read && isStatedAddress(read.address), given).toBe(true);
    }
  });

  it("refuses, with a sentence and before any git runs, an empty address, http, a user or a password, a query or a fragment, ssh, a path and another scheme (row 2)", () => {
    const tail = "Give the source's `https://` address, a `file://` address of an absolute path, or `<owner>/<repo>` for a repository on GitHub.";
    expect(addressOf("   ")).toEqual({ refusal: `No address was given. ${tail}` });
    expect(addressOf("http://github.com/someone/flows")).toEqual({ refusal: `\`http://github.com/someone/flows\` is an \`http://\` address, which anyone between this machine and the host can change on the way. ${tail}` });
    expect(addressOf("https://someone@github.com/someone/flows")).toEqual({ refusal: `\`https://someone@github.com/someone/flows\` holds a user or a password, which the copy would commit and every push would carry. ${tail}` });
    expect(addressOf("https://someone:token@github.com/someone/flows")).toMatchObject({ refusal: expect.stringContaining("holds a user or a password") as unknown });
    expect(addressOf("https://github.com/someone/flows?ref=main")).toEqual({ refusal: `\`https://github.com/someone/flows?ref=main\` holds a query or a fragment, which no repository's address holds. ${tail}` });
    expect(addressOf("https://github.com/someone/flows#readme")).toMatchObject({ refusal: expect.stringContaining("holds a query or a fragment") as unknown });
    expect(addressOf("git@github.com:someone/flows.git")).toEqual({ refusal: `\`git@github.com:someone/flows.git\` is an address over ssh, which a teammate's git reads only with a key of their own on the host. ${tail}` });
    expect(addressOf("ssh://git@github.com/someone/flows")).toMatchObject({ refusal: expect.stringContaining("is an address over ssh") as unknown });
    expect(addressOf("/Users/someone/flows")).toEqual({ refusal: `\`/Users/someone/flows\` is a path and no address. ${tail}` });
    expect(addressOf("../flows")).toMatchObject({ refusal: expect.stringContaining("is a path and no address") as unknown });
    expect(addressOf("file://flows")).toEqual({ refusal: `\`file://flows\` names no absolute path. ${tail}` });
    expect(addressOf("https://github.com/")).toEqual({ refusal: `\`https://github.com/\` names a host and no repository on it. ${tail}` });
    expect(addressOf("git://github.com/someone/flows")).toEqual({ refusal: `\`git://github.com/someone/flows\` is an address Owlery does not read a source at. ${tail}` });
    expect(addressOf("someone/..")).toMatchObject({ refusal: expect.stringContaining("is a path and no address") as unknown });
  });

  it("holds an address in the stated form alone as one a copy names, and reads the owner of a GitHub address", () => {
    expect(isStatedAddress("https://github.com/someone/flows")).toBe(true);
    expect(isStatedAddress("file:///Users/someone/flows")).toBe(true);
    expect(isStatedAddress("file:///srv/flows.git")).toBe(true);
    for (const spelled of ["someone/flows", "https://github.com/someone/flows.git", "https://github.com/someone/flows/", "file:///Users/someone/flows/", "", 7, null]) expect(isStatedAddress(spelled)).toBe(false);
    expect(ownerOf("https://github.com/someone/flows")).toBe("someone");
    expect(ownerOf("https://git.example.com/someone/flows")).toBeNull();
    expect(ownerOf("file:///Users/someone/flows")).toBeNull();
  });

  it("reads the address another person adopts a repository's own files by from its origin: https in the stated form, and git@github.com:<owner>/<repo> as GitHub's https address; none for another URL (row 11)", () => {
    expect(publishedAddressOf("https://github.com/someone/flows.git\n")).toBe("https://github.com/someone/flows");
    expect(publishedAddressOf("git@github.com:someone/flows.git")).toBe("https://github.com/someone/flows");
    expect(publishedAddressOf("git@github.com:someone/flows")).toBe("https://github.com/someone/flows");
    for (const url of ["git@gitlab.com:someone/flows.git", "ssh://git@github.com/someone/flows", "/Users/someone/flows", "file:///Users/someone/flows", "https://someone:token@github.com/someone/flows", null]) expect(publishedAddressOf(url)).toBeNull();
  });
});

describe("a copy's source as the loaders read it", () => {
  it("reads a workflow and a module that state their source as the same files without it (H1)", () => {
    expect(readWorkflow(mine({ source: SOURCE }))).toEqual(readWorkflow(mine()));
    const own = repositoryModuleOf("m", holding({ [MODULE]: moduleM() }), BUNDLE, SKELETON);
    expect(repositoryModuleOf("m", holding({ [MODULE]: moduleM({ source: SOURCE }) }), BUNDLE, SKELETON)).toEqual(own);
    expect(own?.inspector).toBe("m");
  });

  it("refuses a source that is no object, a key other than repository and commit, a missing one, a repository outside the stated form and a commit that is no whole id, naming the file and the key (row 8)", () => {
    const refusal = (source: unknown): string => {
      try {
        readWorkflow(mine({ source }));
      } catch (error) {
        if (error instanceof WorkflowRefusal) return error.message;
        throw error;
      }
      return "the workflow was read";
    };
    expect(refusal("https://github.com/someone/flows")).toBe(workflowRefused("source", 'it holds no object, and a copy\'s source is { "repository": <address>, "commit": <commit> }'));
    expect(refusal({ ...SOURCE, branch: "main" })).toBe(workflowRefused("source.branch", "it is no key of a copy's source, which holds repository and commit alone"));
    expect(refusal({ commit: COMMIT })).toBe(workflowRefused("source.repository", "it is missing"));
    expect(refusal({ repository: SOURCE.repository })).toBe(workflowRefused("source.commit", "it is missing"));
    const repository = (value: string): string => workflowRefused("source.repository", `it names ${JSON.stringify(value)}, and a copy's source names an https:// address with no user, password, query or fragment that ends in neither / nor .git, or file:// and an absolute path that ends in no /`);
    for (const value of ["someone/flows", "https://github.com/someone/flows.git", "https://someone@github.com/someone/flows", "git@github.com:someone/flows"]) expect(refusal({ ...SOURCE, repository: value })).toBe(repository(value));
    const commit = (value: string): string => workflowRefused("source.commit", `it names ${JSON.stringify(value)}, and a copy's source names the whole id of the commit it came from, 40 or 64 lower-case hexadecimal characters`);
    for (const value of [COMMIT.toUpperCase(), COMMIT.slice(1), `${COMMIT}0`, "main"]) expect(refusal({ ...SOURCE, commit: value })).toBe(commit(value));
    expect(refusal({ ...SOURCE, commit: "a".repeat(64) })).toBe("the workflow was read");
  });

  it("refuses a module's source as a workflow's, naming the module's file (row 8)", () => {
    expect(() => repositoryModuleOf("m", holding({ [MODULE]: moduleM({ source: { ...SOURCE, commit: "abc" } }) }), BUNDLE, SKELETON)).toThrow(`The inspector module ${MODULE} is refused at \`source.commit\`: it names "abc", and a copy's source names the whole id of the commit it came from, 40 or 64 lower-case hexadecimal characters.`);
  });

  it("refuses a source in the role bundle's workflow, which holds none (H1)", () => {
    const folder = realpathSync(mkdtempSync(join(tmpdir(), "owlery-bundle-")));
    cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
    const bundle = join(folder, "bundle");
    cpSync(BUNDLE, bundle, { recursive: true });
    const file = join(bundle, "workflows", "owl-chain.json");
    writeFileSync(file, JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), source: SOURCE }));
    expect(() => loadWorkflow(bundle)).toThrow(`The workflow file ${file} is refused at \`source\`: it is no key of a workflow file.`);
  });

  it("tells a copy from the repository's own file by its text, and reads a text with no JSON object or a source that does not read as neither", () => {
    expect(statedSource(mine())).toEqual({ own: true });
    expect(statedSource(`﻿${mine({ source: SOURCE })}`)).toEqual({ source: SOURCE });
    for (const text of [mine({ source: { ...SOURCE, commit: "x" } }), "[]", "{", null]) expect(statedSource(text)).toEqual({ unread: true });
  });
});

describe("the text of a copy's file", () => {
  it("is the source's keys and values with source set, a new source last and an old one replaced where it stood, written with two spaces and a line end (H4)", () => {
    const fresh = copyText(`﻿${moduleM()}`, SOURCE);
    expect(fresh).toBe(`${JSON.stringify({ ...(JSON.parse(moduleM()) as object), source: SOURCE }, null, 2)}\n`);
    expect(Object.keys(JSON.parse(fresh ?? "{}") as object).at(-1)).toBe("source");
    const old = JSON.stringify({ source: { repository: "file:///elsewhere", commit: "f".repeat(40) }, inspector: "m" });
    expect(copyText(old, SOURCE)).toBe(`${JSON.stringify({ source: SOURCE, inspector: "m" }, null, 2)}\n`);
  });

  it("is none for a file that holds no JSON object, which has no top to set the key at", () => {
    for (const text of ["[1]", "not json", "null"]) expect(copyText(text, SOURCE)).toBeNull();
  });
});
