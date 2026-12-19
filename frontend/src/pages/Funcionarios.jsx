import { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Plus,
  Edit2,
  Trash2,
  X,
  Check,
  Filter,
  Phone,
  DollarSign,
  ChevronDown,
  ArrowUpDown,
  MoreVertical
} from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ConfirmModal from '../components/ConfirmModal';
import { ModalMotion, PopoverMotion, StaggerContainer, StaggerItem } from '../components/MotionPrimitives';
import { api } from '../services/api';
import { exportToCSV } from '../services/exportService';
import { showToast } from '../utils/toast';

export default function Funcionarios({ onNavigate, onLogout, user }) {
  const [funcionarios, setFuncionarios] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterFuncao, setFilterFuncao] = useState('todas');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFuncionario, setEditingFuncionario] = useState(null);
  const [isBottomMenuOpen, setIsBottomMenuOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    funcao: 'Vaqueiro Líder',
    cell: '',
    salario: '',
    status: 'Ativo',
    data_admissao: ''
  });

  const loadFuncionarios = async () => {
    try {
      const data = await api.funcionarios.getAll();
      if (Array.isArray(data)) {
        setFuncionarios(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadFuncionarios();
  }, []);

  const handleOpenAddModal = () => {
    setEditingFuncionario(null);
    setFormData({
      nome: '',
      cpf: '',
      funcao: 'Vaqueiro Líder',
      cell: '',
      salario: '',
      status: 'Ativo',
      data_admissao: new Date().toLocaleDateString('pt-BR')
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleOpenEditModal = (funcionario) => {
    setEditingFuncionario(funcionario);
    setFormData({
      nome: funcionario.nome,
      cpf: funcionario.cpf,
      funcao: funcionario.funcao,
      cell: funcionario.cell,
      salario: funcionario.salario,
      status: funcionario.status,
      data_admissao: funcionario.data_admissao
    });
    setIsModalOpen(true);
    setIsBottomMenuOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.funcionarios.delete(deleteTarget.id);
      setFuncionarios((prev) => prev.filter((f) => f.id !== deleteTarget.id));
      showToast('Funcionário removido com sucesso!', 'success');
    } catch (err) {
      showToast('Erro ao excluir funcionário: ' + err.message, 'error');
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleSaveFuncionario = async (e) => {
    e.preventDefault();

    if (!formData.nome.trim() || !formData.cpf.trim()) {
      showToast('Nome e CPF são campos obrigatórios.', 'warning');
      return;
    }

    const payload = {
      ...formData,
      salario: Number(formData.salario) || 0
    };

    try {
      if (editingFuncionario) {
        const updated = await api.funcionarios.update(editingFuncionario.id, payload);
        setFuncionarios((prev) =>
          prev.map((f) => (f.id === editingFuncionario.id ? { ...f, ...updated } : f))
        );
        showToast('Funcionário atualizado com sucesso!', 'success');
      } else {
        const created = await api.funcionarios.create(payload);
        setFuncionarios((prev) => [created, ...prev]);
        showToast('Funcionário cadastrado com sucesso!', 'success');
      }
      setIsModalOpen(false);
    } catch (err) {
      showToast('Erro ao salvar funcionário: ' + err.message, 'error');
    }
  };

  const handleExportarFuncionarios = () => {
    if (!filteredFuncionarios.length) {
      showToast('Nenhum colaborador para exportar.', 'warning');
      return;
    }
    const headers = ['ID', 'Nome', 'CPF', 'Função / Cargo', 'Telefone', 'Salário (R$)', 'Status', 'Data Admissão'];
    const rows = filteredFuncionarios.map((f) => [
      f.id,
      f.nome,
      f.cpf,
      f.funcao,
      f.cell || f.telefone || '-',
      Number(f.salario || 0).toFixed(2),
      f.status,
      f.data_admissao || '-'
    ]);
    exportToCSV('WebFarm_Equipe_Colaboradores.csv', headers, rows);
    showToast(`Exportação de ${filteredFuncionarios.length} colaboradores concluída!`, 'success');
  };

  const filteredFuncionarios = funcionarios.filter((func) => {
    const matchesSearch =
      func.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      func.funcao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      func.cpf.includes(searchTerm);
    const matchesFilter = filterFuncao === 'todas' || func.funcao === filterFuncao;
    return matchesSearch && matchesFilter;
  });

  const getStatusBadge = (status) => {
    if (status === 'Ativo') {
      return { badge: 'skeuo-badge skeuo-badge--online', led: 'led-online' };
    }
    if (status === 'Férias') {
      return { badge: 'skeuo-badge skeuo-badge--warning', led: 'led-warning' };
    }
    return { badge: 'skeuo-badge skeuo-badge--danger', led: 'led-danger' };
  };

  return (
    <div className="skeuo-main-canvas min-h-screen flex antialiased selection:bg-wf-fresh-leaf/30 selection:text-wf-text-primary">
      <Sidebar
        activeModule="equipe"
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
                  Recursos Humanos & Campo
                </span>
              </div>
              <h2 className="font-wf-heading text-[26px] sm:text-[28px] font-bold text-wf-text-primary tracking-tight leading-[1.2] text-emboss-light">
                Gerenciamento de Funcionários
              </h2>
              <p className="text-[13px] text-wf-text-secondary leading-[1.45]">
                Cadastro de operadores, vaqueiros, técnicos e controle salarial da fazenda.
              </p>
            </div>

            <button
              type="button"
              onClick={handleOpenAddModal}
              className="btn-gel-green px-4 h-9 text-xs shrink-0"
            >
              <Plus className="w-4 h-4 shrink-0" />
              <span>Adicionar Funcionário</span>
            </button>
          </StaggerItem>

          <StaggerItem>
          <div className="skeuo-card p-4 sm:p-5 relative">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between relative z-10">
              <div className="skeuo-input-inset w-full sm:w-72">
                <Search className="w-3.5 h-3.5 text-wf-text-secondary shrink-0" />
                <input
                  type="text"
                  placeholder="Buscar por nome, função ou CPF..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="text-xs"
                />
              </div>

              <div className="flex items-center gap-2.5 w-full sm:w-auto">
                <div className="flex items-center gap-1.5 text-xs text-wf-text-secondary font-bold shrink-0">
                  <Filter className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                  <span>Função:</span>
                </div>
                <div className="skeuo-input-inset flex-1 sm:w-56">
                  <select
                    value={filterFuncao}
                    onChange={(e) => setFilterFuncao(e.target.value)}
                    className="cursor-pointer text-xs"
                  >
                    <option value="todas">Todas as Funções</option>
                    <option value="Vaqueiro Líder">Vaqueiro Líder</option>
                    <option value="Mecânico de Máquinas">Mecânico de Máquinas</option>
                    <option value="Agrônomo Residente">Agrônomo Residente</option>
                    <option value="Operador de Trator">Operador de Trator</option>
                  </select>
                </div>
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
                    <th>Colaborador</th>
                    <th>CPF</th>
                    <th>Função</th>
                    <th>Contato</th>
                    <th>Salário</th>
                    <th>Status</th>
                    <th className="text-right">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredFuncionarios.length === 0 ? (
                    <tr>
                      <td colSpan="7" className="py-10 text-center text-wf-text-secondary">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <div className="skeuo-icon-capsule">
                            <Users className="w-4 h-4" />
                          </div>
                          <p className="font-wf-heading text-sm font-bold text-wf-text-primary">
                            Nenhum funcionário encontrado com os filtros aplicados.
                          </p>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredFuncionarios.map((func) => {
                      const statusStyle = getStatusBadge(func.status);

                      return (
                        <tr key={func.id}>
                          <td className="font-bold text-wf-text-primary whitespace-nowrap">
                            <div className="flex items-center gap-2.5">
                              <div
                                className={`skeuo-avatar-chip w-7 h-7 ${
                                  func.status === 'Ativo' ? 'skeuo-avatar-chip--emerald' : ''
                                }`}
                              >
                                {func.nome.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <p className="leading-tight text-wf-text-primary">{func.nome}</p>
                                <span className="text-[10px] text-wf-text-secondary font-normal">
                                  Desde {func.data_admissao}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="text-wf-text-secondary font-mono text-[11px] whitespace-nowrap tabular-nums">
                            {func.cpf}
                          </td>
                          <td className="whitespace-nowrap">
                            <span className="skeuo-badge skeuo-badge--category">
                              {func.funcao}
                            </span>
                          </td>
                          <td className="text-wf-text-secondary whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <Phone className="w-3 h-3 text-wf-emerald-gel-dark shrink-0" />
                              <span>{func.cell}</span>
                            </div>
                          </td>
                          <td className="font-bold text-wf-emerald-gel-dark tabular-nums whitespace-nowrap">
                            R$ {Number(func.salario).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="whitespace-nowrap">
                            <span className={statusStyle.badge}>
                              <span className={statusStyle.led} />
                              <span>{func.status}</span>
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleOpenEditModal(func)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Editar Funcionário"
                              >
                                <Edit2 className="w-3.5 h-3.5 text-wf-emerald-gel-dark" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteTarget(func)}
                                className="btn-metallic w-7 h-7 p-0"
                                title="Remover Funcionário"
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
              <span className="text-emboss-light">Total na equipe: {filteredFuncionarios.length} pessoas</span>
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
                <span>Adicionar Funcionário</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilterFuncao('todas');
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
                  handleExportarFuncionarios();
                  setIsBottomMenuOpen(false);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-wf-text-primary hover:bg-wf-parchment-hover rounded-md transition-colors cursor-pointer text-left"
              >
                <MoreVertical className="w-4 h-4 text-wf-text-secondary" />
                <span>Relatório de Equipe</span>
              </button>
            </PopoverMotion>

            <button
              type="button"
              onClick={() => setIsBottomMenuOpen(!isBottomMenuOpen)}
              className="btn-gel-green rounded-full py-2.5 px-5 h-auto text-xs"
            >
              <Users className="w-4 h-4" />
              <span>Opções de Equipe</span>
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
                  <Users className="w-4 h-4" />
                </div>
                <h3 className="font-wf-heading text-base font-bold text-wf-text-primary text-emboss-light">
                  {editingFuncionario ? 'Editar Dados do Funcionário' : 'Novo Colaborador'}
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

            <form onSubmit={handleSaveFuncionario} className="flex flex-col flex-1 min-h-0">
              <div className="skeuo-popover-list skeuo-scrollbar p-5 space-y-3.5 text-xs overflow-y-auto flex-1">
                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">
                    Nome Completo *
                  </label>
                  <div className="skeuo-input-inset">
                    <input
                      type="text"
                      required
                      placeholder="ex: Carlos Oliveira"
                      value={formData.nome}
                      onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">CPF *</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        required
                        placeholder="000.000.000-00"
                        value={formData.cpf}
                        onChange={(e) => setFormData({ ...formData, cpf: e.target.value })}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Celular / WhatsApp</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="text"
                        placeholder="(65) 90000-0000"
                        value={formData.cell}
                        onChange={(e) => setFormData({ ...formData, cell: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-wf-text-primary mb-1">Função / Cargo</label>
                  <div className="skeuo-input-inset">
                    <select
                      value={formData.funcao}
                      onChange={(e) => setFormData({ ...formData, funcao: e.target.value })}
                      className="cursor-pointer"
                    >
                      <option value="Vaqueiro Líder">Vaqueiro Líder</option>
                      <option value="Mecânico de Máquinas">Mecânico de Máquinas</option>
                      <option value="Agrônomo Residente">Agrônomo Residente</option>
                      <option value="Operador de Trator">Operador de Trator</option>
                      <option value="Gerente Operacional">Gerente Operacional</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-wf-text-primary mb-1">Salário (R$)</label>
                    <div className="skeuo-input-inset">
                      <input
                        type="number"
                        placeholder="ex: 3500"
                        value={formData.salario}
                        onChange={(e) => setFormData({ ...formData, salario: e.target.value })}
                        className="tabular-nums font-bold text-wf-text-primary"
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
                        <option value="Ativo">Ativo</option>
                        <option value="Férias">Férias</option>
                        <option value="Afastado">Afastado</option>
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
                  <span>{editingFuncionario ? 'Salvar Alterações' : 'Cadastrar Colaborador'}</span>
                </button>
              </div>
            </form>
      </ModalMotion>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Remover Colaborador"
        message="Tem certeza que deseja remover este funcionário da equipe?"
        itemName={deleteTarget ? `${deleteTarget.nome} (${deleteTarget.funcao})` : ''}
        confirmText="Sim, Excluir"
      />
    </div>
  );
}
