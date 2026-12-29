export const SIZE = 35;
export const DIR = [[0,-1],[1,0],[0,1],[-1,0]];
export const COLORS = [0x45dfff,0xff3157,0xffac43,0x9869ff];
export const NAMES = ['YOU','VEX','ION','NYX'];
export const MODE = {
  rookie: {interval: .19, noise: .34, horizon: 90},
  pro: {interval: .135, noise: .1, horizon: 220},
  elite: {interval: .105, noise: .015, horizon: 580}
};
export const inside = (x,z) => x>=0 && z>=0 && x<SIZE && z<SIZE;
export const index = (x,z) => z*SIZE+x;
export const world = v => v-(SIZE-1)/2;
export const turn = (direction,delta) => (direction+delta+4)%4;
