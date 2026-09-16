import { lstat, mkdir, readFile, readdir, readlink, rm, symlink } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const scopeRoot = join(projectRoot, "node_modules", "@hypit");
const distributionRoot = join(scopeRoot, "hypit");
const packagesRoot = join(distributionRoot, "packages");

async function exists(path) {
  try {
    await lstat(path);
    return true;
  } catch (error) {
    if (error?.code === "ENOENT") return false;
    throw error;
  }
}

if (!(await exists(packagesRoot))) {
  console.error("Hypit distribution is not installed. Run npm install first.");
  process.exit(1);
}

async function ensureLink(source, target) {
  if (await exists(target)) {
    const stat = await lstat(target);
    if (stat.isSymbolicLink()) {
      const current = await readlink(target);
      const currentResolved = resolve(dirname(target), current);
      if (currentResolved === source) {
        return "kept";
      }
      await rm(target, { recursive: true, force: true });
    } else {
      return "kept";
    }
  }

  await mkdir(dirname(target), { recursive: true });
  const linkTarget = process.platform === "win32" ? source : relative(dirname(target), source);
  await symlink(linkTarget, target, process.platform === "win32" ? "junction" : "dir");
  return "created";
}

function getMachinePackageRoot() {
  const platform = process.platform;
  const home = homedir();
  const env = process.env;
  let hostStateRoot;
  if (platform === "darwin") {
    hostStateRoot = join(home, "Library", "Application Support", "Hypit");
  } else if (platform === "win32") {
    const local = env.LOCALAPPDATA;
    hostStateRoot = join(local === undefined || local.trim().length === 0
      ? join(home, "AppData", "Local")
      : local, "Hypit");
  } else {
    const state = env.XDG_STATE_HOME;
    hostStateRoot = join(state === undefined || state.trim().length === 0
      ? join(home, ".local", "state")
      : state, "hypit");
  }
  return join(resolve(hostStateRoot), "packages");
}

await mkdir(scopeRoot, { recursive: true });

// 1. Link internal @hypit/* workspace packages
const entries = await readdir(packagesRoot, { withFileTypes: true });
let hypitCreated = 0;
let hypitKept = 0;

for (const entry of entries) {
  if (!entry.isDirectory()) continue;

  const source = join(packagesRoot, entry.name);
  const manifestPath = join(source, "package.json");
  if (!(await exists(manifestPath))) continue;

  let manifest;
  try {
    manifest = JSON.parse(await readFile(manifestPath, "utf8"));
  } catch {
    continue;
  }

  if (typeof manifest.name !== "string" || !manifest.name.startsWith("@hypit/")) continue;
  if (manifest.name === "@hypit/hypit") continue;

  const packageName = manifest.name.slice("@hypit/".length);
  const target = join(scopeRoot, packageName);
  const res = await ensureLink(source, target);
  if (res === "created") hypitCreated += 1;
  else if (res === "kept") hypitKept += 1;
}

console.log(`Hypit compatibility links ready: ${hypitCreated} created, ${hypitKept} already available.`);

// 2. Link upstream machine packages (e.g. @hyperframes/*, hyperframes)
const machinePackageRoot = getMachinePackageRoot();
let machineCreated = 0;
let machineKept = 0;

if (await exists(machinePackageRoot)) {
  const hyperframesScope = join(machinePackageRoot, "@hyperframes");
  if (await exists(hyperframesScope)) {
    const hyperframesEntries = await readdir(hyperframesScope, { withFileTypes: true });
    for (const entry of hyperframesEntries) {
      if (!entry.isDirectory()) continue;
      const pkgDir = join(hyperframesScope, entry.name);
      const versions = await readdir(pkgDir, { withFileTypes: true });
      for (const ver of versions) {
        if (!ver.isDirectory()) continue;
        const targetNestedModules = join(pkgDir, ver.name, "node_modules", "@hyperframes");
        if (await exists(targetNestedModules)) {
          const installedPkgs = await readdir(targetNestedModules, { withFileTypes: true });
          for (const installed of installedPkgs) {
            if (!installed.isDirectory()) continue;
            const source = join(targetNestedModules, installed.name);
            const target = join(projectRoot, "node_modules", "@hyperframes", installed.name);
            const res = await ensureLink(source, target);
            if (res === "created") machineCreated += 1;
            else if (res === "kept") machineKept += 1;
          }
        }
      }
    }
  }

  const hyperframesDir = join(machinePackageRoot, "hyperframes");
  if (await exists(hyperframesDir)) {
    const versions = await readdir(hyperframesDir, { withFileTypes: true });
    for (const ver of versions) {
      if (!ver.isDirectory()) continue;
      const source = join(hyperframesDir, ver.name, "node_modules", "hyperframes");
      if (await exists(source)) {
        const target = join(projectRoot, "node_modules", "hyperframes");
        const res = await ensureLink(source, target);
        if (res === "created") machineCreated += 1;
        else if (res === "kept") machineKept += 1;
      }
    }
  }

  console.log(`HyperFrames compatibility links ready: ${machineCreated} created, ${machineKept} already available.`);
} else {
  console.log(`Hypit machine packages not found under ${machinePackageRoot}. Run "npm run prepare:hyperframes" to install and link them.`);
}
