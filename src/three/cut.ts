export type Layout = 'desktop' | 'mobile';
/** Angle of the page cut (radians, rising to the right). Shared by the DOM panels and the 3D keyframes. */
export const CUT_ANGLE: Record<Layout, number> = { desktop: 0.31, mobile: 0.62 };
