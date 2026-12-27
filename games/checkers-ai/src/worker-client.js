export function createEngine() {
  const worker = new Worker(new URL("../vendor/worker.js",import.meta.url),{type:"module"});
  const pending = new Map();
  let id = 0;
  worker.onmessage = ({data}) => {
    const promise = pending.get(data.id);
    if (!promise) return;
    pending.delete(data.id);
    if (data.ok) promise.resolve(data.value);
    else promise.reject(new Error(data.error));
  };
  worker.onerror = error => {
    for (const promise of pending.values()) promise.reject(error);
    pending.clear();
  };
  return {
    call(type,payload) {
      return new Promise((resolve,reject) => {
        const next = ++id;
        pending.set(next,{resolve,reject});
        worker.postMessage({id:next,type,payload});
      });
    },
    close() {
      worker.terminate();
      for (const promise of pending.values()) promise.reject(new Error("Game replaced"));
      pending.clear();
    }
  };
}
