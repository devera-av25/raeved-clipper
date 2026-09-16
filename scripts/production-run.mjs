import { relative, resolve } from "node:path";
import { exists, loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

const [mode, kind, name] = process.argv.slice(2);
if (mode !== "plan" || !["clone", "edited"].includes(kind) || !name) {
  console.error("Usage: node scripts/production-run.mjs plan <clone|edited> <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
const runFile = resolve(project.directory, "production", `${kind}.svrun`);
if (!(await exists(runFile))) {
  const task = kind === "clone" ? "tasks/01_RECONSTRUCT.md" : "tasks/02_EDIT_VARIANT.md";
  throw new Error(`Missing ${runFile}. Have Codex/Hypit complete ${task} first.`);
}

const run = relative(projectRoot, runFile).split("\\").join("/");
runHypit(["plan", run, "--workspace", ".", "--runtime", "./hypit.runtime.json"]);
