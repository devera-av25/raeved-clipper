import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2);
const value = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

const textArg = value("--text");
const textFile = value("--text-file");
const to = value("--to");
const voice = value("--voice");
const rate = value("--rate") ?? "185";

if (!to || (!textArg && !textFile)) {
  console.error("Usage: node scripts/narrate-local.mjs (--text <text> | --text-file <path>) --to <output.wav> [--voice <name>] [--rate <wpm>]");
  process.exit(1);
}

if (process.platform !== "darwin") {
  throw new Error("Local narration currently supports macOS via the built-in 'say' command. Add another local backend before using it on this platform.");
}

const text = textArg ?? await readFile(resolve(textFile), "utf8");
if (!text.trim()) throw new Error("Narration text is empty.");

const temp = await mkdtemp(join(tmpdir(), "raeved-narration-"));
const aiff = join(temp, "narration.aiff");
const output = resolve(to);

try {
  const sayArgs = ["-o", aiff, "-r", String(rate)];
  if (voice) sayArgs.push("-v", voice);
  sayArgs.push(text.trim());

  const say = spawnSync("say", sayArgs, { stdio: "inherit" });
  if (say.error) throw say.error;
  if (say.status !== 0) throw new Error(`say failed with exit code ${say.status}`);

  const ffmpeg = spawnSync("ffmpeg", ["-y", "-i", aiff, "-ar", "48000", "-ac", "1", output], { stdio: "inherit" });
  if (ffmpeg.error) throw ffmpeg.error;
  if (ffmpeg.status !== 0) throw new Error(`ffmpeg failed with exit code ${ffmpeg.status}`);

  console.log(output);
} finally {
  await rm(temp, { recursive: true, force: true });
}
