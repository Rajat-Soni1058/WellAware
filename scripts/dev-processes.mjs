import { spawn, spawnSync } from "node:child_process";
import { createServer } from "node:net";
import { setTimeout as delay } from "node:timers/promises";
import { env, root, windows } from "./python.mjs";

export const host = "127.0.0.1";

function checkPort(port) {
  return new Promise((resolve, reject) => {
    const server = createServer();
    server.once("error", (error) => reject(new Error(
      error.code === "EADDRINUSE"
        ? `Port ${port} is already in use. Stop the existing server before starting another instance.`
        : `Could not listen on ${host}:${port} (${error.code}).`,
    )));
    server.listen(port, host, () => server.close(resolve));
  });
}

function stopChild(child) {
  if (!child.pid || child.exitCode !== null || child.signalCode !== null) return;
  if (windows) {
    const result = spawnSync("taskkill.exe", ["/pid", String(child.pid), "/t", "/f"], { stdio: "ignore" });
    if (result.status !== 0) child.kill();
  } else {
    try {
      process.kill(-child.pid, "SIGTERM");
    } catch (error) {
      if (error.code !== "ESRCH") throw error;
    }
  }
}

async function waitForReady(service, signal) {
  const deadline = Date.now() + 60_000;
  while (!signal.aborted && Date.now() < deadline) {
    let response;
    try {
      response = await fetch(service.url, {
        signal: AbortSignal.any([signal, AbortSignal.timeout(1500)]),
      });
    } catch {
      // The server may still be initializing or loading the model.
    }
    if (response?.ok) {
      if (service.requiresModel) {
        const health = await response.json();
        if (!health.model_available) {
          throw new Error(`Model ${health.model_status}. Run npm run setup:all or npm run train:model, then restart.`);
        }
      } else {
        await response.body?.cancel();
      }
      return;
    }
    await delay(250, undefined, { signal });
  }
  throw new Error(`${service.name} did not become ready at ${service.url} within 60 seconds.`);
}

export async function launch(services) {
  await Promise.all(services.map(({ port }) => checkPort(port)));

  const children = [];
  const controller = new AbortController();
  const stop = () => {
    if (controller.signal.aborted) return;
    controller.abort();
    children.forEach(stopChild);
  };
  process.once("SIGINT", stop);
  process.once("SIGTERM", stop);
  try {
    const exits = services.map((service) => {
      const child = spawn(service.command, service.args, {
        cwd: root, env, stdio: "inherit", detached: !windows,
      });
      children.push(child);
      return new Promise((resolve, reject) => {
        child.once("error", (error) => reject(new Error(`${service.name}: ${error.message}`)));
        child.once("exit", (code, signal) => {
          if (controller.signal.aborted) resolve();
          else reject(new Error(`${service.name} exited (${code ?? signal}).`));
        });
      });
    });

    const exit = Promise.race(exits);
    await Promise.race([exit, Promise.all(services.map((service) => waitForReady(service, controller.signal)))]);
    if (!controller.signal.aborted) {
      console.log(`Ready: ${services.map(({ name, url }) => `${name} ${url}`).join(" | ")}`);
      await exit;
    }
  } catch (error) {
    if (!controller.signal.aborted) throw error;
  } finally {
    stop();
    process.removeListener("SIGINT", stop);
    process.removeListener("SIGTERM", stop);
  }
}
