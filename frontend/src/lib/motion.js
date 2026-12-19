/* ============================================================================
   WEBFARM 2.0 — TOKENS & VARIANTS DE MOVIMENTO (motion/react)
   Física tátil Web 2.0: pergaminho encorpado, madeira e gavetas mecânicas.
   Regra: CSS (skeuo.css) controla :active / :hover imediatos em botões e cards.
   Motion controla entrada/saída de DOM, painéis, abas e revelação estrutural.
   ============================================================================ */

export const EASE_TACTILE = [0.22, 1, 0.36, 1];
export const EASE_SETTLE = [0.2, 0, 0, 1];
export const EASE_EXIT = [0.4, 0, 1, 1];

export const DURATION = {
  micro: 0.14,
  enter: 0.18,
  exit: 0.12,
  backdropIn: 0.16,
  backdropOut: 0.12,
  settle: 0.24
};

export const SPRING_MECHANICAL = {
  type: 'spring',
  stiffness: 460,
  damping: 36,
  mass: 0.9
};

export const SPRING_POPOVER = {
  type: 'spring',
  stiffness: 480,
  damping: 38,
  mass: 0.85
};

export const backdropVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: DURATION.backdropIn, ease: EASE_SETTLE }
  },
  exit: {
    opacity: 0,
    transition: { duration: DURATION.backdropOut, ease: EASE_EXIT }
  }
};

export const modalVariants = {
  hidden: { opacity: 0, y: 10, scale: 0.975 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_MECHANICAL
  },
  exit: {
    opacity: 0,
    y: 6,
    scale: 0.98,
    transition: { duration: DURATION.exit, ease: EASE_EXIT }
  }
};

export const popoverDownVariants = {
  hidden: { opacity: 0, y: -6, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_POPOVER
  },
  exit: {
    opacity: 0,
    y: -4,
    scale: 0.975,
    transition: { duration: DURATION.exit, ease: EASE_EXIT }
  }
};

export const popoverUpVariants = {
  hidden: { opacity: 0, y: 6, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_POPOVER
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.975,
    transition: { duration: DURATION.exit, ease: EASE_EXIT }
  }
};

export const tabPanelVariants = {
  hidden: { opacity: 0, y: 4 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.16, ease: EASE_TACTILE }
  },
  exit: {
    opacity: 0,
    y: -3,
    transition: { duration: 0.1, ease: EASE_EXIT }
  }
};

export const toastVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_MECHANICAL
  }
};

export const listItemVariants = {
  hidden: { opacity: 0, x: 6 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.micro, ease: EASE_TACTILE }
  }
};

export const authRevealVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.settle, delay, ease: EASE_TACTILE }
  })
};

export const microAlertVariants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.micro, ease: EASE_TACTILE }
  },
  exit: {
    opacity: 0,
    y: -4,
    transition: { duration: DURATION.exit, ease: EASE_EXIT }
  }
};
