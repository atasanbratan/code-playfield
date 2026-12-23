import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { sep } from "node:path";

export async function createVendorCheck(failures) {
  let manifest = {};
  try {
    manifest = JSON.parse(await readFile("tools/vendor-manifest.json", "utf8"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
  }
  const seen = new Set();

  return {
    async check(filePath) {
      const key = filePath.split(sep).join("/");
      const entry = manifest[key];
      if (!entry) return false;
      seen.add(key);

      // Upstream generated code is exempt from authored-file formatting only.
      // Any change to a listed dependency must be reviewed and re-pinned.
      const hash = createHash("sha256").update(await readFile(filePath)).digest("hex");
      if (hash !== entry.sha256 || !entry.version || !entry.reason) {
        failures.push(key + ": invalid or modified vendored dependency");
      }
      return true;
    },
    finish() {
      for (const key of Object.keys(manifest)) {
        if (!seen.has(key)) failures.push(key + ": listed vendor file is missing");
      }
      console.log("Pinned upstream distribution files verified: " + seen.size);
    },
  };
}
