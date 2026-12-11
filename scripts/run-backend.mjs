import { pathToFileURL } from "node:url";
import { host, launch } from "./dev-processes.mjs";
import { fatal, requireVenv } from "./python.mjs";

export function backendService() {
  return {
    name: "FastAPI",
    port: 8000,
    url: `http://${host}:8000/health`,
    command: requireVenv(),
    args: ["-m", "uvicorn", "backend.main:app", "--host", host, "--port", "8000", "--no-access-log"],
    requiresModel: true,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    await launch([backendService()]);
  } catch (error) {
    fatal(error);
  }
}
