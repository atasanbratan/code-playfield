const thresholds = [1.3, 1.8, 2.4, 3.0, 3.6];
const labels = ["Very sensitive", "Sensitive", "Deliberate", "Firm", "Least sensitive"];

export const DEFAULT_SENSITIVITY = 3;

export function sensitivityThreshold(setting) {
  const index = Math.min(4, Math.max(0, Math.round(setting) - 1));
  return thresholds[index];
}

export function bindSensitivity(input, output) {
  function update() {
    output.value = labels[Number(input.value) - 1];
  }
  input.addEventListener("input", update);
  update();
  return () => Number(input.value);
}
