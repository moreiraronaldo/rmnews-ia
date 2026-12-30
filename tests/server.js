import { spawn } from "node:child_process";
import { once } from "node:events";
import { createRequire } from "node:module";

const STARTUP_TIMEOUT = 30_000;

// Executa o Next.js diretamente, sem npm ou npx no meio, para que o sinal de
// encerramento chegue ao próprio servidor.
const nextBin = createRequire(import.meta.url).resolve("next/dist/bin/next");

function waitForUrl(server) {
  return new Promise((resolve, reject) => {
    let output = "";
    const fail = (reason) => reject(new Error(`${reason}\n${output}`));
    const timer = setTimeout(
      () => fail("O servidor demorou demais para iniciar."),
      STARTUP_TIMEOUT,
    );

    const onData = (chunk) => {
      output += chunk;
      const url = output.match(/http:\/\/localhost:\d+/)?.[0];
      if (url && output.includes("Ready")) {
        clearTimeout(timer);
        resolve(url);
      }
    };
    server.stdout.on("data", onData);
    server.stderr.on("data", onData);
    server.once("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });
    server.once("exit", (code) => {
      clearTimeout(timer);
      fail(`O servidor encerrou antes de iniciar (código ${code}).`);
    });
  });
}

async function stop(server) {
  if (server.exitCode !== null || server.signalCode !== null) return;
  const exited = once(server, "exit");
  server.kill();
  const timer = setTimeout(() => server.kill("SIGKILL"), 5_000);
  await exited;
  clearTimeout(timer);
}

export default async function setup(project) {
  // A porta 0 faz o sistema escolher uma livre, sem conflitar com o `npm run dev`.
  const server = spawn(process.execPath, [nextBin, "start", "-p", "0"], {
    env: { ...process.env, NODE_ENV: "production" },
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    project.provide("baseUrl", await waitForUrl(server));
  } catch (error) {
    await stop(server);
    throw error;
  }

  return () => stop(server);
}
