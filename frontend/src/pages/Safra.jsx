import { useState, useEffect } from 'react';
import {
  Wheat,
  Sprout,
  Calendar,
  TrendingUp,
  Plus,
  Search,
  Filter,
  Edit2,
  Trash2,
  X,
  Check,
  ChevronDown,
  Download,
  Layers,
  MapPin,
  Activity
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { exportToCSV } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Safra({ onNavigate, onLogout, user }) {
  const [talhoes, setTalhoes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCultura, setFilterCultura] = useState('todas');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTalhao, setEditingTalhao] = useState(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    cultura: 'Soja',
    variedade: '',
    areaHa: '',
    dataPlantio: '',
    estagio: 'Desenvolvimento Vegetativo',
    previsaoColheita: '',
    produtividadeEstimada: '',
    status: 'Em Desenvolvimento'
  });

  const loadTalhoes = async () => {
    try {
      const data = await api.producoes.getAll();
      if (Array.isArray(data)) {
        setTalhoes(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTalhoes();
  }, []);

  const areaTotal = talhoes.reduce((acc, curr) => acc + (Number(curr.areaHa) || 0), 0);
  const talhoesAtivos = talhoes.length;
  const prontosColheita = talhoes.filter((t) => t.status === 'Pronto para Colheita').length;

  const handleOpenAddModal = () => {
    setEditingTalhao(null);
    setFormData({
      nome: `Talhão 0${talhoes.length + 1}`,
      cultura: 'Soja',
      variedade: '',
      areaHa: '',
      dataPlantio: new Date().toLocaleDateString('pt-BR'),
      estagio: 'Desenvolvimento Vegetativo',
      previsaoColheita: '',
      produtividadeEstimada: '',
      status: 'Em Desenvolvimento'
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenEditModal = (t) => {
    setEditingTalhao(t);
    setFormData({
      nome: t.nome,
      cultura: t.cultura,
      variedade: t.variedade,
      areaHa: t.areaHa,
      dataPlantio: t.dataPlantio,
      estagio: t.estagio,
      previsaoColheita: t.previsaoColheita,
      produtividadeEstimada: t.produtividadeEstimada,
      status: t.status
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.producoes.delete(deleteTarget.id);
      setTalhoes((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      showToast('Talhão removido com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir talhão: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveTalhao = async (e) => {
    e.preventDefault();

    if (!formData.nome.trim() || !formData.cultura.trim() || !formData.areaHa) {
      showToast('Identificador do talhão, cultura e área são obrigatórios.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      areaHa: Number(formData.areaHa) || 0
    };

    try {
      if (editingTalhao) {
        const updated = await api.producoes.update(editingTalhao.id, payload);
        setTalhoes((prev) =>
          prev.map((t) => (t.id === editingTalhao.id ? { ...t, ...updated } : t))
        );
        showToast('Talhão atualizado com sucesso!', 'success');
      } else {
        const created = await api.producoes.create(payload);
        setTalhoes((prev) => [created, ...prev]);
        showToast('Talhão cadastrado com sucesso!', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao salvar talhão: ' + err.message, 'error');
    }
  };

  const handleExportarSafra = () => {
    if (!filteredTalhoes.length) {
      showToast('Nenhum talhão para exportar.', 'warning');
      return;
    }
    const headers = ['ID', 'Talhão / Lote', 'Cultura', 'Variedade', 'Área (ha)', 'Data Plantio', 'Estágio', 'Previsão Colheita', 'Produtividade Estimada', 'Status'];
    const rows = filteredTalhoes.map((t) => [
      t.id,
      t.nome,
      t.cultura,
      t.variedade || '-',
      t.areaHa,
      t.dataPlantio,
      t.estagio,
      t.previsaoColheita || '-',
      t.produtividadeEstimada || '-',
      t.status
    ]);
    exportToCSV('WebFarm_Caderno_Campo_Safra.csv', headers, rows);
    showToast(`Exportação de ${filteredTalhoes.length} talhões concluída!`, 'success');
  };

  const handleManejoSafra = () => {
    if (!talhoes.length) {
      showToast('Nenhum talhão cadastrado para manejo de safra.', 'warning');
      return;
    }
    const headers = ['Talhão', 'Cultura', 'Variedade', 'Área (ha)', 'Estágio', 'Status'];
    const rows = talhoes.map((t) => [
      t.nome,
      t.cultura,
      t.variedade || 'Padrão',
      t.areaHa,
      t.estagio,
      t.status
    ]);
    exportToCSV('WebFarm_Planejamento_Manejo_Safra.csv', headers, rows);
    showToast('Planejamento agronômico exportado com sucesso!', 'success');
  };

  const filteredTalhoes = talhoes.filter((t) => {
    const term = searchTerm.toLowerCase();
    const matchesSearch =
      t.nome.toLowerCase().includes(term) ||
      t.cultura.toLowerCase().includes(term) ||
      t.variedade.toLowerCase().includes(term) ||
      t.estagio.toLowerCase().includes(term);

    const matchesCultura = filterCultura === 'todas' || t.cultura === filterCultura;
    return matchesSearch && matchesCultura;
  });

  const sojaCount = talhoes.filter((t) => t.cultura === 'Soja').length;
  const milhoCount = talhoes.filter((t) => t.cultura === 'Milho').length;
  const pastoCount = talhoes.filter((t) => t.cultura === 'Pastagem').length;

  const culturaTabs = [
    { id: 'todas', label: 'Todas', count: talhoesAtivos },
    { id: 'Soja', label: 'Soja', count: sojaCount },
    { id: 'Milho', label: 'Milho', count: milhoCount },
    { id: 'Pastagem', label: 'Pastos', count: pastoCount }
  ];

  const getStatusBadge = (status) => {
    if (status === 'Pronto para Colheita' || status === 'Colheita em Andamento') {
      return { badge: 'skeuo-badge skeuo-badge--warning', led: 'led-warning' };
    }
    if (status === 'Em Desenvolvimento' || status === 'Manejo Ativo') {
      return { badge: 'skeuo-badge skeuo-badge--online', led: 'led-online' };
    }
    return { badge: 'skeuo-badge skeuo-badge--category', led: 'led-muted' };
  };

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="safra"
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
                  Módulo Agrícola
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Produção Agrícola & Lavouras
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Monitoramento de talhões, estimativa de colheita, manejo fitossanitário e rotação de culturas.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0 pb-0.5">
              <button
                type="button"
                onClick={handleManejoSafra}
                className="btn-metallic px-3.5 h-9 text-xs"
              >
                <Activity className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <span>Manejo de Safra</span>
              </button>
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="btn-gel-green px-4 h-9 text-xs"
              >
                <Plus className="w-4 h-4 shrink-0" />
                <span>Novo Talhão</span>
              </button>
            </div>
          </StaggerItem>

          <StaggerContainer className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-stretch">
            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive skeuo-card--highlighted h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Área Total Cultivada
                  </span>
                  <div className="font-wf-heading text-[24px] xl:text-[26px] font-bold text-wf-text-primary leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {areaTotal.toLocaleString('pt-BR')} hectares
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <Layers className="w-4 h-4" />
                </div>
              </div>
              <div className="text-[11px] text-wf-text-secondary relative z-10">
                100% da área produtiva mapeada e monitorada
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
                    Talhões Ativos
                  </span>
                  <div className="font-wf-heading text-[24px] xl:text-[26px] font-bold text-wf-emerald-gel-dark leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {talhoesAtivos} parcelas
                  </div>
                </div>
                <div className="skeuo-icon-capsule" aria-hidden="true">
                  <Sprout className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10 pr-6">
                <span className={talhoesAtivos > 0 ? 'led-online' : 'led-muted'} />
                <span className="text-[10px] font-bold text-wf-emerald-gel-dark truncate">
                  Soja, milho safrinha e pastagens
                </span>
              </div>
            </article>
            </StaggerItem>

            <StaggerItem className="h-full">
            <article className="skeuo-card skeuo-card--interactive h-full min-h-[144px] p-5 flex flex-col justify-between relative">
              <div className="flex items-start justify-between gap-2 relative z-10">
                <div className="flex flex-col gap-1 min-w-0">
                  <span className="text-[10px] font-bold text-wf-text-secondary uppercase tracking-[0.06em]">
                    Prontos para Colheita
                  </span>
                  <div className="font-wf-heading text-[24px] xl:text-[26px] font-bold text-wf-text-primary leading-[1.1] tabular-nums text-emboss-light mt-0.5">
                    {prontosColheita} talhões
                  </div>
                </div>
                <div className="skeuo-icon-capsule skeuo-icon-capsule--warning" aria-hidden="true">
                  <Wheat className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-center gap-1.5 relative z-10">
                <span className={prontosColheita > 0 ? 'led-warning' : 'led-muted'} />
                <span className={`text-[10px] font-bold truncate ${prontosColheita > 0 ? 'text-wf-warning-text' : 'text-wf-text-secondary'}`}>
                  Ponto ideal de umidade para colheitadeiras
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
                  placeholder="Buscar por talhão, cultura, semente ou estágio..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar talhões por cultura">
                  {culturaTabs.map((tab) => {
                    const active = filterCultura === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setFilterCultura(tab.id)}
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
                  onClick={handleExportarSafra}
                  className="btn-metallic w-9 h-9 p-0 shrink-0"
                  title="Exportar Dados da Safra em CSV"
                  aria-label="Exportar Dados da Safra em CSV"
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
                    <th>Talhão</th>
                    <th>Cultura & Variedade</th>
                    <th>Área (ha)</th>
                    <th>Plantio</th>
                    <th>Estágio / Fenologia</th>
                    <th>Previsão Colheita</th>
                    <th>Produtividade Est.</th>
                    <th>Status</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTalhoes.length === 0 ? (
                    <tr>
                      <td colSpan="9" className="py-10 text-center text-wf-text-secondary">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="skeuo-icon-capsule">
                            <Wheat className="w-4 h-4" />
                          </div>
                          <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                            Nenhum talhão encontrado com os critérios de busca selecionados.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTalhoes.map((t) => {
                      const statusStyle = getStatusBadge(t.status);

                      return (
                        <tr key={t.id}>
                          <td className="font-bold text-wf-text-primary whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <MapPin className="w-3.5 h-3.5 text-wf-emerald-gel-dark shrink-0" />
                              <span>{t.nome}</span>
                            </div>
                          </td>
                          <td>
                            <div className="font-bold text-wf-text-primary">{t.cultura}</div>
                            <div className="text-[11px] text-wf-text-secondary">{t.variedade || '-'}</div>
                          </td>
                          <td className="whitespace-nowrap font-medium text-wf-text-primary tabular-nums">
                            {t.areaHa} ha
                          </td>
                          <td className="whitespace-nowrap text-wf-text-secondary font-medium tabular-nums">
                            {t.dataPlantio}
                          </td>
                          <td className="text-wf-text-primary font-medium">
                            {t.estagio}
                          </td>
                          <td className="whitespace-nowrap text-wf-text-secondary tabular-nums">
                            {t.previsaoColheita}
                          </td>
                          <td className="whitespace-nowrap font-bold text-wf-emerald-gel-dark tabular-nums">
                            {t.produtividadeEstimada || '-'}
                          </td>
                          <td className="whitespace-nowrap">
                            <span className={statusStyle.badge}>
                              <span className={statusStyle.led} />
                              <span>{t.status}</span>
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(t)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Editar Talhão"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(t)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Remover Talhão"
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
              <span className="text-emboss-light">{filteredTalhoes.length} talhões listados</span>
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
                <span>Novo Talhão / Plantio</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  showToast('Módulo de defensivos e pulverização sincronizado com a safra.', 'info');
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <Activity className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Registrar Aplicação</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterCultura('todas');
                  setSearchTerm('');
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Filter className="w-4 h-4 text-wf-text-secondary" />
                <span>Ver Todos os Talhões</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportarSafra();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <Download className="w-4 h-4 text-wf-text-secondary" />
                <span>Exportar Mapa da Safra (CSV)</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <Wheat className="w-4 h-4" />
              <span>Opções da Lavoura</span>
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
                  <Wheat className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  {editingTalhao ? 'Editar Dados do Talhão' : 'Cadastrar Novo Talhão / Cultura'}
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

            <form onSubmit={handleSaveTalhao} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Identificador / Nome do Talhão *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      required
                      placeholder="ex: Talhão 06 - Pasto das Pedras"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                      className="font-semibold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Cultura Principal *</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.cultura}
                        onChange={(e) => setFormData({ ...formData, cultura: e.target.value })}
                        className="cursor-pointer font-medium"
                      >
                        <option value="Soja">Soja</option>
                        <option value="Milho">Milho Safrinha / Safra</option>
                        <option value="Pastagem">Pastagem / Braquiária</option>
                        <option value="Sorgo">Sorgo Granífero</option>
                        <option value="Algodão">Algodão</option>
                        <option value="Trigo">Trigo</option>
                        <option value="Café">Café</option>
                        <option value="Outra">Outra Cultura</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Área (Hectares) *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        step="0.1"
                        required
                        placeholder="ex: 120"
                        value={formData.areaHa}
                        onChange={(e) => setFormData({ ...formData, areaHa: e.target.value })}
                        className="font-semibold tabular-nums"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Variedade / Híbrido da Semente
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      placeholder="ex: Brasmax Desafio 8473, Pioneer P3707"
                      value={formData.variedade}
                      onChange={(e) => setFormData({ ...formData, variedade: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Data do Plantio</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="DD/MM/AAAA"
                        value={formData.dataPlantio}
                        onChange={(e) => setFormData({ ...formData, dataPlantio: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Previsão da Colheita</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="DD/MM/AAAA"
                        value={formData.previsaoColheita}
                        onChange={(e) => setFormData({ ...formData, previsaoColheita: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Estágio Fenológico Atual
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      placeholder="ex: V4 (Vegetativo), R1 (Floração), R5 (Enchimento)"
                      value={formData.estagio}
                      onChange={(e) => setFormData({ ...formData, estagio: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">
                      Produtividade Estimada
                    </label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="ex: 70 sc/ha"
                        value={formData.produtividadeEstimada}
                        onChange={(e) => setFormData({ ...formData, produtividadeEstimada: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Status da Parcela</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Em Desenvolvimento">Em Desenvolvimento</option>
                        <option value="Pronto para Colheita">Pronto para Colheita</option>
                        <option value="Colheita em Andamento">Colheita em Andamento</option>
                        <option value="Manejo Ativo">Manejo Ativo</option>
                        <option value="Em Pousio / Preparo">Em Pousio / Preparo</option>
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
                  <span>{editingTalhao ? 'Salvar Alterações' : 'Cadastrar Talhão'}</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Talhão"
        message="Tem certeza que deseja excluir o registro deste talhão/safra?"
        itemName={deleteTarget ? `${deleteTarget.nome} (${deleteTarget.cultura} - ${deleteTarget.areaHa} ha)` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
