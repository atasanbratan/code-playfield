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

// Browsers may stop a worker in the middle of a download without telling the page.
// When it goes silent, ask again: that restarts it, and files already saved are kept.
export function askWorker(post, onProgress, { silence = 8000, stalled = 120000 } = {}) {
  return new Promise((resolve, reject) => {
    let channel, quiet, stuck;
    function finish(callback, value) {
      clearTimeout(quiet);
      clearTimeout(stuck);
      channel.port1.close();
      callback(value);
    }
    function moving() {
      clearTimeout(stuck);
      stuck = setTimeout(() => finish(reject, new Error("Download timed out. Try again.")), stalled);
    }
    function listen() {
      clearTimeout(quiet);
      quiet = setTimeout(ask, silence);
    }
    function ask() {
      channel?.port1.close();
      channel = new MessageChannel();
      channel.port1.onmessage = ({ data }) => {
        listen();
        if (data.alive) return;
        if (data.progress) {
          moving();
          onProgress?.(data.progress);
        } else if (data.error) finish(reject, new Error(data.error));
        else finish(resolve, data.result);
      };
      listen();
      try { post(channel.port2); } catch (error) { finish(reject, error); }
    }
    moving();
    ask();
  });
}

export function createGameLaunch({ prepare, open, waitForWorker, online, progress, slow, failed, delay = 5000 }) {
  let started = false, pending = false, timer;
  function start() {
    if (started) return;
    started = true;
    clearTimeout(timer);
    return open();
  }
  async function prepareThenOpen() {
    if (started || pending) return;
    pending = true;
    timer = setTimeout(() => {
      if (!started) online() ? slow() : start();
    }, delay);
    try {
      await prepare(data => { if (!started) progress(data); });
      if (!started) await waitForWorker();
      await start();
    } catch (error) {
      // Online play may already be running while the verified cache finishes.
      if (started) return;
      clearTimeout(timer);
      if (!online()) await start();
      else failed(error);
    }
  }
  return { start, prepareThenOpen };
}
