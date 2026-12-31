import test from 'node:test';
import assert from 'node:assert/strict';
import { Save, cleanSave } from '../games/neon-rift/src/save.js';
import { SECTORS } from '../games/neon-rift/src/sim/sectors.js';

function memory(value = null) {
  return { value, getItem: () => value, setItem(_, next) { value = this.value = next; } };
}

test('broken or hand-edited saves fall back to safe values', () => {
  const fresh = { unlocked: 0, medals: {}, sector: 0, mode: 'rookie', bike: 0, suit: 0, helmet: 0 };
  assert.deepEqual(new Save(memory('{oops')).data, fresh);
  assert.deepEqual(new Save(null).data, fresh);
  assert.deepEqual(cleanSave({ unlocked: 99, sector: 3, mode: 'toString', medals: { rookie0: 'X' }, bike: 9, suit: -1,
    helmet: '1' }), fresh);
});

test('a win unlocks the next sector and keeps the best rank for each difficulty', () => {
  const storage = memory(), save = new Save(storage);
  assert.equal(save.win(0, 0), 'S');
  assert.equal(save.win(0, 2), 'B');
  assert.equal(save.medal(0), 'S');
  assert.equal(save.data.unlocked, 1);
  save.set({ mode: 'pro' });
  assert.equal(save.medal(0), '');
  save.set({ bike: 4 });
  save.set({ suit: 1, helmet: 2 });
  const { bike, suit, helmet } = new Save(storage).data;
  assert.deepEqual([bike, suit, helmet], [4, 1, 2]);
  assert.equal(new Save(storage).data.unlocked, 1);
  save.win(SECTORS.length - 1, 1);
  assert.equal(save.data.unlocked, SECTORS.length - 1);
});
