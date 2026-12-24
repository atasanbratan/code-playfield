export async function prepareGame({ request, online, progress }) {
  const saved = await request("status");
  if (saved.ready) return saved;
  if (!online()) throw new Error("Connect to the internet to prepare this game.");

  const prepared = await request("auto", progress);
  if (!prepared.ready) throw new Error("The game could not be saved.");
  return prepared;
}

export function progressDetails({ done, total }) {
  if (!Number.isFinite(done) || !Number.isFinite(total) || total <= 0 || done < 0) return undefined;
  const ready = Math.min(done, total);
  const percent = Math.floor(ready / total * 100);
  const size = bytes => bytes >= 1000000 ? (bytes / 1000000).toFixed(2) + " MB"
    : Math.ceil(bytes / 1000) + " KB";
  return { fraction: ready / total, label: size(ready) + " / " + size(total) + " ready (" + percent + "%)" };
}

export async function waitForControl(workers, timeout = 1500) {
  if (!workers || workers.controller) return;
  await new Promise(resolve => {
    const timer = setTimeout(ready, timeout);
    function ready() {
      clearTimeout(timer);
      workers.removeEventListener("controllerchange", ready);
      resolve();
    }
    workers.addEventListener("controllerchange", ready);
    if (workers.controller) ready();
  });
}
