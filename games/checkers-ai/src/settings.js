const key="checkers-settings-v1";
const level=(value,fallback)=>Number.isInteger(Number(value))&&Number(value)>=1&&Number(value)<=10
  ? Number(value):fallback;
export function normalizeSettings(value={}){
  const skill=level(value?.skill,5);
  return {
    mode:["local","spectator"].includes(value?.mode)?value.mode:"ai",
    variant:value?.variant==="russian"?"russian":"english",
    skill,
    blackSkill:level(value?.blackSkill,5),
    whiteSkill:level(value?.whiteSkill,8),
    sound:value?.sound!==false,
    music:value?.music!==false
  };
}
export function loadSettings(storage){
  try{return normalizeSettings(JSON.parse((storage??globalThis.localStorage).getItem(key)??"{}"));}
  catch{return normalizeSettings();}
}
export function saveSettings(settings,storage){
  try{(storage??globalThis.localStorage).setItem(key,JSON.stringify(normalizeSettings(settings)));}catch{}
}
export function matchConfig(settings){
  const {mode,variant,skill,blackSkill,whiteSkill}=normalizeSettings(settings);
  const config={mode,variant,skill,human:variant==="russian"?1:0};
  return mode==="spectator"?{...config,blackSkill,whiteSkill}:config;
}
