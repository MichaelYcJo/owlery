// The two candidates for the window's editor, CodeMirror 6 and Monaco, as
// the editors' measurement loads them into the built app's page (#1082): the
// packages each takes, at exact versions; the code that draws one file in the
// page with the component; the fetch of the packages from the npm registry;
// and their bundling into files beside the built page. No package of a
// candidate joins the app's `package.json`, and no build of the product holds
// a candidate: the packages stand under `node_modules/.cache`, and the
// bundles in `dist/candidates/` of the run's app folder (`run-app.ts`), which
// the measurement removes when its process exits, so no other file of the run
// starts an app beside them, and the launcher removes with that folder when
// the run ends.
// `editor-candidates.test.ts` holds the cases of the functions.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import type { Metafile } from "esbuild";
import { runAppDist } from "./run-app";

/** The app's folder. */
const APP_DIR = join(__dirname, "..");

/** Where the bundles stand: beside the run's built page, which loads them as `candidates/<file>`. */
function bundlesFolder(): string {
  return join(runAppDist(), "candidates");
}

/** Where each candidate's packages stand between runs, a folder of `node_modules` for each candidate. */
const PACKAGES = join(APP_DIR, "node_modules", ".cache", "editor-candidates");

export type CandidateName = "codemirror" | "monaco";

/** What a scenario asks of the component, which names the bundle it loads: a file shown read-only, a file that can be edited, or a TypeScript file shown read-only with its syntax coloured. */
export type Setup = "plain" | "editable" | "coloured";

export const SETUPS: readonly Setup[] = ["plain", "editable", "coloured"];

export interface Package {
  name: string;
  version: string;
}

/**
 * A candidate: its packages, every one its bundles reach, each at one exact
 * version; the code of each bundle, which sets `window.owleryCandidate` in
 * the page; the code of its worker, where it has one; and the selector of an
 * element that holds one line of the document drawn.
 */
export interface Candidate {
  name: CandidateName;
  /** The component as the tables name it. */
  title: string;
  packages: readonly Package[];
  entries: Record<Setup, string>;
  worker: string | null;
  lines: string;
}

/** The version of a package the app installs, which its `package.json` pins exactly. */
function installed(name: string): string {
  return (JSON.parse(readFileSync(join(APP_DIR, "node_modules", name, "package.json"), "utf8")) as { version: string }).version;
}

/**
 * The version the app's install holds of `name`, a dependency of `of`, read
 * beside `of` in pnpm's store, where the window's `renderer.js` takes it
 * from: pnpm's isolated layout puts a package's dependencies in the
 * `node_modules` folder that holds the package's own real folder.
 */
function installedBeside(of: string, name: string): string {
  const folder = realpathSync(join(APP_DIR, "node_modules", of));
  const modules = folder.slice(0, folder.lastIndexOf("node_modules") + "node_modules".length);
  return (JSON.parse(readFileSync(join(modules, name, "package.json"), "utf8")) as { version: string }).version;
}

/**
 * The page's side of a candidate, which each bundle defines as
 * `window.owleryCandidate`: `open(host, file)` draws `file` in `host` and
 * shows its line `file.line`, marked where `file.mark` holds;
 * `swap(file)` hands the drawn component another file in place of the
 * first, as a second file opened; `close()` lets the drawing go and leaves
 * `host` empty; `focus()` gives the drawn component the keyboard; `text()`
 * answers the document's text, its lines joined by `\n`, and `caret()` the
 * caret's offset in that text, which the Korean replay and the typed run of
 * `editor-korean.ts` read. A file is `{ text, line, mark }`.
 */
