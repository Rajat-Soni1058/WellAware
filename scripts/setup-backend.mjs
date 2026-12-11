import { existsSync } from "node:fs";
import { fatal, findPython, run, venvPython } from "./python.mjs";

try {
  if (!existsSync(venvPython)) {
    const [python, ...args] = findPython();
    run(python, [...args, "-m", "venv", ".venv"]);
  }
  run(venvPython, ["-m", "pip", "install", "--disable-pip-version-check", "-r", "backend/requirements.txt"]);
  run(venvPython, ["-m", "backend.ml.train", "--if-missing"]);
} catch (error) {
  fatal(error);
}
