import { access, readFile, readdir } from "node:fs/promises";
import { dirname, join, normalize, relative, resolve } from "node:path";

const root = process.cwd();
const ignoredDirectories = new Set([".git", "node_modules", ".npm-cache"]);
const textExtensions = new Set([".js", ".json", ".md", ".yml", ".yaml"]);

async function walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...await walk(full));
    else files.push(full);
  }
  return files;
}

function extension(file) {
  const index = file.lastIndexOf(".");
  return index === -1 ? "" : file.slice(index).toLowerCase();
}

async function assertMarkdownLinks(file, content) {
  const linkPattern = /\[[^\]]+\]\(([^)]+)\)/g;
  for (const match of content.matchAll(linkPattern)) {
    const target = match[1].split("#")[0];
    if (!target || /^[a-z]+:/i.test(target) || target.startsWith("#")) continue;
    const targetPath = resolve(dirname(file), normalize(target));
    await access(targetPath).catch(() => {
      throw new Error(`${relative(root, file)} has a broken link: ${match[1]}`);
    });
  }
}

async function main() {
  const files = await walk(root);
  const forbiddenPatterns = [
    [new RegExp(["your", "org"].join("-"), "i"), "placeholder repository owner"],
    [new RegExp(["<repo", "url>"].join("-"), "i"), "placeholder repository URL"],
    [/[A-Z]:\\Users\\[^\\]+/i, "personal machine path"],
    [/BEGIN [A-Z ]*PRIVATE KEY/, "private key material"],
    [/sk-[A-Za-z0-9]{20,}/, "credential-like API key"]
  ];

  for (const file of files) {
    if (!textExtensions.has(extension(file))) continue;
    const content = await readFile(file, "utf8");
    for (const [pattern, label] of forbiddenPatterns) {
      if (pattern.test(content)) throw new Error(`${relative(root, file)} contains ${label}`);
    }
    if (file.endsWith(".md")) await assertMarkdownLinks(file, content);
  }

  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf8"));
  if (pkg.name === "ravenstrike-agent" && pkg.repository?.url !== "git+https://github.com/purnanandiboina/RAVENSTRIKE.git") {
    throw new Error("package.json repository URL is not canonical for the public ravenstrike-agent package");
  }
  if (pkg.files?.includes("spec/")) throw new Error("Obsolete spec directory remains publishable");

  console.log(`public-check: ok (${files.length} repository files inspected)`);
}

main().catch((error) => {
  console.error(`public-check: failed - ${error.message}`);
  process.exitCode = 1;
});
