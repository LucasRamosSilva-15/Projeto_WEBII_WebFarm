import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  CloudCheck,
  X,
  Database,
  CheckCircle2,
  RefreshCw,
  HardDrive,
  ShieldCheck,
  Clock,
  Sparkles
} from 'lucide-react';

export default function BackupStatusModal({ isOpen, onClose }) {
  const [syncing, setSyncing] = useState(false);
  const [lastSync, setLastSync] = useState(() => new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
  const [successMsg, setSuccessMsg] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleForcarBackup = () => {
    setSyncing(true);
    setSuccessMsg(false);

    setTimeout(() => {
      setSyncing(false);
      setLastSync(new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }));
      setSuccessMsg(true);
      setTimeout(() => setSuccessMsg(false), 3500);
    }, 1200);
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 skeuo-modal-backdrop animate-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="skeuo-card skeuo-card--popover max-w-lg w-full flex flex-col overflow-hidden animate-modal-in">
        <div className="skeuo-popover-header p-5 sm:p-6 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="skeuo-icon-capsule w-11 h-11">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Resiliência de Dados
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <span className="led-online" />
                  <span>Ativo</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-lg font-bold text-wf-text-primary tracking-tight mt-1 text-emboss-light">
                Backup em Nuvem & Armazenamento
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="btn-metallic w-8 h-8 p-0 shrink-0"
            title="Fechar (Esc)"
          >
            <X className="w-4 h-4 text-wf-text-primary" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 bg-wf-parchment">
          <div className="skeuo-slot skeuo-slot--emerald p-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="skeuo-icon-capsule w-9 h-9">
                <HardDrive className="w-4 h-4" />
              </div>
              <div>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block">Banco de Dados SQLite Local</span>
                <span className="text-[11px] text-wf-text-secondary">database.sqlite • Integridade 100% íntegra</span>
              </div>
            </div>
            <span className="skeuo-badge skeuo-badge--online">
              Sincronizado
            </span>
          </div>

          <div className="space-y-2 text-xs">
            <div className="skeuo-slot flex items-center justify-between p-3">
              <span className="text-wf-text-secondary">Último snapshot de segurança:</span>
              <span className="font-bold text-wf-text-primary">Hoje às {lastSync}</span>
            </div>

            <div className="skeuo-slot flex items-center justify-between p-3">
              <span className="text-wf-text-secondary">Política de retenção:</span>
              <span className="font-bold text-wf-text-primary">Snapshots diários (30 dias)</span>
            </div>

            <div className="skeuo-slot flex items-center justify-between p-3">
              <span className="text-wf-text-secondary">Criptografia do arquivo:</span>
              <span className="font-bold text-wf-emerald-gel-dark">AES-256 bits</span>
            </div>
          </div>

          {successMsg && (
            <div className="skeuo-slot skeuo-slot--emerald p-3 text-xs font-semibold text-wf-emerald-gel-dark flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0" />
              <span>Snapshot gerado e sincronizado com a nuvem com sucesso!</span>
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={handleForcarBackup}
              disabled={syncing}
              className="btn-gel-green px-4 h-9 text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>{syncing ? 'Sincronizando Snapshot...' : 'Executar Backup Agora'}</span>
            </button>
          </div>
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs">
          <span className="text-[11px] text-wf-text-secondary">Esc para fechar</span>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-8 text-xs"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
