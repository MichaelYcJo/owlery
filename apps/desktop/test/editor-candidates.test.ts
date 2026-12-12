// layer: logic
// The editors' candidates' own functions (`editor-candidates.ts`): the fetch
// of a candidate's packages from the registry, which names the package and
// the version it could not fetch (acceptance row A4 of #1082), the refusal of
// a package a candidate does not pin or pins outside a dependent's range,
// CodeMirror's core pinned where the app's install resolves it, and the bytes
// of each bundled file by package. The registry and the unpacking are
// stand-ins; the measurement's run, `editor-measurement.test.ts`, fetches
// from the registry.
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Metafile } from "esbuild";
import { afterEach, describe, expect, it } from "vitest";
import { type Answer, bundledFilesOf, CANDIDATES, type Fetching, fetchPackages, inRange, registryOf, unpinned } from "./editor-candidates";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0)) cleanup();
});

/** A folder of `node_modules` of the case's own. */
function modulesFolder(): string {
  const dir = realpathSync(mkdtempSync(join(tmpdir(), "owlery-editor-candidates-")));
  cleanups.push(() => rmSync(dir, { recursive: true, force: true }));
  return join(dir, "node_modules");
}

const REGISTRY = "https://registry.example/";

/** An answer of the stand-in registry. */
const answer = (status: number, body: unknown): Answer => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => body,
  arrayBuffer: async () => {
    const bytes = body as Buffer;
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  },
});

/** A registry that serves `served`, each package's tarball holding the bytes of its name and version, and whose unpacking writes the package's `package.json`; `asked` holds each address it was asked for. */
function registry(served: readonly { name: string; version: string }[]): Fetching & { asked: string[] } {
  const asked: string[] = [];
  const tarballOf = (name: string, version: string): Buffer => Buffer.from(`${name}@${version}`);
  return {
    asked,
    registry: REGISTRY,
    get: async (url) => {
      asked.push(url);
      for (const { name, version } of served) {
        const tarball = `${REGISTRY}tarballs/${name}-${version}.tgz`;
        if (url === `${REGISTRY}${name.replace("/", "%2f")}/${version}`) return answer(200, { dist: { tarball, integrity: `sha512-${createHash("sha512").update(tarballOf(name, version)).digest("base64")}` } });
        if (url === tarball) return answer(200, tarballOf(name, version));
      }
      return answer(404, { error: "Not found" });
    },
    unpack: (tarball, folder) => {
      const [name, version] = tarball.toString().split(/@(?=[^@]+$)/);
      mkdirSync(folder, { recursive: true });
      writeFileSync(join(folder, "package.json"), JSON.stringify({ name, version }));
    },
  };
}

describe("the fetch of a candidate's packages", () => {
  it("fails at a package whose version the registry does not serve, naming the package and the version, and unpacks nothing (A4)", async () => {
    const modules = modulesFolder();
    const served = registry([{ name: "@codemirror/state", version: "6.7.6" }]);
    await expect(
      fetchPackages(
        [
          { name: "monaco-editor", version: "9.9.9" },
          { name: "@codemirror/state", version: "6.7.6" },
        ],
        modules,
        served,
      ),
    ).rejects.toThrow(`The registry ${REGISTRY} does not serve monaco-editor@9.9.9: it answered 404`);
    expect(existsSync(modules)).toBe(false);
  });

  it("fails where the registry cannot be reached, naming the package, the version and why (A4)", async () => {
    const modules = modulesFolder();
    const unreached: Fetching = { ...registry([]), get: () => Promise.reject(new TypeError("fetch failed", { cause: new Error("getaddrinfo ENOTFOUND registry.example") })) };
    await expect(fetchPackages([{ name: "@codemirror/view", version: "6.44.2" }], modules, unreached)).rejects.toThrow(`@codemirror/view@6.44.2 could not be fetched from ${REGISTRY}: getaddrinfo ENOTFOUND registry.example`);
  });

  it("refuses a tarball that does not match the integrity the registry names, and unpacks nothing", async () => {
    const modules = modulesFolder();
    const served = registry([{ name: "crelt", version: "1.0.7" }]);
    const altered: Fetching = { ...served, get: async (url) => (url.endsWith(".tgz") ? answer(200, Buffer.from("crelt@1.0.8")) : served.get(url)) };
    await expect(fetchPackages([{ name: "crelt", version: "1.0.7" }], modules, altered)).rejects.toThrow("The tarball of crelt@1.0.7 from https://registry.example/tarballs/crelt-1.0.7.tgz does not match the integrity");
    expect(existsSync(join(modules, "crelt"))).toBe(false);
  });

  it("fetches a package the folder holds at another version or not at all, and asks nothing for one it holds at its version", async () => {
    const modules = modulesFolder();
    const served = registry([
      { name: "@lezer/common", version: "1.5.7" },
      { name: "style-mod", version: "4.1.5" },
    ]);
    mkdirSync(join(modules, "@lezer", "common"), { recursive: true });
    writeFileSync(join(modules, "@lezer", "common", "package.json"), JSON.stringify({ name: "@lezer/common", version: "1.5.6" }));
    writeFileSync(join(modules, "@lezer", "common", "only-in-1.5.6.js"), "");
    mkdirSync(join(modules, "style-mod"), { recursive: true });
    writeFileSync(join(modules, "style-mod", "package.json"), JSON.stringify({ name: "style-mod", version: "4.1.5" }));
    await fetchPackages(
      [
        { name: "@lezer/common", version: "1.5.7" },
        { name: "style-mod", version: "4.1.5" },
      ],
      modules,
      served,
    );
    expect(served.asked).toEqual([`${REGISTRY}@lezer%2fcommon/1.5.7`, `${REGISTRY}tarballs/@lezer/common-1.5.7.tgz`]);
    expect(JSON.parse(readFileSync(join(modules, "@lezer", "common", "package.json"), "utf8"))).toEqual({ name: "@lezer/common", version: "1.5.7" });
    expect(existsSync(join(modules, "@lezer", "common", "only-in-1.5.6.js")), "a file of the version replaced").toBe(false);
  });
});

