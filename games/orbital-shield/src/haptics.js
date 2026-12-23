const patterns = {
  pulse: 24,
  impact: [28, 25, 32],
  damage: [18, 30, 18],
};

export function createHaptics(device = navigator) {
  return {
    enabled: true,
    play(event) {
      const pattern = patterns[event];
      if (!this.enabled || !pattern || typeof device.vibrate !== "function") return false;
      try {
        return device.vibrate(pattern);
      } catch {
        // Some devices and browsers do not allow vibration.
        return false;
      }
    },
  };
}
