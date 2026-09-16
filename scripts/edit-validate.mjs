import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { extname, relative, resolve } from "node:path";
import { exists, loadEditJob, projectRoot, runHypit } from "./edit-utils.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run edit:validate -- <project-name>");
  process.exit(1);
}

const project = await loadEditJob(name);
const p = (...parts) => resolve(project.directory, ...parts);
const rel = (path) => relative(projectRoot, path).split("\\").join("/");
const required = [p("edit-plan.json"), p("production", "main.svml"), p("production", "main.svrun"), p("output", "final.mp4"), p("agent", "result.json")];
for (const path of required) if (!(await exists(path))) throw new Error(`Required artifact missing: ${rel(path)}`);

const plan = JSON.parse(await readFile(p("edit-plan.json"), "utf8"));
if (plan?.format !== "raeved.edit-plan@1") throw new Error("edit-plan.json must use raeved.edit-plan@1");
if (!Array.isArray(plan.operations) || plan.operations.length < 3) throw new Error("At least 3 meaningful edit operations are required.");
const categories = new Set(plan.operations.map((operation) => operation.category).filter(Boolean));
if (categories.size < 2) throw new Error("Edit operations must span at least 2 editorial categories.");

async function collectText(dir) {
  const items = await readdir(dir, { withFileTypes: true }).catch(() => []);
  let result = "";
  for (const item of items) {
    const path = resolve(dir, item.name);
    if (item.isDirectory()) result += await collectText(path);
    else if ([".svml", ".svs", ".js", ".mjs", ".ts", ".tsx"].includes(extname(item.name))) result += "\n" + await readFile(path, "utf8");
  }
  return result;
}

const productionText = await collectText(p("production"));
const tests = {
  transform: /media:Transform|<[^>]*Transform\b/u,
  mediaTrack: /media-track:/u,
  typography: /typo:|typography-track/u,
  captions: /caption-fine:/u,
  audio: /audio:Track|sound:Track/u,
  effects: /effect[s]?:/u,
};
const primitiveFamilies = Object.entries(tests).filter(([, pattern]) => pattern.test(productionText)).map(([family]) => family);
if (primitiveFamilies.length < 2) throw new Error(`Too few native Hypit editing families: ${primitiveFamilies.join(", ") || "none"}.`);

const usesText = tests.typography.test(productionText) || tests.captions.test(productionText);
if (usesText) {
  if (!/\bfill\s*:/u.test(productionText) || !/\b(background|stroke-color|shadow-color)\s*:/u.test(productionText)) {
    throw new Error("Authored text lacks explicit fill plus contrast protection.");
  }
}

const finalVideo = p("output", "final.mp4");
const outputProbe = JSON.parse(runHypit(["media", "probe", rel(finalVideo), "--json"], { capture: true }));
if (!(Number(outputProbe.duration) > 0) || !(Number(outputProbe.width) > 0) || !(Number(outputProbe.height) > 0)) throw new Error("Final video probe is invalid.");

await mkdir(p("qc"), { recursive: true });
const overview = p("qc", "final-overview.jpg");
if (!(await exists(overview))) runHypit(["media", "tile", rel(finalVideo), "--start", "0", "--end", String(outputProbe.duration), "--frames", "16", "--columns", "4", "--cell", "360", "--to", rel(overview)]);

const agentResult = JSON.parse(await readFile(p("agent", "result.json"), "utf8"));
if (agentResult?.status !== "complete" || agentResult?.qcPassed !== true) throw new Error("Codex did not report completed visual QC.");

const report = {
  format: "raeved.edit-qc@1",
  project: project.name,
  passed: true,
  operationCount: plan.operations.length,
  categories: [...categories],
  primitiveFamilies,
  textUsed: usesText,
  outputProbe,
  checkedAt: new Date().toISOString(),
};
await writeFile(p("qc", "report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");
console.log("✓ structured edit plan");
console.log(`✓ ${plan.operations.length} operations across ${categories.size} categories`);
console.log(`✓ Hypit editing families: ${primitiveFamilies.join(", ")}`);
console.log("✓ final render and visual QC");
