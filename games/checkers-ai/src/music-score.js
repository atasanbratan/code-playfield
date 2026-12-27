// Quiet Geometry: original 16-bar, 96 BPM D minor chiptune.
// Each line is a bar of eighth notes. Zero means a melodic rest.
const melody=[
  [69,0,72,74,0,72,69,0], [70,0,69,65,0,67,65,0],
  [69,0,72,77,0,76,72,0], [67,0,69,72,0,67,65,0],
  [69,0,72,74,0,77,76,0], [74,0,72,70,0,69,65,0],
  [67,0,70,74,0,72,70,0], [69,0,72,73,0,69,64,0],
  [77,0,76,72,0,69,72,0], [76,0,74,72,0,67,69,0],
  [74,0,77,81,0,79,77,0], [74,0,72,70,0,74,72,0],
  [70,0,74,67,0,69,70,0], [69,0,72,74,0,72,69,0],
  [70,0,74,77,0,74,70,0], [69,0,67,64,0,61,64,0]
];
const chords=[
  [38,53,57,60],[34,53,57,62],[41,53,57,60],[36,52,55,60],
  [38,53,57,60],[34,53,58,62],[43,55,58,62],[45,52,57,61],
  [41,53,57,60],[36,52,55,60],[38,53,57,62],[34,53,58,62],
  [43,55,58,62],[38,53,57,60],[34,53,57,62],[45,52,55,61]
];
export const beat=60/96;
export const loopSeconds=melody.length*4*beat;
export function score(){
  const events=[];
  const add=(voice,note,at,beats,gain)=>events.push({voice,note,at:at*beat,length:beats*beat,gain});
  for(let bar=0;bar<melody.length;bar++){
    const start=bar*4,[bass,...harmony]=chords[bar];
    for(let step=0;step<8;step++){
      const at=start+step*.5;
      if(melody[bar][step])add("lead",melody[bar][step],at,.43,step===0?.18:.14);
      if(step%2===0){
        add("bass",bass+(step===4?7:0),at,.92,.22);
        add("kick",36,at,.20,step===0?.12:.075);
      }
      const chordNote=harmony[[0,1,2,1,0,2,1,2][step]];
      add("arp",chordNote+12,at+.07,.36,bar>=8&&bar<12?.085:.055);
      if(step===2||step===6)add("snare",0,at,.14,.035);
      if(step%2===1)add("hat",0,at,.08,.024);
    }
  }
  return events;
}
