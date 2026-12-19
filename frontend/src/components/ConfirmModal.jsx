import { useEffect } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  title = 'Confirmar Ação',
  message = 'Tem certeza que deseja realizar esta operação?',
  itemName = '',
  confirmText = 'Sim, Excluir',
  cancelText = 'Cancelar',
  danger = true
}) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <motion.div
      role="dialog"
      aria-modal="true"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.16 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 skeuo-modal-backdrop"
    >
      <div
        onClick={onClose}
        className="fixed inset-0"
        aria-hidden="true"
      />

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 380, damping: 28 }}
        className="relative skeuo-card skeuo-card--popover max-w-md w-full flex flex-col overflow-hidden z-10"
      >
        <div className="skeuo-popover-header px-5 py-4 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0">
            <div
              className={`skeuo-icon-capsule w-10 h-10 shrink-0 ${
                danger ? 'skeuo-icon-capsule--danger' : 'skeuo-icon-capsule--warning'
              }`}
            >
              {danger ? <Trash2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>

            <div className="min-w-0">
              <h3 className="font-wf-heading text-base font-bold text-wf-text-primary leading-tight text-emboss-light">
                {title}
              </h3>
              <p className="text-xs text-wf-text-secondary mt-1 leading-relaxed">
                {message}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-metallic w-8 h-8 p-0 shrink-0"
            aria-label="Fechar"
          >
            <X className="w-4 h-4 text-wf-text-primary" />
          </button>
        </div>

        {itemName && (
          <div className="p-5 bg-wf-parchment">
            <div className="skeuo-slot px-3.5 py-2.5 text-xs text-wf-text-primary font-medium flex items-center justify-between gap-3">
              <span className="text-wf-text-secondary shrink-0">Item selecionado:</span>
              <span className="font-bold text-wf-text-primary truncate max-w-[220px]">{itemName}</span>
            </div>
          </div>
        )}

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-8 text-xs"
          >
            {cancelText}
          </button>

          <button
            type="button"
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`px-4 h-8 text-xs ${
              danger ? 'btn-gel-danger' : 'btn-gel-green'
            }`}
          >
            {confirmText}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
