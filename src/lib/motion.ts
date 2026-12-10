export const motionTokens = {
  duration: { fast: 0.16, medium: 0.28, slow: 0.52, menuExit: 0.3 },
  ease: [0.2, 0.8, 0.2, 1],
  stagger: 0.045,
  pointerSpring: { stiffness: 275, damping: 32, mass: 0.65 },
} as const;
