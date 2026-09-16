import { mkdir, rm } from "node:fs/promises";
import { dirname, relative, resolve } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { exists, loadProject, projectRoot, runHypit } from "./clone-utils.mjs";

function runHypitJsonStreaming(args) {
  return new Promise((resolvePromise, reject) => {
    const child = spawn("hypit", args, { cwd: projectRoot, env: process.env });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", chunk => { stdout += chunk.toString(); });
    child.stderr.on("data", chunk => {
      const text = chunk.toString();
      stderr += text;
      process.stderr.write(text);
    });
    child.on("error", reject);
    child.on("close", code => {
      if (code !== 0) {
        reject(new Error(`hypit ${args.join(" ")} failed with exit code ${code}\n${stderr.trim()}`));
        return;
      }
      try {
        resolvePromise(JSON.parse(stdout));
      } catch (error) {
        reject(new Error(`Could not parse Hypit JSON result.\n${stdout.trim()}\n${error.message}`));
      }
    });
  });
}

export async function renderAndExport(project, runFile, outputFile) {
  if (!(await exists(runFile))) throw new Error(`Hypit Run not found: ${runFile}`);

  const run = relative(projectRoot, runFile).split("\\").join("/");
  const result = await runHypitJsonStreaming([
    "build", run,
    "--workspace", ".",
    "--runtime", "./hypit.runtime.json",
    "--follow",
    "--json",
  ]);

  const buildId = result?.build?.id;
  if (!buildId) throw new Error("Hypit build completed without a build id.");

  await mkdir(dirname(outputFile), { recursive: true });
  await rm(outputFile, { force: true });
  const target = relative(projectRoot, outputFile).split("\\").join("/");

  runHypit([
    "get", buildId,
    "--output", "final.video",
    "--to", target,
    "--workspace", ".",
  ]);

  console.log("");
  console.log("Render completed and exported.");
  console.log(`Build: ${buildId}`);
  console.log(`File:  ${target}`);
  return { buildId, outputFile };
}

const invokedDirectly = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const [kind, name] = process.argv.slice(2);
  if (!["clone", "edited"].includes(kind) || !name) {
    console.error("Usage: node scripts/render-export.mjs <clone|edited> <project-name>");
    process.exit(1);
  }

  const project = await loadProject(name);
  const runFile = resolve(project.directory, "production", `${kind}.svrun`);
  const outputFile = resolve(project.directory, "outputs", kind === "clone" ? "clone.mp4" : "edited.mp4");
  await renderAndExport(project, runFile, outputFile);
}
