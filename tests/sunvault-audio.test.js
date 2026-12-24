import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { amplitude, CLIPS, HAPTIC_GAP, hapticDuration, masterGain, soundSpec }
  from "../games/sunvault/src/ui/audio-policy.js";
import { createVoicePool } from "../games/sunvault/src/ui/audio-voices.js";

test("supplied audio assets are packaged and timed at their recorded onset", async () => {
  const offsets = { match: .060, portal: .090, eclipse: .025 };
  let total = 0;
  for (const [name, offset] of Object.entries(offsets)) {
    const bytes = await readFile("games/sunvault/assets/audio/" + name + ".bin");
    assert.ok(bytes[0] === 0x49 || bytes[0] === 0xff);
    assert.ok(bytes.length > 1000);
    total += bytes.length;
    assert.equal(CLIPS[name].offset, offset);
  }
  assert.ok(total < 100_000);
});

test("cascade rate is capped; identical impacts never gain volume", () => {
  assert.equal(soundSpec("match", 1).rate, 1);
  assert.equal(soundSpec("match", 2).rate, 1.04);
  assert.equal(soundSpec("match", 50).rate, 1.16);
  assert.equal(soundSpec("match", 2).gain, soundSpec("match", 1).gain);
  assert.equal(soundSpec("match", 2, true).gain, amplitude(-9));
  assert.equal(soundSpec("portal").rate, 1);
  assert.equal(soundSpec("select"), null);
  assert.equal(HAPTIC_GAP, 100);
  assert.equal(hapticDuration("match"), 10);
  assert.equal(hapticDuration("match", true), 22);
  assert.equal(hapticDuration("eclipse"), 22);
  assert.equal(hapticDuration("select"), 0);
});

test("peak-sum headroom stays below minus one dB even at maximum polyphony", () => {
  const entries = Array.from({ length: 7 }, () => soundSpec("match"));
  entries.push(soundSpec("eclipse"));
  const total = entries.reduce((sum, entry) => sum + entry.peak, 0);
  assert.ok(masterGain(entries) * total < amplitude(-1));
});

function param() {
  return {
    value: 1, ramps: [], cancelScheduledValues() {}, cancelAndHoldAtTime() {},
    setValueAtTime(value) { this.value = value; },
    setTargetAtTime(value) { this.value = value; },
    linearRampToValueAtTime(value) { this.ramps.push(value); this.value = value; }
  };
}

function mockContext() {
  const sources = [];
  const gains = [];
  return {
    currentTime: 3, state: "running", destination: {}, sources, gains,
    createGain() {
      const node = { gain: param(), connect(target) { return target; }, disconnect() {} };
      gains.push(node);
      return node;
    },
    createBufferSource() {
      const node = {
        playbackRate: param(), connect(target) { return target; },
        disconnect() {}, start(time, offset) { this.startInfo = { time, offset }; },
        stop() { this.stopped = true; }
      };
      sources.push(node);
      return node;
    }
  };
}

test("sample pool reserves Eclipse, ducks it for impacts, and stops on teardown", () => {
  const ctx = mockContext(), pool = createVoicePool(ctx);
  const buffer = { duration: 3 };
  for (let i = 0; i < 15; i++) assert.ok(pool.play("match", buffer, 1));
  assert.equal(ctx.sources.filter(source => !source.stopped).length, 7);
  pool.play("eclipse", buffer, 1);
  const eclipse = ctx.sources.at(-1), eclipseGain = ctx.gains.at(-1).gain;
  assert.equal(eclipse.startInfo.offset, .025);
  pool.play("match", buffer, 3);
  assert.equal(ctx.sources.at(-1).playbackRate.value, 1.08);
  assert.equal(ctx.sources.at(-1).startInfo.offset, .060);
  assert.equal(eclipse.stopped, undefined);
  assert.equal(ctx.sources.filter(source => !source.stopped).length, 8);
  assert.deepEqual(eclipseGain.ramps, [amplitude(-2) * amplitude(-5), amplitude(-2)]);
  pool.stop();
  assert.equal(ctx.sources.filter(source => !source.stopped).length, 0);
});
