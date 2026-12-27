const key="checkers-settings-v1";
export function normalizeSettings(value={}){
  const skill=Number(value?.skill);
  return {
    mode:value?.mode==="local"?"local":"ai",
    variant:value?.variant==="russian"?"russian":"english",
    skill:Number.isInteger(skill)&&skill>=1&&skill<=10?skill:5,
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
  const {mode,variant,skill}=normalizeSettings(settings);
  return {mode,variant,skill,human:variant==="russian"?1:0};
}
