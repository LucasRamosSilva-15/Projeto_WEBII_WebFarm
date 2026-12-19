import { useState, useEffect } from 'react';
import {
  Truck,
  Wrench,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronDown,
  Download,
  Fuel,
  Gauge
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { exportToCSV } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Maquinas({ onNavigate, onLogout, user }) {
  const [maquinas, setMaquinas] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMaquina, setEditingMaquina] = useState(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    prefixo: '',
    tipo: 'Trator',
    marca: '',
    modelo: '',
    ano: new Date().getFullYear().toString(),
    horimetro: '',
    status: 'Operando',
    operador: '',
    ultimaRevisao: '',
    proximaRevisao: ''
  });

  const loadMaquinas = async () => {
    try {
      const data = await api.maquinas.getAll();
      if (Array.isArray(data)) {
        setMaquinas(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadMaquinas();
  }, []);

  const totalAtivas = maquinas.length;
  const emOperacao = maquinas.filter((m) => m.status === 'Operando').length;
  const emManutencao = maquinas.filter((m) => m.status === 'Manutenção').length;

  const handleOpenAddModal = () => {
    setEditingMaquina(null);
    setFormData({
      prefixo: `TR-0${maquinas.length + 1}`,
      tipo: 'Trator',
      marca: '',
      modelo: '',
      ano: new Date().getFullYear().toString(),
      horimetro: '',
      status: 'Operando',
      operador: '',
      ultimaRevisao: new Date().toLocaleDateString('pt-BR'),
      proximaRevisao: ''
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenEditModal = (maq) => {
    setEditingMaquina(maq);
    setFormData({
      prefixo: maq.prefixo,
      tipo: maq.tipo,
      marca: maq.marca,
      modelo: maq.modelo,
      ano: maq.ano,
      horimetro: maq.horimetro,
      status: maq.status,
      operador: maq.operador,
      ultimaRevisao: maq.ultimaRevisao,
      proximaRevisao: maq.proximaRevisao
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.maquinas.delete(deleteTarget.id);
      setMaquinas((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      showToast('Máquina removida com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir máquina: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveMaquina = async (e) => {
    e.preventDefault();

    if (!formData.prefixo.trim() || !formData.modelo.trim() || !formData.marca.trim()) {
      showToast('Prefixo, marca e modelo são obrigatórios.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      horimetro: Number(formData.horimetro) || 0
    };

    try {
      if (editingMaquina) {
        const updated = await api.maquinas.update(editingMaquina.id, payload);
        setMaquinas((prev) =>
          prev.map((m) => (m.id === editingMaquina.id ? { ...m, ...updated } : m))
        );
        showToast('Máquina atualizada com sucesso!', 'success');
      } else {
        const created = await api.maquinas.create(payload);
        setMaquinas((prev) => [created, ...prev]);
        showToast('Máquina cadastrada com sucesso!', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao salvar máquina: ' + err.message, 'error');
    }
  };

  const handleExportarMaquinas = () => {
    if (!filteredMaquinas.length) {
      showToast('Nenhuma máquina para exportar.', 'warning');
      return;
    }
    const headers = ['ID', 'Prefixo', 'Tipo', 'Marca', 'Modelo', 'Ano', 'Horímetro (hrs)', 'Status', 'Operador', 'Última Revisão', 'Próxima Revisão'];
    const rows = filteredMaquinas.map((m) => [
      m.id,
      m.prefixo,
      m.tipo,
      m.marca,
      m.modelo,
      m.ano,
      m.horimetro,
      m.status,
      m.operador || '-',
      m.ultimaRevisao || '-',
      m.proximaRevisao || '-'
    ]);
    exportToCSV('WebFarm_Inventario_Maquinas.csv', headers, rows);
    showToast(`Exportação de ${filteredMaquinas.length} máquinas concluída!`, 'success');
  };

  const handleExportarRelatorioManutencao = () => {
    if (!maquinas.length) {
      showToast('Nenhuma máquina cadastrada para gerar relatório.', 'warning');
      return;
    }
    const headers = ['Prefixo', 'Modelo', 'Marca', 'Horímetro (hrs)', 'Status', 'Última Revisão', 'Próxima Revisão'];
    const rows = maquinas.map((m) => [
      m.prefixo,
      m.modelo,
      m.marca,
      m.horimetro,
      m.status,
      m.ultimaRevisao || 'N/A',
      m.proximaRevisao || 'Pendente'
    ]);
    exportToCSV('WebFarm_Manutencao_Frota.csv', headers, rows);
    showToast('Relatório de manutenções da frota gerado com sucesso!', 'success');
  };

  const filteredMaquinas = maquinas.filter((maq) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      maq.prefixo.toLowerCase().includes(term) ||
      maq.modelo.toLowerCase().includes(term) ||
      maq.marca.toLowerCase().includes(term) ||
      maq.operador.toLowerCase().includes(term) ||
      maq.tipo.toLowerCase().includes(term);

    const matchesStatus = filterStatus === 'todos' || maq.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const emParado = maquinas.filter((m) => m.status === 'Parado').length;
  const statusTabs = [
    { id: 'todos', label: 'Todos', count: totalAtivas },
    { id: 'Operando', label: 'Operando', count: emOperacao },
    { id: 'Manutenção', label: 'Manutenção', count: emManutencao },
    { id: 'Parado', label: 'Parados', count: emParado }
  ];

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="maquinas"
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
                  Frota & Implementos
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Maquinários & Veículos
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Controle de horímetro, manutenções preventivas, trocas de óleo e operadores.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 pb-0.5">
              <button
                type="button"
                onClick={handleExportarRelatorioManutencao}
                className="btn-metallic px-3.5 h-9 text-xs"
              >
                <Wrench className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <span>Revisões</span>
              </button>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="btn-gel-green px-4 h-9 text-xs"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Nova Máquina</span>
              </button>
            </div>
          </StaggerItem>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive skeuo-card--highlighted h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Total de Unidades
                  </span>
                  <div className="font-wf-heading text-[26px] font-bold text-wf-text-primary leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {totalAtivas} veículos
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <Truck className="w-4 h-4" />
                </div>
              </div>
              <div className="text-[11px] text-wf-text-secondary relative z-10">
                Tratores, colheitadeiras, pulverizadores e utilitários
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
                    Em Operação de Campo
                  </span>
                  <div className="font-wf-heading text-[26px] font-bold text-wf-emerald-gel-dark leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {emOperacao} ativos
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10 pr-6">
                <span className={emOperacao > 0 ? 'led-online' : 'led-muted'} />
                <span className="text-[10px] font-bold text-wf-emerald-gel-dark truncate">
                  Disponibilidade da frota em alta
                </span>
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Em Manutenção / Oficina
                  </span>
                  <div className="font-wf-heading text-[26px] font-bold text-wf-text-primary leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {emManutencao} na oficina
                  </div>
                </div>
                <div className="skeuo-icon-capsule skeuo-icon-capsule--warning" aria-hidden="true">
                  <Wrench className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10">
                <span className={emManutencao > 0 ? 'led-warning' : 'led-muted'} />
                <span className={`text-[10px] font-bold truncate ${emManutencao > 0 ? 'text-wf-warning-text' : 'text-wf-text-secondary'}`}>
                  Preventivas e substituição de peças
                </span>
              </div>
            </article>
            </StaggerItem>
          </StaggerContainer>

          <StaggerItem>
          <div className="skeuo-card p-4 sm:p-5 relative">
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between relative z-10">
              <div className="skeuo-input-inset w-full lg:w-80">
                <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar por prefixo, modelo, marca ou operador..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar frota por status">
                  {statusTabs.map((tab) => {
                    const active = filterStatus === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilterStatus(tab.id)}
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
                  onClick={handleExportarMaquinas}
                  className="btn-metallic w-9 h-9 p-0 shrink-0"
                  title="Exportar Frota em CSV"
                  aria-label="Exportar Frota em CSV"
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
                    <th>Prefixo & Tipo</th>
                    <th>Marca & Modelo</th>
                    <th>Ano</th>
                    <th>Uso (Horas / Km)</th>
                    <th>Operador Principal</th>
                    <th>Próxima Revisão</th>
                    <th>Status</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredMaquinas.length === 0 ? (
                    <tr>
                      <td colSpan="8" className="py-10 text-center text-wf-text-secondary">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="skeuo-icon-capsule">
                            <Truck className="w-4 h-4" />
                          </div>
                          <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                            Nenhuma máquina ou veículo encontrado com os filtros aplicados.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredMaquinas.map((maq) => (
                      <tr key={maq.id}>
                        <td className="whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <span className="skeuo-badge skeuo-badge--category font-mono">
                              {maq.prefixo}
                            </span>
                            <span className="text-[11px] text-wf-text-secondary font-medium">
                              {maq.tipo}
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="font-bold text-wf-text-primary">{maq.modelo}</div>
                          <div className="text-[11px] text-wf-text-secondary">{maq.marca}</div>
                        </td>
                        <td className="text-wf-text-secondary font-medium tabular-nums">
                          {maq.ano}
                        </td>
                        <td className="whitespace-nowrap">
                          <div className="flex items-center gap-1.5 font-bold text-wf-text-primary tabular-nums">
                            <Gauge className="w-3.5 h-3.5 text-wf-emerald-gel-dark shrink-0" />
                            <span>
                              {maq.tipo === 'Caminhonete'
                                ? `${maq.horimetro.toLocaleString('pt-BR')} km`
                                : `${maq.horimetro.toLocaleString('pt-BR')} hrs`}
                            </span>
                          </div>
                        </td>
                        <td className="text-wf-text-primary font-medium">
                          {maq.operador || '-'}
                        </td>
                        <td className="text-wf-text-secondary text-[11px]">
                          {maq.proximaRevisao || 'Em dia'}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={
                              maq.status === 'Operando'
                                ? 'skeuo-badge skeuo-badge--online'
                                : maq.status === 'Manutenção'
                                ? 'skeuo-badge skeuo-badge--warning'
                                : 'skeuo-badge skeuo-badge--category'
                            }
                          >
                            <span
                              className={
                                maq.status === 'Operando'
                                  ? 'led-online'
                                  : maq.status === 'Manutenção'
                                  ? 'led-warning'
                                  : 'led-muted'
                              }
                            />
                            <span>{maq.status}</span>
                          </span>
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(maq)}
                              className="btn-metallic w-7 h-7 p-0"
                              title="Editar Máquina"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(maq)}
                              className="btn-metallic w-7 h-7 p-0"
                              title="Remover Máquina"
                            >
                              <Trash2 className="w-3.5 h-3.5 text-wf-danger" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1 pr-10 text-xs text-wf-text-secondary relative z-10">
              <span className="text-emboss-light">{filteredMaquinas.length} máquinas/veículos listados</span>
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
                onClick={handleOpenAddModal}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <Plus className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Novo Maquinário</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterStatus('Manutenção');
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-warning-text rounded-md transition-colors cursor-pointer text-left"
              >
                <Wrench className="w-4 h-4 text-wf-warning-text" />
                <span>Ver em Manutenção</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterStatus('todos');
                  setSearchTerm('');
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Filter className="w-4 h-4 text-wf-text-secondary" />
                <span>Ver Toda a Frota</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportarMaquinas();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Download className="w-4 h-4 text-wf-text-secondary" />
                <span>Exportar Ficha da Frota (CSV)</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <Truck className="w-4 h-4" />
              <span>Opções da Frota</span>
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
                <div className="skeuo-icon-capsule w-9 h-9">
                  <Truck className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  {editingMaquina ? 'Editar Maquinário / Veículo' : 'Cadastrar Novo Maquinário'}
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

            <form onSubmit={handleSaveMaquina} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Prefixo / Placa *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        required
                        placeholder="ex: TR-03"
                        value={formData.prefixo}
                        onChange={(e) => setFormData({ ...formData, prefixo: e.target.value })}
                        className="font-mono font-semibold"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Tipo de Veículo</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.tipo}
                        onChange={(e) => setFormData({ ...formData, tipo: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Trator">Trator de Pneu</option>
                        <option value="Colheitadeira">Colheitadeira de Grãos</option>
                        <option value="Pulverizador">Pulverizador Autopropelido</option>
                        <option value="Caminhonete">Caminhonete / Utilitário</option>
                        <option value="Caminhão">Caminhão Boiadeiro/Graneleiro</option>
                        <option value="Plantadeira">Plantadeira / Semeadeira</option>
                        <option value="Implemento">Grade / Subsolador</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Marca / Fabricante *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        required
                        placeholder="ex: John Deere, Valtra"
                        value={formData.marca}
                        onChange={(e) => setFormData({ ...formData, marca: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Modelo & Potência *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        required
                        placeholder="ex: 7215J (215 cv)"
                        value={formData.modelo}
                        onChange={(e) => setFormData({ ...formData, modelo: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Ano de Fabricação</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="2023"
                        value={formData.ano}
                        onChange={(e) => setFormData({ ...formData, ano: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Horímetro / Km Atual</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        placeholder="ex: 3200"
                        value={formData.horimetro}
                        onChange={(e) => setFormData({ ...formData, horimetro: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">Operador Responsável</label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      placeholder="Nome do operador ou vaqueiro"
                      value={formData.operador}
                      onChange={(e) => setFormData({ ...formData, operador: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Última Revisão</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="DD/MM/AAAA"
                        value={formData.ultimaRevisao}
                        onChange={(e) => setFormData({ ...formData, ultimaRevisao: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Status Operacional</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Operando">Operando em Campo</option>
                        <option value="Manutenção">Em Manutenção / Oficina</option>
                        <option value="Parado">Parado no Galpão</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">Próxima Revisão Prevista</label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      placeholder="ex: 4.000 hrs ou 15/12/2025"
                      value={formData.proximaRevisao}
                      onChange={(e) => setFormData({ ...formData, proximaRevisao: e.target.value })}
                    />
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
                  <span>{editingMaquina ? 'Salvar Alterações' : 'Cadastrar Máquina'}</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Máquina"
        message="Deseja realmente remover esta máquina/veículo do cadastro da fazenda?"
        itemName={deleteTarget ? `${deleteTarget.prefixo} - ${deleteTarget.marca} ${deleteTarget.modelo}` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
