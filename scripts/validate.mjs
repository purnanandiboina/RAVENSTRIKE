import { spawn } from "node:child_process";
import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";

const root = process.cwd();
const jsDirs = ["bin", "src", "scripts", "tests"];
const jsonDirs = ["schemas", join("tests", "fixtures"), "examples"];

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

function run(command, args) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: "pipe" });
    let stderr = "";
    child.stderr.on("data", (chunk) => { stderr += chunk; });
    child.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(stderr.trim() || `${command} exited with ${code}`));
    });
  });
}

async function main() {
  let jsCount = 0;
  for (const dir of jsDirs) {
    const files = (await walk(join(root, dir))).filter((file) => /\.(js|mjs)$/.test(file));
    for (const file of files) {
      await run(process.execPath, ["--check", file]);
      jsCount += 1;
    }
  }

  let jsonCount = 0;
  for (const dir of jsonDirs) {
    const files = (await walk(join(root, dir))).filter((file) => file.endsWith(".json"));
    for (const file of files) {
      JSON.parse(await readFile(file, "utf8"));
      jsonCount += 1;
    }
  }

  if (jsonCount < 20) throw new Error("Expected public schemas, fixtures, and examples are missing.");
  console.log(`validate: ok (${jsCount} JavaScript files, ${jsonCount} JSON files)`);
}

main().catch((error) => {
  console.error(`validate: failed - ${error.message}`);
  process.exitCode = 1;
});
