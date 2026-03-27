export const STAGGER_STEP = 0.03;

export const motionDuration = {
  fast: 0.1,
  normal: 0.15,
  moderate: 0.2,
  slow: 0.3,
  reveal: 0.5,
} as const;

export const motionEase = {
  standard: [0.2, 0, 0, 1],
  enter: [0, 0, 0.2, 1],
  exit: [0.4, 0, 1, 1],
  expressive: [0.16, 1, 0.3, 1],
} as const;

export const motionSpring = {
  snappy: { type: 'spring', bounce: 0.15, duration: 0.4 },
  gentle: { type: 'spring', bounce: 0.1, duration: 0.5 },
  bouncy: { type: 'spring', bounce: 0.25, duration: 0.5 },
} as const;

export const motion = {
  fadeIn: {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
    transition: { duration: motionDuration.normal },
  },
  slideUp: {
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 8 },
    transition: { duration: motionDuration.moderate, ease: motionEase.standard },
  },
  slideIn: {
    initial: { opacity: 0, x: -8 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -8 },
    transition: { duration: motionDuration.moderate, ease: motionEase.standard },
  },
  scale: {
    whileHover: { scale: 1.02 },
    whileTap: { scale: 0.97 },
    transition: { duration: motionDuration.normal },
  },
  listItem: {
    initial: { opacity: 0, y: 4 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: motionDuration.normal },
  },
  /** Premium: subtle lift + fade for card-like elements */
  cardReveal: {
    initial: { opacity: 0, y: 12, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: 8, scale: 0.98 },
    transition: { duration: motionDuration.slow, ease: motionEase.expressive },
  },
  /** Premium: smooth dialog entrance with backdrop */
  dialogEnter: {
    initial: { opacity: 0, scale: 0.95, filter: 'blur(4px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)' },
    exit: { opacity: 0, scale: 0.97, filter: 'blur(2px)' },
    transition: { duration: motionDuration.moderate, ease: motionEase.expressive },
  },
  /** Premium: expand from origin point */
  expandIn: {
    initial: { opacity: 0, scale: 0.9 },
    animate: { opacity: 1, scale: 1 },
    exit: { opacity: 0, scale: 0.95 },
    transition: motionSpring.gentle,
  },
} as const;
