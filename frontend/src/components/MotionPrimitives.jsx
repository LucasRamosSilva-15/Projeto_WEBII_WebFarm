import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  backdropVariants,
  modalVariants,
  popoverDownVariants,
  popoverUpVariants,
  tabPanelVariants,
  pageRevealVariants,
  staggerContainerVariants,
  staggerItemVariants,
  EASE_TACTILE
} from '../lib/motion';

/**
 * Container padrão de modal skeuomórfico com entrada/saída via AnimatePresence.
 * Retorna DOM vazio quando isOpen=false inicialmente.
 */
export function ModalMotion({
  isOpen,
  onClose,
  usePortal = false,
  closeOnBackdrop = true,
  maxWidthClass = 'max-w-lg',
  panelClassName = '',
  zIndexClass = 'z-50',
  role = 'dialog',
  ariaModal = true,
  ariaLabelledBy,
  children
}) {
  const modalTree = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="modal-backdrop"
          role={role}
          aria-modal={ariaModal}
          aria-labelledby={ariaLabelledBy}
          variants={backdropVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => {
            if (closeOnBackdrop && onClose && e.target === e.currentTarget) {
              onClose();
            }
          }}
          className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4 skeuo-modal-backdrop`}
        >
          <motion.div
            key="modal-panel"
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
            className={`skeuo-card skeuo-card--popover w-full flex flex-col overflow-hidden ${maxWidthClass} ${panelClassName}`.trim()}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (usePortal && typeof document !== 'undefined') {
    return createPortal(modalTree, document.body);
  }

  return modalTree;
}

/**
 * Container de popover/dropdown para abertura direcional (down na topbar, up no rodapé).
 */
export function PopoverMotion({
  isOpen,
  direction = 'down',
  className = '',
  style,
  children
}) {
  const variants = direction === 'up' ? popoverUpVariants : popoverDownVariants;
  const mergedStyle = {
    transformOrigin: direction === 'up' ? 'bottom left' : 'top right',
    ...style
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          variants={variants}
          initial="hidden"
          animate="visible"
          exit="exit"
          style={mergedStyle}
          className={className}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * Transição contida para troca de conteúdo entre abas ou visualizações.
 * initial={false} garante montagem imediata na primeira renderização e troca síncrona no DOM.
 */
export function TabContentMotion({
  activeKey,
  className = '',
  children
}) {
  return (
    <AnimatePresence initial={false}>
      <motion.div
        key={activeKey}
        variants={tabPanelVariants}
        initial="hidden"
        animate="visible"
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

const MOTION_TAGS = {
  div: motion.div,
  main: motion.main,
  section: motion.section
};

/**
 * Entrada tátil de seção/bloco sem whileInView (anima imediatamente ao montar).
 */
export function SectionReveal({
  as = 'div',
  delay = 0,
  className = '',
  children
}) {
  const Component = MOTION_TAGS[as] || motion.div;
  return (
    <Component
      variants={pageRevealVariants}
      initial="hidden"
      animate="visible"
      transition={{ duration: 0.26, delay, ease: EASE_TACTILE }}
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Container coordenador para entrada escalonada de blocos filhos.
 */
export function StaggerContainer({
  as = 'div',
  className = '',
  children
}) {
  const Component = MOTION_TAGS[as] || motion.div;
  return (
    <Component
      variants={staggerContainerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </Component>
  );
}

/**
 * Item individual dentro de StaggerContainer (use sempre por fora de .skeuo-card--interactive).
 */
export function StaggerItem({
  as = 'div',
  className = '',
  children
}) {
  const Component = MOTION_TAGS[as] || motion.div;
  return (
    <Component variants={staggerItemVariants} className={className}>
      {children}
    </Component>
  );
}
