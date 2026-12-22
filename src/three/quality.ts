/** Phones and tablets get fewer pixels, simpler shapes, one shadow and no idle refinement. */
export const lite = () => window.matchMedia("(max-width: 1023px), (pointer: coarse)").matches;
