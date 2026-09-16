import { copyFile, mkdir, stat, writeFile } from "node:fs/promises";
import { basename, extname, relative, resolve } from "node:path";
import { exists, normalizeProjectName, projectDirectory, projectRoot } from "./clone-utils.mjs";\nimport { writeWorkflowTasks } from "./workflow-tasks.mjs";

const [sourceArg, nameArg] = process.argv.slice(2);
if (!sourceArg) {
  console.error("Usage: npm run clone:init -- <video-path> [project-name]");
  process.exit(1);
}

const source = resolve(projectRoot, sourceArg);
const sourceStat = await stat(source).catch(() => null);
if (!sourceStat?.isFile()) throw new Error(`Cannot read reference video: ${source}`);

const extension = extname(source).toLowerCase();
if (![".mp4", ".mov", ".mkv", ".webm"].includes(extension)) {
  throw new Error("Reference video must be .mp4, .mov, .mkv or .webm");
}

const derived = basename(source, extension)
  .toLowerCase()
  .replace(/[^a-z0-9._-]+/g, "-")
  .replace(/^-+|-+$/g, "") || "clone";
const name = normalizeProjectName(nameArg ?? derived);
const directory = projectDirectory(name);

const referenceDir = resolve(directory, "reference");
const analysisDir = resolve(directory, "analysis");
const productionDir = resolve(directory, "production");
const evidenceDir = resolve(directory, "evidence");
const outputsDir = resolve(directory, "outputs", "clips");

await Promise.all([
  mkdir(referenceDir, { recursive: true }),
  mkdir(analysisDir, { recursive: true }),
  mkdir(productionDir, { recursive: true }),
  mkdir(evidenceDir, { recursive: true }),
  mkdir(outputsDir, { recursive: true }),
]);

const target = resolve(referenceDir, `source${extension}`);
if (source !== target) {
  if (await exists(target)) {
    throw new Error(`Reference already exists at ${target}. Remove it or choose another project name.`);
  }
  await copyFile(source, target);
}

const rel = (path) => relative(projectRoot, path).split("\\").join("/");
const manifest = {
  format: "raeved.clone-project@1",
  name,
  source: rel(target),
  goal: "reference-clone",
  createdAt: new Date().toISOString(),
};
await writeFile(resolve(directory, "project.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

const files = new Map([
  [resolve(analysisDir, "ANALYSIS.md"), `# Reference analysis: ${name}

## Whole-piece model

Describe what the reference is trying to make the viewer feel, understand or do.

## Editing systems

Document recurring systems such as A-roll, captions, B-roll, zooms, overlays, UI, music and SFX.

## Reusable relationships

Record what each edit responds to. Prefer relationships such as "show proof while the claim is spoken" over raw timestamps alone.

## Clone decisions

State what the faithful clone should preserve and what can be approximated or redesigned.
`],
  [resolve(analysisDir, "TIMELINE.md"), `# Reference timeline: ${name}

Add sections using source-media time plus meaning, for example:

## 0.00-2.40 · Hook establishes the claim

- Visible/audible evidence:
- Edit behavior:
- What the edit accomplishes:
- Relationship to words/action:
- Clone implementation:
`],
  [resolve(directory, "CLIPS.md"), `# Clip strategy: ${name}

Use this file to explain why selected passages work as standalone clips and how each should be re-edited.

Do not treat source ranges as final edits.
`],
  [resolve(directory, "clips.json"), JSON.stringify({ clips: [] }, null, 2) + "\n"],
  [resolve(productionDir, "README.md"), `# Editable Hypit production

Reconstruct the reference here after analysis.

Suggested files:
- clone.svml
- styles.svs
- clone.svrun
- edited.svml / edited.svrun when a variant differs materially
- clips/ for independently edited short-form outputs

First target a faithful editable clone. Then create variants from the same understood structure.
`],
]);

for (const [path, content] of files) {
  if (!(await exists(path))) await writeFile(path, content, "utf8");
}

console.log(`Initialized clone project: ${name}`);
console.log(`Reference: ${rel(target)}`);
console.log("");
console.log("Next:");
console.log(`  npm run clone:inspect -- ${name}`);\nconsole.log(`  npm run workflow:status -- ${name}`);
console.log("");
console.log("Optional speech timing once transcription is configured:");
console.log(`  npm run clone:transcribe -- ${name} en`);
