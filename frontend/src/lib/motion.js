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
  micro: 0.16,
  enter: 0.24,
  exit: 0.16,
  popoverExit: 0.14,
  backdropIn: 0.2,
  backdropOut: 0.16,
  tab: 0.22,
  settle: 0.34
};

export const SPRING_MECHANICAL = {
  type: 'spring',
  stiffness: 300,
  damping: 28,
  mass: 1
};

export const SPRING_POPOVER = {
  type: 'spring',
  stiffness: 340,
  damping: 28,
  mass: 0.9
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
  hidden: { opacity: 0, y: 18, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_MECHANICAL
  },
  exit: {
    opacity: 0,
    y: 10,
    scale: 0.96,
    transition: { duration: DURATION.exit, ease: EASE_EXIT }
  }
};

export const popoverDownVariants = {
  hidden: { opacity: 0, y: -12, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_POPOVER
  },
  exit: {
    opacity: 0,
    y: -8,
    scale: 0.96,
    transition: { duration: DURATION.popoverExit, ease: EASE_EXIT }
  }
};

export const popoverUpVariants = {
  hidden: { opacity: 0, y: 12, scale: 0.94 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_POPOVER
  },
  exit: {
    opacity: 0,
    y: 8,
    scale: 0.96,
    transition: { duration: DURATION.popoverExit, ease: EASE_EXIT }
  }
};

export const tabPanelVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.tab, ease: EASE_TACTILE }
  },
  exit: {
    opacity: 0,
    y: -6,
    transition: { duration: 0.12, ease: EASE_EXIT }
  }
};

export const toastVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: SPRING_MECHANICAL
  }
};

export const listItemVariants = {
  hidden: { opacity: 0, x: 8 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: DURATION.micro, ease: EASE_TACTILE }
  }
};

export const authRevealVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: DURATION.settle, delay, ease: EASE_TACTILE }
  })
};

export const pageRevealVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.26, ease: EASE_TACTILE }
  }
};

export const staggerContainerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.045,
      delayChildren: 0.03
    }
  }
};

export const staggerItemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.24, ease: EASE_TACTILE }
  }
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
