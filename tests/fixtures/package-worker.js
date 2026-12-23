import { readFile } from "node:fs/promises";
import { createHash, webcrypto } from "node:crypto";
import { runInNewContext } from "node:vm";

export function file(path, content) {
  return [path, createHash("sha256").update(content).digest("hex").slice(0, 32), Buffer.byteLength(content)];
}

export async function workerFixture(inventory, responses) {
  const stores = new Map();
  const fetches = [];
  const faults = { noSpace: false };
  const scope = "https://example.test/code-playfield/";
  const caches = {
    async open(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      const items = stores.get(name);
      const key = request => typeof request === "string" ? request : request.url;
      return {
        async match(request) { return items.get(key(request))?.clone(); },
        async put(request, response) {
          if (faults.noSpace && name.endsWith("-objects")) throw new Error("QuotaExceededError");
          items.set(key(request), response.clone());
        },
        async delete(request) { return items.delete(key(request)); },
        async keys() { return [...items.keys()].map(url => new Request(url)); },
      };
    },
    async keys() { return [...stores.keys()]; },
    async delete(name) { return stores.delete(name); },
  };
  const context = {
    caches, URL, Response, Request, TextEncoder, TextDecoder, crypto: webcrypto,
    self: { CODE_PLAYFIELD_PRECACHE: inventory, registration: { scope }, clients: { async claim() {} } },
    async fetch(url) {
      const path = url.slice(scope.length);
      fetches.push(path);
      if (!responses.has(path)) throw new Error("Offline");
      return new Response(responses.get(path));
    },
  };
  const source = await Promise.all(["storage", "packages", "routes"].map(name =>
    readFile("pwa/worker/" + name + ".js", "utf8")));
  runInNewContext(source.join("\n"), context);
  const run = expression => runInNewContext(expression, context);
  return { run, stores, caches, fetches, scope, faults };
}