function codemirrorEntry(setup: Setup): string {
  const editable = setup === "editable";
  const coloured = setup === "coloured";
  return [
    `import { EditorState, Text } from "@codemirror/state";`,
    `import { Decoration, EditorView${editable ? ", keymap" : ""} } from "@codemirror/view";`,
    ...(editable ? [`import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";`] : []),
    ...(coloured ? [`import { defaultHighlightStyle, syntaxHighlighting } from "@codemirror/language";`, `import { javascript } from "@codemirror/lang-javascript";`] : []),
    `const own = ${editable ? "[history(), keymap.of([...defaultKeymap, ...historyKeymap])]" : "[EditorView.editable.of(false), EditorState.readOnly.of(true)]"};`,
    `const language = ${coloured ? "[javascript({ typescript: true }), syntaxHighlighting(defaultHighlightStyle)]" : "[]"};`,
    `let view = null;`,
    `const stateOf = (file) => {`,
    `  const doc = Text.of(file.text.split("\\n"));`,
    `  const marked = file.mark ? [EditorView.decorations.of(Decoration.set([Decoration.line({ class: "owlery-marked" }).range(doc.line(file.line).from)]))] : [];`,
    `  return EditorState.create({ doc, extensions: [own, language, marked, EditorView.theme({ "&": { height: "100%" } })] });`,
    `};`,
    `const show = (file) => view.dispatch({ effects: EditorView.scrollIntoView(view.state.doc.line(file.line).from, { y: "center" }) });`,
    `window.owleryCandidate = {`,
    `  open(host, file) { view = new EditorView({ state: stateOf(file), parent: host }); show(file); },`,
    `  swap(file) { view.setState(stateOf(file)); show(file); },`,
    `  close() { view.destroy(); view = null; },`,
    `  focus() { view.focus(); },`,
    `  text() { return view.state.doc.toString(); },`,
    `  caret() { return view.state.selection.main.head; },`,
    `};`,
  ].join("\n");
}

/** Monaco's side of the page, as `codemirrorEntry` describes it. Its worker is the file `monaco.worker.js` beside the bundle, started from that file and not from a `blob:` address, which the page's policy refuses. */
function monacoEntry(setup: Setup): string {
  return [
    `import * as monaco from "monaco-editor/editor/editor.api";`,
    ...(setup === "coloured" ? [`import "monaco-editor/languages/definitions/typescript/register";`] : []),
    `const worker = new URL("monaco.worker.js", document.currentScript.src).href;`,
    `self.MonacoEnvironment = { getWorker: () => new Worker(worker) };`,
    `let editor = null;`,
    `let marks = null;`,
    `const modelOf = (file) => monaco.editor.createModel(file.text, ${JSON.stringify(setup === "coloured" ? "typescript" : "plaintext")});`,
    `const show = (file) => {`,
    `  editor.revealLineInCenter(file.line);`,
    `  marks?.clear();`,
    `  marks = file.mark ? editor.createDecorationsCollection([{ range: new monaco.Range(file.line, 1, file.line, 1), options: { isWholeLine: true, className: "owlery-marked" } }]) : null;`,
    `};`,
    `window.owleryCandidate = {`,
    `  open(host, file) { editor = monaco.editor.create(host, { model: modelOf(file), readOnly: ${String(setup !== "editable")} }); show(file); },`,
    `  swap(file) { const old = editor.getModel(); editor.setModel(modelOf(file)); old.dispose(); show(file); },`,
    `  close() { const model = editor.getModel(); editor.dispose(); model.dispose(); editor = null; marks = null; },`,
    `  focus() { editor.focus(); },`,
    `  text() { return editor.getModel().getValue(monaco.editor.EndOfLinePreference.LF); },`,
    `  caret() { return editor.getModel().getOffsetAt(editor.getPosition()); },`,
    `};`,
  ].join("\n");
}

/**
 * The candidates. CodeMirror 6 takes `@codemirror/state` and
 * `@codemirror/view` at the versions the app pins, with the packages they
 * reach at the versions the app's install resolves beside them, which the
 * window's `renderer.js` holds; `@codemirror/commands` for
 * typing, undo and its keys, and `@codemirror/language` with
 * `@codemirror/lang-javascript` for the colours, with what those reach, at
 * the versions the registry's resolution gave on 2026-12-12. Monaco takes
 * its editor's entry with no language, and the TypeScript language's
 * registration for the colours, which colours with no worker of a language.
 */