describe("the registry the packages come from", () => {
  it("is the one npm and pnpm are configured with, with the slash a package's address follows, and npm's own where none is configured", () => {
    expect([registryOf({ npm_config_registry: "https://registry.example" }), registryOf({ npm_config_registry: "https://registry.example/" }), registryOf({})]).toEqual(["https://registry.example/", "https://registry.example/", "https://registry.npmjs.org/"]);
  });
});

describe("a candidate's pins", () => {
  it("name each dependency of a pinned package that the candidate does not pin, and none where every one is pinned in its range", () => {
    const packages = [
      { name: "@codemirror/view", version: "6.44.2" },
      { name: "@codemirror/state", version: "6.7.6" },
      { name: "crelt", version: "1.0.7" },
    ];
    const dependencies: Record<string, Record<string, string>> = { "@codemirror/view": { "@codemirror/state": "^6.7.0", crelt: "^1.0.6", "style-mod": "^4.1.0", "w3c-keyname": "^2.2.4" }, "@codemirror/state": { "@marijn/find-cluster-break": "^1.0.0" }, crelt: {} };
    expect(unpinned(packages, (name) => dependencies[name] ?? {})).toEqual([
      "@codemirror/view@6.44.2 depends on style-mod, which the candidate does not pin",
      "@codemirror/view@6.44.2 depends on w3c-keyname, which the candidate does not pin",
      "@codemirror/state@6.7.6 depends on @marijn/find-cluster-break, which the candidate does not pin",
    ]);
    expect(unpinned(packages.slice(2), () => ({}))).toEqual([]);
  });

  it("name a pin outside the caret or exact range a dependent names, and a range of another form, which the check does not read", () => {
    const packages = [
      { name: "@codemirror/view", version: "6.45.0" },
      { name: "style-mod", version: "4.1.5" },
      { name: "monaco-editor", version: "0.58.0" },
      { name: "marked", version: "14.0.1" },
      { name: "crelt", version: "1.0.7" },
    ];
    const dependencies: Record<string, Record<string, string>> = { "@codemirror/view": { "style-mod": "^4.2.0", crelt: "~1.0.6" }, "monaco-editor": { marked: "14.0.0" } };
    expect(unpinned(packages, (name) => dependencies[name] ?? {})).toEqual([
      "@codemirror/view@6.45.0 depends on style-mod ^4.2.0, and the candidate pins 4.1.5",
      "@codemirror/view@6.45.0 depends on crelt ~1.0.6, a range this check does not read",
      "monaco-editor@0.58.0 depends on marked 14.0.0, and the candidate pins 14.0.1",
    ]);
  });
});

