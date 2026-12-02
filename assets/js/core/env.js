// Browser capabilities and user preferences, read once at startup.

export const prefersReducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const hasFinePointer = matchMedia('(pointer:fine)').matches;

/** True when decorative pointer-driven effects (cursor glow, tilt) should run. */
export const allowPointerEffects = hasFinePointer && !prefersReducedMotion;
