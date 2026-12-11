import { existsSync } from "node:fs";
import { join } from "node:path";
import { host, launch } from "./dev-processes.mjs";
import { fatal, root } from "./python.mjs";
import { backendService } from "./run-backend.mjs";

try {
  const backend = backendService();
  const vite = join(root, "node_modules", "vite", "bin", "vite.js");
  if (!existsSync(vite)) throw new Error("Frontend dependencies missing. Run npm install first.");
  await launch([
    backend,
    {
      name: "Vite",
      port: 5173,
      url: `http://${host}:5173`,
      command: process.execPath,
      args: [vite, "--host", host, "--port", "5173", "--strictPort"],
    },
  ]);
} catch (error) {
  fatal(error);
}
