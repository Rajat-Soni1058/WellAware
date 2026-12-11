import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export const root = fileURLToPath(new URL("../", import.meta.url));
export const windows = process.platform === "win32";
export const venvPython = join(root, ".venv", ...(windows ? ["Scripts", "python.exe"] : ["bin", "python"]));
export const env = { ...process.env, PYTHONUTF8: "1" };

export function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, env, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`${command} exited with ${result.status ?? result.signal}.`);
}

export function requireVenv() {
  if (!existsSync(venvPython)) {
    throw new Error("Python environment missing. Run npm run setup:all first.");
  }
  return venvPython;
}

export function findPython() {
  const commands = process.env.WELLAWARE_PYTHON
    ? [[process.env.WELLAWARE_PYTHON]]
    : windows
      ? [["py", "-3.12"], ["py", "-3.11"], ["python"], ["python3"]]
      : [["python3.12"], ["python3.11"], ["python3"], ["python"]];
  for (const [command, ...args] of commands) {
    const probe = spawnSync(command, [
      ...args, "-c",
      "import sys,struct; sys.exit(0 if sys.version_info[:2] in ((3,11),(3,12)) and struct.calcsize('P') == 8 else 1)",
    ], { cwd: root, env, stdio: "ignore" });
    if (probe.status === 0) return [command, ...args];
  }
  throw new Error("Install 64-bit Python 3.12 or 3.11, or set WELLAWARE_PYTHON to its executable.");
}

export function fatal(error) {
  console.error(error.message);
  process.exitCode = 1;
}
