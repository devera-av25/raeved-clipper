import { readFile, stat } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { exists, loadEditJob, projectRoot, runHypit } from "./edit-utils.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run edit:validate -- <project-name>");
  process.exit(1);
}

const project = await loadEditJob(name);
const referenceRoot = resolve(project.directory, "references", "source");
const productionRoot = project.production;
const p = (...parts) => resolve(project.directory, ...parts);
const rel = (path) => relative(projectRoot, path).split("\\").join("/");

const required = [
  resolve(referenceRoot, "ANALYSIS.md"),
  resolve(referenceRoot, "TIMELINE.md"),
  resolve(productionRoot, "BRIEF.md"),
  resolve(productionRoot, "TREATMENT.md"),
  p("output", "final.mp4"),
  p("agent", "result.json"),
];
for (const path of required) {
  if (!(await exists(path))) throw new Error(`Required Hypit project artifact missing: ${rel(path)}`);
}

async function requireDevelopedMarkdown(path, label) {
  const text = await readFile(path, "utf8");
  if (text.length < 300 || /To be developed by|To be developed from/u.test(text)) {
    throw new Error(`${label} was not meaningfully developed: ${rel(path)}`);
  }
}
await requireDevelopedMarkdown(resolve(referenceRoot, "ANALYSIS.md"), "Reference Analysis");
await requireDevelopedMarkdown(resolve(referenceRoot, "TIMELINE.md"), "Reference Timeline");
await requireDevelopedMarkdown(resolve(productionRoot, "TREATMENT.md"), "Treatment");

for (const dirName of ["authors", "runs"]) {
  const dir = resolve(productionRoot, dirName);
  const entries = await import("node:fs/promises").then(({ readdir }) => readdir(dir).catch(() => []));
  if (entries.length === 0) throw new Error(`Hypit production has no files in ${rel(dir)}`);
}

const finalVideo = p("output", "final.mp4");
const outputProbe = JSON.parse(runHypit(["media", "probe", rel(finalVideo), "--json"], { capture: true }));
if (!(Number(outputProbe.duration) > 0) || !(Number(outputProbe.width) > 0) || !(Number(outputProbe.height) > 0)) {
  throw new Error("Final video probe is invalid.");
}

const result = JSON.parse(await readFile(p("agent", "result.json"), "utf8"));
if (result?.status !== "complete") throw new Error("Editing agent did not report completion.");
if (result?.watchedFinal !== true) throw new Error("Done means watched: final MP4 was not reported as watched.");
if (result?.briefSatisfied !== true) throw new Error("Final MP4 was not judged to satisfy the Brief.");
if (result?.treatmentRealized !== true) throw new Error("Final MP4 was not judged to realize the Treatment.");

const finalStat = await stat(finalVideo);
if (!(finalStat.size > 0)) throw new Error("Final MP4 is empty.");

console.log("✓ reference ANALYSIS.md developed");
console.log("✓ reference TIMELINE.md developed");
console.log("✓ production BRIEF.md + TREATMENT.md developed");
console.log("✓ Hypit authors/ and runs/ present");
console.log("✓ final MP4 probes correctly");
console.log("✓ final deliverable watched against Brief and Treatment");
