import { readFile, stat } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

export const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export async function exists(path) {
  try {
    await stat(path);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

export function normalizeProjectName(value) {
  const cleaned = String(value ?? "").trim();
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(cleaned)) {
    throw new Error("Project name must use letters, numbers, dot, underscore or dash.");
  }
  return cleaned;
}

export function projectDirectory(name) {
  return resolve(projectRoot, "projects", normalizeProjectName(name));
}

export async function loadProject(name) {
  const directory = projectDirectory(name);
  const manifestPath = resolve(directory, "project.json");
  if (!(await exists(manifestPath))) {
    throw new Error(`Clone project not found: ${name}. Run npm run clone:init first.`);
  }
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest?.format !== "raeved.clone-project@1" || typeof manifest.source !== "string") {
    throw new Error(`Invalid clone project manifest: ${manifestPath}`);
  }
  return {
    name: normalizeProjectName(name),
    directory,
    manifest,
    source: resolve(projectRoot, manifest.source),
  };
}

export function runHypit(args, { capture = false } = {}) {
  const result = spawnSync("hypit", args, {
    cwd: projectRoot,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });

  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = capture ? [result.stdout, result.stderr].filter(Boolean).join("\n").trim() : "";
    throw new Error(`hypit ${args.join(" ")} failed with exit code ${result.status}${detail ? `\n${detail}` : ""}`);
  }
  return capture ? String(result.stdout ?? "") : "";
}
