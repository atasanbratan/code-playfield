// One immutable snapshot per completed turn. Replay never searches again.
export function createPlayback(initial, compute, show, onError) {
  const history = [initial];
  let index = 0, speed = 1, playing = false, thinking = false;
  let timer, pending, generation = 0, closed = false;
  const state = () => ({
    index, count: history.length - 1, speed, playing, thinking, closed,
    finished: history[index].result !== "ongoing"
  });
  function publish(animate = false) {
    if (!closed) show(history[index], state(), animate);
  }
  function invalidate() {
    clearTimeout(timer);
    generation++;
    thinking = false;
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && !closed) timer = setTimeout(advance, 1000 / speed);
  }
  async function advance() {
    const ticket = generation;
    const current = () => !closed && ticket === generation;
    if (pending) {
      try { await pending; } catch {}
      if (!current()) return;
    }
    if (!current() || thinking) return;
    if (index < history.length - 1) {
      index++;
    } else if (history[index].result === "ongoing") {
      thinking = true;
      publish();
      try {
        const job = Promise.resolve().then(() => compute(history[index]));
        pending = job;
        const next = await job;
        if (!current()) return;
        history.push(next);
        index++;
      } catch (error) {
        if (current()) { playing = false; thinking = false; publish(); onError(error); }
        return;
      } finally {
        pending = null;
        if (current()) thinking = false;
      }
    } else {
      playing = false;
      publish();
      return;
    }
    if (history[index].result !== "ongoing") playing = false;
    publish(true);
    schedule();
  }
  function pause() {
    invalidate();
    playing = false;
    publish();
  }
  return {
    state,
    pause,
    resume() {
      if (closed || state().finished) return;
      invalidate();
      playing = true;
      publish();
      schedule();
    },
    previous() {
      if (closed) return;
      invalidate();
      playing = false;
      index = Math.max(0, index - 1);
      publish();
    },
    next() {
      if (closed || thinking) return;
      pause();
      return advance();
    },
    setSpeed(value) {
      if (![0.5, 1, 2, 4].includes(value)) return;
      speed = value;
      publish();
      if (!thinking) schedule();
    },
    close() {
      closed = true;
      invalidate();
      playing = false;
    }
  };
}
