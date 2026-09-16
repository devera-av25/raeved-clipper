import { lstat, mkdir, readFile, readdir, readlink, rm, symlink } from "node:fs/promises";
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

await mkdir(scopeRoot, { recursive: true });

const entries = await readdir(packagesRoot, { withFileTypes: true });
let created = 0;
let kept = 0;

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

  if (await exists(target)) {
    const stat = await lstat(target);
    if (stat.isSymbolicLink()) {
      const current = await readlink(target);
      const currentResolved = resolve(dirname(target), current);
      if (currentResolved === source) {
        kept += 1;
        continue;
      }
      await rm(target, { recursive: true, force: true });
    } else {
      kept += 1;
      continue;
    }
  }

  const linkTarget = process.platform === "win32" ? source : relative(dirname(target), source);
  await symlink(linkTarget, target, process.platform === "win32" ? "junction" : "dir");
  created += 1;
}

console.log("Hypit compatibility links ready: " + created + " created, " + kept + " already available.");
