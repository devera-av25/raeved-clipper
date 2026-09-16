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
const required = [p("profile.json"), p("edit-plan.json"), p("production", "main.svml"), p("production", "main.svrun"), p("output", "final.mp4"), p("agent", "result.json")];
for (const path of required) if (!(await exists(path))) throw new Error(`Required artifact missing: ${rel(path)}`);

const profile = JSON.parse(await readFile(p("profile.json"), "utf8"));
if (profile?.format !== "raeved.edit-profile@1") throw new Error("profile.json must use raeved.edit-profile@1");

const plan = JSON.parse(await readFile(p("edit-plan.json"), "utf8"));
if (plan?.format !== "raeved.edit-plan@1") throw new Error("edit-plan.json must use raeved.edit-plan@1");

const minimumOperations = Number(profile.minimumOperations ?? 3);
const minimumCategories = Number(profile.minimumCategories ?? 2);
if (!Array.isArray(plan.operations) || plan.operations.length < minimumOperations) {
  throw new Error(`At least ${minimumOperations} meaningful edit operations are required by profile '${profile.name}'.`);
}
const categories = new Set(plan.operations.map((operation) => operation.category).filter(Boolean));
if (categories.size < minimumCategories) {
  throw new Error(`Edit operations must span at least ${minimumCategories} editorial categories.`);
}

const miniTitles = plan.signatureElements?.miniTitles ?? [];
const motionAccents = plan.signatureElements?.motionAccents ?? [];
if (profile.miniTitles?.required && miniTitles.length < Number(profile.miniTitles.min ?? 1)) {
  throw new Error(`Creator profile requires at least ${profile.miniTitles.min} planned mini-titles.`);
}
if (profile.motionAccents?.required && motionAccents.length < Number(profile.motionAccents.min ?? 1)) {
  throw new Error(`Creator profile requires at least ${profile.motionAccents.min} planned motion accents.`);
}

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

if (profile.miniTitles?.required && !tests.typography.test(productionText)) {
  throw new Error("Creator profile requires native Hypit typography for mini-titles.");
}
if (profile.miniTitles?.animated) {
  const hasMotionAuthoring = /\bmotion\s*=|cue-enter|enter-|translate|scale|spring|active-response|animation/iu.test(productionText);
  if (!hasMotionAuthoring) throw new Error("Creator profile requires visible animation/motion authoring for titles or accents.");
}

const usesText = tests.typography.test(productionText) || tests.captions.test(productionText);
if (usesText && profile.text?.requireContrastProtection !== false) {
  if (!/\bfill\s*:/u.test(productionText) || !/\b(background|stroke-color|shadow-color)\s*:/u.test(productionText)) {
    throw new Error("Authored text lacks explicit fill plus contrast protection.");
  }
}

const sourceProbe = JSON.parse(await readFile(p("analysis", "source-probe.json"), "utf8"));
const sourceHasAudio = Boolean(sourceProbe.hasAudio);
const narrationRequired = Boolean(profile.narration?.requiredWhenSourceSilent && !sourceHasAudio);
if (narrationRequired) {
  if (plan.narration?.used !== true || !Array.isArray(plan.narration?.lines) || plan.narration.lines.length === 0) {
    throw new Error("Creator profile requires short local narration for a silent source.");
  }
  if (!tests.audio.test(productionText)) throw new Error("Narration is planned but no Hypit audio/sound track is authored.");
  if (!(await exists(p("production", "narration.wav")))) throw new Error("Required local narration.wav is missing.");
}

const finalVideo = p("output", "final.mp4");
const outputProbe = JSON.parse(runHypit(["media", "probe", rel(finalVideo), "--json"], { capture: true }));
if (!(Number(outputProbe.duration) > 0) || !(Number(outputProbe.width) > 0) || !(Number(outputProbe.height) > 0)) throw new Error("Final video probe is invalid.");
if (narrationRequired && !outputProbe.hasAudio) throw new Error("Narration was required but the final video has no audio stream.");

await mkdir(p("qc"), { recursive: true });
const overview = p("qc", "final-overview.jpg");
if (!(await exists(overview))) runHypit(["media", "tile", rel(finalVideo), "--start", "0", "--end", String(outputProbe.duration), "--frames", "16", "--columns", "4", "--cell", "360", "--to", rel(overview)]);

const agentResult = JSON.parse(await readFile(p("agent", "result.json"), "utf8"));
if (agentResult?.status !== "complete" || agentResult?.qcPassed !== true) throw new Error("Codex did not report completed visual QC.");

const report = {
  format: "raeved.edit-qc@1",
  project: project.name,
  profile: profile.name,
  passed: true,
  operationCount: plan.operations.length,
  categories: [...categories],
  miniTitleCount: miniTitles.length,
  motionAccentCount: motionAccents.length,
  narrationUsed: Boolean(plan.narration?.used),
  primitiveFamilies,
  textUsed: usesText,
  outputProbe,
  checkedAt: new Date().toISOString(),
};
await writeFile(p("qc", "report.json"), JSON.stringify(report, null, 2) + "\n", "utf8");

console.log(`✓ profile: ${profile.name}`);
console.log(`✓ ${plan.operations.length} operations across ${categories.size} categories`);
console.log(`✓ ${miniTitles.length} mini-titles and ${motionAccents.length} motion accents`);
console.log(`✓ narration: ${plan.narration?.used ? "used" : "not used"}`);
console.log(`✓ Hypit editing families: ${primitiveFamilies.join(", ")}`);
console.log("✓ final render and visual QC");
