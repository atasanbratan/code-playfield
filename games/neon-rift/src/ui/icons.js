// Original power icons on a 24 by 24 grid, shared by the buttons and the floating floor markers.
export const POWER_STYLE = {
  fire: { name: 'Fire', color: 0xff7a1a,
    icon: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 2-3 2-6 1-10z' },
  shield: { name: 'Shield', color: 0x4f9dff, icon: 'M12 2l8 3v6c0 5-3 9-8 11-5-2-8-6-8-11V5z' },
  seeker: { name: 'Seeker', color: 0xff3b78, icon: 'M12 2l5 9-5-2-5 2zM12 11l7 11-7-4-7 4z' },
  mine: { name: 'Mine', color: 0xb85cff, icon: 'M12 1l3 6 6-2-2 6 4 2-6 2 1 7-6-4-6 4 1-7-6-2 4-2-2-6 6 2z' },
  pulse: { name: 'Pulse', color: 0xffe04a, icon: 'M12 8a4 4 0 1 0 .1 0zM4 4a11 11 0 0 0 0 16l2-2a8 8 0 0 1 0-12z'
    + 'M20 4l-2 2a8 8 0 0 1 0 12l2 2a11 11 0 0 0 0-16z' }
};
export const css = color => '#' + color.toString(16).padStart(6, '0');
