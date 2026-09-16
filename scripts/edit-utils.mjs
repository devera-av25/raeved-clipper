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

export function normalizeName(value) {
  const cleaned = String(value ?? "").trim();
  if (!/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(cleaned)) {
    throw new Error("Project name must use letters, numbers, dot, underscore or dash.");
  }
  return cleaned;
}

export function projectDirectory(name) {
  return resolve(projectRoot, "projects", normalizeName(name));
}

export async function loadEditJob(name) {
  const directory = projectDirectory(name);
  const manifestPath = resolve(directory, "job.json");
  if (!(await exists(manifestPath))) {
    throw new Error(`Edit job not found: ${name}. Run npm run edit -- <video> [name] first.`);
  }
  const manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  if (manifest?.format !== "raeved.hypit-edit-job@2" || typeof manifest.reference !== "string") {
    throw new Error(`Invalid or legacy edit job manifest: ${manifestPath}. Recreate with --force.`);
  }
  return {
    name: normalizeName(name),
    directory,
    manifest,
    reference: resolve(projectRoot, manifest.reference),
    production: resolve(projectRoot, manifest.production),
    output: resolve(projectRoot, manifest.output),
  };
}

export function runCommand(command, args, { capture = false, cwd = projectRoot } = {}) {
  const result = spawnSync(command, args, {
    cwd,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "pipe"] : "inherit",
  });
  if (result.error) throw result.error;
  if (result.status !== 0) {
    const detail = capture ? [result.stdout, result.stderr].filter(Boolean).join("\n").trim() : "";
    throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}${detail ? `\n${detail}` : ""}`);
  }
  return capture ? String(result.stdout ?? "") : "";
}

export function runHypit(args, options = {}) {
  return runCommand("hypit", args, options);
}
