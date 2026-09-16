import { relative, resolve } from "node:path";
import { exists, loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

const [mode, name, runArg] = process.argv.slice(2);
if (!["plan", "build"].includes(mode) || !name) {
  console.error("Usage: node scripts/clone-run.mjs <plan|build> <project-name> [run-file]");
  process.exit(1);
}

const project = await loadProject(name);
const runFile = resolve(project.directory, runArg ?? "production/clone.svrun");
if (!(await exists(runFile))) {
  throw new Error(`Hypit Run not found: ${runFile}. Reconstruct production/ first.`);
}

const run = relative(projectRoot, runFile).split("\\").join("/");
const args = [
  mode === "plan" ? "plan" : "build",
  run,
  "--workspace", ".",
  "--runtime", "./hypit.runtime.json",
];
if (mode === "build") args.push("--follow");

runHypit(args);
