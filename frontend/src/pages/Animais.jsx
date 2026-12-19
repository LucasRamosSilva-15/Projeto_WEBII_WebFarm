import { useState, useEffect } from 'react';
import {
  Layers,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Filter,
  MoreVertical,
  ChevronDown,
  ArrowUpDown,
  Download
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { exportToCSV } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Animais({ onNavigate, onLogout, user }) {
  const [animais, setAnimais] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('todos');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAnimal, setEditingAnimal] = useState(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    codigo_brinco: '',
    especie: 'Bovino',
    raca: '',
    sexo: 'Macho',
    peso: '',
    status: 'Saudável',
    origem: 'Nascido na Fazenda'
  });

  const loadAnimais = async () => {
    try {
      const data = await api.animais.getAll();
      if (Array.isArray(data)) {
        setAnimais(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadAnimais();
  }, []);

  const handleOpenAddModal = () => {
    setEditingAnimal(null);
    setFormData({
      codigo_brinco: '',
      especie: 'Bovino',
      raca: '',
      sexo: 'Macho',
      peso: '',
      status: 'Saudável',
      origem: 'Nascido na Fazenda'
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenEditModal = (animal) => {
    setEditingAnimal(animal);
    setFormData({
      codigo_brinco: animal.codigo_brinco,
      especie: animal.especie,
      raca: animal.raca,
      sexo: animal.sexo,
      peso: animal.peso,
      status: animal.status,
      origem: animal.origem
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.animais.delete(deleteTarget.id);
      setAnimais((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      showToast('Animal removido com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir animal: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveAnimal = async (e) => {
    e.preventDefault();

    if (!formData.codigo_brinco.trim()) {
      showToast('O código do brinco é obrigatório.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      peso: Number(formData.peso) || 0
    };

    try {
      if (editingAnimal) {
        const updated = await api.animais.update(editingAnimal.id, payload);
        setAnimais((prev) =>
          prev.map((a) => (a.id === editingAnimal.id ? { ...a, ...updated } : a))
        );
        showToast('Animal atualizado com sucesso!', 'success');
      } else {
        const created = await api.animais.create(payload);
        setAnimais((prev) => [created, ...prev]);
        showToast('Animal cadastrado com sucesso!', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao salvar animal: ' + err.message, 'error');
    }
  };

  const handleExportarAnimais = () => {
    if (!filteredAnimais.length) {
      showToast('Nenhum animal para exportar.', 'warning');
      return;
    }
    const headers = ['ID', 'Código Brinco', 'Espécie', 'Raça', 'Sexo', 'Peso (kg)', 'Status', 'Origem'];
    const rows = filteredAnimais.map((a) => [
      a.id,
      a.codigo_brinco,
      a.especie,
      a.raca,
      a.sexo,
      a.peso,
      a.status,
      a.origem
    ]);
    exportToCSV('WebFarm_Inventario_Animais.csv', headers, rows);
    showToast(`Exportação de ${filteredAnimais.length} animais concluída!`, 'success');
  };

  const filteredAnimais = animais.filter((animal) => {
    const matchesSearch =
      animal.codigo_brinco.toLowerCase().includes(searchTerm.toLowerCase()) ||
      animal.raca.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'todos' || animal.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const statusTabs = [
    { id: 'todos', label: 'Todos', count: animais.length },
    { id: 'Saudável', label: 'Saudável', count: animais.filter((a) => a.status === 'Saudável').length },
    { id: 'Prenha', label: 'Prenha', count: animais.filter((a) => a.status === 'Prenha').length },
    { id: 'Em Tratamento', label: 'Em Tratamento', count: animais.filter((a) => a.status === 'Em Tratamento').length }
  ];

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="animais"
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
                  Módulo de Pecuária
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Gerenciamento de Animais
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Controle individual por brinco, rastreabilidade, peso e status do rebanho.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="btn-gel-green px-4 h-9 text-xs shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Adicionar Animal</span>
            </button>
          </StaggerItem>

          <StaggerItem>
          <div className="skeuo-card p-4 sm:p-5 relative">
            <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between relative z-10">
              <div className="skeuo-input-inset w-full lg:w-72">
                <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar por brinco ou raça..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-xs text-wf-text-secondary font-bold shrink-0">
                  <Filter className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                  <span>Status:</span>
                </div>

                <div className="skeuo-segmented flex-wrap" role="tablist" aria-label="Filtrar animais por status">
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
                  onClick={handleExportarAnimais}
                  className="btn-metallic w-9 h-9 p-0 shrink-0"
                  title="Exportar Rebanho em CSV"
                  aria-label="Exportar Rebanho em CSV"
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
                    <th>Código / Brinco</th>
                    <th>Espécie & Raça</th>
                    <th>Sexo</th>
                    <th>Peso Atual</th>
                    <th>Origem</th>
                    <th>Status</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAnimais.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-10 text-center text-wf-text-secondary">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="skeuo-icon-capsule">
                            <Layers className="w-4 h-4" />
                          </div>
                          <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                            Nenhum animal encontrado com os filtros aplicados.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredAnimais.map((animal) => (
                      <tr key={animal.id}>
                        <td className="font-bold text-wf-text-primary whitespace-nowrap">
                          <span className="skeuo-badge skeuo-badge--category font-mono">
                            <Layers className="w-3 h-3 text-wf-emerald-gel-dark shrink-0" />
                            <span>{animal.codigo_brinco}</span>
                          </span>
                        </td>
                        <td className="text-wf-text-primary font-medium">
                          {animal.especie} • {animal.raca}
                        </td>
                        <td className="text-wf-text-secondary">
                          {animal.sexo}
                        </td>
                        <td className="font-bold text-wf-text-primary tabular-nums whitespace-nowrap">
                          {animal.peso} kg
                        </td>
                        <td className="text-wf-text-secondary">
                          {animal.origem}
                        </td>
                        <td className="whitespace-nowrap">
                          <span
                            className={
                              animal.status === 'Saudável'
                                ? 'skeuo-badge skeuo-badge--online'
                                : animal.status === 'Prenha'
                                ? 'skeuo-badge skeuo-badge--warning'
                                : 'skeuo-badge skeuo-badge--danger'
                            }
                          >
                            <span
                              className={
                                animal.status === 'Saudável'
                                  ? 'led-online'
                                  : animal.status === 'Prenha'
                                  ? 'led-warning'
                                  : 'led-danger'
                              }
                            />
                            <span>{animal.status}</span>
                          </span>
                        </td>
                        <td className="text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenEditModal(animal)}
                              className="btn-metallic w-7 h-7 p-0"
                              title="Editar Animal"
                            >
                              <Edit2 className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(animal)}
                              className="btn-metallic w-7 h-7 p-0"
                              title="Remover Animal"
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
              <span className="text-emboss-light">Total listado: {filteredAnimais.length} animais</span>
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
              className="absolute bottom-full right-0 mb-3 skeuo-card skeuo-card--popover p-2 w-56 space-y-1"
            >
              <button
                type="button"
                onClick={handleOpenAddModal}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover hover:text-wf-emerald-gel-dark rounded-md transition-colors cursor-pointer text-left"
              >
                <Plus className="w-4 h-4 text-wf-emerald-gel-dark" />
                <span>Adicionar Animal</span>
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
                <ArrowUpDown className="w-4 h-4 text-wf-text-secondary" />
                <span>Limpar Filtros</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleExportarAnimais();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <MoreVertical className="w-4 h-4 text-wf-text-secondary" />
                <span>Relatório do Rebanho</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <Layers className="w-4 h-4" />
              <span>Opções de Pecuária</span>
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
      >
            <div className="skeuo-popover-header px-5 py-4 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="skeuo-icon-capsule w-9 h-9">
                  <Layers className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  {editingAnimal ? 'Editar Dados do Animal' : 'Cadastrar Novo Animal'}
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

            <form onSubmit={handleSaveAnimal} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto max-h-[75vh]">
                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Código do Brinco *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      required
                      placeholder="ex: BR-405"
                      value={formData.codigo_brinco}
                      onChange={(e) => setFormData({ ...formData, codigo_brinco: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Espécie</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.especie}
                        onChange={(e) => setFormData({ ...formData, especie: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Bovino">Bovino</option>
                        <option value="Suíno">Suíno</option>
                        <option value="Equino">Equino</option>
                        <option value="Ovino">Ovino</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Raça</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="ex: Nelore"
                        value={formData.raca}
                        onChange={(e) => setFormData({ ...formData, raca: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Sexo</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.sexo}
                        onChange={(e) => setFormData({ ...formData, sexo: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Macho">Macho</option>
                        <option value="Fêmea">Fêmea</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Peso (kg)</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        placeholder="ex: 450"
                        value={formData.peso}
                        onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Status</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Saudável">Saudável</option>
                        <option value="Prenha">Prenha</option>
                        <option value="Em Tratamento">Em Tratamento</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Origem</label>
                    <div className="skeuo-input-inset">
                      <select
                        value={formData.origem}
                        onChange={(e) => setFormData({ ...formData, origem: e.target.value })}
                        className="cursor-pointer"
                      >
                        <option value="Nascido na Fazenda">Nascido na Fazenda</option>
                        <option value="Comprado">Comprado</option>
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
                  <span>{editingAnimal ? 'Salvar Alterações' : 'Cadastrar Animal'}</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Animal"
        message="Tem certeza que deseja remover este animal do rebanho?"
        itemName={deleteTarget ? `${deleteTarget.codigo_brinco} (${deleteTarget.especie} - ${deleteTarget.raca})` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
