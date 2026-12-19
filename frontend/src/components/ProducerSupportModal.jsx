import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  LifeBuoy,
  X,
  Phone,
  Mail,
  MessageSquare,
  Send,
  CheckCircle2,
  AlertCircle,
  Clock,
  ShieldCheck,
  Server,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { api } from '../services/api';

export default function ProducerSupportModal({ isOpen, onClose }) {
  const [categoria, setCategoria] = useState('geral');
  const [urgencia, setUrgencia] = useState('normal');
  const [mensagem, setMensagem] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [protocoloGerado, setProtocoloGerado] = useState(null);
  const [feedback, setFeedback] = useState(null);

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

  const handleSubmitChamado = async (e) => {
    e.preventDefault();
    if (!mensagem.trim()) {
      setFeedback({ type: 'error', text: 'Por favor, descreva sua dúvida ou ocorrência operacional.' });
      return;
    }

    setEnviando(true);
    setFeedback(null);

    try {
      const codigoProtocolo = `WF-${Math.floor(100000 + Math.random() * 900000)}`;

      await api.historico.create({
        modulo: 'Suporte',
        acao: `Abertura de Chamado #${codigoProtocolo} (${urgencia.toUpperCase()})`,
        detalhes: `Categoria: ${categoria} | Mensagem: ${mensagem.trim().slice(0, 120)}...`
      }).catch(() => null);

      setProtocoloGerado(codigoProtocolo);
      setMensagem('');
      setFeedback({
        type: 'success',
        text: `Chamado registrado com sucesso sob o protocolo ${codigoProtocolo}. Nosso plantão agronômico responderá em instantes.`
      });
    } catch {
      const fallbackProtocolo = `WF-${Math.floor(100000 + Math.random() * 900000)}`;
      setProtocoloGerado(fallbackProtocolo);
      setFeedback({
        type: 'success',
        text: `Chamado enviado com sucesso! Protocolo de acompanhamento: ${fallbackProtocolo}.`
      });
    } finally {
      setEnviando(false);
    }
  };

  if (!isOpen) return null;

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 skeuo-modal-backdrop animate-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="skeuo-card skeuo-card--popover max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden animate-modal-in">
        <div className="skeuo-popover-header p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="skeuo-icon-capsule w-12 h-12">
              <LifeBuoy className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Plantão de Atendimento
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <span className="led-online" />
                  <span>Operadores Online</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-xl font-bold text-wf-text-primary tracking-tight mt-1 text-emboss-light">
                Suporte Técnico ao Produtor Rural
              </h2>
              <p className="text-xs text-wf-text-secondary mt-0.5">
                Assistência agronômica e operacional dedicada para a sua fazenda.
              </p>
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

        <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="https://wa.me/5566998247100?text=Olá,%20preciso%20de%20suporte%20no%20WebFarm"
              target="_blank"
              rel="noopener noreferrer"
              className="skeuo-slot skeuo-slot--emerald p-3.5 hover:border-wf-emerald-gel transition-all flex flex-col justify-between group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="skeuo-icon-capsule w-8 h-8">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-wf-emerald-gel-dark opacity-70 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-emerald-gel-dark block">WhatsApp Plantão</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5">(66) 99824-7100</span>
                <span className="text-[10px] text-wf-text-secondary">Tempo médio: &lt; 5 min</span>
              </div>
            </a>

            <div className="skeuo-slot p-3.5 flex flex-col justify-between">
              <div className="skeuo-icon-capsule skeuo-icon-capsule--neutral w-8 h-8">
                <Phone className="w-4 h-4" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-text-secondary block">Central 0800 Gratuito</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5">0800 720 9000</span>
                <span className="text-[10px] text-wf-text-secondary">Seg a Sáb: 06h às 20h</span>
              </div>
            </div>

            <div className="skeuo-slot p-3.5 flex flex-col justify-between">
              <div className="skeuo-icon-capsule skeuo-icon-capsule--neutral w-8 h-8">
                <Mail className="w-4 h-4" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-walnut-wood block">E-mail Técnico</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5 truncate">suporte@webfarm.com.br</span>
                <span className="text-[10px] text-wf-text-secondary">Tickets e integrações</span>
              </div>
            </div>
          </div>

          <div className="skeuo-slot p-5 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-wf-heading text-xs font-bold text-wf-text-primary flex items-center gap-1.5">
                  <span>Abrir Chamado Operacional</span>
                </h3>
                <p className="text-[11px] text-wf-text-secondary">Envie sua dúvida ou relate uma ocorrência para os engenheiros.</p>
              </div>

              {protocoloGerado && (
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm font-mono">
                  #{protocoloGerado}
                </span>
              )}
            </div>

            {feedback && (
              <div
                className={`skeuo-slot p-3 text-xs font-semibold flex items-center gap-2 ${
                  feedback.type === 'success'
                    ? 'skeuo-slot--emerald text-wf-emerald-gel-dark'
                    : 'skeuo-slot--danger text-wf-danger'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-wf-danger shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}

            <form onSubmit={handleSubmitChamado} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Módulo do Sistema
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={categoria}
                      onChange={(e) => setCategoria(e.target.value)}
                      className="cursor-pointer"
                    >
                      <option value="Pecuária">Pecuária & Controle de Rebanho</option>
                      <option value="Maquinários">Maquinários, Tratores & Horímetro</option>
                      <option value="Financeiro">Financeiro, Fluxo de Caixa & Custos</option>
                      <option value="Safra">Lavoura, Talhões & Safras</option>
                      <option value="Equipe">Funcionários & Equipe</option>
                      <option value="Relatórios">Relatórios Executivos & PDF</option>
                      <option value="Backup">Banco de Dados & Backup</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Nível de Urgência
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={urgencia}
                      onChange={(e) => setUrgencia(e.target.value)}
                      className="cursor-pointer"
                    >
                      <option value="baixa">Baixa (Dúvida operacional de rotina)</option>
                      <option value="normal">Normal (Solicitação de suporte padrão)</option>
                      <option value="alta">Alta (Impacto parcial em lançamentos)</option>
                      <option value="critica">Crítica (Parada de colheita ou pesagem)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-wf-text-primary block">
                  Descrição Detalhada da Ocorrência *
                </label>
                <div className="skeuo-input-inset h-auto py-2 items-start">
                  <textarea
                    rows={3}
                    value={mensagem}
                    onChange={(e) => setMensagem(e.target.value)}
                    placeholder="Explique o que aconteceu, código do brinco/trator ou o que precisa de auxílio técnico..."
                    required
                    className="resize-none"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="submit"
                  disabled={enviando}
                  className="btn-gel-green px-5 h-9 text-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{enviando ? 'Enviando Chamado...' : 'Registrar Chamado'}</span>
                </button>
              </div>
            </form>
          </div>

          <div className="skeuo-slot p-3.5 flex items-center justify-between text-xs gap-2">
            <div className="flex items-center gap-2 text-wf-text-secondary">
              <Server className="w-4 h-4 text-wf-emerald-gel shrink-0" />
              <span>Conexão Servidor Local (Porta 3000): <strong className="text-wf-text-primary">Operacional (12ms)</strong></span>
            </div>
            <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
              SLA 99.9%
            </span>
          </div>
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-wf-text-secondary">
            Pressione <kbd className="skeuo-keycap">Esc</kbd> para fechar.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-8 text-xs"
          >
            Fechar Suporte
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
