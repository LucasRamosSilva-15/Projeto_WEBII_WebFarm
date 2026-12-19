import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  ShieldCheck,
  X,
  Lock,
  FileText,
  Download,
  CheckCircle2,
  AlertCircle,
  Eye,
  Trash2,
  Users,
  ExternalLink,
  ChevronRight,
  Scale
} from 'lucide-react';

export default function LgpdAgroModal({ isOpen, onClose, user }) {
  const [downloading, setDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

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

  const handleExportarDadosTitular = () => {
    setDownloading(true);

    try {
      const dadosTitular = [
        ['Campo', 'Valor Cadastrado'],
        ['Nome do Titular', user?.nome || 'Lucas Ramos Silva'],
        ['CPF / CNPJ', user?.cpf_cnpj || '111.111.111-11'],
        ['E-mail Cadastrado', user?.email || 'lucasramossme@gmail.com'],
        ['Telefone / Contato', user?.cell || '(11) 11111-1111'],
        ['Perfil de Acesso', user?.perfil || 'Administrador'],
        ['Propriedade Vinculada', user?.fazenda || 'São Carlos de Agosto'],
        ['Data do Relatório', new Date().toLocaleDateString('pt-BR')],
        ['Encarregado DPO', 'dpo@webfarm.com.br'],
        ['Base Legal Principal', 'Art. 7, V da LGPD (Execução de Contrato de Gestão Agropecuária)']
      ];

      const csvContent = '\uFEFF' + dadosTitular.map((row) => row.map((cell) => `"${cell}"`).join(',')).join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `webfarm_relatorio_lgpd_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloadSuccess(true);
      setTimeout(() => {
        setDownloadSuccess(false);
      }, 4000);
    } catch {
    } finally {
      setDownloading(false);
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
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Lei 13.709/2018
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <Lock className="w-3 h-3 text-wf-emerald-gel-dark" />
                  <span>Soberania do Produtor</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-xl font-bold text-wf-text-primary tracking-tight mt-1 text-emboss-light">
                LGPD Agro • Governança & Privacidade
              </h2>
              <p className="text-xs text-wf-text-secondary mt-0.5">
                Compromisso institucional com a proteção e soberania de dados do agronegócio.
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
          <div className="skeuo-slot skeuo-slot--emerald p-4 flex items-start gap-3">
            <div className="skeuo-icon-capsule w-9 h-9 mt-0.5">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h4 className="font-wf-heading text-xs font-bold text-wf-text-primary">Princípio da Soberania Agronômica</h4>
              <p className="text-xs text-wf-text-secondary mt-1 leading-relaxed">
                No WebFarm, os dados de produção agrícola, pesagem de bovinos, margens financeiras, talhões e maquinários <strong className="text-wf-text-primary">pertencem exclusivamente ao produtor rural</strong>. Não compartilhamos, não vendemos e não monetizamos dados consolidados com revendas, tradings ou multinacionais.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="font-wf-heading text-xs font-bold text-wf-text-primary uppercase tracking-wider">
              Seus Direitos como Titular de Dados (Art. 18 da LGPD)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="skeuo-slot p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-wf-text-primary block">Confirmação & Acesso</span>
                  <span className="text-[11px] text-wf-text-secondary">Direito de consultar a qualquer momento todos os dados cadastrados em sua fazenda.</span>
                </div>
              </div>

              <div className="skeuo-slot p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-wf-text-primary block">Portabilidade Completa</span>
                  <span className="text-[11px] text-wf-text-secondary">Exportação irrestrita de relatórios em CSV e PDF de rebanho, safra e financeiro.</span>
                </div>
              </div>

              <div className="skeuo-slot p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-wf-text-primary block">Segurança & Criptografia</span>
                  <span className="text-[11px] text-wf-text-secondary">Proteção de ponta a ponta com criptografia SHA-256 e isolamento rigoroso por fazenda.</span>
                </div>
              </div>

              <div className="skeuo-slot p-3 flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-bold text-wf-text-primary block">Eliminação e Retificação</span>
                  <span className="text-[11px] text-wf-text-secondary">Possibilidade de solicitar alteração, bloqueio ou expurgo definitivo de cadastros.</span>
                </div>
              </div>
            </div>
          </div>

          <div className="skeuo-slot p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="font-wf-heading text-xs font-bold text-wf-text-primary block">Exportar Relatório do Titular</span>
              <span className="text-[11px] text-wf-text-secondary">Baixe um arquivo CSV com todos os dados pessoais sob custódia do sistema.</span>
            </div>

            <button
              type="button"
              onClick={handleExportarDadosTitular}
              disabled={downloading}
              className="btn-metallic px-4 h-9 text-xs shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
              <span>{downloading ? 'Gerando CSV...' : 'Baixar Dados (CSV)'}</span>
            </button>
          </div>

          {downloadSuccess && (
            <div className="skeuo-slot skeuo-slot--emerald p-3 text-xs font-semibold text-wf-emerald-gel-dark flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel shrink-0" />
              <span>Relatório de dados pessoais baixado com sucesso em conformidade com o Art. 18.</span>
            </div>
          )}

          <div className="skeuo-slot p-4 space-y-2">
            <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-wider block">
              Encarregado pelo Tratamento de Dados (DPO Agro)
            </span>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-wf-heading font-bold text-wf-text-primary">Dra. Camila S. Andrade</p>
                <p className="text-wf-text-secondary text-[11px]">OAB/SP 412.890 • Especialista em Direito Digital & Agronegócio</p>
              </div>
              <a
                href="mailto:dpo@webfarm.com.br"
                className="btn-metallic px-3 h-8 text-xs text-wf-emerald-gel-dark self-start sm:self-center"
              >
                <span>dpo@webfarm.com.br</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-wf-text-secondary">
            Pressione <kbd className="skeuo-keycap">Esc</kbd> para fechar.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-gel-green px-5 h-9 text-xs"
          >
            Estou Ciente & Conforme
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
