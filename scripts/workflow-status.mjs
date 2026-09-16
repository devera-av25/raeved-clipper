import { readdir } from "node:fs/promises";
import { resolve } from "node:path";
import { exists, loadProject } from "./clone-utils.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run workflow:status -- <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
const p = (...parts) => resolve(project.directory, ...parts);
const clipRuns = await readdir(p("production", "clips"), { withFileTypes: true })
  .then(items => items.filter(item => item.isFile() && item.name.endsWith(".svrun")).map(item => item.name).sort())
  .catch(() => []);
const clipOutputs = await readdir(p("outputs", "clips"), { withFileTypes: true })
  .then(items => items.filter(item => item.isFile() && item.name.endsWith(".mp4")).map(item => item.name).sort())
  .catch(() => []);

const rows = [
  ["inspection", await exists(p("analysis", "INSPECTION.md"))],
  ["analysis", await exists(p("analysis", "ANALYSIS.md"))],
  ["timeline", await exists(p("analysis", "TIMELINE.md"))],
  ["clone run", await exists(p("production", "clone.svrun"))],
  ["clone mp4", await exists(p("outputs", "clone.mp4"))],
  ["edit plan", await exists(p("EDIT_PLAN.md"))],
  ["edited run", await exists(p("production", "edited.svrun"))],
  ["edited mp4", await exists(p("outputs", "edited.mp4"))],
  ["clip runs", clipRuns.length > 0],
  ["clip mp4s", clipOutputs.length > 0],
];

console.log(`Workflow status: ${project.name}\n`);
for (const [label, ok] of rows) console.log(`${ok ? "✓" : "·"} ${label}`);
if (clipRuns.length) console.log(`\nClip runs: ${clipRuns.join(", ")}`);
if (clipOutputs.length) console.log(`Clip outputs: ${clipOutputs.join(", ")}`);

if (!(await exists(p("production", "clone.svrun")))) {
  console.log("\nNext agent task: tasks/01_RECONSTRUCT.md");
} else if (!(await exists(p("production", "edited.svrun")))) {
  console.log("\nNext agent task: tasks/02_EDIT_VARIANT.md");
} else if (clipRuns.length === 0) {
  console.log("\nNext agent task: tasks/03_CREATE_CLIPS.md");
} else {
  console.log("\nAuthoring outputs exist. Plan/render anything not yet exported.");
}