export const CANDIDATES: readonly Candidate[] = [
  {
    name: "codemirror",
    title: "CodeMirror 6",
    packages: [
      { name: "@codemirror/state", version: installed("@codemirror/state") },
      { name: "@codemirror/view", version: installed("@codemirror/view") },
      { name: "@marijn/find-cluster-break", version: installedBeside("@codemirror/state", "@marijn/find-cluster-break") },
      { name: "crelt", version: installedBeside("@codemirror/view", "crelt") },
      { name: "style-mod", version: installedBeside("@codemirror/view", "style-mod") },
      { name: "w3c-keyname", version: installedBeside("@codemirror/view", "w3c-keyname") },
      { name: "@codemirror/commands", version: "6.11.2" },
      { name: "@codemirror/language", version: "6.13.1" },
      { name: "@codemirror/lang-javascript", version: "6.2.5" },
      { name: "@codemirror/autocomplete", version: "6.20.4" },
      { name: "@codemirror/lint", version: "6.9.8" },
      { name: "@codemirror/streamparser", version: "6.0.0" },
      { name: "@lezer/common", version: "1.5.7" },
      { name: "@lezer/highlight", version: "1.2.5" },
      { name: "@lezer/lr", version: "1.4.13" },
      { name: "@lezer/javascript", version: "1.5.8" },
    ],
    entries: { plain: codemirrorEntry("plain"), editable: codemirrorEntry("editable"), coloured: codemirrorEntry("coloured") },
    worker: null,
    lines: ".cm-line",
  },
  {
    name: "monaco",
    title: "Monaco",
    packages: [
      { name: "monaco-editor", version: "0.58.0" },
      { name: "@vscode/diff", version: "0.0.2-145" },
      { name: "dompurify", version: "3.4.17" },
      { name: "@types/trusted-types", version: "2.0.7" },
      { name: "marked", version: "14.0.0" },
    ],
    entries: { plain: monacoEntry("plain"), editable: monacoEntry("editable"), coloured: monacoEntry("coloured") },
    worker: `import "monaco-editor/editor/editor.worker";`,
    lines: ".view-lines .view-line",
  },
];

/** The file name of a candidate's bundle for a setup, without its extension: the script `<name>.js`, and its style sheet `<name>.css` where it has one. */
export function bundleName(candidate: CandidateName, setup: Setup): string {
  return setup === "plain" ? candidate : `${candidate}-${setup}`;
}

/** The registry the packages are fetched from: the one npm and pnpm are configured with, or npm's own. */
export function registryOf(env: NodeJS.ProcessEnv): string {
  const registry = env.npm_config_registry || "https://registry.npmjs.org/";
  return registry.endsWith("/") ? registry : `${registry}/`;
}

/** An answer of the registry, as `fetch` gives it. */
export interface Answer {
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  arrayBuffer(): Promise<ArrayBuffer>;
}

/** How the fetch reaches the registry and unpacks a package: `fetch`, and `tar` into the package's folder, in a run; stand-ins in a case. */
export interface Fetching {
  registry: string;
  get: (url: string) => Promise<Answer>;
  unpack: (tarball: Buffer, folder: string) => void;
}

/** Unpacks a package's tarball, whose files stand under one folder, into `folder`. */
function unpackWithTar(tarball: Buffer, folder: string): void {
  mkdirSync(folder, { recursive: true });
  const file = `${folder}.tgz`;
  writeFileSync(file, tarball);
  try {
    execFileSync("tar", ["-xzf", file, "-C", folder, "--strip-components", "1"], { stdio: "pipe" });
  } finally {
    rmSync(file, { force: true });
  }
}

/** The fetch of a run: the registry the environment names, `fetch`, and `tar`. */
export function fetchingOf(env: NodeJS.ProcessEnv): Fetching {
  return { registry: registryOf(env), get: (url) => fetch(url), unpack: unpackWithTar };
}

/** The registry's answer for `url`, which fetches `what`, or the sentence a run fails with: the package and the version, the registry, and why. */
async function answerOf(fetching: Fetching, url: string, what: Package): Promise<Answer> {
  let answer: Answer;
  try {
    answer = await fetching.get(url);
  } catch (error) {
    const cause = error instanceof Error ? ((error.cause as Error | undefined)?.message ?? error.message) : String(error);
    throw new Error(`${what.name}@${what.version} could not be fetched from ${fetching.registry}: ${cause}. The measurement fetches each candidate's packages from the registry, and measures nothing without them.`);
  }
  if (!answer.ok) throw new Error(`The registry ${fetching.registry} does not serve ${what.name}@${what.version}: it answered ${answer.status} for ${url}.`);
  return answer;
}

