import { mkdir, readFile, rm } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run clone:candidates -- <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
const clipsPath = resolve(project.directory, "clips.json");
const parsed = JSON.parse(await readFile(clipsPath, "utf8"));
const clips = Array.isArray(parsed) ? parsed : parsed.clips;

if (!Array.isArray(clips) || clips.length === 0) {
  throw new Error(`No candidate clips in ${clipsPath}`);
}

const outDir = resolve(project.directory, "evidence", "candidates");
await mkdir(outDir, { recursive: true });
const source = relative(projectRoot, project.source).split("\\").join("/");

for (const [index, clip] of clips.entries()) {
  const id = String(clip?.id ?? `clip-${String(index + 1).padStart(2, "0")}`);
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(id)) throw new Error(`Invalid clip id: ${id}`);
  const start = Number(clip?.start);
  const end = Number(clip?.end);
  if (!Number.isFinite(start) || !Number.isFinite(end) || start < 0 || end <= start) {
    throw new Error(`Invalid range for ${id}: start=${clip?.start}, end=${clip?.end}`);
  }

  const target = resolve(outDir, `${id}.mp4`);
  await rm(target, { force: true });
  runHypit([
    "media", "cut", source,
    "--start", String(start),
    "--end", String(end),
    "--label-time",
    "--to", relative(projectRoot, target).split("\\").join("/"),
  ]);
  console.log(`Evidence candidate: ${id} (${start}s-${end}s)`);
}

console.log("");
console.log("These are time-labeled evidence cuts, not final deliverables.");
console.log("Build the final clips as independent edits under production/clips/.");
