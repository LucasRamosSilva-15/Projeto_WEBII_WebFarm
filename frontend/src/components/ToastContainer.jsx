import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

export default function ToastContainer() {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handleToastEvent = (e) => {
      if (!e.detail) return;
      const newToast = {
        id: e.detail.id || Date.now() + Math.random().toString(),
        message: e.detail.message,
        type: e.detail.type || 'info',
        title: e.detail.title || ''
      };
      setToasts((prev) => [...prev, newToast]);

      setTimeout(() => {
        setToasts((current) => current.filter((t) => t.id !== newToast.id));
      }, 4000);
    };

    window.addEventListener('webfarm:toast', handleToastEvent);
    return () => window.removeEventListener('webfarm:toast', handleToastEvent);
  }, []);

  const handleDismiss = (id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
  };

  const getToastConfig = (type) => {
    switch (type) {
      case 'success':
        return {
          icon: CheckCircle2,
          capsuleClass: '',
          titleColor: 'text-wf-text-primary',
          defaultTitle: 'Sucesso'
        };
      case 'error':
        return {
          icon: AlertTriangle,
          capsuleClass: 'skeuo-icon-capsule--danger',
          titleColor: 'text-wf-danger',
          defaultTitle: 'Atenção'
        };
      case 'warning':
        return {
          icon: AlertCircle,
          capsuleClass: 'skeuo-icon-capsule--warning',
          titleColor: 'text-wf-warning-text',
          defaultTitle: 'Aviso'
        };
      default:
        return {
          icon: Info,
          capsuleClass: 'skeuo-icon-capsule--neutral',
          titleColor: 'text-wf-text-primary',
          defaultTitle: 'Informação'
        };
    }
  };

  if (!toasts.length) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-4 sm:px-0"
    >
      {toasts.map((toast) => {
        const config = getToastConfig(toast.type);
        const IconComponent = config.icon;
        const displayTitle = toast.title || config.defaultTitle;

        return (
          <motion.div
            key={toast.id}
            layout
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 420, damping: 28 }}
            data-testid="toast-item"
            className="pointer-events-auto skeuo-toast p-3.5 flex items-start gap-3"
          >
            <div className={`skeuo-icon-capsule w-8 h-8 shrink-0 ${config.capsuleClass}`}>
              <IconComponent className="w-4 h-4" />
            </div>

            <div className="flex-1 min-w-0 pr-1">
              <div className="flex items-center gap-1.5 mb-0.5">
                <span className={`font-wf-heading text-xs font-bold ${config.titleColor}`}>{displayTitle}</span>
              </div>
              <p className="text-xs text-wf-text-secondary leading-relaxed break-words">
                {toast.message}
              </p>
            </div>

            <button
              type="button"
              onClick={() => handleDismiss(toast.id)}
              className="btn-metallic w-7 h-7 p-0 shrink-0"
              aria-label="Fechar notificação"
            >
              <X className="w-3.5 h-3.5 text-wf-text-primary" />
            </button>
          </motion.div>
        );
      })}
    </div>
  );
}
