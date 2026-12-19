import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  FileText,
  X,
  CheckCircle2,
  ShieldCheck,
  Scale,
  Building,
  Server,
  Lock,
  Download
} from 'lucide-react';

export default function TermosDeUsoModal({ isOpen, onClose, onAccept }) {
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

  const handleDownloadTermos = () => {
    const textoTermos = `TERMOS DE USO E LICENCIAMENTO DA PLATAFORMA WEBFARM 2.0 ENTERPRISE
Data de Vigência: Safra 2025/2026

1. OBJETO E ESCOPO DO SERVIÇO
A plataforma WebFarm disponibiliza serviços de gestão agropecuária na nuvem e suporte de contingência local, incluindo rastreabilidade animal, gestão de maquinários agrícolas, controle financeiro e mapeamento de safras.

2. PROPRIEDADE DOS DADOS DA FAZENDA
O produtor rural titular é o detentor integral, soberano e intransferível de todos os dados inseridos na plataforma. A WebFarm não comercializa nem transfere dados consolidados a terceiros.

3. DISPONIBILIDADE E NÍVEL DE SERVIÇO (SLA)
Garantia de 99,5% de disponibilidade mensal dos serviços em nuvem, com arquitetura tolerante a falhas e persistência local via banco SQLite.

4. RESPONSABILIDADE DO USUÁRIO
O usuário se compromete a manter o sigilo de suas credenciais de acesso e cadastrar dados verídicos em consonância com as exigências sanitárias e fiscais vigentes.

5. PORTABILIDADE
O produtor tem o direito de exportar a integralidade de seus dados a qualquer momento em formatos abertos (CSV/JSON/PDF) sem ônus adicional.`;

    const blob = new Blob([textoTermos], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'webfarm_termos_de_uso.txt';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            <div className="skeuo-icon-capsule w-12 h-12 shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--category">
                  Contrato de Adesão & Uso
                </span>
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  <Scale className="w-3 h-3 text-wf-emerald-gel-dark" />
                  <span>Vigente 2025/2026</span>
                </span>
              </div>
              <h2 className="font-wf-heading text-xl font-bold text-wf-text-primary tracking-tight mt-1 text-emboss-light">
                Termos de Uso • WebFarm 2.0
              </h2>
              <p className="text-xs text-wf-text-secondary mt-0.5">
                Diretrizes de utilização, responsabilidades mútuas e licenciamento SaaS.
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

        <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 text-xs text-wf-text-secondary leading-relaxed">
          <div className="skeuo-slot p-4 space-y-1.5">
            <h4 className="font-wf-heading font-bold text-wf-text-primary flex items-center gap-2 text-xs">
              <Building className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
              <span>1. Objeto e Escopo dos Serviços</span>
            </h4>
            <p>
              A WebFarm disponibiliza ao produtor rural uma plataforma em nuvem de gestão agropecuária e serviços, incluindo controle individual de rebanho bovino, apontamento de maquinários, fluxo de caixa agrícola e planejamento de safras.
            </p>
          </div>

          <div className="skeuo-slot skeuo-slot--emerald p-4 space-y-1.5">
            <h4 className="font-wf-heading font-bold text-wf-text-primary flex items-center gap-2 text-xs">
              <ShieldCheck className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
              <span>2. Titularidade e Soberania dos Dados</span>
            </h4>
            <p>
              Todos os lançamentos, dados biométricos de animais, margens financeiras, produtividades agrícolas (sc/ha) e históricos operacionais são de propriedade única e irrestrita do produtor contratante.
            </p>
          </div>

          <div className="skeuo-slot p-4 space-y-1.5">
            <h4 className="font-wf-heading font-bold text-wf-text-primary flex items-center gap-2 text-xs">
              <Server className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
              <span>3. Disponibilidade Operacional e Nível de Serviço (SLA)</span>
            </h4>
            <p>
              Garantia de 99,5% de disponibilidade mensal da infraestrutura, com arquitetura de redundância e contingência offline para que o produtor mantenha seus lançamentos no campo mesmo em áreas sem conectividade.
            </p>
          </div>

          <div className="skeuo-slot p-4 space-y-1.5">
            <h4 className="font-wf-heading font-bold text-wf-text-primary flex items-center gap-2 text-xs">
              <Lock className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
              <span>4. Segurança de Acesso e Credenciais</span>
            </h4>
            <p>
              O titular se compromete a zelar pelo sigilo de suas senhas de acesso. Todas as senhas são armazenadas com hash irreversível e o sistema conta com trilhas de auditoria para ações executadas por colaboradores.
            </p>
          </div>

          <div className="skeuo-slot p-4 space-y-1.5">
            <h4 className="font-wf-heading font-bold text-wf-text-primary flex items-center gap-2 text-xs">
              <CheckCircle2 className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
              <span>5. Portabilidade e Rescisão Sem Custos</span>
            </h4>
            <p>
              O produtor tem o direito de exportar a integralidade de seus dados a qualquer momento em formatos universais e abertos (CSV/PDF) sem cobrança de taxas de resgate ou penalidades.
            </p>
          </div>
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs shrink-0">
          <button
            type="button"
            onClick={handleDownloadTermos}
            className="btn-metallic px-3 h-8 text-xs text-wf-text-primary"
          >
            <Download className="w-3.5 h-3.5 text-wf-text-secondary" />
            <span>Baixar Termos (.txt)</span>
          </button>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onClose}
              className="btn-metallic px-4 h-9 text-xs text-wf-text-primary"
            >
              Fechar
            </button>

            {onAccept && (
              <button
                type="button"
                onClick={() => {
                  onAccept();
                  onClose();
                }}
                className="btn-gel-green px-5 h-9 text-xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Li e Aceito os Termos</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
