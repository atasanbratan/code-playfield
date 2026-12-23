import { readdir, readFile } from "node:fs/promises";
import { extname, join, sep } from "node:path";
import { createVendorCheck } from "./vendor-check.js";
import { spawnSync } from "node:child_process";

const codeExtensions = new Set([".js", ".html", ".css", ".json", ".svg", ".yml", ".yaml", ".webmanifest"]);
const ignoredDirectories = new Set([".git", "node_modules"]);
const defaultFileLines = 100;
const maxLineWidth = 120;
const exceptionPath = "tools/line-limit-exceptions.json";
const exceptions = JSON.parse(await readFile(exceptionPath, "utf8"));
const usedExceptions = new Set();
const failures = [];
const vendor = await createVendorCheck(failures);
let count = 0;
let longest = { path: "", lines: 0 };

function lineLimit(filePath) {
  const key = filePath.split(sep).join("/");
  const exception = exceptions[key];
  if (!exception) return defaultFileLines;
  usedExceptions.add(key);

  if (!Number.isInteger(exception.maxLines) || exception.maxLines <= defaultFileLines
    || typeof exception.reason !== "string" || !exception.reason.trim()) {
    failures.push(key + ": exception needs an integer maxLines above 100 and a reason");
    return defaultFileLines;
  }
  return exception.maxLines;
}

async function checkDirectory(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const filePath = join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) await checkDirectory(filePath);
      continue;
    }
    if (!codeExtensions.has(extname(entry.name))) continue;

    if (await vendor.check(filePath)) continue;
    if (extname(entry.name) === ".js") {
      const parsed = spawnSync(process.execPath, ["--check", filePath], { encoding: "utf8" });
      if (parsed.status !== 0) failures.push(filePath + ": invalid JavaScript syntax");
    }
    count++;
    const content = await readFile(filePath, "utf8");
    const lines = content.replace(/\r\n/g, "\n").replace(/\n$/, "").split("\n");
    const limit = lineLimit(filePath);
    if (lines.length > longest.lines) longest = { path: filePath, lines: lines.length };
    if (lines.length > limit) failures.push(filePath + ": " + lines.length + " lines (limit " + limit + ")");
    for (const [index, line] of lines.entries()) {
      if (line.length > maxLineWidth) failures.push(filePath + ":" + (index + 1) + " too wide");
      if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(line)) {
        failures.push(filePath + ":" + (index + 1) + " contains a control character");
      }
    }
  }
}

await checkDirectory(".");
vendor.finish();
for (const key of Object.keys(exceptions)) {
  if (!usedExceptions.has(key)) failures.push(key + ": exception does not match a source file");
}
if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log(count + " source files checked; default limit " + defaultFileLines + " lines.");
  console.log("Documented exceptions: " + usedExceptions.size);
  console.log("Longest file: " + longest.path + " (" + longest.lines + " lines)");
}
