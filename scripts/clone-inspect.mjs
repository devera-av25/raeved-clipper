import { mkdir, rm, writeFile } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { exists, loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run clone:inspect -- <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
const analysis = resolve(project.directory, "analysis");
const evidence = resolve(project.directory, "evidence");
await Promise.all([mkdir(analysis, { recursive: true }), mkdir(evidence, { recursive: true })]);

const source = relative(projectRoot, project.source).split("\\").join("/");
const probeText = runHypit(["media", "probe", source, "--json"], { capture: true });
const probe = JSON.parse(probeText);
await writeFile(resolve(analysis, "probe.json"), JSON.stringify(probe, null, 2) + "\n", "utf8");

const boundaryText = runHypit(["media", "boundaries", source, "--json"], { capture: true });
const boundaries = JSON.parse(boundaryText);
await writeFile(resolve(analysis, "boundaries.json"), JSON.stringify(boundaries, null, 2) + "\n", "utf8");

const overview = resolve(evidence, "overview.jpg");
await rm(overview, { force: true });

const overviewArgs = [
  "media", "tile", source,
  "--start", "0",
  "--end", String(probe.duration),
  "--frames", "12",
  "--columns", "4",
  "--cell", "360",
];

const transcript = resolve(analysis, "transcript.json");
if (await exists(transcript)) {
  overviewArgs.push("--transcript", relative(projectRoot, transcript).split("\\").join("/"));
}
overviewArgs.push("--to", relative(projectRoot, overview).split("\\").join("/"));
runHypit(overviewArgs);

const summary = `# Inspection evidence: ${project.name}

Reference: \`${source}\`

Generated deterministic local evidence:

- \`analysis/probe.json\`: duration, frame size, frame rate and audio presence
- \`analysis/boundaries.json\`: mechanical visual-change candidates; these are evidence, not editorial shot labels
- \`evidence/overview.jpg\`: twelve time-labeled samples across the whole source
${await exists(transcript) ? "- `analysis/transcript.json`: timed speech evidence; overview is annotated with it\n" : ""}

## Agent review

Watch the complete reference, not only the overview grid.

Use the evidence to fill:
- \`analysis/ANALYSIS.md\` with the whole-piece explanation and recurring editing systems
- \`analysis/TIMELINE.md\` with source-time-locatable behavior and why each edit occurs
- \`CLIPS.md\` with candidate passages and how each should become a standalone edited clip

The goal is an editable reconstruction of relationships, not a list of timestamps.

For dense events, create additional \`hypit media tile\`, \`frames\` or \`cut\` evidence under \`evidence/\`.
`;
await writeFile(resolve(analysis, "INSPECTION.md"), summary, "utf8");

console.log(`Inspection complete: ${project.name}`);
console.log(`  duration: ${probe.duration}s`);
console.log(`  visual-change candidates: ${boundaries.candidates?.length ?? 0}`);
console.log("  overview: evidence/overview.jpg");
console.log("");
console.log("Next: have Codex/Hypit Skill read the reference plus analysis/INSPECTION.md and reconstruct production/.");
