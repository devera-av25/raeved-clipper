import { copyFile, mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import { basename, extname, relative, resolve } from "node:path";
import { spawn } from "node:child_process";
import { normalizeName, projectDirectory, projectRoot, runCommand, runHypit } from "./edit-utils.mjs";

const rawArgs = process.argv.slice(2);
const force = rawArgs.includes("--force");
const args = rawArgs.filter((arg) => arg !== "--force");
const [sourceArg, nameArg] = args;

if (!sourceArg) {
  console.error("Usage: npm run edit -- <video-path> [project-name] [--force]");
  process.exit(1);
}

const source = resolve(projectRoot, sourceArg);
const sourceStat = await stat(source).catch(() => null);
if (!sourceStat?.isFile()) throw new Error(`Cannot read source video: ${source}`);

const extension = extname(source).toLowerCase();
if (![".mp4", ".mov", ".mkv", ".webm"].includes(extension)) {
  throw new Error("Source video must be .mp4, .mov, .mkv or .webm");
}

const derived = basename(source, extension).toLowerCase().replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "edit";
const name = normalizeName(nameArg ?? derived);
const directory = projectDirectory(name);

if (force) await rm(directory, { recursive: true, force: true });
else if (await stat(directory).catch(() => null)) {
  throw new Error(`Project already exists: projects/${name}. Use another name or add --force.`);
}

const referenceDir = resolve(directory, "references", "source");
const evidenceDir = resolve(referenceDir, "evidence");
const productionDir = resolve(directory, "productions", "main");
const authorsDir = resolve(productionDir, "authors");
const recipesDir = resolve(productionDir, "recipes");
const runsDir = resolve(productionDir, "runs");
const assetsDir = resolve(productionDir, "assets");
const outputDir = resolve(directory, "output");
const agentDir = resolve(directory, "agent");

await Promise.all([
  referenceDir, evidenceDir, productionDir, authorsDir, recipesDir, runsDir, assetsDir, outputDir, agentDir,
].map((dir) => mkdir(dir, { recursive: true })));

const reference = resolve(referenceDir, `source${extension}`);
await copyFile(source, reference);
const rel = (path) => relative(projectRoot, path).split("\\").join("/");

const brief = `# Brief

Create a polished, genuinely edited version of the supplied reference video.

The result should feel directed and intentionally made, not procedurally decorated. Preserve the reference's truthful content and useful source material, but let the creative treatment decide what should be tightened, reframed, emphasized, covered, revealed, captioned, scored, narrated, or left alone.

Use Hypit's native semantic authoring model. Prefer meaning-driven relationships over fixed effect counts or mandatory editing gestures.

Do not use paid media-generation or speech services unless explicitly authorized. Local/reused media and local rendering are allowed.

Deliver a publishable final MP4 while preserving the editable Hypit production.
`;

await Promise.all([
  writeFile(resolve(referenceDir, "ANALYSIS.md"), "# Reference analysis\n\nTo be developed by the Hypit editing agent.\n", "utf8"),
  writeFile(resolve(referenceDir, "TIMELINE.md"), "# Reference timeline\n\nTo be developed by the Hypit editing agent.\n", "utf8"),
  writeFile(resolve(productionDir, "BRIEF.md"), brief, "utf8"),
  writeFile(resolve(productionDir, "TREATMENT.md"), "# Treatment\n\nTo be developed from the Brief and reference understanding.\n", "utf8"),
]);

const manifest = {
  format: "raeved.hypit-edit-job@2",
  name,
  reference: rel(reference),
  referenceRoot: rel(referenceDir),
  production: rel(productionDir),
  output: rel(resolve(outputDir, "final.mp4")),
  createdAt: new Date().toISOString(),
};
await writeFile(resolve(directory, "job.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(`\n[1/4] Building reference evidence: ${name}`);
runCommand("codex", ["--version"], { capture: true });
runCommand("hypit", ["--version"], { capture: true });
runCommand("ffmpeg", ["-version"], { capture: true });

const refRel = rel(reference);
const probe = JSON.parse(runHypit(["media", "probe", refRel, "--json"], { capture: true }));
await writeFile(resolve(referenceDir, "probe.json"), JSON.stringify(probe, null, 2) + "\n", "utf8");

const boundaries = JSON.parse(runHypit(["media", "boundaries", refRel, "--json"], { capture: true }));
await writeFile(resolve(referenceDir, "boundaries.json"), JSON.stringify(boundaries, null, 2) + "\n", "utf8");

runHypit([
  "media", "tile", refRel,
  "--start", "0", "--end", String(probe.duration),
  "--frames", "16", "--columns", "4", "--cell", "360",
  "--to", rel(resolve(evidenceDir, "overview.jpg")),
]);

const template = await readFile(resolve(projectRoot, "prompts", "edit-agent.md"), "utf8");
const prompt = template
  .replaceAll("{{PROJECT_NAME}}", name)
  .replaceAll("{{PROJECT_DIR}}", `projects/${name}`)
  .replaceAll("{{REFERENCE_DIR}}", `projects/${name}/references/source`)
  .replaceAll("{{PRODUCTION_DIR}}", `projects/${name}/productions/main`)
  .replaceAll("{{SOURCE_DURATION}}", String(probe.duration))
  .replaceAll("{{SOURCE_HAS_AUDIO}}", String(Boolean(probe.hasAudio)));
await writeFile(resolve(agentDir, "prompt.md"), prompt, "utf8");

console.log("\n[2/4] Running Hypit-native editing agent");
await new Promise((resolvePromise, reject) => {
  const child = spawn("codex", [
    "exec",
    "--sandbox", "workspace-write",
    "--ephemeral",
    "--output-schema", "schemas/edit-agent-result.schema.json",
    "-o", rel(resolve(agentDir, "result.json")),
    "-",
  ], { cwd: projectRoot, env: process.env, stdio: ["pipe", "inherit", "inherit"] });

  child.on("error", reject);
  child.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error(`codex exec failed with exit code ${code}`)));
  child.stdin.end(prompt);
});

console.log("\n[3/4] Validating Hypit production and watched deliverable");
runCommand("node", ["scripts/edit-validate.mjs", name]);

console.log("\n[4/4] Complete");
console.log(`Final video: projects/${name}/output/final.mp4`);
console.log(`Brief:       projects/${name}/productions/main/BRIEF.md`);
console.log(`Treatment:   projects/${name}/productions/main/TREATMENT.md`);
