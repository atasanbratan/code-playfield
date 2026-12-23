// The same moving dimensions are used by the renderer and collision code.
export function obstacleAtTime(obstacle, time) {
  if (!obstacle.motion) return obstacle;

  const { amplitude, speed, phase } = obstacle.motion;
  const extension = amplitude * (0.5 + 0.5 * Math.sin(time * speed + phase));
  return { ...obstacle, height: obstacle.height + extension };
}

// Three independently rotating tips are the cutter's actual collision geometry.
export function cutterArms(cutter, time) {
  return Array.from({ length: cutter.arms }, (_, index) => {
    const angle = cutter.phase + time * cutter.speed + index * Math.PI * 2 / cutter.arms;
    return {
      x: cutter.x + Math.cos(angle) * cutter.radius,
      y: cutter.y + Math.sin(angle) * cutter.radius,
      angle,
    };
  });
}
