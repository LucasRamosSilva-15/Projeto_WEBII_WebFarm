import { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ModalMotion } from './MotionPrimitives';
import { microAlertVariants } from '../lib/motion';
import {
  Headphones,
  X,
  MessageSquare,
  Phone,
  Mail,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Send
} from 'lucide-react';

export default function EspecialistaAgroModal({ isOpen, onClose }) {
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [atividade, setAtividade] = useState('mista');
  const [area, setArea] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);
  const [erro, setErro] = useState('');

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

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nome.trim() || !telefone.trim()) {
      setErro('Por favor, informe seu nome e telefone/WhatsApp de contato.');
      return;
    }

    setEnviando(true);
    setErro('');

    setTimeout(() => {
      setEnviando(false);
      setSucesso(true);
      setNome('');
      setTelefone('');
      setArea('');
    }, 800);
  };

  return (
    <ModalMotion
      isOpen={isOpen}
      onClose={onClose}
      usePortal
      maxWidthClass="max-w-2xl"
      panelClassName="max-h-[92vh]"
    >
        <div className="skeuo-popover-header p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="skeuo-icon-capsule w-12 h-12 shrink-0">
              <Headphones className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Consultoria Especializada
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <Sparkles className="w-3 h-3 text-wf-emerald-gel-dark" />
                  <span>Demonstração Guiada</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-xl font-bold text-wf-text-primary tracking-tight mt-1 text-emboss-light">
                Fale com um Especialista Agro
              </h2>
              <p className="text-xs text-wf-text-secondary mt-0.5">
                Tire dúvidas de implantação, integrações de balança ou agende uma apresentação.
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

        <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto p-5 sm:p-6 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <a
              href="https://wa.me/5566998247100?text=Olá,%20gostaria%20de%20falar%20com%20um%20especialista%20do%20WebFarm"
              target="_blank"
              rel="noopener noreferrer"
              className="skeuo-slot skeuo-slot--emerald p-3.5 transition-all flex flex-col justify-between group cursor-pointer hover:border-wf-emerald-gel"
            >
              <div className="flex items-center justify-between">
                <div className="skeuo-icon-capsule skeuo-icon-capsule--forest w-8 h-8">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-wf-emerald-gel-dark opacity-70 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-emerald-gel-dark block">WhatsApp Direto</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5">(66) 99824-7100</span>
                <span className="text-[10px] text-wf-text-secondary">Engenheiros de plantão</span>
              </div>
            </a>

            <div className="skeuo-slot p-3.5 flex flex-col justify-between">
              <div className="skeuo-icon-capsule skeuo-icon-capsule--neutral w-8 h-8">
                <Phone className="w-4 h-4" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-text-secondary block">0800 Gratuito</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5">0800 720 9000</span>
                <span className="text-[10px] text-wf-text-secondary">Seg a Sex das 07h às 19h</span>
              </div>
            </div>

            <div className="skeuo-slot p-3.5 flex flex-col justify-between">
              <div className="skeuo-icon-capsule w-8 h-8">
                <Mail className="w-4 h-4" />
              </div>
              <div className="mt-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-wf-emerald-gel-dark block">Consultoria Técnica</span>
                <span className="font-wf-heading text-xs font-bold text-wf-text-primary block mt-0.5 truncate">especialistas@webfarm.com</span>
                <span className="text-[10px] text-wf-text-secondary">Projetos corporativos</span>
              </div>
            </div>
          </div>

          <div className="skeuo-slot p-5 space-y-4">
            <div>
              <h3 className="font-wf-heading text-xs font-bold text-wf-text-primary text-emboss-light">
                Solicitar Demonstração Personalizada
              </h3>
              <p className="text-[11px] text-wf-text-secondary mt-0.5">
                Nossa equipe agronômica entrará em contato para apresentar a plataforma.
              </p>
            </div>

            <AnimatePresence>
              {sucesso && (
                <motion.div
                  variants={microAlertVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  className="skeuo-slot skeuo-slot--emerald p-3.5 text-wf-emerald-gel-dark text-xs font-semibold flex items-center gap-2.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0" />
                  <span>Solicitação enviada com sucesso! Um especialista agro ligará para você em até 30 minutos úteis.</span>
                </motion.div>
              )}
            </AnimatePresence>

            {erro && (
              <div className="skeuo-slot skeuo-slot--danger p-3 text-wf-danger text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-wf-danger shrink-0" />
                <span>{erro}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Seu Nome Completo *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      value={nome}
                      onChange={(e) => setNome(e.target.value)}
                      required
                      placeholder="Ex: João Silveira"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Telefone / WhatsApp com DDD *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      value={telefone}
                      onChange={(e) => setTelefone(e.target.value)}
                      required
                      placeholder="(00) 00000-0000"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Atividade Principal da Propriedade
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={atividade}
                      onChange={(e) => setAtividade(e.target.value)}
                      className="cursor-pointer"
                    >
                      <option value="mista">Agricultura & Pecuária Mista</option>
                      <option value="graos">Lavoura de Grãos (Soja/Milho/Algodão)</option>
                      <option value="corte">Pecuária de Corte & Confinamento</option>
                      <option value="leite">Pecuária Leiteira Intensiva</option>
                      <option value="outra">Outras Atividades Agropecuárias</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-wf-text-primary block">
                    Área Estimada (Hectares)
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="number"
                      value={area}
                      onChange={(e) => setArea(e.target.value)}
                      placeholder="Ex: 500"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  disabled={enviando}
                  className="btn-gel-green px-5 h-9 text-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{enviando ? 'Enviando...' : 'Solicitar Atendimento Agronômico'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-wf-text-secondary">
            Pressione <kbd className="skeuo-keycap">Esc</kbd> para fechar
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-9 text-xs text-wf-text-primary"
          >
            Fechar
          </button>
        </div>
    </ModalMotion>
  );
}
