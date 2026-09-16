# Projects

Each directory under `projects/` is one self-contained edit job.

Create and run a complete job with:

```bash
npm run edit -- <video-path> [project-name]
```

Canonical layout:

```text
projects/<name>/
  job.json
  input/
  analysis/
  edit-plan.json
  production/
  qc/
  output/
  agent/
```

Do not manually create alternate layouts.