/** The version a folder of `node_modules` holds of a package, or null where it holds none. */
function versionIn(modules: string, name: string): string | null {
  const manifest = join(modules, name, "package.json");
  return existsSync(manifest) ? (JSON.parse(readFileSync(manifest, "utf8")) as { version: string }).version : null;
}

/**
 * Puts each package into `modules`, a folder of `node_modules`, at its
 * version: a package the folder holds at another version, or not at all, is
 * fetched from the registry, its tarball checked against the integrity the
 * registry names, and unpacked into the folder in place of what stood there.
 * It throws at the first package the registry does not serve or cannot be
 * reached for, naming the package and the version.
 */
export async function fetchPackages(packages: readonly Package[], modules: string, fetching: Fetching): Promise<void> {
  for (const wanted of packages) {
    if (versionIn(modules, wanted.name) === wanted.version) continue;
    const at = `${fetching.registry}${wanted.name.replace("/", "%2f")}/${wanted.version}`;
    const manifest = (await (await answerOf(fetching, at, wanted)).json()) as { dist?: { tarball?: string; integrity?: string } };
    const tarball = manifest.dist?.tarball;
    const integrity = manifest.dist?.integrity;
    if (tarball === undefined || integrity === undefined || !integrity.startsWith("sha512-")) throw new Error(`The registry ${fetching.registry} names no tarball with a sha512 integrity for ${wanted.name}@${wanted.version}.`);
    const bytes = Buffer.from(await (await answerOf(fetching, tarball, wanted)).arrayBuffer());
    if (`sha512-${createHash("sha512").update(bytes).digest("base64")}` !== integrity) throw new Error(`The tarball of ${wanted.name}@${wanted.version} from ${tarball} does not match the integrity the registry names, ${integrity}.`);
    const folder = join(modules, wanted.name);
    rmSync(folder, { recursive: true, force: true });
    fetching.unpack(bytes, folder);
  }
}

/** Whether `version` lies in `range`, where the range is that exact version or `^a.b.c`; null for a range of another form, which the caller names. */
export function inRange(version: string, range: string): boolean | null {
  if (range === version) return true;
  const parts = (text: string): [number, number, number] | null => (/^\d+\.\d+\.\d+$/.test(text) ? (text.split(".").map(Number) as [number, number, number]) : null);
  const have = parts(version);
  if (have !== null && parts(range) !== null) return false;
  const caret = range.startsWith("^") ? parts(range.slice(1)) : null;
  if (have === null || caret === null) return null;
  const [major, minor, patch] = caret;
  const [m, n, p] = have;
  if (major > 0) return m === major && (n > minor || (n === minor && p >= patch));
  if (minor > 0) return m === 0 && n === minor && p >= patch;
  return m === 0 && n === 0 && p === patch;
}

/** Each dependency of a package of `packages` that `packages` does not pin, or pins outside the range the package names, as a sentence, given the dependencies of each package with their ranges. A candidate pins every package its bundles can reach, each in the range its dependents name, so that no version is chosen at the run. */
export function unpinned(packages: readonly Package[], dependenciesOf: (name: string) => Readonly<Record<string, string>>): string[] {
  const pinned = new Map(packages.map((each) => [each.name, each.version]));
  return packages.flatMap(({ name, version }) =>
    Object.entries(dependenciesOf(name)).flatMap(([dependency, range]) => {
      const at = pinned.get(dependency);
      if (at === undefined) return [`${name}@${version} depends on ${dependency}, which the candidate does not pin`];
      const fits = inRange(at, range);
      if (fits === true) return [];
      return [fits === null ? `${name}@${version} depends on ${dependency} ${range}, a range this check does not read` : `${name}@${version} depends on ${dependency} ${range}, and the candidate pins ${at}`];
    }),
  );
}

/** The dependencies of the package `name` that `modules` holds, each with its range. */
function dependenciesIn(modules: string, name: string): Record<string, string> {
  return (JSON.parse(readFileSync(join(modules, name, "package.json"), "utf8")) as { dependencies?: Record<string, string> }).dependencies ?? {};
}

/** What a file of a bundle is: the page's script, its style sheet, its worker's script, or a font its style sheet names. */
export type FileKind = "script" | "style" | "worker" | "font";

