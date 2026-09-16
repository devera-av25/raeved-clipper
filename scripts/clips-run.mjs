import { readdir } from "node:fs/promises";
import { basename, relative, resolve } from "node:path";
import { loadProject, projectRoot, runHypit } from "./clone-utils.mjs";
import { renderAndExport } from "./render-export.mjs";

const [mode, name] = process.argv.slice(2);
if (!["plan", "render"].includes(mode) || !name) {
  console.error("Usage: node scripts/clips-run.mjs <plan|render> <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
const clipsDir = resolve(project.directory, "production", "clips");
const runs = await readdir(clipsDir, { withFileTypes: true })
  .then(items => items.filter(item => item.isFile() && item.name.endsWith(".svrun")).map(item => item.name).sort())
  .catch(() => []);

if (runs.length === 0) {
  throw new Error(`No clip runs found under ${clipsDir}. Have Codex/Hypit complete tasks/03_CREATE_CLIPS.md first.`);
}

for (const nameOfRun of runs) {
  const runFile = resolve(clipsDir, nameOfRun);
  const stem = basename(nameOfRun, ".svrun");
  if (mode === "plan") {
    console.log(`\nPlanning clip: ${stem}`);
    const run = relative(projectRoot, runFile).split("\\").join("/");
    runHypit(["plan", run, "--workspace", ".", "--runtime", "./hypit.runtime.json"]);
  } else {
    console.log(`\nRendering clip: ${stem}`);
    const output = resolve(project.directory, "outputs", "clips", `${stem}.mp4`);
    await renderAndExport(project, runFile, output);
  }
}
