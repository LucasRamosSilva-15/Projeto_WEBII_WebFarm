import { useState, useEffect } from 'react';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  Calendar,
  Wallet
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { exportToCSV } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Financeiro({ onNavigate, onLogout, user }) {
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTipo, setFilterTipo] = useState('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMovimentacao, setEditingMovimentacao] = useState(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    tipo: 'entrada',
    categoria: 'Venda de Gado',
    descricao: '',
    valor: '',
    data: '',
    status: 'Recebido',
    comprovante: ''
  });

  const loadMovimentacoes = async () => {
    try {
      const data = await api.transacoes.getAll();
      if (Array.isArray(data)) {
        setMovimentacoes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMovimentacoes();
  }, []);

  const totalEntradas = movimentacoes
    .filter((m) => m.tipo === 'entrada')
    .reduce((acc, curr) => acc + (Number(curr.valor) || 0), 0);

  const totalSaidas = movimentacoes
    .filter((m) => m.tipo === 'saida')
    .reduce((acc, curr) => acc + (Number(curr.valor) || 0), 0);

  const saldoLiquido = totalEntradas - totalSaidas;

  const handleOpenAddModal = (tipoInicial = 'entrada') => {
    setEditingMovimentacao(null);
    setFormData({
      tipo: tipoInicial,
      categoria: tipoInicial === 'entrada' ? 'Venda de Gado' : 'Ração & Nutrição',
      descricao: '',
      valor: '',
      data: new Date().toLocaleDateString('pt-BR'),
      status: tipoInicial === 'entrada' ? 'Recebido' : 'Pago',
      comprovante: ''
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenEditModal = (mov) => {
    setEditingMovimentacao(mov);
    setFormData({
      tipo: mov.tipo,
      categoria: mov.categoria,
      descricao: mov.descricao,
      valor: mov.valor,
      data: mov.data,
      status: mov.status,
      comprovante: mov.comprovante || ''
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.transacoes.delete(deleteTarget.id);
      setMovimentacoes((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast('Lançamento financeiro removido com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir transação: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveMovimentacao = async (e) => {
    e.preventDefault();

    if (!formData.descricao.trim() || !formData.valor) {
      showToast('Descrição e valor são obrigatórios.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      valor: Number(formData.valor) || 0
    };

    try {
      if (editingMovimentacao) {
        const updated = await api.transacoes.update(editingMovimentacao.id, payload);
        setMovimentacoes((prev) =>
          prev.map((m) => (m.id === editingMovimentacao.id ? { ...m, ...updated } : m))
        );
        showToast('Lançamento atualizado com sucesso!', 'success');
      } else {
        const created = await api.transacoes.create(payload);
        setMovimentacoes((prev) => [created, ...prev]);
        showToast('Lançamento cadastrado com sucesso!', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao salvar movimentação: ' + err.message, 'error');
    }
  };

  const handleExportarExtrato = () => {
    if (!filteredMovimentacoes.length) {
      showToast('Nenhum lançamento financeiro para exportar.', 'warning');
      return;
    }
    const headers = ['ID', 'Data', 'Tipo', 'Categoria', 'Descrição', 'Valor (R$)', 'Status', 'Comprovante'];
    const rows = filteredMovimentacoes.map((m) => [
      m.id,
      m.data,
      m.tipo.toUpperCase(),
      m.categoria,
      m.descricao,
      Number(m.valor || 0).toFixed(2),
      m.status,
      m.comprovante || '-'
    ]);
    exportToCSV('WebFarm_Extrato_Financeiro.csv', headers, rows);
    showToast(`Exportação de ${filteredMovimentacoes.length} lançamentos concluída!`, 'success');
  };

  const filteredMovimentacoes = movimentacoes.filter((mov) => {
    const matchesSearch =
      mov.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      mov.categoria.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (mov.comprovante && mov.comprovante.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesTipo = filterTipo === 'todos' || mov.tipo === filterTipo;
    return matchesSearch && matchesTipo;
  });

  const totalCount = movimentacoes.length;
  const entradasCount = movimentacoes.filter((m) => m.tipo === 'entrada').length;
  const saidasCount = movimentacoes.filter((m) => m.tipo === 'saida').length;

  const tipoTabs = [
    { id: 'todos', label: 'Todos', count: totalCount },
    { id: 'entrada', label: 'Entradas', count: entradasCount },
    { id: 'saida', label: 'Saídas', count: saidasCount }
  ];

  const getStatusBadge = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized.includes('receb') || normalized.includes('pag') || normalized.includes('liquid')) {
      return { badge: 'skeuo-badge skeuo-badge--online', led: 'led-online' };
    }
    if (normalized.includes('pend')) {
      return { badge: 'skeuo-badge skeuo-badge--warning', led: 'led-warning' };
    }
    return { badge: 'skeuo-badge skeuo-badge--danger', led: 'led-danger' };
  };

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="financeiro"
        onSelectModule={onNavigate}
        onLogout={onLogout}
        user={user}
      />

      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Navbar searchTerm={searchTerm} onSearchChange={setSearchTerm} user={user} onNavigate={onNavigate} />

        <StaggerContainer as="main" className="flex-1 p-6 lg:p-8 max-w-[1280px] w-full mx-auto flex flex-col gap-6 pb-24">
          <StaggerItem className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="led-online" />
                <span className="text-[10px] font-bold text-wf-emerald-gel uppercase tracking-[0.06em] text-emboss-light">
                  Módulo Financeiro
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Financeiro & Vendas
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Controle de fluxo de caixa, comercialização de gado/leite e aquisição de insumos.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 pb-0.5">
              <button
                type="button"
                onClick={() => handleOpenAddModal('saida')}
                className="btn-metallic px-3.5 h-9 text-xs text-wf-danger"
              >
                <ArrowDownRight className="w-4 h-4 text-wf-danger shrink-0" />
                <span>Nova Despesa</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenAddModal('entrada')}
                className="btn-gel-green px-4 h-9 text-xs"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Nova Venda</span>
              </button>
            </div>
          </StaggerItem>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            <StaggerItem className="h-full">
            <article
              className={`skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative ${
                saldoLiquido < 0 ? 'skeuo-card--danger' : 'skeuo-card--highlighted'
              }`}
            >
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Saldo Líquido em Caixa
                  </span>
                  <div
                    className={`font-wf-heading text-[20px] xl:text-[22px] font-bold leading-[1.1] tabular-nums text-emboss-light whitespace-nowrap mt-0.5 ${
                      saldoLiquido < 0 ? 'text-wf-danger' : 'text-wf-emerald-gel-dark'
                    }`}
                  >
                    R$ {saldoLiquido.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div
                  className={`skeuo-icon-capsule ${
                    saldoLiquido < 0 ? 'skeuo-icon-capsule--danger' : ''
                  }`}
                  aria-hidden="true"
                >
                  <Wallet className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10">
                <span className={saldoLiquido < 0 ? 'led-danger' : 'led-online'} />
                <span className="text-[10px] font-bold text-wf-text-secondary truncate">
                  Resultado operacional da safra atual
                </span>
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <img
                src="/assets/skeuo/leaf-single-dew.svg"
                alt=""
                aria-hidden="true"
                className="leaf-shadow absolute -bottom-2.5 -right-2 w-12 h-11 pointer-events-none select-none z-20"
              />
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Total Entradas (Vendas)
                  </span>
                  <div className="font-wf-heading text-[20px] xl:text-[22px] font-bold text-wf-emerald-gel-dark leading-[1.1] tabular-nums text-emboss-light whitespace-nowrap mt-0.5">
                    R$ {totalEntradas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10 pr-6">
                <span className={totalEntradas > 0 ? 'led-online' : 'led-muted'} />
                <span className="text-[10px] font-bold text-wf-emerald-gel-dark truncate">
                  Gado, leite e colheita comercializada
                </span>
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Total Saídas (Despesas)
                  </span>
                  <div className="font-wf-heading text-[20px] xl:text-[22px] font-bold text-wf-danger leading-[1.1] tabular-nums text-emboss-light whitespace-nowrap mt-0.5">
                    R$ {totalSaidas.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="skeuo-icon-capsule skeuo-icon-capsule--danger" aria-hidden="true">
                  <ArrowDownRight className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10">
                <span className={totalSaidas > 0 ? 'led-danger' : 'led-muted'} />
                <span className="text-[10px] font-bold text-wf-text-secondary truncate">
                  Insumos, ração, diesel e veterinária
                </span>
              </div>
            </article>
            </StaggerItem>
          </StaggerContainer>

          <StaggerItem>
          <div className="skeuo-card p-4 sm:p-5 relative">
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between relative z-10">
              <div className="skeuo-input-inset w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar por descrição, categoria ou NF..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar lançamentos por tipo">
                  {tipoTabs.map((tab) => {
                    const active = filterTipo === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilterTipo(tab.id)}
                        className={`${
                          active ? 'skeuo-segmented-item--active' : 'skeuo-segmented-item'
                        } inline-flex items-center gap-1.5`}
                      >
                        <span>{tab.label}</span>
                        <span
                          className={`skeuo-tab-counter ${
                            active ? 'skeuo-tab-counter--active' : ''
                          }`}
                        >
                          {tab.count}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleExportarExtrato}
                  className="btn-metallic w-9 h-9 p-0 shrink-0"
                  title="Exportar Extrato em CSV"
                  aria-label="Exportar Extrato em CSV"
                >
                  <Download className="w-4 h-4 text-wf-text-primary" />
                </button>
              </div>
            </div>
          </div>
          </StaggerItem>

          <StaggerItem>
          <section className="skeuo-card p-5 sm:p-6 flex flex-col gap-4 relative">
            <img
              src="/assets/skeuo/leaf-vine-corner.svg"
              alt=""
              aria-hidden="true"
              style={{ bottom: '-10px', right: '-8px' }}
              className="leaf-shadow absolute w-20 h-14 pointer-events-none select-none z-20"
            />

            <div className="skeuo-table-frame relative z-10 overflow-x-auto">
              <table className="skeuo-table">
                <thead className="skeuo-table-head">
                  <tr>
                    <th>Data</th>
                    <th>Tipo & Categoria</th>
                    <th>Descrição da Operação</th>
                    <th>Documento / NF</th>
                    <th className="text-right">Valor (R$)</th>
                    <th>Status</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMovimentacoes.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-10 text-center text-wf-text-secondary">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="skeuo-icon-capsule">
                            <DollarSign className="w-4 h-4" />
                          </div>
                          <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                            Nenhuma movimentação financeira encontrada com os filtros aplicados.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredMovimentacoes.map((mov) => {
                      const statusStyle = getStatusBadge(mov.status);

                      return (
                        <tr key={mov.id}>
                          <td className="font-medium text-wf-text-secondary whitespace-nowrap tabular-nums">
                            {mov.data}
                          </td>
                          <td className="whitespace-nowrap">
                            <span
                              className={
                                mov.tipo === 'entrada'
                                  ? 'skeuo-badge skeuo-badge--online'
                                  : 'skeuo-badge skeuo-badge--danger'
                              }
                            >
                              {mov.tipo === 'entrada' ? (
                                <ArrowUpRight className="w-3 h-3 shrink-0" />
                              ) : (
                                <ArrowDownRight className="w-3 h-3 shrink-0" />
                              )}
                              <span>{mov.categoria}</span>
                            </span>
                          </td>
                          <td className="text-wf-text-primary font-bold max-w-md">
                            {mov.descricao}
                          </td>
                          <td className="text-wf-text-secondary font-mono text-[11px] whitespace-nowrap">
                            {mov.comprovante || '-'}
                          </td>
                          <td
                            className={`text-right font-bold whitespace-nowrap tabular-nums ${
                              mov.tipo === 'entrada' ? 'text-wf-emerald-gel-dark' : 'text-wf-danger'
                            }`}
                          >
                            {mov.tipo === 'entrada' ? '+ ' : '- '}
                            R$ {Number(mov.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="whitespace-nowrap">
                            <span className={statusStyle.badge}>
                              <span className={statusStyle.led} />
                              <span>{mov.status}</span>
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(mov)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Editar Lançamento"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(mov)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Remover Lançamento"
                              >
                                <Trash2 className="w-3.5 h-3.5 text-wf-danger" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pr-10 text-xs text-wf-text-secondary relative z-10">
              <span className="text-emboss-light">{filteredMovimentacoes.length} lançamentos exibidos</span>
              <span className="text-emboss-light">Propriedade: {user?.fazenda || 'Minha Propriedade'}</span>
            </div>
          </section>
          </StaggerItem>
        </StaggerContainer>

        <div className="sticky bottom-5 z-30 flex justify-end px-6 pb-4 pointer-events-none">
          <div className="relative flex flex-col items-end pointer-events-auto">
            <PopoverMotion
              isOpen={isBottomMenuOpen}
              direction="up"
              style={{ transformOrigin: 'bottom right' }}
              className="absolute bottom-full right-0 mb-3 skeuo-card skeuo-card--popover p-2 w-60 space-y-1"
            >
              <button
                type="button"
                onClick={() => handleOpenAddModal('entrada')}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <ArrowUpRight className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Lançar Venda (Entrada)</span>
              </button>
              <button
                type="button"
                onClick={() => handleOpenAddModal('saida')}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-danger rounded-md transition-colors cursor-pointer text-left"
              >
                <ArrowDownRight className="w-4 h-4 text-wf-danger" />
                <span>Lançar Despesa (Saída)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterTipo('todos');
                  setSearchTerm('');
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Filter className="w-4 h-4 text-wf-text-secondary" />
                <span>Ver Todos os Lançamentos</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportarExtrato();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Download className="w-4 h-4 text-wf-text-secondary" />
                <span>Exportar DRE Agrícola (CSV)</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <TrendingUp className="w-4 h-4" />
              <span>Opções Financeiras</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-200 ${
                  isBottomMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
          </div>
        </div>

        <Footer user={user} />
      </div>

      <ModalMotion
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        closeOnBackdrop={false}
        maxWidthClass="max-w-md"
        panelClassName="max-h-[90vh]"
      >
            <div className="skeuo-popover-header px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div
                  className={`skeuo-icon-capsule w-9 h-9 ${
                    formData.tipo === 'saida' ? 'skeuo-icon-capsule--danger' : ''
                  }`}
                >
                  <DollarSign className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  {editingMovimentacao
                    ? 'Editar Movimentação'
                    : formData.tipo === 'entrada'
                    ? 'Lançar Nova Venda (Entrada)'
                    : 'Lançar Nova Despesa (Saída)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="btn-metallic w-8 h-8 p-0 shrink-0"
              >
                <X className="w-4 h-4 text-wf-text-primary" />
              </button>
            </div>

            <form onSubmit={handleSaveMovimentacao} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div className="skeuo-segmented w-full flex">
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        tipo: 'entrada',
                        categoria: 'Venda de Gado',
                        status: 'Recebido'
                      })
                    }
                    className={`${
                      formData.tipo === 'entrada'
                        ? 'skeuo-segmented-item--active'
                        : 'skeuo-segmented-item'
                    } flex-1 inline-flex items-center justify-center gap-1.5`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    <span>Entrada (Venda)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setFormData({
                        ...formData,
                        tipo: 'saida',
                        categoria: 'Ração & Nutrição',
                        status: 'Pago'
                      })
                    }
                    className={`${
                      formData.tipo === 'saida'
                        ? 'skeuo-segmented-item--active'
                        : 'skeuo-segmented-item'
                    } flex-1 inline-flex items-center justify-center gap-1.5`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    <span>Saída (Despesa)</span>
                  </button>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Categoria da Operação
                  </label>
                  <div className="skeuo-input-inset">
                    <select
                      value={formData.categoria}
                      onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                      className="cursor-pointer"
                    >
                      {formData.tipo === 'entrada' ? (
                        <>
                          <option value="Venda de Gado">Venda de Gado (Corte / Cria)</option>
                          <option value="Venda de Leite">Venda de Leite</option>
                          <option value="Venda de Grãos">Venda de Grãos (Milho, Soja)</option>
                          <option value="Serviços Rurais">Serviços / Aluguel de Pasto</option>
                          <option value="Outras Entradas">Outras Entradas</option>
                        </>
                      ) : (
                        <>
                          <option value="Ração & Nutrição">Ração, Silagem & Nutrição</option>
                          <option value="Medicamentos & Vacinas">Medicamentos Veterinários & Vacinas</option>
                          <option value="Combustível & Manutenção">Combustível (Diesel) & Oficina</option>
                          <option value="Sementes & Fertilizantes">Sementes & Adubação</option>
                          <option value="Folha de Pagamento">Salários & Diárias de Campo</option>
                          <option value="Outras Despesas">Outras Despesas Operacionais</option>
                        </>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Descrição Detalhada *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      required
                      placeholder="ex: Venda de 15 bezerros desmamados"
                      value={formData.descricao}
                      onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Valor (R$) *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        step="0.01"
                        required
                        placeholder="0,00"
                        value={formData.valor}
                        onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                        className="font-bold text-wf-text-primary tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Data</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="DD/MM/AAAA"
                        value={formData.data}
                        onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">
                      Documento / NFP-e
                    </label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="ex: NFP-e #105"
                        value={formData.comprovante}
                        onChange={(e) => setFormData({ ...formData, comprovante: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Status</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Recebido">Recebido</option>
                        <option value="Pago">Pago</option>
                        <option value="Pendente">Pendente</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>

              <div className="skeuo-popover-footer px-5 py-3.5 flex items-center justify-end gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="btn-metallic px-4 h-8 text-xs"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn-gel-green px-4 h-8 text-xs"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>{editingMovimentacao ? 'Salvar Alterações' : 'Concluir Lançamento'}</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Lançamento"
        message="Tem certeza que deseja remover este lançamento financeiro?"
        itemName={deleteTarget ? `${deleteTarget.descricao} (R$ ${Number(deleteTarget.valor || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 })})` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
