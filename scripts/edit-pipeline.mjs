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

const dirs = {
  input: resolve(directory, "input"),
  analysis: resolve(directory, "analysis"),
  production: resolve(directory, "production"),
  qc: resolve(directory, "qc"),
  output: resolve(directory, "output"),
  agent: resolve(directory, "agent"),
};
await Promise.all(Object.values(dirs).map((dir) => mkdir(dir, { recursive: true })));

const input = resolve(dirs.input, `source${extension}`);
await copyFile(source, input);
const rel = (path) => relative(projectRoot, path).split("\\").join("/");

const profile = JSON.parse(await readFile(resolve(projectRoot, "config", "edit-profile.json"), "utf8"));
const profilePath = resolve(directory, "profile.json");
await writeFile(profilePath, JSON.stringify(profile, null, 2) + "\n", "utf8");

const manifest = {
  format: "raeved.edit-job@1",
  name,
  input: rel(input),
  profile: rel(profilePath),
  output: rel(resolve(dirs.output, "final.mp4")),
  productionRun: rel(resolve(dirs.production, "main.svrun")),
  editPlan: rel(resolve(directory, "edit-plan.json")),
  createdAt: new Date().toISOString(),
};
await writeFile(resolve(directory, "job.json"), JSON.stringify(manifest, null, 2) + "\n", "utf8");

console.log(`\n[1/4] Inspecting source: ${name}`);
runCommand("codex", ["--version"], { capture: true });
runCommand("hypit", ["--version"], { capture: true });
runCommand("ffmpeg", ["-version"], { capture: true });

const sourceRel = rel(input);
const probe = JSON.parse(runHypit(["media", "probe", sourceRel, "--json"], { capture: true }));
await writeFile(resolve(dirs.analysis, "source-probe.json"), JSON.stringify(probe, null, 2) + "\n", "utf8");
const boundaries = JSON.parse(runHypit(["media", "boundaries", sourceRel, "--json"], { capture: true }));
await writeFile(resolve(dirs.analysis, "source-boundaries.json"), JSON.stringify(boundaries, null, 2) + "\n", "utf8");
runHypit([
  "media", "tile", sourceRel,
  "--start", "0", "--end", String(probe.duration),
  "--frames", "16", "--columns", "4", "--cell", "360",
  "--to", rel(resolve(dirs.analysis, "source-overview.jpg")),
]);

const template = await readFile(resolve(projectRoot, "prompts", "edit-agent.md"), "utf8");
const prompt = template
  .replaceAll("{{PROJECT_NAME}}", name)
  .replaceAll("{{PROJECT_DIR}}", `projects/${name}`)
  .replaceAll("{{SOURCE_DURATION}}", String(probe.duration))
  .replaceAll("{{SOURCE_HAS_AUDIO}}", String(Boolean(probe.hasAudio)));
await writeFile(resolve(dirs.agent, "prompt.md"), prompt, "utf8");

console.log(`\n[2/4] Running Codex + Hypit creator edit (${profile.name})`);
await new Promise((resolvePromise, reject) => {
  const child = spawn("codex", [
    "exec",
    "--sandbox", "workspace-write",
    "--ephemeral",
    "--output-schema", "schemas/edit-agent-result.schema.json",
    "-o", rel(resolve(dirs.agent, "result.json")),
    "-",
  ], { cwd: projectRoot, env: process.env, stdio: ["pipe", "inherit", "inherit"] });
  child.on("error", reject);
  child.on("close", (code) => code === 0 ? resolvePromise() : reject(new Error(`codex exec failed with exit code ${code}`)));
  child.stdin.end(prompt);
});

console.log("\n[3/4] Validating production artifacts, editorial signature and final render");
runCommand("node", ["scripts/edit-validate.mjs", name]);

console.log("\n[4/4] Complete");
console.log(`Final video: projects/${name}/output/final.mp4`);
console.log(`Edit plan:   projects/${name}/edit-plan.json`);
console.log(`QC report:   projects/${name}/qc/report.json`);
