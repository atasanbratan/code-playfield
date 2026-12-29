export const levels = [
  { name: "Daisy Falls", x: 1340, y: 423, width: 414,
    stars: [[862, 433], [1025, 329], [1194, 312]] },
  { name: "High Hopes", x: 1330, y: 312, width: 324,
    stars: [[869, 326], [1013, 206], [1171, 180]] },
  { name: "Bobbing Brook", x: 1290, y: 460, width: 300, rise: 136,
    stars: [[868, 429], [1002, 311], [1168, 307]] },
  { name: "Briar Patch", x: 1310, y: 485, width: 305, thorns: [[992, 422, 158, 2.5]],
    stars: [[825, 495], [1008, 402], [1183, 393]] },
  { name: "Honey Breeze", x: 1350, y: 350, width: 245, wind: -300, drift: 95,
    stars: [[855, 349], [998, 214], [1159, 184]] },
  { name: "Spindle Pass", x: 1370, y: 412, width: 245, rise: 126, thorns: [[1000, 295, 195, 3]],
    stars: [[856, 452], [1056, 356], [1220, 296]] },
  { name: "Tailwind", x: 1310, y: 438, width: 245, drift: 112, wind: 160,
    stars: [[846, 442], [1034, 375], [1198, 344]],
    thorns: [[983, 331, 191, -2.6]] },
  { name: "Strawberry Summit", x: 1320, y: 410, width: 238, rise: 104, drift: 97, wind: -150,
    stars: [[855, 322], [1014, 197], [1189, 194]],
    thorns: [[925, 375, 208, -2.8], [1140, 330, 197, 3.9]] }
];

export function island(level, time) {
  return {
    x: level.x + (level.drift || 0) * Math.sin(time * 1.85),
    y: level.y + (level.rise || 0) * Math.sin(time * 2.1),
    width: level.width
  };
}

export function hazards(level, time) {
  return (level.thorns || []).map(([x, y, range, speed]) => ({
    x, y: y + range * Math.sin(time * speed), radius: 47
  }));
}
