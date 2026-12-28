import { test } from "node:test";
import assert from "node:assert/strict";
import { normalizeSettings,saveSettings,loadSettings,matchConfig } from "../games/checkers-ai/src/settings.js";
import { nextTurn } from "../games/checkers-ai/src/session.js";

test("menu options persist, normalize malformed values, and keep match configuration independent",()=>{
  const store=new Map();
  const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
  const config={mode:"local",variant:"russian",skill:10,blackSkill:5,whiteSkill:8,sound:false,music:false};
  saveSettings(config,storage);
  assert.deepEqual(loadSettings(storage),config);
  assert.deepEqual(matchConfig(config),{mode:"local",variant:"russian",skill:10,human:1});
  assert.deepEqual(normalizeSettings({mode:"oops",variant:"oops",skill:99}),{
    mode:"ai",variant:"english",skill:5,blackSkill:5,whiteSkill:8,sound:true,music:true
  });
});
test("two-player never searches, even when the other side moves",()=>{
  const result=nextTurn({mode:"local",human:0,board:{turn:1},moves:[]},"ongoing",false);
  assert.equal(result.busy,false);
  assert.equal(result.status,"turn");
  assert.equal(result.search,undefined);
});
test("AI turn defers search from the home menu, then resumes",()=>{
  const game={mode:"ai",human:0,board:{turn:1},moves:[]};
  assert.deepEqual(nextTurn(game,"ongoing",true),{
    status:"thinking",busy:true,waitingBot:true,search:false
  });
  assert.deepEqual(nextTurn(game,"ongoing",false),{
    status:"thinking",busy:true,waitingBot:false,search:true
  });
});
test("local mode declares named winner rather than pretending AI or human won",()=>{
  const game={mode:"local",human:0};
  assert.equal(nextTurn(game,"white",false).status,"whiteWon");
  assert.equal(nextTurn(game,"black",true).status,"blackWon");
  assert.equal(nextTurn(game,"draw",false).finished,true);
});