/** One file a bundle wrote, with its bytes, unminified, by the package they came from. */
export interface BundledFile {
  candidate: CandidateName;
  bundle: string;
  file: string;
  kind: FileKind;
  bytes: number;
  byPackage: { from: string; bytes: number }[];
}

/** The package a path of esbuild's metafile stands in: the package under its last `node_modules`, scoped or not, or the measurement's own code. */
export function packageOf(path: string): string {
  const at = path.lastIndexOf("node_modules/");
  if (at === -1) return "the measurement's own code";
  const names = path.slice(at + "node_modules/".length).split("/");
  return names[0]?.startsWith("@") ? `${names[0]}/${names[1] ?? ""}` : (names[0] ?? "");
}

/** The files one build wrote, from its metafile, with the bytes of each by package, the largest first. `worker` says the build is a worker's. */
export function bundledFilesOf(metafile: Metafile, candidate: CandidateName, bundle: string, worker: boolean): BundledFile[] {
  return Object.entries(metafile.outputs).map(([path, output]) => {
    const kind: FileKind = path.endsWith(".css") ? "style" : path.endsWith(".js") ? (worker ? "worker" : "script") : "font";
    const sums = new Map<string, number>();
    for (const [input, { bytesInOutput }] of Object.entries(output.inputs)) sums.set(packageOf(input), (sums.get(packageOf(input)) ?? 0) + bytesInOutput);
    const byPackage = [...sums].map(([from, bytes]) => ({ from, bytes })).sort((a, b) => b.bytes - a.bytes || a.from.localeCompare(b.from));
    return { candidate, bundle, file: basename(path), kind, bytes: output.bytes, byPackage };
  });
}

/** Bundles `entry`, resolved in `modules`' parent folder, into `<out>/<name>.js`, unminified, with a style sheet `<name>.css` beside it where the code imports one, and answers with the files it wrote. */
async function bundle(entry: string, modules: string, out: string, name: string, candidate: CandidateName, worker: boolean): Promise<BundledFile[]> {
  const esbuild = await import("esbuild");
  const root = join(modules, "..");
  const built = await esbuild.build({
    stdin: { contents: entry, resolveDir: root, sourcefile: `${name}.entry.js`, loader: "js" },
    absWorkingDir: root,
    bundle: true,
    format: "iife",
    platform: "browser",
    outfile: join(out, `${name}.js`),
    loader: { ".ttf": "file" },
    metafile: true,
    logLevel: "warning",
  });
  return bundledFilesOf(built.metafile, candidate, name, worker);
}

/**
 * Makes the candidates ready for the measurement, before its first launch:
 * fetches each candidate's packages into a folder of its own, refuses a
 * candidate whose packages reach one it does not pin or pins outside the
 * range a dependent names, and writes the bundle
 * of each candidate and setup, and Monaco's worker, into `dist/candidates/`
 * of the run's app folder in place of what stood there. It answers with the
 * files it wrote.
 */
export async function prepareCandidates(fetching: Fetching): Promise<BundledFile[]> {
  const bundles = bundlesFolder();
  rmSync(bundles, { recursive: true, force: true });
  mkdirSync(bundles, { recursive: true });
  const files: BundledFile[] = [];
  for (const candidate of CANDIDATES) {
    const modules = join(PACKAGES, candidate.name, "node_modules");
    await fetchPackages(candidate.packages, modules, fetching);
    const loose = unpinned(candidate.packages, (name) => dependenciesIn(modules, name));
    if (loose.length > 0) throw new Error(`${candidate.title} reaches packages it does not pin, or pins outside a dependent's range: ${loose.join("; ")}.`);
    for (const setup of SETUPS) files.push(...(await bundle(candidate.entries[setup], modules, bundles, bundleName(candidate.name, setup), candidate.name, false)));
    if (candidate.worker !== null) files.push(...(await bundle(candidate.worker, modules, bundles, `${candidate.name}.worker`, candidate.name, true)));
  }
  return files;
}

/** Removes the bundles from the run's app folder, so no other file of the run starts an app beside them. */
export function removeBundles(): void {
  rmSync(bundlesFolder(), { recursive: true, force: true });
}
