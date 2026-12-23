import { readdir, readFile } from "node:fs/promises";
import { extname, join } from "node:path";

const codeExtensions = new Set([".js", ".html", ".css", ".json", ".svg", ".yml", ".yaml"]);
const ignoredDirectories = new Set([".git", "node_modules"]);
const maxFileLines = 100;
const maxLineWidth = 120;
const failures = [];
let count = 0;
let longest = { path: "", lines: 0 };

async function checkDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) await checkDirectory(filePath);
      continue;
    }
    if (!codeExtensions.has(extname(entry.name))) continue;

    count++;
    const content = await readFile(filePath, "utf8");
    const lines = content.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
    if (lines.length > longest.lines) longest = { path: filePath, lines: lines.length };
    if (lines.length > maxFileLines) failures.push(filePath + ": " + lines.length + " lines");
    for (const [index, line] of lines.entries()) {
      if (line.length > maxLineWidth) failures.push(filePath + ":" + (index + 1) + " too wide");
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(line)) {
        failures.push(filePath + ":" + (index + 1) + " contains a control character");
      }
    }
  }
}

await checkDirectory(".");
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(count + " source files checked; all within " + maxFileLines + " lines.");
  console.log("Longest file: " + longest.path + " (" + longest.lines + " lines)");
}
