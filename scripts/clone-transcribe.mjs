import { mkdir, rm } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

const [name, language] = process.argv.slice(2);
if (!name || !language) {
  console.error("Usage: npm run clone:transcribe -- <project-name> <language>");
  process.exit(1);
}

const project = await loadProject(name);
const analysis = resolve(project.directory, "analysis");
await mkdir(analysis, { recursive: true });

const transcript = resolve(analysis, "transcript.json");
await rm(transcript, { force: true });

const source = relative(projectRoot, project.source).split("\\").join("/");
const target = relative(projectRoot, transcript).split("\\").join("/");

runHypit(["transcribe", source, "--language", language, "--to", target]);

console.log(`Transcript written: ${target}`);
console.log("");
console.log("Rerun inspection to annotate the overview with word timing:");
console.log(`  npm run clone:inspect -- ${project.name}`);
