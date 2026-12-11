import { fatal, requireVenv, run } from "./python.mjs";

try {
  run(requireVenv(), ["-m", "backend.ml.train", ...process.argv.slice(2)]);
} catch (error) {
  fatal(error);
}