describe("a version in a range", () => {
  it("lies in an exact range alone at that version, and in a caret range as npm reads one, by the first number that is not zero", () => {
    const cases: [string, string, boolean | null][] = [
      ["0.0.2-145", "0.0.2-145", true],
      ["14.0.0", "14.0.0", true],
      ["14.0.1", "14.0.0", false],
      ["4.1.5", "^4.1.0", true],
      ["4.1.0", "^4.1.0", true],
      ["4.2.0", "^4.1.5", true],
      ["4.0.9", "^4.1.0", false],
      ["4.1.4", "^4.1.5", false],
      ["5.0.0", "^4.1.0", false],
      ["5.2.0", "^4.1.0", false],
      ["0.3.5", "^0.3.2", true],
      ["0.3.2", "^0.3.2", true],
      ["0.3.1", "^0.3.2", false],
      ["0.4.0", "^0.3.2", false],
      ["0.4.5", "^0.3.2", false],
      ["1.3.2", "^0.3.2", false],
      ["0.0.3", "^0.0.3", true],
      ["0.0.4", "^0.0.3", false],
      ["0.1.3", "^0.0.3", false],
      ["1.0.7", "~1.0.6", null],
      ["0.0.2-146", "^0.0.2", null],
    ];
    expect(cases.map(([version, range]) => [version, range, inRange(version, range)])).toEqual(cases);
  });
});

describe("CodeMirror's core", () => {
  it("is pinned at the versions the app's install resolves beside @codemirror/state and @codemirror/view, which the window's renderer.js holds", () => {
    const app = join(__dirname, "..");
    // Node's lookup from the package's real folder, which a package's `exports` cannot refuse as it refuses `<name>/package.json`.
    const beside = (of: string, name: string): string => {
      const folder = (createRequire(realpathSync(join(app, "node_modules", of, "package.json"))).resolve.paths(name) ?? []).find((modules) => existsSync(join(modules, name, "package.json")));
      if (folder === undefined) throw new Error(`No ${name} stands where ${of} looks for it.`);
      return (JSON.parse(readFileSync(join(folder, name, "package.json"), "utf8")) as { version: string }).version;
    };
    const core = { "@marijn/find-cluster-break": beside("@codemirror/state", "@marijn/find-cluster-break"), crelt: beside("@codemirror/view", "crelt"), "style-mod": beside("@codemirror/view", "style-mod"), "w3c-keyname": beside("@codemirror/view", "w3c-keyname") };
    const pinned = CANDIDATES.find((candidate) => candidate.name === "codemirror")?.packages ?? [];
    expect(Object.fromEntries(pinned.filter((each) => each.name in core).map((each) => [each.name, each.version]))).toEqual(core);
  });
});

describe("a bundle's files", () => {
  it("are each counted by the package their bytes came from, scoped or not, the measurement's own code apart, the largest first", () => {
    const metafile = {
      inputs: {},
      outputs: {
        "../../../dist/candidates/monaco.js": {
          bytes: 1_000,
          inputs: {
            "node_modules/monaco-editor/esm/vs/editor/editor.api.js": { bytesInOutput: 600 },
            "node_modules/monaco-editor/esm/vs/base/common/strings.js": { bytesInOutput: 200 },
            "node_modules/@vscode/diff/index.js": { bytesInOutput: 150 },
            "node_modules/monaco-editor/node_modules/marked/lib/marked.esm.js": { bytesInOutput: 30 },
            "monaco.entry.js": { bytesInOutput: 20 },
          },
          imports: [],
          exports: [],
        },
        "../../../dist/candidates/monaco.css": { bytes: 300, inputs: { "node_modules/monaco-editor/esm/vs/editor/style.css": { bytesInOutput: 300 } }, imports: [], exports: [] },
      },
    } as unknown as Metafile;
    expect(bundledFilesOf(metafile, "monaco", "monaco", false)).toEqual([
      {
        candidate: "monaco",
        bundle: "monaco",
        file: "monaco.js",
        kind: "script",
        bytes: 1_000,
        byPackage: [
          { from: "monaco-editor", bytes: 800 },
          { from: "@vscode/diff", bytes: 150 },
          { from: "marked", bytes: 30 },
          { from: "the measurement's own code", bytes: 20 },
        ],
      },
      { candidate: "monaco", bundle: "monaco", file: "monaco.css", kind: "style", bytes: 300, byPackage: [{ from: "monaco-editor", bytes: 300 }] },
    ]);
    expect(bundledFilesOf(metafile, "monaco", "monaco.worker", true)[0]?.kind).toBe("worker");
  });
});
