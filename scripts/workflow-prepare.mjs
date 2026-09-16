import { loadProject } from "./clone-utils.mjs";
import { writeWorkflowTasks } from "./workflow-tasks.mjs";

const [name] = process.argv.slice(2);
if (!name) {
  console.error("Usage: npm run workflow:prepare -- <project-name>");
  process.exit(1);
}

const project = await loadProject(name);
await writeWorkflowTasks(project.directory, project.name);

console.log(`Workflow tasks prepared for ${project.name}:`);
console.log(`  projects/${project.name}/tasks/01_RECONSTRUCT.md`);
console.log(`  projects/${project.name}/tasks/02_EDIT_VARIANT.md`);
console.log(`  projects/${project.name}/tasks/03_CREATE_CLIPS.md`);
