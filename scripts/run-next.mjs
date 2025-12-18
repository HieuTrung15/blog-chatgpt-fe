import { spawn } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function getNextBin() {
  return path.join(__dirname, "..", "node_modules", "next", "dist", "bin", "next");
}

export function runNext({ args, nodeEnv }) {
  const env = { ...process.env, NODE_ENV: nodeEnv };
  delete env.__NEXT_PRIVATE_STANDALONE_CONFIG;

  const child = spawn(process.execPath, [getNextBin(), ...args], {
    stdio: "inherit",
    env,
  });

  child.on("exit", (code) => process.exit(code ?? 1));
}

