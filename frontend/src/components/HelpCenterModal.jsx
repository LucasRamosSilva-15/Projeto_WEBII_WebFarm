import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  HelpCircle,
  X,
  Search,
  BookOpen,
  Keyboard,
  MessageCircleQuestion,
  LifeBuoy,
  Layers,
  Truck,
  DollarSign,
  Wheat,
  Users,
  FileText,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  CheckCircle2,
  Server
} from 'lucide-react';

export default function HelpCenterModal({ onClose, onNavigate }) {
  const [activeTab, setActiveTab] = useState('modulos');
  const [searchTerm, setSearchTerm] = useState('');
  const [openFaq, setOpenFaq] = useState(null);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleNavegarModulo = (modulo) => {
    onClose();
    if (onNavigate) {
      onNavigate(modulo);
      return;
    }
    window.history.pushState(null, '', `/${modulo}`);
    window.dispatchEvent(new Event('popstate'));
  };

  const modulosGuia = [
    {
      id: 'animais',
      titulo: 'Pecuária & Gestão do Rebanho',
      descricao: 'Controle individual e por lotes de bovinos, código de brinco, raça, pesagens periódicas, vacinas aplicadas e monitoramento de ganho médio diário (GMD).',
      icon: Layers,
      cor: ''
    },
    {
      id: 'maquinas',
      titulo: 'Maquinários, Tratores & Frota',
      descricao: 'Acompanhamento de horímetro, consumo, revisões preventivas programadas, troca de óleo e controle de status operacional dos equipamentos.',
      icon: Truck,
      cor: 'skeuo-icon-capsule--neutral'
    },
    {
      id: 'financeiro',
      titulo: 'Financeiro, Vendas & Custos',
      descricao: 'Lançamento de entradas (venda de gado, grãos) e saídas (insumos, peças, ração), DRE simplificado e cálculo dinâmico da margem operacional.',
      icon: DollarSign,
      cor: ''
    },
    {
      id: 'safra',
      titulo: 'Lavoura & Produção Agrícola',
      descricao: 'Mapeamento de talhões e safras, cultura plantada, área em hectares, estimativa de colheita e cálculo de produtividade real em sacas por hectare (sc/ha).',
      icon: Wheat,
      cor: 'skeuo-icon-capsule--warning'
    },
    {
      id: 'equipe',
      titulo: 'Equipe da Fazenda & RH',
      descricao: 'Cadastro de operadores de máquinas, vaqueiros, gerentes e colaboradores com controle de cargos, salários e datas de admissão.',
      icon: Users,
      cor: 'skeuo-icon-capsule--neutral'
    },
    {
      id: 'relatorios',
      titulo: 'Relatórios Executivos & Auditoria',
      descricao: 'Emissão institucional de relatórios em PDF para impressão e arquivos CSV para planilhas, além do log histórico completo de todas as ações da fazenda.',
      icon: FileText,
      cor: 'skeuo-icon-capsule--neutral'
    }
  ];

  const atalhosTeclado = [
    { tecla: '⌘K / Ctrl+K', acao: 'Focar no campo de busca global da Navbar' },
    { tecla: 'Esc', acao: 'Fechar modais, formulários e janelas suspensas' },
    { tecla: 'Tab', acao: 'Avançar para o próximo campo de formulário' },
    { tecla: 'Shift + Tab', acao: 'Retornar ao campo anterior de formulário' },
    { tecla: 'Enter', acao: 'Confirmar ação principal ou salvar registro em modais' },
    { tecla: 'Alt + 1', acao: 'Navegar diretamente para o Painel Geral (Dashboard)' },
    { tecla: 'Alt + 2', acao: 'Navegar para o módulo de Pecuária' },
    { tecla: 'Alt + 3', acao: 'Navegar para o módulo de Maquinários' },
    { tecla: 'Alt + 4', acao: 'Navegar para o módulo Financeiro' },
    { tecla: 'Alt + 5', acao: 'Navegar para o módulo de Produção Agrícola' },
    { tecla: 'Alt + 6', acao: 'Navegar para Relatórios & Histórico' }
  ];

  const faqs = [
    {
      pergunta: 'Como emitir um relatório em PDF com o timbre da minha propriedade?',
      resposta: 'Acesse o módulo de Relatórios no menu lateral, escolha o tipo de relatório desejado (como DRE Financeiro, Inventário do Rebanho ou Geral Consolidado) e clique no botão PDF. O sistema abrirá uma janela pré-formatada para impressão em papel timbrado com o nome da sua fazenda e data de emissão.'
    },
    {
      pergunta: 'Como o gráfico de Fluxo de Caixa calcula as receitas e despesas?',
      resposta: 'O gráfico lê automaticamente as transações financeiras registradas nos últimos 6 meses. Ele soma todas as entradas (em verde) e subtrai as despesas operacionais (em vermelho), exibindo as barras proporcionais e a tag de saldo líquido (superávit ou déficit).'
    },
    {
      pergunta: 'Como funciona a Central de Alertas e Pendências?',
      resposta: 'O WebFarm monitora em tempo real a base de dados. Se o saldo de caixa estiver negativo, se houver máquinas em manutenção ou se algum setor estiver sem cadastro inicial, o sistema sinaliza no painel principal com prioridades de atenção.'
    },
    {
      pergunta: 'Os dados cadastrados ficam salvos se eu fechar o navegador?',
      resposta: 'Sim. Todas as informações são persistidas no banco de dados SQLite local através do Sequelize ORM, garantindo integridade e recuperação a qualquer momento.'
    },
    {
      pergunta: 'Como exportar os dados para o Microsoft Excel ou Google Planilhas?',
      resposta: 'Em quase todas as tabelas e nos cards de Relatórios, existe o botão "CSV". Ao clicar, o navegador faz o download imediato de uma planilha delimitada por ponto e vírgula compatível com o Excel e LibreOffice Calc.'
    }
  ];

  const modulosFiltrados = modulosGuia.filter(
    (m) =>
      m.titulo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.descricao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const faqsFiltrados = faqs.filter(
    (f) =>
      f.pergunta.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.resposta.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const atalhosFiltrados = atalhosTeclado.filter(
    (a) =>
      a.tecla.toLowerCase().includes(searchTerm.toLowerCase()) ||
      a.acao.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const modalContent = (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 skeuo-modal-backdrop animate-backdrop-in"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="skeuo-card skeuo-card--popover max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden animate-modal-in">
        <div className="skeuo-popover-header p-5 sm:p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="skeuo-icon-capsule w-10 h-10">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="skeuo-badge skeuo-badge--online skeuo-badge--sm">
                  Documentação WebFarm
                </span>
                <span className="text-[10px] text-wf-text-secondary font-medium">v2.0 Enterprise</span>
              </div>
              <h2 className="font-wf-heading text-lg font-bold text-wf-text-primary tracking-tight mt-0.5 text-emboss-light">
                Central de Ajuda & Guia Operacional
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

        <div className="skeuo-popover-tabs px-5 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <div className="skeuo-input-inset flex-1 justify-between">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Pesquisar em tópicos, atalhos ou dúvidas..."
                className="text-xs"
              />
            </div>
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="text-wf-text-secondary hover:text-wf-text-primary cursor-pointer shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="skeuo-segmented shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('modulos')}
              className={`${
                activeTab === 'modulos'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Módulos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('atalhos')}
              className={`${
                activeTab === 'atalhos'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <Keyboard className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Atalhos</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('faq')}
              className={`${
                activeTab === 'faq'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <MessageCircleQuestion className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Dúvidas</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('suporte')}
              className={`${
                activeTab === 'suporte'
                  ? 'skeuo-segmented-item--active'
                  : 'skeuo-segmented-item'
              } inline-flex items-center gap-1.5`}
            >
              <LifeBuoy className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Status</span>
            </button>
          </div>
        </div>

        <div className="skeuo-popover-list skeuo-scrollbar flex-1 overflow-y-auto p-5 sm:p-6 space-y-4">
          {activeTab === 'modulos' && (
            <div className="space-y-3">
              {modulosFiltrados.length === 0 ? (
                <div className="py-12 text-center text-wf-text-secondary">
                  <p className="text-sm">Nenhum módulo encontrado para "{searchTerm}".</p>
                </div>
              ) : (
                modulosFiltrados.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.id}
                      className="skeuo-slot p-4 hover:border-wf-emerald-gel transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`skeuo-icon-capsule w-9 h-9 transition-transform group-hover:scale-105 ${item.cor}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <h4 className="font-wf-heading text-sm font-bold text-wf-text-primary group-hover:text-wf-emerald-gel-dark transition-colors">
                            {item.titulo}
                          </h4>
                          <p className="text-xs text-wf-text-secondary mt-0.5 leading-relaxed">
                            {item.descricao}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleNavegarModulo(item.id)}
                        className="btn-metallic px-3 h-8 text-xs self-end sm:self-center shrink-0"
                      >
                        <span>Acessar</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'atalhos' && (
            <div className="space-y-2.5">
              <div className="skeuo-slot skeuo-slot--emerald p-3 mb-3 flex items-center gap-2 text-xs text-wf-text-primary">
                <Keyboard className="w-4 h-4 text-wf-emerald-gel-dark shrink-0" />
                <span>Utilize os atalhos abaixo para acelerar sua rotina diária no sistema.</span>
              </div>

              {atalhosFiltrados.map((item, idx) => (
                <div
                  key={idx}
                  className="skeuo-slot p-3 flex items-center justify-between gap-4 hover:border-wf-emerald-gel transition-colors"
                >
                  <span className="text-xs font-medium text-wf-text-primary">{item.acao}</span>
                  <kbd className="skeuo-keycap font-mono">
                    {item.tecla}
                  </kbd>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'faq' && (
            <div className="space-y-3">
              {faqsFiltrados.length === 0 ? (
                <div className="py-12 text-center text-wf-text-secondary">
                  <p className="text-sm">Nenhuma dúvida encontrada para "{searchTerm}".</p>
                </div>
              ) : (
                faqsFiltrados.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div
                      key={idx}
                      className="skeuo-slot overflow-hidden transition-colors"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-wf-parchment-hover transition-colors cursor-pointer"
                      >
                        <span className="font-wf-heading text-xs sm:text-sm font-bold text-wf-text-primary">
                          {faq.pergunta}
                        </span>
                        <ChevronDown
                          className={`w-4 h-4 text-wf-text-secondary transition-transform duration-200 shrink-0 ${
                            isOpen ? 'rotate-180 text-wf-emerald-gel' : ''
                          }`}
                        />
                      </button>

                      {isOpen && (
                        <div className="px-4 pb-4 pt-3 text-xs text-wf-text-secondary leading-relaxed border-t border-wf-border-stitch bg-wf-parchment">
                          {faq.resposta}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {activeTab === 'suporte' && (
            <div className="space-y-4">
              <div className="skeuo-slot skeuo-slot--emerald p-4 flex items-start gap-3.5">
                <div className="skeuo-icon-capsule w-9 h-9">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-wf-heading text-sm font-bold text-wf-text-primary">
                    Todos os Serviços Operando Regularmente
                  </h4>
                  <p className="text-xs text-wf-emerald-gel-dark mt-0.5 leading-relaxed">
                    Sua instalação do WebFarm está com integridade de banco de dados e rotas da API em conformidade operacional.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="skeuo-slot p-3.5 space-y-1">
                  <div className="flex items-center gap-2 text-wf-text-secondary text-xs">
                    <Server className="w-3.5 h-3.5" />
                    <span>Ambiente do Servidor</span>
                  </div>
                  <div className="font-wf-heading text-sm font-bold text-wf-text-primary">Node.js + Express REST API</div>
                  <div className="text-[11px] text-wf-emerald-gel-dark font-medium">Porta 3000 • Ativo</div>
                </div>

                <div className="skeuo-slot p-3.5 space-y-1">
                  <div className="flex items-center gap-2 text-wf-text-secondary text-xs">
                    <Layers className="w-3.5 h-3.5" />
                    <span>Base de Dados</span>
                  </div>
                  <div className="font-wf-heading text-sm font-bold text-wf-text-primary">SQLite + Sequelize ORM</div>
                  <div className="text-[11px] text-wf-emerald-gel-dark font-medium">Sincronizado & Consistente</div>
                </div>
              </div>

              <div className="skeuo-slot p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div>
                  <span className="font-bold text-wf-text-primary">Versão da Aplicação: </span>
                  <span className="font-mono text-wf-text-secondary">WebFarm v2.0.4 Enterprise</span>
                </div>
                <button
                  type="button"
                  onClick={() => handleNavegarModulo('relatorios')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-wf-emerald-gel-dark hover:underline cursor-pointer"
                >
                  <span>Histórico de Auditoria</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-between text-xs shrink-0">
          <span className="text-[11px] text-wf-text-secondary">
            Dica: Pressione <kbd className="skeuo-keycap">Esc</kbd> a qualquer momento para fechar.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="btn-metallic px-4 h-8 text-xs"
          >
            Fechar Guia
          </button>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined'
    ? createPortal(modalContent, document.body)
    : modalContent;
}
